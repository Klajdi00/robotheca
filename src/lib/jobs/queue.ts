import type { Prisma, PrismaClient } from "@/generated/prisma/client";

// The worker's job queue, in PostgreSQL (docs/SECURITY.md §1.3). The web
// server only adds jobs; the worker process claims and runs them. Several
// workers can share the queue: a claim skips rows another worker holds.

export type JobKind =
  | "import.analyse"
  | "import.publish"
  | "robot.describe"
  | "robot.preview"
  | "robot.urdf-preview"
  | "robot.simulate"
  | "robot.score"
  | "robot.stats"
  | "software.check"
  | "software.stats"
  | "software.describe"
  | "assistant.index"
  | "photo.video"
  /** Track B: the owner's pasted links, read like scout finds. */
  | "scout.read"
  // The robotheca.yaml generator (track A, src/lib/robot-yaml/proposals.ts).
  | "robotheca.propose";

export interface ClaimedJob {
  id: string;
  kind: string;
  input: unknown;
  attempts: number;
}

/** A job running longer than this is presumed lost (its worker stopped). */
export const STALE_AFTER_MS = 15 * 60 * 1000;
/** Runs per job before it is marked failed. */
export const MAX_ATTEMPTS = 2;

export async function enqueue(
  db: PrismaClient | Prisma.TransactionClient,
  kind: JobKind,
  input: Prisma.InputJsonValue,
) {
  return db.processingJob.create({ data: { kind, input } });
}

/** The oldest queued job, now RUNNING; null when there is none. */
export async function claimNext(db: PrismaClient): Promise<ClaimedJob | null> {
  const rows = await db.$queryRaw<ClaimedJob[]>`
    UPDATE "ProcessingJob"
    SET status = 'RUNNING', "startedAt" = now(), attempts = attempts + 1,
        "updatedAt" = now()
    WHERE id = (
      SELECT id FROM "ProcessingJob"
      WHERE status = 'QUEUED'
      ORDER BY "createdAt"
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    )
    RETURNING id, kind, input, attempts`;
  return rows[0] ?? null;
}

export async function finishJob(db: PrismaClient, id: string) {
  await db.processingJob.update({
    where: { id },
    data: { status: "DONE", finishedAt: new Date(), error: null },
  });
}

export async function failJob(db: PrismaClient, id: string, error: string) {
  await db.processingJob.update({
    where: { id },
    data: {
      status: "FAILED",
      finishedAt: new Date(),
      error: error.slice(0, 2000),
    },
  });
}

/** Back in the queue (the worker is stopping): this run does not count. */
export async function requeueJob(db: PrismaClient, id: string) {
  await db.processingJob.updateMany({
    where: { id, status: "RUNNING" },
    data: { status: "QUEUED", startedAt: null, attempts: { decrement: 1 } },
  });
}

/**
 * Jobs whose worker stopped without finishing them: queued again, or failed
 * after MAX_ATTEMPTS. Returns the failed ones (their imports need updating).
 */
export async function recoverStale(
  db: PrismaClient,
  now = new Date(),
): Promise<ClaimedJob[]> {
  const before = new Date(now.getTime() - STALE_AFTER_MS);
  const stale = { status: "RUNNING" as const, startedAt: { lt: before } };
  const failed = await db.processingJob.findMany({
    where: { ...stale, attempts: { gte: MAX_ATTEMPTS } },
    select: { id: true, kind: true, input: true, attempts: true },
  });
  if (failed.length > 0) {
    await db.processingJob.updateMany({
      where: { id: { in: failed.map((j) => j.id) } },
      data: {
        status: "FAILED",
        finishedAt: now,
        error: "The worker stopped while running this job.",
      },
    });
  }
  await db.processingJob.updateMany({
    where: { ...stale, attempts: { lt: MAX_ATTEMPTS } },
    data: { status: "QUEUED", startedAt: null },
  });
  return failed;
}
