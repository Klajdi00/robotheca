import type { PrismaClient } from "@/generated/prisma/client";
import { GitHubError, type GitHubReader } from "@/lib/github/types";
import { utcDay } from "@/lib/robots/repo-stats";

// The catalogue's public counts on GitHub, read once a day like the
// robots' (src/lib/robots/repo-stats.ts), for the home page's mixed rows
// (the owner, 2026-10-16): the stars and the newest push in a
// SoftwareSnapshot per day, the repository's creation date on the entry.
// Used only to order rows; no count is ever shown.

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Published entries on GitHub without a snapshot for today. */
export async function dueSoftwareStatsIds(
  db: PrismaClient,
  now: Date,
  limit: number,
): Promise<string[]> {
  const rows = await db.software.findMany({
    // Published entries (publicSoftware's filter; public.ts imports this
    // file, so it is written out here).
    where: {
      status: "PUBLISHED",
      platform: "GITHUB",
      snapshots: { none: { day: utcDay(now) } },
    },
    select: { id: true },
    orderBy: { id: "asc" },
    take: limit,
  });
  return rows.map((r) => r.id);
}

export type SoftwareStatsOutcome =
  "recorded" | "already_today" | "not_github" | "not_found";

/** Reads one entry's repository on GitHub and records today's counts. */
export async function recordSoftwareStats(
  db: PrismaClient,
  reader: GitHubReader,
  softwareId: string,
  now = new Date(),
): Promise<SoftwareStatsOutcome> {
  const entry = await db.software.findUnique({
    where: { id: softwareId },
    select: { sourceUrl: true, repoCreatedAt: true },
  });
  const match = entry && GITHUB_REPO.exec(entry.sourceUrl);
  if (!entry || !match) return "not_github";
  const day = utcDay(now);
  const done = await db.softwareSnapshot.findUnique({
    where: { softwareId_day: { softwareId, day } },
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
    await db.softwareSnapshot.upsert({
      where: { softwareId_day: { softwareId, day } },
      create: {
        softwareId,
        day,
        stars: info.stars,
        pushedAt: info.pushedAt ? new Date(info.pushedAt) : null,
      },
      update: {},
    });
  }
  if (!entry.repoCreatedAt && info.createdAt) {
    await db.software.update({
      where: { id: softwareId },
      data: { repoCreatedAt: new Date(info.createdAt) },
    });
  }
  return "recorded";
}

/** The snapshots the stars gained need: the last 14 days. */
export async function recentSoftwareSnapshots(db: PrismaClient, now: Date) {
  const rows = await db.softwareSnapshot.findMany({
    where: { day: { gte: new Date(utcDay(now).getTime() - 14 * DAY_MS) } },
    select: { softwareId: true, day: true, stars: true },
  });
  // In the shape starGains reads (src/lib/robots/repo-stats.ts).
  return rows.map((r) => ({
    robotId: r.softwareId,
    day: r.day,
    stars: r.stars,
  }));
}
