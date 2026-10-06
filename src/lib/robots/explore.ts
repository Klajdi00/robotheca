import {
  CATEGORIES,
  DIFFICULTIES,
  type RobotCategory,
  type RobotDifficulty,
} from "@/lib/robot-yaml";
import type { DisplayedCost } from "./cost";

// Explore: filters come from the URL (a plain GET form, works without JS).

export interface RobotSummary {
  slug: string;
  name: string;
  summary: string;
  category: RobotCategory;
  difficulty: RobotDifficulty;
  tools: string[];
  hasUrdf: boolean;
  commercialUse: "YES" | "NO" | "UNKNOWN";
  cost: DisplayedCost | null;
  /** The cost in euros, for filtering and sorting only (ECB rate). */
  costEur: number | null;
  image: { src: string; alt: string } | null;
  createdAt: Date;
  /** Editorial labels: "work_in_progress", "competition" (Phase 7). */
  labels: string[];
  /** Hardware or software license NONE: all rights reserved. */
  noLicense: boolean;
  /** Both licenses let anyone reuse the work. */
  openSource: boolean;
  /** Its guide reads in English (as written or translated); null: not known yet. */
  englishGuide: boolean | null;
}

export const SORTS = {
  name: "Name",
  newest: "Newest",
  "cost-asc": "Cost: low to high",
  "cost-desc": "Cost: high to low",
} as const;
export type Sort = keyof typeof SORTS;

export interface ExploreQuery {
  q: string;
  categories: RobotCategory[];
  levels: RobotDifficulty[];
  printable: boolean;
  commercial: boolean;
  urdf: boolean;
  /** Hide robots marked "Work in progress". */
  finished: boolean;
  /** Only robots whose guide reads in English. */
  english: boolean;
  /** Only robots whose licenses let anyone reuse the work. */
  open: boolean;
  /** Maximum budget in euros. */
  maxEur: number | null;
  /** With a budget: also show robots without a known cost, at the end. */
  includeUnpriced: boolean;
  sort: Sort;
}

type Params = Record<string, string | string[] | undefined>;

const list = (value: string | string[] | undefined) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

const first = (value: string | string[] | undefined) => list(value)[0] ?? "";

export function parseExploreQuery(params: Params): ExploreQuery {
  const max = Number(first(params.max));
  const sort = first(params.sort);
  return {
    q: first(params.q).trim().slice(0, 100),
    categories: list(params.category).filter((c): c is RobotCategory =>
      (CATEGORIES as readonly string[]).includes(c),
    ),
    levels: list(params.level).filter((l): l is RobotDifficulty =>
      (DIFFICULTIES as readonly string[]).includes(l),
    ),
    printable: first(params.printable) === "1",
    commercial: first(params.commercial) === "1",
    urdf: first(params.urdf) === "1",
    finished: first(params.finished) === "1",
    english: first(params.english) === "1",
    open: first(params.open) === "1",
    maxEur:
      first(params.max) !== "" && Number.isFinite(max) && max > 0 ? max : null,
    includeUnpriced: first(params.unpriced) === "1",
    sort: sort in SORTS ? (sort as Sort) : "name",
  };
}

export function isFiltered(query: ExploreQuery): boolean {
  return (
    query.q !== "" ||
    query.categories.length > 0 ||
    query.levels.length > 0 ||
    query.printable ||
    query.commercial ||
    query.urdf ||
    query.finished ||
    query.english ||
    query.open ||
    query.maxEur !== null
  );
}

const byName = (a: RobotSummary, b: RobotSummary) =>
  a.name.localeCompare(b.name, "en");

/** Robots without a known cost always come last when sorting by cost. */
function byCost(direction: 1 | -1) {
  return (a: RobotSummary, b: RobotSummary) => {
    if (a.costEur === null && b.costEur === null) return byName(a, b);
    if (a.costEur === null) return 1;
    if (b.costEur === null) return -1;
    return (a.costEur - b.costEur) * direction || byName(a, b);
  };
}

export function exploreRobots(
  robots: RobotSummary[],
  query: ExploreQuery,
): RobotSummary[] {
  const q = query.q.toLowerCase();
  const matches = robots.filter(
    (r) =>
      (!q ||
        r.name.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q)) &&
      (query.categories.length === 0 ||
        query.categories.includes(r.category)) &&
      (query.levels.length === 0 || query.levels.includes(r.difficulty)) &&
      (!query.printable || r.tools.some((t) => /3d printer/i.test(t))) &&
      (!query.commercial || r.commercialUse === "YES") &&
      (!query.urdf || r.hasUrdf) &&
      (!query.finished || !r.labels.includes("work_in_progress")) &&
      (!query.english || r.englishGuide === true) &&
      (!query.open || r.openSource) &&
      // A budget hides robots whose cost is unknown or has no ECB rate,
      // unless they are asked for (they then come last).
      (query.maxEur === null ||
        (r.costEur !== null
          ? r.costEur <= query.maxEur
          : query.includeUnpriced)),
  );
  const sorted = [...matches];
  switch (query.sort) {
    case "newest":
      sorted.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime() || byName(a, b),
      );
      break;
    case "cost-asc":
      sorted.sort(byCost(1));
      break;
    case "cost-desc":
      sorted.sort(byCost(-1));
      break;
    default:
      sorted.sort(byName);
  }
  if (query.maxEur !== null && query.includeUnpriced) {
    // Robots without a price after those within the budget.
    return [
      ...sorted.filter((r) => r.costEur !== null),
      ...sorted.filter((r) => r.costEur === null),
    ];
  }
  return sorted;
}

export const CATEGORY_LABELS: Record<RobotCategory, string> = {
  arm: "Robot arm",
  rover: "Wheeled",
  humanoid: "Humanoid",
  quadruped: "Quadruped",
  drone: "Drone",
  self_driving_scale: "Self-driving 1:10",
  home: "Home",
  other: "Other",
};

export const CATEGORY_PLURALS: Record<RobotCategory, string> = {
  arm: "Robot arms",
  rover: "Wheeled",
  humanoid: "Humanoids",
  quadruped: "Quadrupeds",
  drone: "Drones",
  self_driving_scale: "Self-driving 1:10",
  home: "Home robots",
  other: "Other robots",
};

export const LEVEL_LABELS: Record<RobotDifficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const LABEL_NAMES: Record<string, string> = {
  work_in_progress: "Work in progress",
  competition: "Competition robot",
};
