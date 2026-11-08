import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { RobotSummary } from "@/lib/robots/explore";
import { weekIndex } from "@/lib/robots/featured";
import { pickWeek } from "@/lib/robots/home-week";

// The six robots beside the home headline, one pick per week (the owner,
// 2026-11-08; the rules: src/lib/robots/home-week.ts). The week's pick is
// stored the first time the week's home page is made: every visitor sees
// the same six (the ready copy stays valid), and next week leaves them
// out. It is worked out again from the stored pick at each making of the
// ready copy, and written only when it changed: an admin pinned a robot or
// kept one off, or a robot is no longer published. Reads and writes the
// database without connection(): the home page is a ready copy.

type Db = PrismaClient | Prisma.TransactionClient;

export interface HomeWeek {
  week: number;
  /** The repositories shown, in their order (the featured robot apart). */
  repos: string[];
}

export async function homeWeekRepos(
  db: Db,
  {
    robots,
    now,
    count,
    featuredRepo = null,
  }: {
    robots: RobotSummary[];
    now: Date;
    count: number;
    featuredRepo?: string | null;
  },
): Promise<HomeWeek> {
  const week = weekIndex(now);
  const [pins, blocks, stored, previous] = await Promise.all([
    db.homePin.findMany({ where: { week }, orderBy: { createdAt: "asc" } }),
    db.homeBlock.findMany({ select: { repo: true } }),
    db.homeWeek.findUnique({ where: { week } }),
    db.homeWeek.findUnique({ where: { week: week - 1 } }),
  ]);
  const repos = pickWeek({
    robots,
    week,
    count,
    featured: featuredRepo,
    pins: pins.map((p) => p.repo),
    blocked: new Set(blocks.map((b) => b.repo)),
    previous: previous?.repos ?? [],
    keep: stored?.repos ?? [],
  });
  const same =
    stored !== null &&
    stored.repos.length === repos.length &&
    stored.repos.every((r, i) => r === repos[i]);
  if (!same) {
    await db.homeWeek.upsert({
      where: { week },
      create: { week, repos },
      update: { repos },
    });
  }
  return { week, repos };
}
