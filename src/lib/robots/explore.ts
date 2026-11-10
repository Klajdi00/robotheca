import {
  CATEGORIES,
  DIFFICULTIES,
  type RobotCategory,
  type RobotDifficulty,
} from "@/lib/robot-yaml";
import { scoreLabel } from "@/lib/score/buildability";
import type { VideoRef } from "@/lib/media/video-ref";
import { matchesWords, queryWords } from "@/lib/search/words";
import { AI_LABEL } from "./ai";
import type { DisplayedCost } from "./cost";
import { LANGUAGE_NAMES, type SourceLanguage } from "./guide";
import { originName } from "./origin";
import { SENSOR_TAGS, type SensorTag, sensorLabel } from "./sensors";

// Explore: filters come from the URL (a plain GET form, works without JS).

export interface RobotSummary {
  slug: string;
  /** Its repository: a robot's lasting key (its slug may move). */
  sourceRepo?: string;
  /** Who made it, lower case: the repository's owner (home photos: one each). */
  creator?: string;
  name: string;
  summary: string;
  category: RobotCategory;
  difficulty: RobotDifficulty;
  tools: string[];
  /** STL or 3MF parts in the repository (hasPrintableParts). */
  printable: boolean;
  hasUrdf: boolean;
  commercialUse: "YES" | "NO" | "UNKNOWN";
  cost: DisplayedCost | null;
  /** The cost in euros, for filtering and sorting only (ECB rate). */
  costEur: number | null;
  /** The photo; an animated GIF has its looping video (capacity fix 4). */
  /** The photo, or a 3D render labelled as one (photos.ts RENDERS). */
  image: {
    src: string;
    alt: string;
    video?: VideoRef;
    render?: boolean;
  } | null;
  createdAt: Date;
  /**
   * Editorial labels: "work_in_progress", "competition" (Phase 7), and
   * "works_with_ai" when the repository proves it (src/lib/robots/ai.ts,
   * 2026-10-14): one list, so cards, filters and chips treat them alike.
   */
  labels: string[];
  /**
   * Sensor tags shown (item 22.17): sure ones and those an admin confirmed
   * (Robot.sensorTags).
   */
  sensors: string[];
  /** Hardware or software license NONE: all rights reserved. */
  noLicense: boolean;
  /** No cost shown: no priced parts list, no figure from the creator. */
  noCost: boolean;
  /** No real photo or video of it built, only a render or none (2026-10-30). */
  noBuildPhoto: boolean;
  /** A photo exists, but its license keeps it on GitHub (2026-10-11). */
  photoWithheld: boolean;
  /**
   * Where the files are, for a robot hosted outside GitHub ("OSHWHub",
   * docs/HOSTED_ELSEWHERE.md); null on GitHub.
   */
  filesOn?: string | null;
  /** Both licenses let anyone reuse the work. */
  openSource: boolean;
  /** Its guide reads in English (as written or translated); null: not known yet. */
  englishGuide: boolean | null;
  /**
   * The language its guide was written in, when Robotheca shows it
   * machine-translated into English (2026-10-15); null otherwise: written
   * in English, not shown (no license, opted out) or not translated yet.
   */
  guideFrom: SourceLanguage | null;
  /** The buildability score (Phase 9); null: not measured yet. */
  buildability: number | null;
  /** An idea or a project in progress: never "Ready to build". */
  unfinished: boolean;
  /** Where the project was published (ISO 3166-1 alpha-2); null: unknown. */
  origin: string | null;
  /**
   * When its repository was created on GitHub (the daily repo stats job);
   * absent or null: not read yet. Orders "Just open-sourced".
   */
  repoCreatedAt?: Date | null;
  /**
   * Stars gained on GitHub over about a week (src/lib/robots/repo-stats.ts);
   * absent or null: not a week of counts yet. Orders "Trending this week",
   * never shown.
   */
  starsThisWeek?: number | null;
}

/** The first sort is the default (the owner, 2026-10-11). */
export const SORTS = {
  buildability: "Most buildable",
  newest: "Newest",
  name: "Name",
  "cost-asc": "Cost: low to high",
  "cost-desc": "Cost: high to low",
} as const;
export type Sort = keyof typeof SORTS;
export const DEFAULT_SORT: Sort = "buildability";

/** Buildability filter: the labels of docs/ARCHITECTURE.md, not raw scores. */
export const BUILD_BANDS = {
  ready: "Ready to build",
  effort: "Buildable with some effort",
} as const;
export type BuildBand = keyof typeof BUILD_BANDS;

export const VIEWS = { grid: "Grid", list: "Table" } as const;
export type View = keyof typeof VIEWS;

export interface ExploreQuery {
  q: string;
  /**
   * Search inside parts lists (item 22.19): robots with a parts-list line
   * holding every word ("STS3215"), found by findPartHits.
   */
  part: string;
  categories: RobotCategory[];
  levels: RobotDifficulty[];
  build: BuildBand[];
  /** Editorial labels (LABEL_NAMES), e.g. "competition". */
  labels: string[];
  /** Sensor tags (SENSOR_TAGS): a robot has every one asked for. */
  sensors: SensorTag[];
  /** Origins, as ISO 3166-1 alpha-2 codes. */
  origins: string[];
  /** Languages a shown guide was machine-translated from (guideFrom). */
  guideLanguages: SourceLanguage[];
  photo: boolean;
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
  view: View;
  /** The page shown, PAGE_SIZE robots each. */
  page: number;
}

/** Robots per page (decision 1, 2026-10-11: numbered pages). */
export const PAGE_SIZE = 24;
const MAX_PAGES = 100;

type Params = Record<string, string | string[] | undefined>;

const list = (value: string | string[] | undefined) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

const first = (value: string | string[] | undefined) => list(value)[0] ?? "";

const unique = <T>(values: T[]) => [...new Set(values)];

const oneOf =
  <T extends string>(allowed: readonly string[]) =>
  (value: string): value is T =>
    allowed.includes(value);

export function parseExploreQuery(params: Params): ExploreQuery {
  const max = Number(first(params.max));
  const sort = first(params.sort);
  const view = first(params.view);
  return {
    q: first(params.q).trim().slice(0, 100),
    part: first(params.part).trim().slice(0, 100),
    categories: unique(
      list(params.category).filter(oneOf<RobotCategory>(CATEGORIES)),
    ),
    levels: unique(
      list(params.level).filter(oneOf<RobotDifficulty>(DIFFICULTIES)),
    ),
    build: unique(
      list(params.build).filter(oneOf<BuildBand>(Object.keys(BUILD_BANDS))),
    ),
    labels: unique(list(params.label).filter(oneOf(Object.keys(LABEL_NAMES)))),
    sensors: unique(
      list(params.sensor).filter(
        oneOf<SensorTag>(SENSOR_TAGS.map((t) => t.value)),
      ),
    ),
    origins: unique(
      list(params.origin)
        .map((o) => o.trim().toUpperCase())
        .filter((o) => /^[A-Z]{2}$/.test(o)),
    ),
    guideLanguages: unique(
      list(params.guide).filter(
        oneOf<SourceLanguage>(Object.keys(LANGUAGE_NAMES)),
      ),
    ),
    photo: first(params.photo) === "1",
    printable: first(params.printable) === "1",
    commercial: first(params.commercial) === "1",
    urdf: first(params.urdf) === "1",
    finished: first(params.finished) === "1",
    english: first(params.english) === "1",
    open: first(params.open) === "1",
    maxEur:
      first(params.max) !== "" && Number.isFinite(max) && max > 0 ? max : null,
    includeUnpriced: first(params.unpriced) === "1",
    sort: sort in SORTS ? (sort as Sort) : DEFAULT_SORT,
    view: view in VIEWS ? (view as View) : "grid",
    page: Math.min(
      MAX_PAGES,
      Math.max(1, Math.floor(Number(first(params.page))) || 1),
    ),
  };
}

/** The filters of a query as URL parameters, in the form's order. */
export function filterParams(query: ExploreQuery): URLSearchParams {
  const p = new URLSearchParams();
  if (query.q) p.set("q", query.q);
  if (query.part) p.set("part", query.part);
  for (const c of query.categories) p.append("category", c);
  for (const l of query.levels) p.append("level", l);
  for (const b of query.build) p.append("build", b);
  for (const l of query.labels) p.append("label", l);
  for (const s of query.sensors) p.append("sensor", s);
  for (const o of query.origins) p.append("origin", o);
  for (const g of query.guideLanguages) p.append("guide", g);
  if (query.photo) p.set("photo", "1");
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
  return p;
}

/** Sort, view and page as URL parameters (defaults left out). */
export function displayParams(query: ExploreQuery): URLSearchParams {
  const p = new URLSearchParams();
  if (query.sort !== DEFAULT_SORT) p.set("sort", query.sort);
  if (query.view !== "grid") p.set("view", query.view);
  if (query.page > 1) p.set("page", String(query.page));
  return p;
}

/** Two queries with the same filters, in any order. */
export function filterKey(query: ExploreQuery): string {
  return [...filterParams(query)]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join("&");
}

const withSearch = (path: string, ...parts: URLSearchParams[]) => {
  const search = parts
    .map((p) => p.toString())
    .filter(Boolean)
    .join("&");
  return search ? `${path}?${search}` : path;
};

/** The Explore address of a query (defaults left out, as the form sends them). */
export function exploreHref(query: ExploreQuery): string {
  return withSearch("/explore", filterParams(query), displayParams(query));
}

/**
 * The address as asked for (to compare with the canonical one: a GET form
 * also sends empty fields, e.g. "max=", and its own order).
 */
export function requestHref(path: string, params: Params): string {
  const p = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    for (const v of list(value)) p.append(key, v);
  }
  return withSearch(path, p);
}

export interface ActiveFilter {
  label: string;
  /** Explore without this filter (back to the first page). */
  href: string;
}

/** The filters in use, each with the address that removes it. */
export function activeFilters(
  query: ExploreQuery,
  href: (query: ExploreQuery) => string = exploreHref,
): ActiveFilter[] {
  const base = { ...query, page: 1 };
  const out: ActiveFilter[] = [];
  const add = (label: string, without: Partial<ExploreQuery>) =>
    out.push({ label, href: href({ ...base, ...without }) });
  if (query.q) add(`“${query.q}”`, { q: "" });
  if (query.part) add(`Parts list: “${query.part}”`, { part: "" });
  for (const c of query.categories) {
    add(CATEGORY_LABELS[c], {
      categories: query.categories.filter((x) => x !== c),
    });
  }
  for (const l of query.levels) {
    add(LEVEL_LABELS[l], { levels: query.levels.filter((x) => x !== l) });
  }
  for (const b of query.build) {
    add(BUILD_BANDS[b], { build: query.build.filter((x) => x !== b) });
  }
  for (const l of query.labels) {
    add(LABEL_NAMES[l], { labels: query.labels.filter((x) => x !== l) });
  }
  for (const t of query.sensors) {
    add(sensorLabel(t), { sensors: query.sensors.filter((x) => x !== t) });
  }
  for (const o of query.origins) {
    add(`From ${originName(o)}`, {
      origins: query.origins.filter((x) => x !== o),
    });
  }
  for (const g of query.guideLanguages) {
    add(`Guide translated from ${LANGUAGE_NAMES[g]}`, {
      guideLanguages: query.guideLanguages.filter((x) => x !== g),
    });
  }
  if (query.maxEur !== null) {
    add(
      `Up to €${query.maxEur}${query.includeUnpriced ? ", and without a price" : ""}`,
      { maxEur: null, includeUnpriced: false },
    );
  }
  if (query.photo) add("Has a photo", { photo: false });
  if (query.printable) add("3D printable", { printable: false });
  if (query.urdf) add("Has a 3D model", { urdf: false });
  if (query.commercial) add("Commercial use allowed", { commercial: false });
  if (query.open) add("Open-source license", { open: false });
  if (query.english) add("Guide in English", { english: false });
  if (query.finished) add("Finished robots only", { finished: false });
  return out;
}

export function isFiltered(query: ExploreQuery): boolean {
  return filterKey(query) !== "";
}

/**
 * "Ready to build": 80 or more, licensed, finished, a known cost and a real
 * photo of it built (scoreLabel).
 */
export function isReadyToBuild(robot: RobotSummary): boolean {
  return buildBand(robot) === "ready";
}

export function buildLabel(robot: RobotSummary): string | null {
  return robot.buildability === null
    ? null
    : scoreLabel(robot.buildability, {
        noLicense: robot.noLicense,
        unfinished: robot.unfinished,
        noCost: robot.noCost,
        noBuildPhoto: robot.noBuildPhoto,
      });
}

export function buildBand(robot: RobotSummary): BuildBand | null {
  const label = buildLabel(robot);
  return label === BUILD_BANDS.ready
    ? "ready"
    : label === BUILD_BANDS.effort
      ? "effort"
      : null;
}

export const byName = (a: RobotSummary, b: RobotSummary) =>
  a.name.localeCompare(b.name, "en");

/**
 * The default order (the owner, 2026-10-11): "Ready to build" first, then
 * the buildability score, best first (not measured yet: last), then name.
 */
export const byBuildability = (a: RobotSummary, b: RobotSummary) =>
  Number(isReadyToBuild(b)) - Number(isReadyToBuild(a)) ||
  (b.buildability ?? -1) - (a.buildability ?? -1) ||
  byName(a, b);

/** Robots without a known cost always come last when sorting by cost. */
function byCost(direction: 1 | -1) {
  return (a: RobotSummary, b: RobotSummary) => {
    if (a.costEur === null && b.costEur === null) return byName(a, b);
    if (a.costEur === null) return 1;
    if (b.costEur === null) return -1;
    return (a.costEur - b.costEur) * direction || byName(a, b);
  };
}

const COMPARE: Record<Sort, (a: RobotSummary, b: RobotSummary) => number> = {
  buildability: byBuildability,
  newest: (a, b) =>
    b.createdAt.getTime() - a.createdAt.getTime() || byName(a, b),
  name: byName,
  "cost-asc": byCost(1),
  "cost-desc": byCost(-1),
};

/**
 * What a search reads of a robot: its name and summary, and the words for
 * its type, level, tools and labels ("beginner", "quadruped", "3D printer").
 */
function searchText(r: RobotSummary): string {
  return [
    r.name,
    r.summary,
    CATEGORY_LABELS[r.category],
    CATEGORY_PLURALS[r.category],
    LEVEL_LABELS[r.difficulty],
    ...r.tools,
    ...r.labels.map((l) => LABEL_NAMES[l] ?? l),
    ...r.sensors.map(sensorLabel),
  ].join(" \n ");
}

/**
 * Whether a robot passes the filters of a query (sorting aside). A parts
 * search needs its hits (findPartHits): without them nothing passes it.
 */
export function matches(
  robot: RobotSummary,
  query: ExploreQuery,
  partHits?: ReadonlyMap<string, unknown>,
): boolean {
  const words = queryWords(query.q);
  const r = robot;
  const band = buildBand(r);
  return (
    (words.length === 0 || matchesWords(searchText(r), words)) &&
    (!query.part || partHits?.has(r.slug) === true) &&
    (query.categories.length === 0 || query.categories.includes(r.category)) &&
    (query.levels.length === 0 || query.levels.includes(r.difficulty)) &&
    (query.build.length === 0 ||
      (band !== null && query.build.includes(band))) &&
    (query.labels.length === 0 ||
      query.labels.some((l) => r.labels.includes(l))) &&
    query.sensors.every((s) => r.sensors.includes(s)) &&
    (query.origins.length === 0 ||
      (r.origin !== null && query.origins.includes(r.origin))) &&
    (query.guideLanguages.length === 0 ||
      (r.guideFrom !== null && query.guideLanguages.includes(r.guideFrom))) &&
    (!query.photo || r.image !== null) &&
    (!query.printable || r.printable) &&
    (!query.commercial || r.commercialUse === "YES") &&
    (!query.urdf || r.hasUrdf) &&
    (!query.finished || !r.labels.includes("work_in_progress")) &&
    (!query.english || r.englishGuide === true) &&
    (!query.open || r.openSource) &&
    // A budget hides robots whose cost is unknown or has no ECB rate,
    // unless they are asked for (they then come last). A partial total
    // ("from €41") is only a lower bound: unknown when it is within the
    // budget, over it when it is not (missions, 2026-10-22).
    (query.maxEur === null ||
      (r.costEur === null
        ? query.includeUnpriced
        : r.costEur > query.maxEur
          ? false
          : !r.cost?.partial || query.includeUnpriced))
  );
}

/** 0: a full cost, 1: a lower bound ("from"), 2: no cost. */
function costRank(r: RobotSummary): number {
  if (r.costEur === null) return 2;
  return r.cost?.partial ? 1 : 0;
}

export function exploreRobots(
  robots: RobotSummary[],
  query: ExploreQuery,
  partHits?: ReadonlyMap<string, unknown>,
): RobotSummary[] {
  const sorted = robots
    .filter((r) => matches(r, query, partHits))
    .sort(COMPARE[query.sort]);
  if (query.maxEur !== null && query.includeUnpriced) {
    // Robots within the budget first, then those priced "from" a lower
    // amount, then those without a price (a stable sort keeps each group's
    // order).
    return sorted.sort((a, b) => costRank(a) - costRank(b));
  }
  return sorted;
}

export interface Page<T> {
  items: T[];
  /** The page asked for; it can be past the last one (an old link). */
  page: number;
  /** At least 1, even without results. */
  pages: number;
  total: number;
  /** Positions of the first and last item shown, from 1 (0 if none). */
  from: number;
  to: number;
}

/** One page of results (not every page so far: no endless scroll). */
export function paginate<T>(items: T[], page: number): Page<T> {
  const start = (page - 1) * PAGE_SIZE;
  const shown = items.slice(start, start + PAGE_SIZE);
  return {
    items: shown,
    page,
    pages: Math.max(1, Math.ceil(items.length / PAGE_SIZE)),
    total: items.length,
    from: shown.length > 0 ? start + 1 : 0,
    to: start + shown.length,
  };
}

/**
 * The page numbers a pager shows: the first, the last, and the current
 * one with its neighbours; "gap" for numbers left out (one missing number
 * is shown instead of a gap).
 */
export function pageWindow(page: number, pages: number): Array<number | "gap"> {
  const shown = [1, page - 1, page, page + 1, pages]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  const out: Array<number | "gap"> = [];
  for (const n of unique(shown)) {
    const last = out.at(-1);
    if (typeof last === "number" && n - last === 2) out.push(n - 1);
    else if (typeof last === "number" && n - last > 2) out.push("gap");
    out.push(n);
  }
  return out;
}

export const CATEGORY_LABELS: Record<RobotCategory, string> = {
  arm: "Robot arm",
  rover: "Wheeled",
  humanoid: "Humanoid",
  quadruped: "Quadruped",
  hexapod: "Hexapod",
  drone: "Drone",
  self_driving_scale: "Self-driving 1:10",
  home: "Home",
  other: "Other",
};

export const CATEGORY_PLURALS: Record<RobotCategory, string> = {
  arm: "Robot arms",
  rover: "Wheeled robots",
  humanoid: "Humanoids",
  quadruped: "Quadrupeds",
  hexapod: "Hexapods",
  drone: "Drones",
  self_driving_scale: "Self-driving 1:10",
  home: "Home robots",
  other: "Other robots",
};

/** Category pages: /explore/<slug> (decision 4, 2026-10-11). */
export const CATEGORY_SLUGS: Record<RobotCategory, string> = {
  arm: "robot-arms",
  rover: "wheeled",
  humanoid: "humanoids",
  quadruped: "quadrupeds",
  hexapod: "hexapods",
  drone: "drones",
  self_driving_scale: "self-driving",
  home: "home",
  other: "other",
};

export function categoryFromSlug(slug: string): RobotCategory | null {
  const found = CATEGORIES.find((c) => CATEGORY_SLUGS[c] === slug);
  return found ?? null;
}

export const LEVEL_LABELS: Record<RobotDifficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const LABEL_NAMES: Record<string, string> = {
  // "Work in progress" everywhere, as the robot page says (the owner,
  // 2026-10-25; cards said "In development" from 2026-10-16).
  work_in_progress: "Work in progress",
  // An archived project published by the review agent (2026-10-16).
  end_of_life: "End of life",
  competition: "Competition robot",
  module: "Part or module",
  // Worked out from the repository, never stored (2026-10-14): Explore's
  // filter is label=works_with_ai, its collection /collections/works-with-ai.
  [AI_LABEL]: "Works with AI",
};

/** The query of a page without filters: every default. */
export const NO_FILTERS: ExploreQuery = parseExploreQuery({});
