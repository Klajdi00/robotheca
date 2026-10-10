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
  /** The buildability score (Phase 9); null: not measured yet. */
  buildability: number | null;
  /** An idea or a project in progress: never "Ready to build". */
  unfinished: boolean;
}

export const SORTS = {
  name: "Name",
  newest: "Newest",
  "cost-asc": "Cost: low to high",
  "cost-desc": "Cost: high to low",
  buildability: "Most buildable",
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
  /** How many pages of PAGE_SIZE robots are shown ("Show more"). */
  page: number;
}

/** Robots shown at a time; "Show more" adds as many. */
export const PAGE_SIZE = 24;
const MAX_PAGES = 100;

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
    page: Math.min(
      MAX_PAGES,
      Math.max(1, Math.floor(Number(first(params.page))) || 1),
    ),
  };
}

/** The Explore address of a query (defaults left out, as the form sends them). */
export function exploreHref(query: ExploreQuery): string {
  const p = new URLSearchParams();
  if (query.q) p.set("q", query.q);
  for (const c of query.categories) p.append("category", c);
  for (const l of query.levels) p.append("level", l);
  if (query.printable) p.set("printable", "1");
  if (query.urdf) p.set("urdf", "1");
  if (query.commercial) p.set("commercial", "1");
  if (query.open) p.set("open", "1");
  if (query.english) p.set("english", "1");
  if (query.finished) p.set("finished", "1");
  if (query.maxEur !== null) {
    p.set("max", String(query.maxEur));
    if (query.includeUnpriced) p.set("unpriced", "1");
  }
  if (query.sort !== "name") p.set("sort", query.sort);
  if (query.page > 1) p.set("page", String(query.page));
  const search = p.toString();
  return search ? `/explore?${search}` : "/explore";
}

export interface ActiveFilter {
  label: string;
  /** Explore without this filter (back to the first page). */
  href: string;
}

/** The filters in use, each with the address that removes it. */
export function activeFilters(query: ExploreQuery): ActiveFilter[] {
  const base = { ...query, page: 1 };
  const out: ActiveFilter[] = [];
  const add = (label: string, without: Partial<ExploreQuery>) =>
    out.push({ label, href: exploreHref({ ...base, ...without }) });
  if (query.q) add(`“${query.q}”`, { q: "" });
  for (const c of query.categories) {
    add(CATEGORY_LABELS[c], {
      categories: query.categories.filter((x) => x !== c),
    });
  }
  for (const l of query.levels) {
    add(LEVEL_LABELS[l], { levels: query.levels.filter((x) => x !== l) });
  }
  if (query.maxEur !== null) {
    add(
      `Up to €${query.maxEur}${query.includeUnpriced ? ", and without a price" : ""}`,
      { maxEur: null, includeUnpriced: false },
    );
  }
  if (query.printable) add("3D printable", { printable: false });
  if (query.urdf) add("Has a 3D model", { urdf: false });
  if (query.commercial) add("Commercial use allowed", { commercial: false });
  if (query.open) add("Open-source license", { open: false });
  if (query.english) add("Guide in English", { english: false });
  if (query.finished) add("Finished robots only", { finished: false });
  return out;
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
    case "buildability":
      // Robots not measured yet come last.
      sorted.sort(
        (a, b) =>
          (b.buildability ?? -1) - (a.buildability ?? -1) || byName(a, b),
      );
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
  module: "Part or module",
};
