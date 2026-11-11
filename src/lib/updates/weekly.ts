import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { GitHubError, type GitHubReader } from "@/lib/github/types";
import type { Analysis } from "@/lib/import/analyse";
import { decideJob, publishAsRobotheca } from "@/lib/import/batch";
import type { Draft } from "@/lib/import/draft";
import { rereadCard, startReread } from "@/lib/import/reread";
import { parseRepoInput } from "@/lib/import/url";
import { publicRobots } from "@/lib/robots/visibility";
import {
  changedCount,
  compareFiles,
  describeChanges,
  fileList,
  licenceChanges,
} from "./files";

// The weekly look at a robot's repository (track B since the owner's move
// of 2026-11-08; ROBOTHECA_YAML_PLAN.md c): once a week each published
// GitHub robot's newest commit is read. Changed files start the import's
// re-read at that commit (src/lib/import/reread.ts, the card's words kept);
// when it is read, a licence change waits for a person, and otherwise the
// batch's own checks decide: Robotheca publishes the update, or it waits
// on /admin/suggestions. A creator's own robot is theirs to update ("Edit
// it"): its look only records that a newer commit exists. Every look is a
// RobotUpdate row. The worker ticks it every hour, only with
// WEEKLY_UPDATES=on (scripts/worker.ts).

export const LOOK_EVERY_DAYS = 7;
/** At most this many robots looked at per tick (2 or 3 GitHub calls each). */
export const LOOKS_PER_TICK = 40;

export type UpdateOutcome =
  | "unchanged"
  | "creator"
  | "reading"
  | "publishing"
  | "published"
  | "waiting"
  | "failed"
  /** The repository answers 404 (deleted or made private): a person decides. */
  | "gone"
  /** The repository answers under another address: a person decides. */
  | "moved";

/**
 * What a person reads when a robot's repository is gone (the lead,
 * 2026-11-09: Thing Tendon Hand's answered 404 for weeks, unnoticed). The
 * page is never changed by the weekly look in that case.
 */
export const GONE_REASON =
  "The repository answers 404 (deleted or made private; GitHub cannot say which). The page is unchanged: a person decides whether to point it at another copy, hide it or keep it.";

/** Robots whose last look found their repository gone or moved. */
export const NEEDS_A_PERSON: ReadonlySet<UpdateOutcome> = new Set([
  "gone",
  "moved",
]);

/** Marks a look whose licence files changed: it waits for a person. */
export const LICENCE_PREFIX = "Licence files changed:";

export interface WeeklyDeps {
  db: PrismaClient;
  reader: GitHubReader;
}

export interface TickReport {
  looked: number;
  outcomes: Partial<Record<UpdateOutcome, number>>;
  /** Pending updates moved on (read, published or failed). */
  finished: number;
  /** Stopped early at GitHub's limit. */
  stopped: boolean;
}

/** One tick: earlier updates moved on, then the robots due looked at. */
export async function runWeeklyTick(
  deps: WeeklyDeps,
  now = new Date(),
): Promise<TickReport> {
  const finished = await finishPending(deps);
  const report: TickReport = {
    looked: 0,
    outcomes: {},
    finished,
    stopped: false,
  };
  const ctx = { ...deps, now };
  for (const robot of await dueRobots(deps.db, now)) {
    let outcome: UpdateOutcome;
    try {
      outcome = await lookAt(ctx, robot);
    } catch (e) {
      if (e instanceof GitHubError && e.code === "rate_limited") {
        report.stopped = true;
        break;
      }
      const reason = e instanceof Error ? e.message : String(e);
      await record(ctx, robot, null, "failed", reason.slice(0, 300));
      outcome = "failed";
    }
    report.looked++;
    report.outcomes[outcome] = (report.outcomes[outcome] ?? 0) + 1;
  }
  return report;
}

interface DueRobot {
  id: string;
  slug: string;
  sourceRepo: string;
  sourceRef: string;
  repoTree: unknown;
  ownerId: string | null;
}

/**
 * Published GitHub robots not looked at in the last week, the longest
 * waiting first; none with an update still being read or published.
 */
export async function dueRobots(
  db: PrismaClient,
  now: Date,
): Promise<DueRobot[]> {
  const robots = await db.robot.findMany({
    where: { ...publicRobots(), sourcePlatform: "GITHUB" },
    select: {
      id: true,
      slug: true,
      sourceRepo: true,
      sourceRef: true,
      repoTree: true,
      ownerId: true,
    },
  });
  const last = await db.robotUpdate.groupBy({
    by: ["robotId"],
    _max: { createdAt: true },
  });
  const pending = new Set(
    (
      await db.robotUpdate.findMany({
        where: { outcome: { in: ["reading", "publishing"] } },
        select: { robotId: true },
      })
    ).map((u) => u.robotId),
  );
  const lastLook = new Map(
    last.map((l) => [l.robotId, l._max.createdAt?.getTime() ?? 0]),
  );
  const since = now.getTime() - LOOK_EVERY_DAYS * 86_400_000;
  return robots
    .filter((r) => !pending.has(r.id) && (lastLook.get(r.id) ?? 0) < since)
    .sort(
      (a, b) =>
        (lastLook.get(a.id) ?? 0) - (lastLook.get(b.id) ?? 0) ||
        a.slug.localeCompare(b.slug),
    )
    .slice(0, LOOKS_PER_TICK);
}

const record = (
  deps: { db: PrismaClient; now?: Date },
  robot: DueRobot,
  toCommit: string | null,
  outcome: UpdateOutcome,
  reason: string | null = null,
  importJobId: string | null = null,
  movedTo: string | null = null,
) =>
  deps.db.robotUpdate.create({
    data: {
      robotId: robot.id,
      fromCommit: robot.sourceRef,
      toCommit,
      outcome,
      reason,
      importJobId,
      movedTo,
      // The tick's own time, which dueRobots compares with: the same moment
      // live, the tests' clock in tests (a test written for 9 November
      // failed from 11 November when this was the database's own clock).
      ...(deps.now ? { createdAt: deps.now } : {}),
    },
  });

/** Reads one robot's newest commit, and starts its re-read if files changed. */
async function lookAt(
  deps: WeeklyDeps & { now?: Date },
  robot: DueRobot,
): Promise<UpdateOutcome> {
  const ref = parseRepoInput(robot.sourceRepo);
  if (!ref) {
    await record(deps, robot, null, "failed", "Not a GitHub repository link.");
    return "failed";
  }
  let repo;
  try {
    repo = await deps.reader.repo(ref.owner, ref.repo);
  } catch (e) {
    if (
      e instanceof GitHubError &&
      (e.code === "not_found" || e.code === "private")
    ) {
      await record(deps, robot, null, "gone", GONE_REASON);
      return "gone";
    }
    throw e;
  }
  // GitHub follows a rename or a transfer: the answer names the new place.
  const at = (url: string) => url.replace(/\/+$/, "").toLowerCase();
  if (at(repo.url) !== at(robot.sourceRepo)) {
    await record(
      deps,
      robot,
      null,
      "moved",
      `The repository now answers as ${repo.url}. The page is unchanged: a person decides whether to point it there.`,
      null,
      repo.url.replace(/\/+$/, ""),
    );
    return "moved";
  }
  const newest = await deps.reader.commit(
    repo.owner.login,
    repo.name,
    repo.defaultBranch,
  );
  if (newest === robot.sourceRef) {
    await record(deps, robot, newest, "unchanged");
    return "unchanged";
  }
  if (robot.ownerId !== null) {
    await record(
      deps,
      robot,
      newest,
      "creator",
      "A newer commit exists; the creator updates their page (Edit it).",
    );
    return "creator";
  }
  const tree = await deps.reader.tree(repo.owner.login, repo.name, newest);
  const changes = compareFiles(fileList(robot.repoTree), tree);
  if (changedCount(changes) === 0) {
    await record(
      deps,
      robot,
      newest,
      "unchanged",
      "A newer commit with the same files: the page stays pinned.",
    );
    return "unchanged";
  }
  const licence = licenceChanges(changes);
  const started = await startReread({ db: deps.db }, robot.slug, newest);
  if (!started.ok) {
    await record(
      deps,
      robot,
      newest,
      "failed",
      `The re-read did not start: ${started.error}.`,
    );
    return "failed";
  }
  await record(
    deps,
    robot,
    newest,
    "reading",
    licence.length > 0
      ? `${LICENCE_PREFIX} ${licence.join(", ")}. ${describeChanges(changes)}.`
      : `${describeChanges(changes)}.`,
    started.jobId,
  );
  return "reading";
}

/** Moves on the updates being read or published; returns how many moved. */
export async function finishPending(deps: WeeklyDeps): Promise<number> {
  const pending = await deps.db.robotUpdate.findMany({
    where: { outcome: { in: ["reading", "publishing"] } },
  });
  let moved = 0;
  for (const update of pending) {
    const job = update.importJobId
      ? await deps.db.importJob.findUnique({
          where: { id: update.importJobId },
        })
      : null;
    const set = (outcome: UpdateOutcome, reason?: string | null) => {
      moved++;
      return deps.db.robotUpdate.update({
        where: { id: update.id },
        data: { outcome, ...(reason !== undefined && { reason }) },
      });
    };
    if (!job) {
      await set("failed", "Its import no longer exists.");
      continue;
    }
    if (update.outcome === "publishing") {
      if (job.status === "PUBLISHED") await set("published");
      else if (job.status === "FAILED" || job.status === "REJECTED")
        await set(
          "failed",
          `Publishing stopped (${job.status.toLowerCase()}).`,
        );
      continue;
    }
    // "reading"
    if (job.status === "PENDING") continue;
    if (job.status !== "ANALYSED") {
      await set("failed", `The re-read ended ${job.status.toLowerCase()}.`);
      continue;
    }
    // The card: the page's words, the new reading's files and licences.
    const card = job.detectedFiles
      ? rereadCard(
          (job.prefill ?? {}) as Draft,
          job.detectedFiles as unknown as Analysis,
        )
      : ((job.prefill ?? {}) as Draft);
    const saved = await deps.db.importJob.update({
      where: { id: job.id },
      data: { prefill: card as unknown as Prisma.InputJsonValue },
    });
    if (update.reason?.startsWith(LICENCE_PREFIX)) {
      await set(
        "waiting",
        `${update.reason} A person checks the licence on /admin/suggestions.`,
      );
      continue;
    }
    // An update rests at "read" where a batch import would be "sent".
    const decision = decideJob({ ...saved, status: "SUBMITTED" });
    if (decision.outcome !== "publish") {
      await set(
        "waiting",
        `The batch's checks: ${decision.reasons.join("; ") || decision.outcome}. On /admin/suggestions.`.slice(
          0,
          1000,
        ),
      );
      continue;
    }
    const problems = await publishAsRobotheca(
      { db: deps.db, reader: deps.reader, llm: null },
      saved,
    );
    if (problems.length > 0) {
      await set(
        "waiting",
        `Not published: ${problems.join("; ")}`.slice(0, 1000),
      );
      continue;
    }
    await set("publishing");
  }
  return moved;
}

export interface RepositoryProblem {
  slug: string;
  name: string;
  sourceRepo: string;
  outcome: "gone" | "moved";
  reason: string | null;
  lookedAt: Date;
}

/**
 * Robots whose latest look found their repository gone or moved, for a
 * person (/admin/scout, and the server check's alert).
 */
export async function repositoryProblems(
  db: PrismaClient,
): Promise<RepositoryProblem[]> {
  const updates = await db.robotUpdate.findMany({
    orderBy: { createdAt: "desc" },
    take: 2000,
  });
  const latest = new Map<string, (typeof updates)[number]>();
  for (const u of updates) if (!latest.has(u.robotId)) latest.set(u.robotId, u);
  const flagged = [...latest.values()].filter((u) =>
    NEEDS_A_PERSON.has(u.outcome as UpdateOutcome),
  );
  if (flagged.length === 0) return [];
  const robots = await db.robot.findMany({
    where: { id: { in: flagged.map((u) => u.robotId) } },
    select: { id: true, slug: true, name: true, sourceRepo: true },
  });
  const byId = new Map(robots.map((r) => [r.id, r]));
  return flagged.flatMap((u) => {
    const r = byId.get(u.robotId);
    return r
      ? [
          {
            slug: r.slug,
            name: r.name,
            sourceRepo: r.sourceRepo,
            outcome: u.outcome as "gone" | "moved",
            reason: u.reason,
            lookedAt: u.createdAt,
          },
        ]
      : [];
  });
}
