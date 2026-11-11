import "server-only";
import { db } from "@/lib/db";
import { listedRobots } from "@/lib/robots/visibility";
import {
  addedThisMonth,
  type ListedRobot,
  type Ranked,
  ranked,
  rankingOpen,
  windowStart,
} from "./ranking";
import { buildInterestShown } from "./rules";

// What the Rankings page reads (track A, B13): the listed robots, and how
// many people marked each with "I'd build this", in all and in the last 30
// days. Counts only: who marked what never leaves the database.

export interface Rankings {
  /** "I'd build this" is open, and enough robots have enough marks. */
  wanted:
    | { state: "off" }
    | { state: "not_yet" }
    | { state: "open"; last30: Ranked[]; allTime: Ranked[] };
  /** Robots added this month, the newest first. */
  added: ListedRobot[];
}

async function countsSince(since?: Date): Promise<Map<string, number>> {
  const rows = await db.buildInterest.groupBy({
    by: ["robotId"],
    _count: { _all: true },
    ...(since && { where: { createdAt: { gte: since } } }),
  });
  return new Map(rows.map((r) => [r.robotId, r._count._all]));
}

export async function loadRankings(now = new Date()): Promise<Rankings> {
  const robots: ListedRobot[] = await db.robot.findMany({
    where: listedRobots(),
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      createdAt: true,
    },
  });
  const added = addedThisMonth(robots, now);
  if (!buildInterestShown()) return { wanted: { state: "off" }, added };
  const allTime = await countsSince();
  // Only robots the public can see count towards the start.
  const listed = new Set(robots.map((r) => r.id));
  for (const id of [...allTime.keys()]) {
    if (!listed.has(id)) allTime.delete(id);
  }
  if (!rankingOpen(allTime)) return { wanted: { state: "not_yet" }, added };
  const last30 = await countsSince(windowStart(now));
  return {
    wanted: {
      state: "open",
      last30: ranked(last30, robots),
      allTime: ranked(allTime, robots),
    },
    added,
  };
}
