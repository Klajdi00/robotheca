import { CATEGORIES } from "@/lib/robot-yaml";
import type { SoftwareSummary } from "@/lib/software/public";
import { categoryScope } from "./collections";
import {
  byBuildability,
  CATEGORY_PLURALS,
  isReadyToBuild,
  type RobotSummary,
} from "./explore";

// What the home page shows (the redesign's step 3, docs/REDESIGN_PLAN.md,
// from docs/design/Robotheca Home.dc.html): six robot photos beside the
// headline, the "Ready to build" cards, one line per type, the trending and
// new lists, from real data only. A quality floor (the owner, 2026-10-15):
// every robot shown here is scored HOME_FLOOR or more (never one not scored
// yet), except "Ready to build", which has its own rule.

/** Every home section: a buildability of this much or more. */
export const HOME_FLOOR = 50;
/** The photos beside the headline. */
export const HOME_PHOTOS = 6;
/** "Ready to build" cards: two rows of 5 on a wide screen (fewer when narrower). */
export const READY_SHOWN = 10;
/** The trending and new lists. */
export const LIST_SIZE = 5;
/** A dated list shows from this many items; otherwise it is left out. */
export const DATED_LIST_MIN = 3;
/** "New this week", "Trending this week" (2026-10-16). */
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Scored HOME_FLOOR or more (a robot not scored yet is not). */
export const aboveFloor = (r: RobotSummary) =>
  r.buildability !== null && r.buildability >= HOME_FLOOR;

/** One line of a mixed list: a robot, or a software entry or AI model. */
export type HomeItem =
  | { kind: "robot"; robot: RobotSummary }
  | { kind: "software"; entry: SoftwareSummary };

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "en");

/**
 * The six photos: the admin's featured robot first (the owner,
 * 2026-10-28), then robots with a photo Robotheca may show, "Ready to
 * build" and the best documented first, one of each type before a second
 * of any, so the six show the range of the catalogue.
 */
export function heroRobots(
  robots: RobotSummary[],
  featuredSlug: string | null = null,
): RobotSummary[] {
  const featured = featuredSlug
    ? robots.find((r) => r.slug === featuredSlug)
    : undefined;
  const others = robots
    .filter((r) => r.image !== null && aboveFloor(r) && r !== featured)
    .sort(byBuildability);
  const picked: RobotSummary[] = featured ? [featured] : [];
  const types = new Set(picked.map((r) => r.category));
  for (const r of others) {
    if (picked.length >= HOME_PHOTOS) break;
    if (types.has(r.category)) continue;
    picked.push(r);
    types.add(r.category);
  }
  for (const r of others) {
    if (picked.length >= HOME_PHOTOS) break;
    if (!picked.includes(r)) picked.push(r);
  }
  return picked;
}

/** "Ready to build": the best documented first. */
export function readyRobots(robots: RobotSummary[]): RobotSummary[] {
  return robots.filter(isReadyToBuild).sort(byBuildability);
}

export interface TypeTile {
  href: string;
  label: string;
  /** Every robot of the type, as its page lists them. */
  count: number;
  /** The best documented robot of the type with a photo Robotheca may show. */
  image: RobotSummary["image"];
}

/** One line per type with robots, the largest first. */
export function typeTiles(robots: RobotSummary[]): TypeTile[] {
  return CATEGORIES.map((category) => {
    const all = robots.filter((r) => r.category === category);
    const pictured = all
      .filter((r) => r.image !== null && aboveFloor(r))
      .sort(byBuildability)[0];
    return {
      href: categoryScope(category).path,
      label: CATEGORY_PLURALS[category],
      count: all.length,
      image: pictured?.image ?? null,
    };
  })
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "en"));
}

/**
 * Robots and software in turn, each kind in its own order, so neither
 * crowds the other out (the owner, 2026-10-16); none when there are fewer
 * than DATED_LIST_MIN.
 */
function inTurn(
  robots: RobotSummary[],
  software: SoftwareSummary[],
): HomeItem[] {
  if (robots.length + software.length < DATED_LIST_MIN) return [];
  const items: HomeItem[] = [];
  let r = 0;
  let s = 0;
  while (
    items.length < LIST_SIZE &&
    (r < robots.length || s < software.length)
  ) {
    const robotTurn = items.length % 2 === 0;
    if (r < robots.length && (robotTurn || s >= software.length)) {
      items.push({ kind: "robot", robot: robots[r++] });
    } else {
      items.push({ kind: "software", entry: software[s++] });
    }
  }
  return items;
}

export interface HomeList {
  id: "trending" | "new";
  title: string;
  /** What the list holds, from real data (shown under it). */
  note: string;
  items: HomeItem[];
}

/**
 * "Trending this week" (the most new GitHub stars over 7 days, no count
 * shown) and "New this week" (added in the last 7 days), robots and
 * software in turn; without new items this week, the latest robots added
 * ("New on Robotheca"). A list with too few items is left out.
 */
export function homeLists(
  robots: RobotSummary[],
  now = new Date(),
  software: SoftwareSummary[] = [],
): HomeList[] {
  const good = robots.filter(aboveFloor);
  const recent = (date: Date | null | undefined) =>
    !!date && now.getTime() - date.getTime() <= WEEK_MS;
  const newer = (a: Date | null | undefined, b: Date | null | undefined) =>
    (b?.getTime() ?? 0) - (a?.getTime() ?? 0);
  const byGain = (
    a: { starsThisWeek?: number | null; name: string },
    b: { starsThisWeek?: number | null; name: string },
  ) => (b.starsThisWeek ?? 0) - (a.starsThisWeek ?? 0) || byName(a, b);
  const newestFirst = (a: RobotSummary, b: RobotSummary) =>
    newer(a.createdAt, b.createdAt) || byName(a, b);

  const trending = inTurn(
    good.filter((r) => (r.starsThisWeek ?? 0) > 0).sort(byGain),
    software.filter((e) => (e.starsThisWeek ?? 0) > 0).sort(byGain),
  );
  const thisWeek = inTurn(
    good.filter((r) => recent(r.createdAt)).sort(newestFirst),
    software
      .filter((e) => recent(e.publishedAt))
      .sort((a, b) => newer(a.publishedAt, b.publishedAt) || byName(a, b)),
  );
  const lists: HomeList[] = [];
  if (trending.length > 0) {
    lists.push({
      id: "trending",
      title: "Trending this week",
      note: `The most new stars on GitHub over the last 7 days, robots and software in turn (robots with a buildability of ${HOME_FLOOR} or more).`,
      items: trending,
    });
  }
  if (thisWeek.length > 0) {
    lists.push({
      id: "new",
      title: "New this week",
      note: `Robots and software added to Robotheca in the last 7 days (robots with a buildability of ${HOME_FLOOR} or more).`,
      items: thisWeek,
    });
  } else {
    const latest = [...good].sort(newestFirst).slice(0, LIST_SIZE);
    if (latest.length > 0) {
      lists.push({
        id: "new",
        title: "New on Robotheca",
        note: `The latest robots added, with a buildability of ${HOME_FLOOR} or more.`,
        items: latest.map((robot) => ({ kind: "robot", robot })),
      });
    }
  }
  return lists;
}

/**
 * The robot with the lowest known cost (in euros, at the day's rate), for
 * "From €X for … to full humanoids": a figure for the whole robot, never
 * a range or an "under" bound.
 */
export function cheapestRobot(robots: RobotSummary[]): RobotSummary | null {
  return (
    robots
      .filter(
        (r) =>
          aboveFloor(r) &&
          r.cost !== null &&
          r.costEur !== null &&
          !r.cost.under &&
          !r.cost.partial &&
          (r.cost.min === undefined || r.cost.min === r.cost.amount),
      )
      .sort((a, b) => a.costEur! - b.costEur! || byName(a, b))[0] ?? null
  );
}
