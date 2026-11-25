import type { PrismaClient } from "@/generated/prisma/client";
import { enqueue } from "@/lib/jobs/queue";
import type { AnalyseJobInput } from "./jobs";
import {
  ensureRobothecaUser,
  isRobothecaJob,
  ROBOTHECA_USER,
} from "./robotheca-user";
import { cardInputOf, type CardErrors, type CardInput } from "./card";
import {
  type Actor,
  approveSuggestion,
  type FinishError,
  type ImportDeps,
  loadJob,
  saveCard,
  submitSuggestion,
} from "./service";
import { parseRepoInput, repoUrl } from "./url";
import { readFolder, robotAddress, splitAddress } from "@/lib/robots/folder";
import { checkAddRobot, setImportFolder } from "@/lib/robots/folder-store";

// Importing a survey's candidates (Phase 7, /admin/survey): each becomes an
// import suggested by Robotheca, read by the worker like any other, then
// published from the admin review list.

/** One project of a survey file (docs/surveys/, docs/batches/). */
export interface SurveyEntry {
  name: string;
  url: string;
  platform: string;
  category?: string;
  license?: string;
  stars?: number | null;
  status?: string;
  summary?: string;
  notes?: string;
  /**
   * The robot's own folder, when its repository holds several robots
   * ("hardware/arm_b/", src/lib/robots/folder.ts): one entry per robot,
   * each with the repository's `url` and its own `path`.
   */
  path?: string;
  /**
   * Batches only: the name the robot is published under, when the AI's
   * reads like a file or repository name ("pib-stls"). Wins over the card's.
   */
  card_name?: string;
  /**
   * Batches only: why the lead holds the robot for an admin's look even when
   * every check passes ("SolidWorks files only, no parts list"). The batch
   * never publishes it; it waits on /admin/survey with this reason.
   */
  review?: string;
}

const GITHUB_REPO = /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/;

/**
 * An entry's address as its candidate holds it: the repository, then "#"
 * and the robot's folder when the entry has a `path` (robotAddress). Null
 * when the path is not a folder inside the repository.
 */
export function entryAddress(entry: SurveyEntry): string | null {
  const folder = readFolder(entry.path);
  if (folder === "invalid") return null;
  return robotAddress(entry.url.replace(/\/$/, ""), folder);
}

export interface SurveyLoadResult {
  /** The file's GitHub projects. */
  github: number;
  /** Candidates created now. */
  added: number;
  /** Projects only on other platforms, left out (their rules forbid automated access). */
  otherPlatforms: number;
  /** Already candidates of another survey: left as they are. */
  elsewhere: Array<{ url: string; name: string; survey: string }>;
}

/**
 * A survey's GitHub projects as candidates to import (/admin/survey).
 * Loading again adds new projects and refreshes the survey facts, never the
 * import status. `takeOver: false` (a batch) leaves a project another survey
 * already holds as it is.
 */
export async function loadSurvey(
  db: PrismaClient,
  survey: string,
  entries: SurveyEntry[],
  options: { takeOver: boolean },
): Promise<SurveyLoadResult> {
  const github = entries.filter(
    (e) => e.platform === "github" && GITHUB_REPO.test(e.url),
  );
  const result: SurveyLoadResult = {
    github: github.length,
    added: 0,
    otherPlatforms: entries.length - github.length,
    elsewhere: [],
  };
  for (const e of github) {
    const facts = {
      survey,
      platform: e.platform,
      name: e.name.slice(0, 200),
      category: e.category ?? null,
      license: e.license ?? null,
      stars: typeof e.stars === "number" ? e.stars : null,
      progress: e.status ?? null,
      summary: e.summary?.slice(0, 500) ?? null,
      notes: e.notes?.slice(0, 2000) ?? null,
    };
    // One candidate per robot: the repository, and its folder when it has
    // one (entryAddress).
    const url = entryAddress(e);
    if (!url) continue;
    const existing = await db.candidate.findUnique({ where: { url } });
    if (existing && existing.survey !== survey && !options.takeOver) {
      result.elsewhere.push({
        url,
        name: existing.name,
        survey: existing.survey,
      });
      continue;
    }
    await db.candidate.upsert({
      where: { url },
      create: { url, ...facts },
      update: facts,
    });
    if (!existing) result.added++;
  }
  return result;
}

const COMPETITION =
  /robomaster|combat[- ]?robot|battle ?bot|对抗|机甲大师|步兵|英雄机器人|哨兵|工程机器人/i;

/** Labels a candidate starts with; the admin can change them later. */
export function candidateLabels(candidate: {
  name: string;
  progress: string | null;
  summary: string | null;
  notes: string | null;
}): string[] {
  const labels: string[] = [];
  if (candidate.progress === "wip") labels.push("work_in_progress");
  const text = [candidate.name, candidate.summary, candidate.notes].join(" ");
  if (COMPETITION.test(text)) labels.push("competition");
  return labels;
}

export interface SurveyImportResult {
  queued: number;
  /** Already on Robotheca (same repository). */
  alreadyThere: number;
  invalid: number;
}

export async function importCandidates(
  db: PrismaClient,
  actor: Actor,
  ids: string[],
): Promise<SurveyImportResult | { error: "not_allowed" }> {
  if (!actor.admin) return { error: "not_allowed" };
  await ensureRobothecaUser(db);
  const result: SurveyImportResult = { queued: 0, alreadyThere: 0, invalid: 0 };
  const candidates = await db.candidate.findMany({
    where: {
      id: { in: ids.slice(0, 200) },
      status: { in: ["NEW", "SKIPPED"] },
    },
  });
  for (const candidate of candidates) {
    const { repository, folder } = splitAddress(candidate.url);
    const ref = parseRepoInput(repository);
    if (!ref || folder === "invalid") {
      result.invalid++;
      continue;
    }
    const url = repoUrl(ref);
    // One repository is one robot, unless each has a folder of its own.
    if (!(await checkAddRobot(db, url, folder)).ok) {
      await db.candidate.update({
        where: { id: candidate.id },
        data: { status: "IMPORTED" },
      });
      result.alreadyThere++;
      continue;
    }
    await db.$transaction(async (tx) => {
      const job = await tx.importJob.create({
        data: {
          userId: ROBOTHECA_USER.id,
          repoUrl: url,
          repoOwner: ref.owner,
          repoName: ref.repo,
          ref: ref.ref,
          status: "PENDING",
          aiFields: [],
          labels: candidateLabels(candidate),
        },
      });
      await setImportFolder(tx, job.id, folder);
      await enqueue(tx, "import.analyse", {
        importJobId: job.id,
      } satisfies AnalyseJobInput);
      await tx.candidate.update({
        where: { id: candidate.id },
        data: { status: "QUEUED", importJobId: job.id },
      });
    });
    result.queued++;
  }
  return result;
}

/** Imports of started candidates that can still change: not yet sent. */
const OPEN_IMPORT = ["PENDING", "ANALYSED", "FAILED"] as const;

export async function skipCandidates(
  db: PrismaClient,
  actor: Actor,
  ids: string[],
): Promise<{ skipped: number } | { error: "not_allowed" }> {
  if (!actor.admin) return { error: "not_allowed" };
  const candidates = await db.candidate.findMany({
    where: { id: { in: ids.slice(0, 200) }, status: { in: ["NEW", "QUEUED"] } },
    select: { id: true, status: true, importJobId: true },
  });
  let skipped = 0;
  for (const c of candidates) {
    // A started import is skipped only while it has not been sent.
    if (c.status === "QUEUED" && c.importJobId) {
      const { count } = await db.importJob.updateMany({
        where: { id: c.importJobId, status: { in: [...OPEN_IMPORT] } },
        data: { status: "REJECTED" },
      });
      if (count === 0) continue;
    }
    await db.candidate.update({
      where: { id: c.id },
      data: { status: "SKIPPED" },
    });
    skipped++;
  }
  return { skipped };
}

/**
 * Started candidates read again by the worker (after the import's rules
 * changed): their imports go back to "reading the repository".
 */
export async function readCandidatesAgain(
  db: PrismaClient,
  actor: Actor,
  ids: string[],
): Promise<{ queued: number } | { error: "not_allowed" }> {
  if (!actor.admin) return { error: "not_allowed" };
  const candidates = await db.candidate.findMany({
    where: { id: { in: ids.slice(0, 200) }, status: "QUEUED" },
    select: { importJobId: true },
  });
  let queued = 0;
  for (const c of candidates) {
    if (!c.importJobId) continue;
    const id = c.importJobId;
    const moved = await db.$transaction(async (tx) => {
      const { count } = await tx.importJob.updateMany({
        where: { id, status: { in: ["ANALYSED", "FAILED"] } },
        data: { status: "PENDING" },
      });
      if (count > 0) {
        await enqueue(tx, "import.analyse", {
          importJobId: id,
        } satisfies AnalyseJobInput);
      }
      return count > 0;
    });
    if (moved) queued++;
  }
  return { queued };
}

/** The fields an admin checks before publishing one of Robotheca's imports. */
export type QuickCard = Pick<
  CardInput,
  "name" | "summary" | "category" | "difficulty"
>;

export type QuickPublishResult =
  | { ok: true }
  | { ok: false; error: FinishError | "not_found" | "not_allowed" }
  | { ok: false; errors: CardErrors };

/**
 * One click on /admin/survey: an admin publishes one of Robotheca's started
 * imports with the card's main fields as checked on the page. The card is
 * saved and sent as Robotheca, then approved by the admin, through the same
 * checks as the import pages (licenses, complete card).
 */
export async function publishStarted(
  deps: ImportDeps,
  admin: Actor,
  jobId: string,
  card: QuickCard,
): Promise<QuickPublishResult> {
  if (!admin.admin) return { ok: false, error: "not_allowed" };
  const robotheca: Actor = {
    id: ROBOTHECA_USER.id,
    githubId: null,
    admin: true,
  };
  let job = await loadJob(deps.db, robotheca, jobId);
  if (!job || !isRobothecaJob(job)) return { ok: false, error: "not_found" };
  // Sent already: back to the card, so the checked fields apply.
  if (job.status === "SUBMITTED") {
    await deps.db.importJob.updateMany({
      where: { id: jobId, status: "SUBMITTED" },
      data: { status: "ANALYSED" },
    });
    job = await loadJob(deps.db, robotheca, jobId);
    if (!job) return { ok: false, error: "not_found" };
  }
  const saved = await saveCard(deps.db, robotheca, jobId, {
    ...cardInputOf(job.draft),
    ...card,
  });
  if (!saved.ok) return saved;
  // The admin checked the fields the model filled in, on the page.
  const sent = await submitSuggestion(deps.db, robotheca, jobId, true);
  if (!sent.ok) return sent;
  return approveSuggestion(deps, admin, jobId);
}
