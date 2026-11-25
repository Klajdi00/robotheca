import { Prisma } from "@/generated/prisma/client";
import { GitHubError } from "@/lib/github";
import { STEP_PENDING_NOTE } from "@/lib/ingest/model";
import { enqueue } from "@/lib/jobs/queue";
import { batchPerDay, batchWithinBudget, recordSpend } from "@/lib/llm/spend";
import { importAnyOwner } from "@/lib/test-mode";
import type { SaveMeta } from "@/lib/ingest/save";
import { readerHandler } from "@/worker/handlers";
import type { Runner } from "@/worker/runner";
import { SandboxError } from "@/worker/sandbox";
import type { Analysis } from "./analyse";
import { withChosenFiles } from "./card";
import type { ChosenFiles } from "./classify";
import {
  buildDraft,
  type Draft,
  hasNoLicense,
  suggestionBlockers,
} from "./draft";
import { isRobothecaJob, ROBOTHECA_USER } from "./robotheca-user";
import { publishDraft } from "./publish";
import { importKindFor } from "./rights";
import {
  cardComplete,
  type ImportDeps,
  importLimits,
  type JobNotes,
  type StartError,
} from "./service";
import { checkAddRobot, importFolder } from "@/lib/robots/folder-store";
import type { RepoRef } from "./url";

// The import's work in the worker process: reading a repository (step 2) and
// publishing (step 4). Repository files are parsed in sandboxed child
// processes; the LLM call and the database stay here, never in the web server.

export interface WorkerDeps extends ImportDeps {
  run: Runner;
}

export type AnalyseError =
  | Exclude<StartError, "invalid_link" | "too_many">
  | "worker_timeout"
  | "worker_memory"
  | "worker_failed";

/** Why an analysis failed (ImportJob.errors when FAILED). */
export interface ImportFailure {
  error: AnalyseError;
  robot?: { slug: string; name: string };
}

export interface AnalyseJobInput {
  importJobId: string;
  /**
   * A second reading with the files the person chose on the card (item
   * 15, 2026-11-04): at the same commit, read first, and the card is kept.
   */
  chosen?: ChosenFiles;
}

/** The note when a second reading did not work: the card stays as it was. */
const REREAD_FAILED =
  "Robotheca could not read the files you chose this time. Your card is as you left it: choose again, or continue.";

export interface PublishJobInput {
  importJobId: string;
  meta: Omit<SaveMeta, "licenseSources">;
  /** The admin who approved a suggestion. */
  reviewerId?: string;
}

const HOUR = 60 * 60 * 1000;

/** Why reading a repository failed (also the robotheca.yaml generator). */
export function analyseError(e: unknown): AnalyseError {
  if (e instanceof SandboxError) {
    if (e.code === "timeout") return "worker_timeout";
    if (e.code === "memory") return "worker_memory";
    // GitHub's answers, through the child (codes as in GitHubError).
    const github: Array<GitHubError["code"]> = [
      "not_found",
      "private",
      "ref_not_found",
      "tree_too_large",
      "rate_limited",
      "unavailable",
    ];
    if (e.code === "failed" && github.includes(e.detail as never)) {
      return e.detail as AnalyseError;
    }
    if (e.detail === "too_large") return "unavailable";
  }
  return "worker_failed";
}

async function failImport(
  deps: WorkerDeps,
  id: string,
  failure: ImportFailure,
) {
  await deps.db.importJob.update({
    where: { id },
    data: {
      status: "FAILED",
      errors: failure as unknown as Prisma.InputJsonValue,
    },
  });
}

/** A second reading that did not work: back to the card, with a note. */
async function backToCard(
  deps: Pick<WorkerDeps, "db">,
  id: string,
  errors: unknown,
) {
  const notes = (errors ?? {}) as unknown as JobNotes;
  await deps.db.importJob.update({
    where: { id },
    data: {
      status: "ANALYSED",
      errors: {
        ...notes,
        filesNote: REREAD_FAILED,
      } as unknown as Prisma.InputJsonValue,
    },
  });
}

export async function runAnalyseJob(
  deps: WorkerDeps,
  input: AnalyseJobInput,
): Promise<void> {
  const { db } = deps;
  const job = await db.importJob.findUnique({
    where: { id: input.importJobId },
    include: { user: { select: { githubId: true } } },
  });
  if (!job || job.status !== "PENDING") return;
  const chosen = input.chosen;
  // The robot's own folder, when its repository holds several robots.
  const folder = await importFolder(db, job.id);
  const ref: RepoRef = {
    owner: job.repoOwner,
    repo: job.repoName,
    // A second reading stays on the commit the card was made from.
    ref: chosen ? (job.commitSha ?? job.ref) : job.ref,
  };

  let result: { analysis: Analysis; readmeText: string };
  try {
    result = await deps.run(
      "import.analyse",
      { ref, ...(chosen && { chosen }), ...(folder && { folder }) },
      readerHandler(deps.reader),
    );
  } catch (e) {
    if (!(e instanceof SandboxError)) throw e;
    if (chosen) return backToCard(deps, job.id, job.errors);
    return failImport(deps, job.id, { error: analyseError(e) });
  }
  const { analysis, readmeText } = result;
  if (chosen) {
    // The card is kept; its file fields take what this reading found.
    const draft = (job.prefill ?? {}) as Draft;
    const notes = (job.errors ?? {}) as unknown as JobNotes;
    const { filesNote: _old, ...kept } = notes;
    await db.importJob.update({
      where: { id: job.id },
      data: {
        detectedFiles: analysis as unknown as Prisma.InputJsonValue,
        prefill: withChosenFiles(
          draft,
          analysis,
          chosen,
        ) as unknown as Prisma.InputJsonValue,
        status: "ANALYSED",
        errors: kept as unknown as Prisma.InputJsonValue,
      },
    });
    return;
  }
  const found = {
    repoOwner: analysis.repo.owner,
    repoName: analysis.repo.name,
    commitSha: analysis.commitSha,
    detectedFiles: analysis as unknown as Prisma.InputJsonValue,
    // Everyone counts as the owner here: what it publishes stays local.
    ...(importAnyOwner() && { localOnly: true }),
  };

  // An edit (step "Edit" on the robot's page): keep the card as it is.
  if (job.robotId) {
    await db.importJob.update({
      where: { id: job.id },
      data: { ...found, status: "ANALYSED" },
    });
    return;
  }

  const canonicalUrl = `https://github.com/${analysis.repo.owner}/${analysis.repo.name}`;
  if (canonicalUrl.toLowerCase() !== job.repoUrl.toLowerCase()) {
    // The link was a redirect (renamed repository): check again.
    const renamed = await checkAddRobot(db, canonicalUrl, folder);
    if (!renamed.ok) {
      return failImport(deps, job.id, {
        error: "already_on_robotheca",
        robot: { slug: renamed.robot.slug, name: renamed.robot.name },
      });
    }
  }

  const kind = await importKindFor(
    deps.reader,
    {
      login: analysis.repo.owner,
      id: analysis.repo.ownerId,
      type: analysis.repo.ownerType,
    },
    job.user,
  );
  if (kind === "SUGGESTION") {
    // The same robot already waits: the same repository and the same
    // folder (or none). Another folder is another robot.
    const waiting = await db.importJob.findMany({
      where: {
        status: "SUBMITTED",
        repoUrl: { equals: canonicalUrl, mode: "insensitive" },
      },
      select: { id: true },
    });
    for (const other of waiting) {
      if ((await importFolder(db, other.id)) === folder) {
        return failImport(deps, job.id, { error: "already_suggested" });
      }
    }
  }

  const limits = importLimits();
  const day = new Date(Date.now() - 24 * HOUR);
  const [mine, all] = await Promise.all([
    db.importJob.count({
      where: {
        userId: job.userId,
        createdAt: { gte: day },
        llmUsage: { not: Prisma.AnyNull },
      },
    }),
    // The public allowance: Robotheca's batch never uses it.
    db.importJob.count({
      where: {
        createdAt: { gte: day },
        llmUsage: { not: Prisma.AnyNull },
        userId: { not: ROBOTHECA_USER.id },
      },
    }),
  ]);
  // Robotheca's own imports (the survey batch) have their own daily limit
  // and budget (src/lib/llm/spend.ts); public limits stay as they are.
  const robotheca = isRobothecaJob(job);
  const llmAllowed = robotheca
    ? mine < batchPerDay() && (await batchWithinBudget(db))
    : mine < limits.aiPerUserPerDay && all < limits.aiPerDay;
  const filled = await buildDraft({
    analysis,
    readmeText,
    kind,
    llm: deps.llm,
    llmAllowed,
  });
  if (filled.usage) {
    await recordSpend(db, {
      scope: robotheca ? "batch" : "public",
      kind: "import.prefill",
      usage: filled.usage,
      importJobId: job.id,
    });
  }
  if (robotheca && hasNoLicense(analysis)) {
    // No license file: listed as "No license: all rights reserved".
    filled.draft.license = { hardware: "NONE", software: "NONE" };
  }
  // Robotheca's suggestions go straight to the admin review list when
  // complete; otherwise they wait on /admin/survey.
  const submitted =
    robotheca &&
    cardComplete(filled.draft) &&
    suggestionBlockers(analysis, { allowNoLicense: true }).length === 0;

  const notes: JobNotes = {
    from: filled.from,
    dropped: filled.dropped,
    llmNote: filled.llmNote,
  };
  await db.importJob.update({
    where: { id: job.id },
    data: {
      ...found,
      repoUrl: canonicalUrl,
      kind,
      status: submitted ? "SUBMITTED" : "ANALYSED",
      prefill: filled.draft as unknown as Prisma.InputJsonValue,
      aiFields: filled.aiFields,
      ...(filled.usage && {
        llmUsage: filled.usage as unknown as Prisma.InputJsonValue,
      }),
      errors: notes as unknown as Prisma.InputJsonValue,
    },
  });
}

export async function runPublishJob(
  deps: WorkerDeps,
  input: PublishJobInput,
): Promise<void> {
  const { db } = deps;
  const job = await db.importJob.findUnique({
    where: { id: input.importJobId },
    include: { robot: { select: { slug: true } } },
  });
  if (!job || job.status !== "PUBLISHING" || !job.commitSha) return;
  const back = job.kind === "SUGGESTION" ? "SUBMITTED" : "ANALYSED";
  const notes = (job.errors ?? {}) as unknown as JobNotes;

  const result = await publishDraft({
    prisma: db,
    reader: deps.reader,
    run: deps.run,
    repoUrl: job.repoUrl,
    commitSha: job.commitSha,
    draft: (job.prefill ?? {}) as Draft,
    analysis: job.detectedFiles as unknown as Analysis,
    meta: {
      ...input.meta,
      ...(job.localOnly && { localOnly: true }),
      ...(job.labels.length > 0 && { labels: job.labels }),
    },
    existingSlug: job.robot?.slug ?? null,
    folder: await importFolder(db, job.id),
  });
  if (!result.ok) {
    await db.importJob.update({
      where: { id: job.id },
      data: {
        status: back,
        errors: {
          ...notes,
          problems: result.problems,
        } as unknown as Prisma.InputJsonValue,
      },
    });
    return;
  }
  const { problems: _old, ...kept } = notes;
  await db.importJob.update({
    where: { id: job.id },
    data: {
      status: "PUBLISHED",
      robotId: result.robotId,
      errors: kept as unknown as Prisma.InputJsonValue,
      ...(input.reviewerId && {
        reviewedById: input.reviewerId,
        reviewedAt: new Date(),
      }),
    },
  });
  // A survey candidate behind this import is now on Robotheca.
  await db.candidate.updateMany({
    where: { importJobId: job.id },
    data: { status: "IMPORTED" },
  });
  // Robotheca's facts and the guide in English, for the pinned commit.
  await enqueue(db, "robot.describe", { robotId: result.robotId });
  // A robot with only STEP files: its 3D preview, converted on its own.
  const model = await db.robotModel.findUnique({
    where: { robotId: result.robotId },
    select: { previewNote: true, kind: true },
  });
  if (model?.previewNote === STEP_PENDING_NOTE) {
    await enqueue(db, "robot.preview", { robotId: result.robotId });
  }
  // A robot with a URDF: loaded once in MuJoCo, as the browser loads it,
  // before "Try it in the browser" shows (item 22.2).
  if (model?.kind === "URDF") {
    await enqueue(db, "robot.simulate", { robotId: result.robotId });
  }
}

/** A job the worker gave up on: the person waiting must not wait forever. */
export async function abandonImportJob(
  deps: Pick<WorkerDeps, "db">,
  kind: string,
  input: unknown,
) {
  const id = (input as { importJobId?: unknown } | null)?.importJobId;
  if (typeof id !== "string") return;
  const job = await deps.db.importJob.findUnique({ where: { id } });
  if (!job) return;
  if (kind === "import.analyse" && job.status === "PENDING") {
    // A second reading (item 15): the card and the first reading stay.
    if ((input as AnalyseJobInput).chosen && job.detectedFiles) {
      return backToCard(deps, id, job.errors);
    }
    await deps.db.importJob.update({
      where: { id },
      data: {
        status: "FAILED",
        errors: {
          error: "worker_failed",
        } satisfies ImportFailure as unknown as Prisma.InputJsonValue,
      },
    });
  }
  if (kind === "import.publish" && job.status === "PUBLISHING") {
    const notes = (job.errors ?? {}) as unknown as JobNotes;
    await deps.db.importJob.update({
      where: { id },
      data: {
        status: job.kind === "SUGGESTION" ? "SUBMITTED" : "ANALYSED",
        errors: {
          ...notes,
          problems: ["Publishing failed unexpectedly. Please try again."],
        } as unknown as Prisma.InputJsonValue,
      },
    });
  }
}
