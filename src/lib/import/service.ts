import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { GitHubError, type GitHubReader } from "@/lib/github";
import type { LlmProvider } from "@/lib/llm";
import { parseRobotYaml } from "@/lib/robot-yaml";
import { type Analysis, analyseRepo } from "./analyse";
import { applyCard, type CardErrors, type CardInput } from "./card";
import { buildDraft, type Draft, suggestionBlockers } from "./draft";
import { publishDraft } from "./publish";
import { type ImportKind, importKindFor } from "./rights";
import { parseRepoInput, repoUrl } from "./url";

// Everything the import pages do, with the checks each step needs. Every
// function checks who is asking: Server Actions can be called directly.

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
  | { ok: true; jobId: string; kind: ImportKind }
  | { ok: false; error: StartError; robot?: { slug: string; name: string } };

const HOUR = 60 * 60 * 1000;

/** Notes about the fill-in and the last publish attempt (ImportJob.errors). */
export interface JobNotes {
  from: "robot.yaml" | "llm" | "files" | "robot";
  dropped: string[];
  llmNote: string | null;
  problems?: string[];
}

async function sameRepoRobot(db: PrismaClient, url: string) {
  return db.robot.findFirst({
    where: { sourceRepo: { equals: url, mode: "insensitive" } },
    select: { id: true, slug: true, name: true, robotYaml: true },
  });
}

export async function startImport(
  deps: ImportDeps,
  actor: Actor,
  input: string,
): Promise<StartResult> {
  const ref = parseRepoInput(input);
  if (!ref) return { ok: false, error: "invalid_link" };
  const { db, reader } = deps;
  const limits = importLimits();

  const recent = await db.importJob.count({
    where: {
      userId: actor.id,
      createdAt: { gte: new Date(Date.now() - HOUR) },
    },
  });
  if (recent >= limits.analysesPerHour) return { ok: false, error: "too_many" };

  const url = repoUrl(ref);
  const existing = await sameRepoRobot(db, url);
  if (existing) {
    return { ok: false, error: "already_on_robotheca", robot: existing };
  }

  let result: Awaited<ReturnType<typeof analyseRepo>>;
  try {
    result = await analyseRepo(reader, ref);
  } catch (e) {
    if (e instanceof GitHubError) {
      return {
        ok: false,
        error: e.code === "too_large" ? "unavailable" : e.code,
      };
    }
    throw e;
  }
  const { analysis, readmeText } = result;
  const canonicalUrl = `https://github.com/${analysis.repo.owner}/${analysis.repo.name}`;
  if (canonicalUrl.toLowerCase() !== url.toLowerCase()) {
    // The link was a redirect (renamed repository): check again.
    const renamed = await sameRepoRobot(db, canonicalUrl);
    if (renamed)
      return { ok: false, error: "already_on_robotheca", robot: renamed };
  }
  const waiting = await db.importJob.findFirst({
    where: {
      status: "SUBMITTED",
      repoUrl: { equals: canonicalUrl, mode: "insensitive" },
    },
    select: { id: true },
  });

  const kind = await importKindFor(
    reader,
    {
      login: analysis.repo.owner,
      id: analysis.repo.ownerId,
      type: analysis.repo.ownerType,
    },
    actor,
  );
  if (waiting && kind === "SUGGESTION")
    return { ok: false, error: "already_suggested" };

  const day = new Date(Date.now() - 24 * HOUR);
  const [mine, all] = await Promise.all([
    db.importJob.count({
      where: {
        userId: actor.id,
        createdAt: { gte: day },
        llmUsage: { not: Prisma.AnyNull },
      },
    }),
    db.importJob.count({
      where: {
        createdAt: { gte: day },
        llmUsage: { not: Prisma.AnyNull },
      },
    }),
  ]);
  const filled = await buildDraft({
    analysis,
    readmeText,
    kind,
    llm: deps.llm,
    llmAllowed: mine < limits.aiPerUserPerDay && all < limits.aiPerDay,
  });

  const notes: JobNotes = {
    from: filled.from,
    dropped: filled.dropped,
    llmNote: filled.llmNote,
  };
  const job = await db.importJob.create({
    data: {
      userId: actor.id,
      repoUrl: canonicalUrl,
      repoOwner: analysis.repo.owner,
      repoName: analysis.repo.name,
      ref: ref.ref,
      commitSha: analysis.commitSha,
      kind,
      status: "ANALYSED",
      detectedFiles: analysis as unknown as Prisma.InputJsonValue,
      prefill: filled.draft as unknown as Prisma.InputJsonValue,
      aiFields: filled.aiFields,
      ...(filled.usage && {
        llmUsage: filled.usage as unknown as Prisma.InputJsonValue,
      }),
      errors: notes as unknown as Prisma.InputJsonValue,
    },
  });
  return { ok: true, jobId: job.id, kind };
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
  };
}

export async function saveCard(
  db: PrismaClient,
  actor: Actor,
  id: string,
  input: CardInput,
): Promise<
  | { ok: true }
  | { ok: false; errors: CardErrors }
  | { ok: false; error: "not_found" | "locked" }
> {
  const job = await loadJob(db, actor, id);
  if (!job || job.userId !== actor.id) return { ok: false, error: "not_found" };
  if (job.status !== "ANALYSED") return { ok: false, error: "locked" };
  const applied = applyCard({
    draft: job.draft,
    input,
    kind: job.kind,
    analysis: job.analysis,
    aiFields: job.aiFields,
  });
  await db.importJob.update({
    where: { id },
    data: {
      prefill: applied.draft as unknown as Prisma.InputJsonValue,
      aiFields: applied.aiFields,
    },
  });
  return Object.keys(applied.errors).length
    ? { ok: false, errors: applied.errors }
    : { ok: true };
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
  | { ok: true; slug?: string }
  | { ok: false; error: FinishError; problems?: string[] };

function cardComplete(draft: Draft): boolean {
  return !!(
    draft.name &&
    draft.summary &&
    draft.category &&
    draft.difficulty &&
    draft.license?.hardware &&
    draft.license?.software
  );
}

async function publishJob(
  deps: ImportDeps,
  job: LoadedJob,
  meta: Parameters<typeof publishDraft>[0]["meta"],
): Promise<FinishResult> {
  const result = await publishDraft({
    prisma: deps.db,
    reader: deps.reader,
    repoUrl: job.repoUrl,
    commitSha: job.commitSha!,
    draft: job.draft,
    analysis: job.analysis,
    meta,
    existingSlug: job.robot?.slug ?? null,
  });
  if (!result.ok) {
    await deps.db.importJob.update({
      where: { id: job.id },
      data: {
        errors: {
          ...job.notes,
          problems: result.problems,
        } as unknown as Prisma.InputJsonValue,
      },
    });
    return { ok: false, error: "problems", problems: result.problems };
  }
  await deps.db.importJob.update({
    where: { id: job.id },
    data: { status: "PUBLISHED", robotId: result.robotId },
  });
  return { ok: true, slug: result.slug };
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
  return publishJob(
    deps,
    job,
    job.robot
      ? { ownerId: actor.id }
      : { ownerId: actor.id, addedVia: "OWNER", suggestedById: null },
  );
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
  if (suggestionBlockers(job.analysis).length > 0)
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
  if (suggestionBlockers(job.analysis).length > 0)
    return { ok: false, error: "license_unclear" };
  const result = await publishJob(deps, job, {
    addedVia: "SUGGESTION",
    suggestedById: job.userId,
  });
  if (result.ok) {
    await deps.db.importJob.update({
      where: { id },
      data: { reviewedById: actor.id, reviewedAt: new Date() },
    });
  }
  return result;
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
  const robot = await deps.db.robot.findUnique({ where: { slug } });
  if (!robot) return { ok: false, error: "not_found" };
  if (robot.ownerId === actor.id) return { ok: true };
  if (!(await isCreator(deps, actor, robot.sourceRepo)))
    return { ok: false, error: "not_creator" };
  await deps.db.robot.update({ where: { slug }, data: { ownerId: actor.id } });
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
  const robot = await deps.db.robot.findUnique({ where: { slug } });
  if (!robot) return { ok: false, error: "not_found" };
  if (
    robot.ownerId !== actor.id &&
    !(await isCreator(deps, actor, robot.sourceRepo))
  ) {
    return { ok: false, error: "not_creator" };
  }
  const ref = parseRepoInput(robot.sourceRepo);
  if (!ref) return { ok: false, error: "invalid_link" };
  let analysis: Analysis;
  try {
    analysis = (await analyseRepo(deps.reader, ref)).analysis;
  } catch (e) {
    if (e instanceof GitHubError) {
      return {
        ok: false,
        error: e.code === "too_large" ? "unavailable" : e.code,
      };
    }
    throw e;
  }
  const parsed = parseRobotYaml(robot.robotYaml);
  const current: Draft = parsed.ok
    ? (({ format_version: _v, source: _s, ...rest }) => rest)(parsed.robot)
    : {};
  const notes: JobNotes = { from: "robot", dropped: [], llmNote: null };
  const job = await deps.db.importJob.create({
    data: {
      userId: actor.id,
      repoUrl: robot.sourceRepo,
      repoOwner: analysis.repo.owner,
      repoName: analysis.repo.name,
      commitSha: analysis.commitSha,
      kind: "OWNER",
      status: "ANALYSED",
      detectedFiles: analysis as unknown as Prisma.InputJsonValue,
      prefill: current as unknown as Prisma.InputJsonValue,
      aiFields: [],
      errors: notes as unknown as Prisma.InputJsonValue,
      robotId: robot.id,
    },
  });
  await deps.db.robot.update({ where: { slug }, data: { ownerId: actor.id } });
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
