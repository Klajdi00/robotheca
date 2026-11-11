import { MIN_SHOWN } from "./rules";

// The Rankings page's rules (track A, B13, the owner's yes of 2026-11-08).
// "Most wanted to build" ranks robots by their "I'd build this" marks. It
// starts only once enough people have used the button; before that the
// page says so, and never shows a list in some other order dressed as a
// ranking. A robot appears with a count of three or more, never below (a
// number never points at one person). Pure: the page and the tests read it.

/** The ranking starts once this many robots have MIN_SHOWN marks each. */
export const START_ROBOTS = 10;
/** Robots shown in each list. */
export const LIST_SIZE = 10;
/** "The last 30 days". */
export const WINDOW_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

export const windowStart = (now: Date) =>
  new Date(now.getTime() - WINDOW_DAYS * DAY);

/** The first instant of `now`'s month, in UTC. */
export const monthStartOf = (now: Date) =>
  new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

export interface ListedRobot {
  id: string;
  slug: string;
  name: string;
  category: string;
  createdAt: Date;
}

export interface Ranked extends ListedRobot {
  /** People who marked it, in the list's own period. */
  count: number;
}

/** Whether enough robots have enough marks for a ranking to mean something. */
export function rankingOpen(allTime: Map<string, number>): boolean {
  let enough = 0;
  for (const count of allTime.values()) if (count >= MIN_SHOWN) enough++;
  return enough >= START_ROBOTS;
}

/**
 * The robots with the most marks, the most first; ties by name (never the
 * database's order). Only listed robots, and only counts of MIN_SHOWN or
 * more.
 */
export function ranked(
  counts: Map<string, number>,
  robots: ListedRobot[],
  size = LIST_SIZE,
): Ranked[] {
  return robots
    .map((robot) => ({ ...robot, count: counts.get(robot.id) ?? 0 }))
    .filter((robot) => robot.count >= MIN_SHOWN)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "en"))
    .slice(0, size);
}

/** Robots added in `now`'s month, the newest first; ties by name. */
export function addedThisMonth(
  robots: ListedRobot[],
  now: Date,
): ListedRobot[] {
  const from = monthStartOf(now);
  return robots
    .filter((robot) => robot.createdAt >= from && robot.createdAt <= now)
    .sort(
      (a, b) =>
        b.createdAt.getTime() - a.createdAt.getTime() ||
        a.name.localeCompare(b.name, "en"),
    );
}

/** "12 people", "3 people". */
export const peopleWords = (count: number) =>
  `${count.toLocaleString("en")} people`;
