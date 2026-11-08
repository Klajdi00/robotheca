import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { weekIndex } from "./featured";
import { MAX_PINS } from "./home-week";

// The admin's say over the home photos (the owner, 2026-11-08): pin up to
// 2 robots for the week, keep any robot off the home photos. Robots by
// repository (their slug may move). The week's pick follows at the next
// making of the home page (src/lib/data/home-week.ts).

type Db = PrismaClient | Prisma.TransactionClient;

export type PinOutcome =
  { ok: true } | { ok: false; reason: "full" | "kept_off" | "pinned" };

export async function pinForWeek(
  db: Db,
  repo: string,
  admin: string,
  now: Date,
): Promise<PinOutcome> {
  const week = weekIndex(now);
  const [pins, blocked] = await Promise.all([
    db.homePin.findMany({ where: { week } }),
    db.homeBlock.findUnique({ where: { repo } }),
  ]);
  if (blocked) return { ok: false, reason: "kept_off" };
  if (pins.some((p) => p.repo === repo)) return { ok: false, reason: "pinned" };
  if (pins.length >= MAX_PINS) return { ok: false, reason: "full" };
  await db.homePin.create({ data: { week, repo, createdBy: admin } });
  return { ok: true };
}

export async function unpin(db: Db, repo: string, now: Date): Promise<void> {
  await db.homePin.deleteMany({ where: { week: weekIndex(now), repo } });
}

/** Off the home photos, and off this week's pins. */
export async function keepOff(
  db: Db,
  repo: string,
  admin: string,
  now: Date,
): Promise<void> {
  await db.homeBlock.upsert({
    where: { repo },
    create: { repo, createdBy: admin },
    update: {},
  });
  await unpin(db, repo, now);
}

export async function allowAgain(db: Db, repo: string): Promise<void> {
  await db.homeBlock.deleteMany({ where: { repo } });
}

export const PIN_REASONS: Record<
  Exclude<PinOutcome, { ok: true }>["reason"],
  string
> = {
  full: `Two robots are pinned for this week already: unpin one first.`,
  kept_off: "This robot is kept off the home photos: show it again first.",
  pinned: "This robot is pinned for this week already.",
};
