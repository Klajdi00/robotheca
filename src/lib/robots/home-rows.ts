import { CATEGORIES, DIFFICULTIES } from "@/lib/robot-yaml";
import {
  catalogueHref,
  categoryScope,
  collectionByName,
  MIN_ROBOTS,
  scopeQuery,
} from "./collections";
import {
  byBuildability,
  CATEGORY_PLURALS,
  exploreRobots,
  NO_FILTERS,
  type ExploreQuery,
  type RobotSummary,
} from "./explore";

// The home page's rows (docs/CATALOGUE_REDESIGN.md, decisions 2 and 3 of
// 2026-10-11): themed rows, then one row per type with enough robots.
// Each row shows at most ROW_SIZE robots and links to all of them.
// A quality floor (the owner, 2026-10-15): Featured keeps its own rule (a
// photo and FEATURED_MIN); every other row holds only robots scored
// HOME_FLOOR or more (never one not scored yet). "See all" still leads to
// every robot of the row's list.

export const ROW_SIZE = 8;
/** Featured: a photo and a buildability of this much or more. */
export const FEATURED_MIN = 70;
/** Every other home row: a buildability of this much or more. */
export const HOME_FLOOR = 50;
/** A type gets its own row from this many robots at or above the floor. */
export const TYPE_ROW_MIN = MIN_ROBOTS;
const BUDGET_EUR = 200;

/** Scored HOME_FLOOR or more (a robot not scored yet is not). */
export const aboveFloor = (r: RobotSummary) =>
  r.buildability !== null && r.buildability >= HOME_FLOOR;

export interface HomeRow {
  id: string;
  title: string;
  /** What the row holds, from real data. */
  note: string;
  /** "See all": the page with every robot of the row; none when the row is all. */
  href?: string;
  robots: RobotSummary[];
}

/** "New this week", "Trending this week", "Just open-sourced" (2026-10-16). */
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
/** A repository created this recently is "just open-sourced" (6 months). */
export const OPEN_SOURCED_MS = 183 * 24 * 60 * 60 * 1000;
/** A dated row shows from this many robots; otherwise it is left out. */
export const DATED_ROW_MIN = 3;

const query = (q: Partial<ExploreQuery>): ExploreQuery => ({
  ...NO_FILTERS,
  ...q,
});

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

/**
 * The themed rows; a robot shows in only one of the rows before "Beginner
 * picks". The dated rows (trending, new this week, just open-sourced) show
 * only with DATED_ROW_MIN robots or more.
 */
export function themedRows(
  robots: RobotSummary[],
  now = new Date(),
): HomeRow[] {
  const used = new Set<string>();
  const take = (list: RobotSummary[]) => {
    const picked = list.filter((r) => !used.has(r.slug)).slice(0, ROW_SIZE);
    for (const r of picked) used.add(r.slug);
    return picked;
  };
  /** A dated row's robots: enough of them, or none (the row is left out). */
  const takeDated = (list: RobotSummary[]) =>
    list.filter((r) => !used.has(r.slug)).length >= DATED_ROW_MIN
      ? take(list)
      : [];
  const good = robots.filter(aboveFloor);
  const withPhoto = good.filter((r) => r.image !== null);
  const byName = (a: RobotSummary, b: RobotSummary) =>
    a.name.localeCompare(b.name, "en");

  const featured = take(
    withPhoto
      .filter((r) => (r.buildability ?? 0) >= FEATURED_MIN)
      .sort(byBuildability),
  );
  const trending = takeDated(
    withPhoto
      .filter((r) => (r.starsThisWeek ?? 0) > 0)
      .sort(
        (a, b) =>
          (b.starsThisWeek ?? 0) - (a.starsThisWeek ?? 0) || byName(a, b),
      ),
  );
  const newestFirst = (a: RobotSummary, b: RobotSummary) =>
    b.createdAt.getTime() - a.createdAt.getTime() || byName(a, b);
  const thisWeek = takeDated(
    withPhoto
      .filter((r) => now.getTime() - r.createdAt.getTime() <= WEEK_MS)
      .sort(newestFirst),
  );
  const openSourced = takeDated(
    withPhoto
      .filter(
        (r) =>
          r.repoCreatedAt &&
          now.getTime() - r.repoCreatedAt.getTime() <= OPEN_SOURCED_MS,
      )
      .sort(
        (a, b) =>
          b.repoCreatedAt!.getTime() - a.repoCreatedAt!.getTime() ||
          byName(a, b),
      ),
  );
  // Without "New this week", the latest robots added, after the dated rows
  // have taken theirs.
  const newest =
    thisWeek.length > 0 ? thisWeek : take([...withPhoto].sort(newestFirst));
  const level = (r: RobotSummary) => DIFFICULTIES.indexOf(r.difficulty);
  const easiest = take(
    withPhoto
      .filter((r) => r.difficulty !== "advanced")
      .sort((a, b) => level(a) - level(b) || byBuildability(a, b)),
  );

  const beginner = collectionByName("beginner")!;
  const beginners = exploreRobots(good, scopeQuery(beginner));
  const cheap = collectionByName("under-200")!;
  const underBudget = exploreRobots(good, {
    ...scopeQuery(cheap),
    sort: "cost-asc",
  });

  return [
    {
      id: "featured",
      title: "Featured",
      note: `Well documented, with a photo: buildability ${FEATURED_MIN} or more`,
      href: catalogueHref(query({ photo: true })),
      robots: featured,
    },
    {
      id: "trending",
      title: "Trending this week",
      note: `The most new stars on GitHub over the last 7 days, among robots with a photo and a buildability of ${HOME_FLOOR} or more`,
      robots: trending,
    },
    thisWeek.length > 0
      ? {
          id: "new",
          title: "New this week",
          note: `Added to Robotheca in the last 7 days, with a photo and a buildability of ${HOME_FLOOR} or more`,
          href: catalogueHref(query({ sort: "newest" })),
          robots: newest,
        }
      : {
          id: "new",
          title: "New on Robotheca",
          note: `The latest robots added, with a photo and a buildability of ${HOME_FLOOR} or more`,
          href: catalogueHref(query({ sort: "newest" })),
          robots: newest,
        },
    {
      id: "open-sourced",
      title: "Just open-sourced",
      note: `Repositories first published on GitHub in the last 6 months, with a photo and a buildability of ${HOME_FLOOR} or more`,
      robots: openSourced,
    },
    {
      id: "easiest",
      title: "Easiest to build",
      note: `Beginner, then intermediate robots with a buildability of ${HOME_FLOOR} or more, the best documented first`,
      href: catalogueHref(query({ levels: ["beginner", "intermediate"] })),
      robots: easiest,
    },
    {
      id: "beginner",
      title: "Beginner picks",
      note: `Robots marked beginner with a buildability of ${HOME_FLOOR} or more (${plural(beginners.length, "robot", "robots")} so far)`,
      href: beginner.path,
      robots: beginners.slice(0, ROW_SIZE),
    },
    {
      id: "under-200",
      title: `Under €${BUDGET_EUR}`,
      note: `Stated cost of €${BUDGET_EUR} or less and a buildability of ${HOME_FLOOR} or more, cheapest first`,
      href: cheap.path,
      robots: underBudget.slice(0, ROW_SIZE),
    },
  ].filter((row) => row.robots.length > 0);
}

/**
 * One row per type with TYPE_ROW_MIN robots or more at or above the floor,
 * the largest type first. The note counts every robot of the type: "See
 * all" leads to its page.
 */
export function typeRows(robots: RobotSummary[]): HomeRow[] {
  return CATEGORIES.map((category) => {
    const all = robots.filter((r) => r.category === category);
    return { category, all, good: all.filter(aboveFloor) };
  })
    .filter((t) => t.good.length >= TYPE_ROW_MIN)
    .sort(
      (a, b) =>
        b.all.length - a.all.length ||
        CATEGORY_PLURALS[a.category].localeCompare(
          CATEGORY_PLURALS[b.category],
          "en",
        ),
    )
    .map(({ category, all, good }) => ({
      id: `type-${category}`,
      title: CATEGORY_PLURALS[category],
      note: `${plural(all.length, "robot", "robots")}; shown here: buildability ${HOME_FLOOR} or more`,
      href: categoryScope(category).path,
      // Photos first, then the best documented.
      robots: [...good]
        .sort(
          (a, b) =>
            Number(b.image !== null) - Number(a.image !== null) ||
            byBuildability(a, b),
        )
        .slice(0, ROW_SIZE),
    }));
}
