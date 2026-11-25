import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { GitHubReader } from "@/lib/github";
import { enqueue } from "@/lib/jobs/queue";
import type { LlmProvider } from "@/lib/llm";
import { parseRobotYaml } from "@/lib/robot-yaml";
import type { Analysis } from "./analyse";
import { applyCard, type CardErrors, type CardInput, rereadFor } from "./card";
import { type Draft, suggestionBlockers } from "./draft";
import type { AnalyseJobInput, ImportFailure, PublishJobInput } from "./jobs";
import { importAnyOwner } from "@/lib/test-mode";
import { publicRobots } from "@/lib/robots/visibility";
import { importKindFor } from "./rights";
import { isRobothecaJob } from "./robotheca-user";
import { parseRepoInput, repoUrl } from "./url";
import { readFolder } from "@/lib/robots/folder";
import {
  checkAddRobot,
  folderOf,
  setImportFolder,
} from "@/lib/robots/folder-store";

// Everything the import pages do, with the checks each step needs. Every
// function checks who is asking: Server Actions can be called directly.
// Reading a repository and publishing are jobs for the worker process
// (jobs.ts): the web server never parses repository files.

export interface ImportDeps {
  db: PrismaClient;
  reader: GitHubReader;
  llm: LlmProvider | null;
}

export interface Actor {
  id: string;
  githubId?: string | null;
  admin: boolean;
}

const limit = (name: string, fallback: number) => {
  const n = Number(process.env[name]);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

/** Limits (environment overrides): analyses per user per hour, AI fill-ins per user and in total per day. */
export function importLimits() {
  return {
    analysesPerHour: limit("IMPORT_ANALYSES_PER_HOUR", 10),
    aiPerUserPerDay: limit("IMPORT_AI_PER_USER_PER_DAY", 30),
    aiPerDay: limit("IMPORT_AI_PER_DAY", 300),
    // Robotheca's own survey batch: src/lib/llm/spend.ts.
  };
}

export type StartError =
  | "invalid_link"
  | "too_many"
  | "not_found"
  | "private"
  | "ref_not_found"
  | "tree_too_large"
  | "rate_limited"
  | "unavailable"
  | "already_on_robotheca"
  | "already_suggested";

export type StartResult =
  | { ok: true; jobId: string }
  | { ok: false; error: StartError; robot?: { slug: string; name: string } };

const HOUR = 60 * 60 * 1000;

/** Notes about the fill-in and the last publish attempt (ImportJob.errors). */
export interface JobNotes {
  from: "robot.yaml" | "llm" | "files" | "robot";
  dropped: string[];
  llmNote: string | null;
  problems?: string[];
  /** Why a second reading with the files chosen did not work (item 15). */
  filesNote?: string;
}

export async function sameRepoRobot(db: PrismaClient, url: string) {
  return db.robot.findFirst({
    where: { sourceRepo: { equals: url, mode: "insensitive" } },
    select: { id: true, slug: true, name: true, robotYaml: true },
  });
}

export async function startImport(
  deps: ImportDeps,
  actor: Actor,
  input: string,
  /**
   * The robot's own folder, in a repository that holds several robots
   * (src/lib/robots/folder.ts). Absent: the whole repository.
   */
  options: { folder?: string | null } = {},
): Promise<StartResult> {
  const ref = parseRepoInput(input);
  if (!ref) return { ok: false, error: "invalid_link" };
  const folder = readFolder(options.folder);
  if (folder === "invalid") return { ok: false, error: "invalid_link" };
  const { db } = deps;
  const limits = importLimits();

  const recent = await db.importJob.count({
    where: {
      userId: actor.id,
      createdAt: { gte: new Date(Date.now() - HOUR) },
    },
  });
  if (recent >= limits.analysesPerHour) return { ok: false, error: "too_many" };

  const url = repoUrl(ref);
  // One repository is one robot, unless each has a folder of its own.
  const free = await checkAddRobot(db, url, folder);
  if (!free.ok) {
    // The robot that holds the repository, or that folder.
    const existing = await db.robot.findUniqueOrThrow({
      where: { slug: free.robot.slug },
      select: { id: true, slug: true, name: true, robotYaml: true },
    });
    return { ok: false, error: "already_on_robotheca", robot: existing };
  }

  // The worker reads the repository; the page waits for it.
  const job = await db.$transaction(async (tx) => {
    const job = await tx.importJob.create({
      data: {
        userId: actor.id,
        repoUrl: url,
        repoOwner: ref.owner,
        repoName: ref.repo,
        ref: ref.ref,
        status: "PENDING",
        aiFields: [],
      },
    });
    await setImportFolder(tx, job.id, folder);
    await enqueue(tx, "import.analyse", {
      importJobId: job.id,
    } satisfies AnalyseJobInput);
    return job;
  });
  return { ok: true, jobId: job.id };
}

export type LoadedJob = NonNullable<Awaited<ReturnType<typeof loadJob>>>;

/** A job its author (or an admin) may see. */
export async function loadJob(db: PrismaClient, actor: Actor, id: string) {
  const job = await db.importJob.findUnique({
    where: { id },
    include: {
      user: { select: { login: true, name: true } },
      robot: { select: { slug: true, name: true } },
    },
  });
  if (!job || (job.userId !== actor.id && !actor.admin)) return null;
  return {
    ...job,
    analysis: job.detectedFiles as unknown as Analysis,
    draft: (job.prefill ?? {}) as Draft,
    notes: (job.errors ?? {
      from: "files",
      dropped: [],
      llmNote: null,
    }) as unknown as JobNotes,
    /** Why reading the repository failed (status FAILED). */
    failure:
      job.status === "FAILED"
        ? (job.errors as unknown as ImportFailure | null)
        : null,
  };
}

export async function saveCard(
  db: PrismaClient,
  actor: Actor,
  id: string,
  input: CardInput,
): Promise<
  /** reread: the repository is read again with the files chosen. */
  | { ok: true; reread?: true }
  | { ok: false; errors: CardErrors }
  | { ok: false; error: "not_found" | "locked" }
> {
  const job = await loadJob(db, actor, id);
  if (!job || job.userId !== actor.id) return { ok: false, error: "not_found" };
  if (job.status !== "ANALYSED") return { ok: false, error: "locked" };
  const applied = applyCard({
    draft: job.draft,
    input,
    kind: job.kind ?? "SUGGESTION",
    analysis: job.analysis,
    aiFields: job.aiFields,
    allowNoLicense: isRobothecaJob(job),
  });
  const valid = Object.keys(applied.errors).length === 0;
  // Item 15 (the forum, 2026-11-04): a file the analysis never read (a
  // URDF, a print or CAD folder chosen on the card) is read in a second
  // reading at the same commit, which keeps this card.
  const chosen = valid
    ? rereadFor(job.analysis, applied.draft.files ?? {})
    : null;
  const data = {
    prefill: applied.draft as unknown as Prisma.InputJsonValue,
    aiFields: applied.aiFields,
  };
  if (chosen) {
    const queued = await db.$transaction(async (tx) => {
      const { count } = await tx.importJob.updateMany({
        where: { id, status: "ANALYSED" },
        data: { ...data, status: "PENDING" },
      });
      if (count === 0) return false;
      await enqueue(tx, "import.analyse", {
        importJobId: id,
        chosen,
      } satisfies AnalyseJobInput as unknown as Prisma.InputJsonValue);
      return true;
    });
    return queued ? { ok: true, reread: true } : { ok: false, error: "locked" };
  }
  await db.importJob.update({ where: { id }, data });
  return valid ? { ok: true } : { ok: false, errors: applied.errors };
}

export type FinishError =
  | "not_found"
  | "locked"
  | "not_allowed"
  | "confirm_ai"
  | "card_incomplete"
  | "license_unclear"
  | "problems";

export type FinishResult =
  { ok: true } | { ok: false; error: FinishError; problems?: string[] };

export function cardComplete(draft: Draft): boolean {
  return !!(
    draft.name &&
    draft.summary &&
    draft.category &&
    draft.difficulty &&
    draft.license?.hardware &&
    draft.license?.software
  );
}

/**
 * Hand the robot to the worker (checks, 3D conversion, saving). The status
 * changes only if it is still the one we checked: a second click does nothing.
 */
async function queuePublish(
  db: PrismaClient,
  job: LoadedJob,
  input: Omit<PublishJobInput, "importJobId">,
): Promise<FinishResult> {
  const queued = await db.$transaction(async (tx) => {
    const { count } = await tx.importJob.updateMany({
      where: { id: job.id, status: job.status },
      data: { status: "PUBLISHING" },
    });
    if (count === 0) return false;
    await enqueue(tx, "import.publish", {
      importJobId: job.id,
      ...input,
    } satisfies PublishJobInput as unknown as Prisma.InputJsonValue);
    return true;
  });
  return queued ? { ok: true } : { ok: false, error: "locked" };
}

/** The creator publishes (step 4). Fields still "Please check" need a confirmation. */
export async function publishAsOwner(
  deps: ImportDeps,
  actor: Actor,
  id: string,
  confirmedAi: boolean,
): Promise<FinishResult> {
  const job = await loadJob(deps.db, actor, id);
  if (!job || job.userId !== actor.id) return { ok: false, error: "not_found" };
  if (job.status !== "ANALYSED") return { ok: false, error: "locked" };
  if (job.kind !== "OWNER") return { ok: false, error: "not_allowed" };
  if (!cardComplete(job.draft)) return { ok: false, error: "card_incomplete" };
  if (job.aiFields.length > 0 && !confirmedAi)
    return { ok: false, error: "confirm_ai" };
  // An edit keeps how the robot arrived (and who suggested it).
  return queuePublish(deps.db, job, {
    meta: job.robot
      ? { ownerId: actor.id }
      : { ownerId: actor.id, addedVia: "OWNER", suggestedById: null },
  });
}

/** Anyone else sends the robot to the admin review list. */
export async function submitSuggestion(
  db: PrismaClient,
  actor: Actor,
  id: string,
  confirmedAi: boolean,
): Promise<FinishResult> {
  const job = await loadJob(db, actor, id);
  if (!job || job.userId !== actor.id) return { ok: false, error: "not_found" };
  if (job.status !== "ANALYSED") return { ok: false, error: "locked" };
  if (job.kind !== "SUGGESTION") return { ok: false, error: "not_allowed" };
  // Robotheca's own suggestions list unlicensed projects as "No license".
  if (
    suggestionBlockers(job.analysis, {
      allowNoLicense: isRobothecaJob(job),
    }).length > 0
  )
    return { ok: false, error: "license_unclear" };
  if (!cardComplete(job.draft)) return { ok: false, error: "card_incomplete" };
  if (job.aiFields.length > 0 && !confirmedAi)
    return { ok: false, error: "confirm_ai" };
  await db.importJob.update({ where: { id }, data: { status: "SUBMITTED" } });
  return { ok: true };
}

/** An admin publishes a suggestion. */
export async function approveSuggestion(
  deps: ImportDeps,
  actor: Actor,
  id: string,
): Promise<FinishResult> {
  if (!actor.admin) return { ok: false, error: "not_allowed" };
  const job = await loadJob(deps.db, actor, id);
  if (!job) return { ok: false, error: "not_found" };
  if (job.status !== "SUBMITTED") return { ok: false, error: "locked" };
  if (
    suggestionBlockers(job.analysis, {
      allowNoLicense: isRobothecaJob(job),
    }).length > 0
  )
    return { ok: false, error: "license_unclear" };
  return queuePublish(deps.db, job, {
    meta: { addedVia: "SUGGESTION", suggestedById: job.userId },
    reviewerId: actor.id,
  });
}

export async function rejectSuggestion(
  db: PrismaClient,
  actor: Actor,
  id: string,
  note: string,
): Promise<FinishResult> {
  if (!actor.admin) return { ok: false, error: "not_allowed" };
  const job = await db.importJob.findUnique({ where: { id } });
  if (!job) return { ok: false, error: "not_found" };
  if (job.status !== "SUBMITTED") return { ok: false, error: "locked" };
  await db.importJob.update({
    where: { id },
    data: {
      status: "REJECTED",
      reviewNote: note.trim().slice(0, 1000) || null,
      reviewedById: actor.id,
      reviewedAt: new Date(),
    },
  });
  return { ok: true };
}

/** Whether the actor created the robot's repository (same rule as imports). */
export async function isCreator(
  deps: Pick<ImportDeps, "reader">,
  actor: Actor,
  sourceRepo: string,
): Promise<boolean> {
  const ref = parseRepoInput(sourceRepo);
  if (!ref) return false;
  try {
    const repo = await deps.reader.repo(ref.owner, ref.repo);
    return (await importKindFor(deps.reader, repo.owner, actor)) === "OWNER";
  } catch {
    return false;
  }
}

export type ManageError = "not_found" | "not_creator";

/** The creator takes over a robot someone else brought in. */
export async function claimRobot(
  deps: ImportDeps,
  actor: Actor,
  slug: string,
): Promise<{ ok: true } | { ok: false; error: ManageError }> {
  const robot = await deps.db.robot.findFirst({
    where: publicRobots({ slug }),
  });
  if (!robot) return { ok: false, error: "not_found" };
  if (robot.ownerId === actor.id) return { ok: true };
  if (!(await isCreator(deps, actor, robot.sourceRepo)))
    return { ok: false, error: "not_creator" };
  await deps.db.robot.update({
    where: { slug },
    // With IMPORT_ANY_OWNER anyone "is" the creator: a local test.
    data: { ownerId: actor.id, ...(importAnyOwner() && { localOnly: true }) },
  });
  return { ok: true };
}

/** The creator edits their robot: a new import at the latest commit, filled from the current page. */
export async function startEdit(
  deps: ImportDeps,
  actor: Actor,
  slug: string,
): Promise<
  { ok: true; jobId: string } | { ok: false; error: ManageError | StartError }
> {
  const robot = await deps.db.robot.findFirst({
    where: publicRobots({ slug }),
  });
  if (!robot) return { ok: false, error: "not_found" };
  if (
    robot.ownerId !== actor.id &&
    !(await isCreator(deps, actor, robot.sourceRepo))
  ) {
    return { ok: false, error: "not_creator" };
  }
  const ref = parseRepoInput(robot.sourceRepo);
  if (!ref) return { ok: false, error: "invalid_link" };
  const parsed = parseRobotYaml(robot.robotYaml);
  const current: Draft = parsed.ok
    ? (({ format_version: _v, source: _s, ...rest }) => rest)(parsed.robot)
    : {};
  const notes: JobNotes = { from: "robot", dropped: [], llmNote: null };
  // The worker reads the latest commit; the card starts from the page.
  const job = await deps.db.$transaction(async (tx) => {
    const job = await tx.importJob.create({
      data: {
        userId: actor.id,
        repoUrl: robot.sourceRepo,
        repoOwner: ref.owner,
        repoName: ref.repo,
        kind: "OWNER",
        status: "PENDING",
        prefill: current as unknown as Prisma.InputJsonValue,
        aiFields: [],
        errors: notes as unknown as Prisma.InputJsonValue,
        robotId: robot.id,
      },
    });
    // A robot that lives in a folder is read in its folder again.
    await setImportFolder(tx, job.id, await folderOf(tx, robot.id));
    await enqueue(tx, "import.analyse", {
      importJobId: job.id,
    } satisfies AnalyseJobInput);
    await tx.robot.update({
      where: { slug },
      data: { ownerId: actor.id, ...(importAnyOwner() && { localOnly: true }) },
    });
    return job;
  });
  return { ok: true, jobId: job.id };
}

/** The creator (or an admin) removes a robot from Robotheca. */
export async function removeRobot(
  deps: ImportDeps,
  actor: Actor,
  slug: string,
): Promise<{ ok: true } | { ok: false; error: ManageError }> {
  const robot = await deps.db.robot.findUnique({ where: { slug } });
  if (!robot) return { ok: false, error: "not_found" };
  const allowed =
    actor.admin ||
    robot.ownerId === actor.id ||
    (await isCreator(deps, actor, robot.sourceRepo));
  if (!allowed) return { ok: false, error: "not_creator" };
  await deps.db.robot.delete({ where: { slug } });
  return { ok: true };
}
