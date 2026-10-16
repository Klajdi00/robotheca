import type { PrismaClient } from "@/generated/prisma/client";
import { GitHubError, type GitHubReader } from "@/lib/github/types";
import { publicRobots } from "./visibility";

// The robots' public counts on GitHub, read once a day (the home page's
// "Trending this week" and "Just open-sourced", 2026-10-16): the stars and
// the newest push go in a RepoSnapshot per day, the repository's creation
// date on the robot. Used only to order rows; no count is ever shown.

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The UTC day of a moment, as stored in RepoSnapshot.day. */
export function utcDay(now: Date): Date {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
}

/** Public robots on GitHub without a snapshot for today, at most `limit`. */
export async function dueRepoStatsIds(
  db: PrismaClient,
  now: Date,
  limit: number,
): Promise<string[]> {
  const rows = await db.robot.findMany({
    where: publicRobots({
      sourceRepo: { startsWith: "https://github.com/" },
      repoSnapshots: { none: { day: utcDay(now) } },
    }),
    select: { id: true },
    orderBy: { id: "asc" },
    take: limit,
  });
  return rows.map((r) => r.id);
}

export type RepoStatsOutcome =
  "recorded" | "already_today" | "not_github" | "not_found";

/** Reads one robot's repository on GitHub and records today's counts. */
export async function recordRepoStats(
  db: PrismaClient,
  reader: GitHubReader,
  robotId: string,
  now = new Date(),
): Promise<RepoStatsOutcome> {
  const robot = await db.robot.findUnique({
    where: { id: robotId },
    select: { sourceRepo: true, repoCreatedAt: true },
  });
  const match = robot && GITHUB_REPO.exec(robot.sourceRepo);
  if (!robot || !match) return "not_github";
  const day = utcDay(now);
  const done = await db.repoSnapshot.findUnique({
    where: { robotId_day: { robotId, day } },
    select: { id: true },
  });
  if (done) return "already_today";

  let info;
  try {
    info = await reader.repo(match[1], match[2]);
  } catch (e) {
    if (e instanceof GitHubError && e.code === "not_found") return "not_found";
    throw e;
  }
  if (info.stars !== null) {
    await db.repoSnapshot.upsert({
      where: { robotId_day: { robotId, day } },
      create: {
        robotId,
        day,
        stars: info.stars,
        pushedAt: info.pushedAt ? new Date(info.pushedAt) : null,
      },
      update: {},
    });
  }
  if (!robot.repoCreatedAt && info.createdAt) {
    await db.robot.update({
      where: { id: robotId },
      data: { repoCreatedAt: new Date(info.createdAt) },
    });
  }
  return "recorded";
}

/**
 * Stars gained over about a week, per robot id: the newest snapshot of the
 * last 3 days against the newest one at least 6 days older (and at most
 * 10). A robot without both has no entry.
 */
export function starGains(
  snapshots: Array<{ robotId: string; day: Date; stars: number }>,
  now: Date,
): Map<string, number> {
  const today = utcDay(now).getTime();
  const byRobot = new Map<string, Array<{ day: number; stars: number }>>();
  for (const s of snapshots) {
    const list = byRobot.get(s.robotId) ?? [];
    list.push({ day: s.day.getTime(), stars: s.stars });
    byRobot.set(s.robotId, list);
  }
  const gains = new Map<string, number>();
  for (const [robotId, list] of byRobot) {
    list.sort((a, b) => b.day - a.day);
    const latest = list[0];
    if (today - latest.day > 3 * DAY_MS) continue;
    const before = list.find(
      (s) =>
        latest.day - s.day >= 6 * DAY_MS && latest.day - s.day <= 10 * DAY_MS,
    );
    if (before) gains.set(robotId, latest.stars - before.stars);
  }
  return gains;
}

/** The snapshots starGains needs: the last 14 days. */
export async function recentSnapshots(db: PrismaClient, now: Date) {
  return db.repoSnapshot.findMany({
    where: { day: { gte: new Date(utcDay(now).getTime() - 14 * DAY_MS) } },
    select: { robotId: true, day: true, stars: true },
  });
}
