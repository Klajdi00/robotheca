import { CATEGORIES, DIFFICULTIES } from "@/lib/robot-yaml";
import {
  COLLECTIONS,
  catalogueHref,
  categoryScope,
  collectionByName,
  scopeQuery,
} from "./collections";
import {
  byBuildability,
  CATEGORY_PLURALS,
  exploreRobots,
  matches,
  NO_FILTERS,
  type ExploreQuery,
  type RobotSummary,
} from "./explore";

// The home page's rows (docs/CATALOGUE_REDESIGN.md, decisions 2 and 3 of
// 2026-10-11): themed rows, then one row per type with enough robots.
// Each row shows at most ROW_SIZE robots and links to all of them.

export const ROW_SIZE = 8;
/** A type gets its own row from this many published robots. */
export const TYPE_ROW_MIN = 4;
const BUDGET_EUR = 200;

export interface HomeRow {
  id: string;
  title: string;
  /** What the row holds, from real data. */
  note: string;
  /** "See all": the page with every robot of the row. */
  href: string;
  robots: RobotSummary[];
}

const query = (q: Partial<ExploreQuery>): ExploreQuery => ({
  ...NO_FILTERS,
  ...q,
});

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

/** The themed rows; a robot shows in only one of the first three. */
export function themedRows(robots: RobotSummary[]): HomeRow[] {
  const used = new Set<string>();
  const take = (list: RobotSummary[]) => {
    const picked = list.filter((r) => !used.has(r.slug)).slice(0, ROW_SIZE);
    for (const r of picked) used.add(r.slug);
    return picked;
  };
  const withPhoto = robots.filter((r) => r.image !== null);

  const featured = take(
    withPhoto
      .filter((r) => r.buildability !== null && r.buildability >= 70)
      .sort(byBuildability),
  );
  const newest = take(
    [...withPhoto].sort(
      (a, b) =>
        b.createdAt.getTime() - a.createdAt.getTime() ||
        a.name.localeCompare(b.name, "en"),
    ),
  );
  const level = (r: RobotSummary) => DIFFICULTIES.indexOf(r.difficulty);
  const easiest = take(
    withPhoto
      .filter((r) => r.difficulty !== "advanced")
      .sort((a, b) => level(a) - level(b) || byBuildability(a, b)),
  );

  const beginner = collectionByName("beginner")!;
  const beginners = exploreRobots(robots, scopeQuery(beginner));
  const cheap = collectionByName("under-200")!;
  const underBudget = exploreRobots(robots, {
    ...scopeQuery(cheap),
    sort: "cost-asc",
  });

  return [
    {
      id: "featured",
      title: "Featured",
      note: "Well documented, with a photo: buildability 70 or more",
      href: catalogueHref(query({ photo: true })),
      robots: featured,
    },
    {
      id: "new",
      title: "New on Robotheca",
      note: "The latest robots added, with a photo",
      href: catalogueHref(query({ sort: "newest" })),
      robots: newest,
    },
    {
      id: "easiest",
      title: "Easiest to build",
      note: "Beginner, then intermediate robots, the best documented first",
      href: catalogueHref(query({ levels: ["beginner", "intermediate"] })),
      robots: easiest,
    },
    {
      id: "beginner",
      title: "Beginner picks",
      note: `Robots marked beginner (${plural(beginners.length, "robot", "robots")} so far)`,
      href: beginner.path,
      robots: beginners.slice(0, ROW_SIZE),
    },
    {
      id: "under-200",
      title: `Under €${BUDGET_EUR}`,
      note: `Stated cost of €${BUDGET_EUR} or less, cheapest first`,
      href: cheap.path,
      robots: underBudget.slice(0, ROW_SIZE),
    },
  ].filter((row) => row.robots.length > 0);
}

/** One row per type with TYPE_ROW_MIN robots or more, the largest first. */
export function typeRows(robots: RobotSummary[]): HomeRow[] {
  return CATEGORIES.map((category) => ({
    category,
    robots: robots.filter((r) => r.category === category),
  }))
    .filter((t) => t.robots.length >= TYPE_ROW_MIN)
    .sort(
      (a, b) =>
        b.robots.length - a.robots.length ||
        CATEGORY_PLURALS[a.category].localeCompare(
          CATEGORY_PLURALS[b.category],
          "en",
        ),
    )
    .map(({ category, robots: all }) => ({
      id: `type-${category}`,
      title: CATEGORY_PLURALS[category],
      note: plural(all.length, "robot", "robots"),
      href: categoryScope(category).path,
      // Photos first, then the best documented.
      robots: [...all]
        .sort(
          (a, b) =>
            Number(b.image !== null) - Number(a.image !== null) ||
            byBuildability(a, b),
        )
        .slice(0, ROW_SIZE),
    }));
}

export interface CollectionLink {
  href: string;
  label: string;
  count: number;
}

/** Collections with at least one robot, with their real counts. */
export function collectionLinks(robots: RobotSummary[]): CollectionLink[] {
  return COLLECTIONS.map((c) => ({
    href: c.path,
    label: c.short,
    count: robots.filter((r) => matches(r, scopeQuery(c))).length,
  })).filter((c) => c.count > 0);
}
