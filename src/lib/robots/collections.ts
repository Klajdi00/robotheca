import type { Metadata } from "next";
import { CATEGORIES, DIFFICULTIES, type RobotCategory } from "@/lib/robot-yaml";
import { AI_LABEL } from "./ai";
import {
  CATEGORY_PLURALS,
  CATEGORY_SLUGS,
  DEFAULT_SORT,
  displayParams,
  exploreHref,
  filterKey,
  LEVEL_LABELS,
  matches,
  NO_FILTERS,
  PAGE_SIZE,
  type ExploreQuery,
  type RobotSummary,
} from "./explore";
import { LANGUAGE_NAMES, type SourceLanguage } from "./guide";
import { PERSON_ORIGINS_LIVE } from "./origin-person";

// Category pages (/explore/<type>) and collections (/collections/<name>):
// saved filters with their own address, title and introduction, indexable
// by search engines (docs/CATALOGUE_REDESIGN.md, decisions of 2026-10-11).
// Every other combination of filters lives on /explore and is not indexed.

/**
 * A home row per type, and a collection by origin or by guide language,
 * need this many robots (the owner, 2026-10-11 and 2026-10-15): no
 * near-empty row or page is linked.
 */
export const MIN_ROBOTS = 4;

export interface Scope {
  /** The page's address, e.g. "/explore/robot-arms". */
  path: string;
  title: string;
  /** One or two sentences written by Robotheca, true for every robot shown. */
  description: string;
  /** The filters the page stands for. */
  filters: Partial<ExploreQuery>;
}

export interface Collection extends Scope {
  name: string;
  /** Short name for links and chips. */
  short: string;
  /**
   * Robots it needs before it is linked anywhere (home, Explore,
   * /collections, the sitemap) and indexed. Its page always answers, with
   * the designed empty state when it has none.
   */
  min: number;
}

type Entry = Omit<Collection, "path" | "min"> & { min?: number };

/**
 * The countries origin.ts can name (KNOWN_ORIGINS), as a sentence says
 * them: China, Japan and South Korea first (the owner, 2026-10-15), then
 * by name.
 */
const COUNTRIES: Array<[code: string, name: string]> = [
  ["CN", "China"],
  ["JP", "Japan"],
  ["KR", "South Korea"],
  ["AU", "Australia"],
  ["AT", "Austria"],
  ["BE", "Belgium"],
  ["BR", "Brazil"],
  ["CA", "Canada"],
  ["HR", "Croatia"],
  ["CZ", "Czechia"],
  ["DK", "Denmark"],
  ["FI", "Finland"],
  ["FR", "France"],
  ["DE", "Germany"],
  ["GR", "Greece"],
  ["HK", "Hong Kong"],
  ["HU", "Hungary"],
  ["IN", "India"],
  ["ID", "Indonesia"],
  ["IE", "Ireland"],
  ["IL", "Israel"],
  ["IT", "Italy"],
  ["MY", "Malaysia"],
  ["MX", "Mexico"],
  ["NL", "the Netherlands"],
  ["NZ", "New Zealand"],
  ["NO", "Norway"],
  ["PL", "Poland"],
  ["PT", "Portugal"],
  ["RO", "Romania"],
  ["RU", "Russia"],
  ["SG", "Singapore"],
  ["ES", "Spain"],
  ["SE", "Sweden"],
  ["CH", "Switzerland"],
  ["TW", "Taiwan"],
  ["TH", "Thailand"],
  ["TR", "Türkiye"],
  ["UA", "Ukraine"],
  ["GB", "the United Kingdom"],
  ["US", "the United States"],
  ["VN", "Vietnam"],
];

/** "from-south-korea", "from-united-states", "from-turkiye". */
function countrySlug(name: string): string {
  return `from-${name
    .replace(/^the /, "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")}`;
}

/**
 * What a "Robots from <country>" page says of where its origins come
 * from. `people`: a person's stated location counts too (origin-person.ts;
 * the owner's words of 2026-11-11, live with the first such origins).
 */
export function originCollectionDescription(
  code: string,
  name: string,
  people: boolean = PERSON_ORIGINS_LIVE,
): string {
  const platform =
    code === "CN" ? ", or on a platform based there, such as Gitee" : "";
  return people
    ? `Robots from makers, labs and organisations based in ${name}, from the location they state themselves${platform}. Robotheca never guesses where a maker lives.`
    : `Robots published by organisations and labs based in ${name}, from the location they state${platform}. Robotheca never guesses where an individual maker lives.`;
}

/**
 * Collections by origin (the owner, 2026-10-15): an origin is known for
 * organisations and labs, from the location they state, and for platforms
 * based in one country (Gitee: China); never guessed for an individual
 * (origin.ts). Linked from MIN_ROBOTS robots.
 */
const ORIGIN_COLLECTIONS: Entry[] = COUNTRIES.map(([code, name]) => ({
  name: countrySlug(name),
  short: `From ${name}`,
  title: `Robots from ${name}`,
  description: originCollectionDescription(code, name),
  filters: { origins: [code] },
  min: MIN_ROBOTS,
}));

/**
 * Collections by guide language (the owner, 2026-10-15): robots whose
 * guide Robotheca shows machine-translated into English (a guide without
 * a license is never shown or translated). Linked from MIN_ROBOTS robots.
 */
const GUIDE_COLLECTIONS: Entry[] = (
  Object.keys(LANGUAGE_NAMES) as SourceLanguage[]
).map((language) => {
  const name = LANGUAGE_NAMES[language];
  return {
    name: `guides-in-${name.toLowerCase()}`,
    short: `Guides in ${name}`,
    title: `Guides in ${name}`,
    description: `Robots whose guide was written in ${name}, machine-translated into English by Robotheca, with a link to the original in ${name} on each robot page.`,
    filters: { guideLanguages: [language] },
    min: MIN_ROBOTS,
  };
});

const CATEGORY_TEXT: Record<RobotCategory, string> = {
  arm: "Robot arms, from desk arms for learning to arms for robot learning and research.",
  rover: "Robots on wheels: rovers, mobile bases and robots that carry an arm.",
  humanoid: "Robots with a human shape.",
  quadruped: "Robots that walk on four legs.",
  hexapod: "Robots that walk on six legs.",
  drone: "Flying robots and their flight controllers.",
  self_driving_scale: "Cars at 1:10 scale that drive themselves.",
  home: "Robots made for the home.",
  other: "Robots that fit none of the other types.",
};

export function categoryScope(category: RobotCategory): Scope {
  return {
    path: `/explore/${CATEGORY_SLUGS[category]}`,
    title: CATEGORY_PLURALS[category],
    description: CATEGORY_TEXT[category],
    filters: { categories: [category] },
  };
}

const LIST: Entry[] = [
  {
    name: "ready-to-build",
    short: "Ready to build",
    title: "Ready to build",
    description:
      "Robots with a buildability of 80 or more, a license, a finished design, a known cost and a real photo of one built: the most complete documentation on Robotheca.",
    filters: { build: ["ready"] },
  },
  {
    name: "beginner",
    short: "Beginner",
    title: "Robots for beginners",
    description: "Robots marked as suitable for a first build.",
    filters: { levels: ["beginner"] },
  },
  {
    name: "under-200",
    short: "Under €200",
    title: "Robots under €200",
    description:
      "Robots whose stated cost is €200 or less. Other currencies are compared at the ECB reference rate; robots without a stated cost are not included.",
    filters: { maxEur: 200 },
  },
  {
    name: "3d-printable",
    short: "3D printable",
    title: "3D-printable robots",
    description: "Robots whose build needs a 3D printer for their parts.",
    filters: { printable: true },
  },
  {
    name: "with-3d-model",
    short: "Has a 3D model",
    title: "Robots with a 3D model",
    description: "Robots whose repository includes a URDF model of the robot.",
    filters: { urdf: true },
  },
  {
    name: "commercial-use",
    short: "Commercial use allowed",
    title: "Robots you may use commercially",
    description: "Robots whose licenses allow commercial use.",
    filters: { commercial: true },
  },
  {
    name: "guide-in-english",
    short: "Guide in English",
    title: "Robots with a guide in English",
    description:
      "Robots whose guide reads in English, as written or translated by Robotheca.",
    filters: { english: true },
  },
  ...GUIDE_COLLECTIONS,
  {
    // Public beta step 3b (approved 2026-10-11, built 2026-10-14): the
    // label is worked out from the repository (src/lib/robots/ai.ts).
    name: "works-with-ai",
    short: "Works with AI",
    title: "Robots that work with AI",
    description:
      "Robots whose repository shows they work with AI: they run LeRobot, ship a trained model, use AI code for vision, voice or a language model, or Robotheca's notes on their documents say so. Each robot's page shows the proof, linked to its files.",
    filters: { labels: [AI_LABEL] },
  },
  {
    // The owner, 2026-11-05: the board read from the parts list, or
    // confirmed by a person from the README (src/lib/robots/sensors.ts).
    name: "runs-on-nvidia-jetson",
    short: "Runs on NVIDIA Jetson",
    title: "Robots that run on NVIDIA Jetson",
    description:
      "Robots whose parts list names an NVIDIA Jetson board, or whose README does and a person checked it. Each robot's page names the board in its parts list or guide.",
    filters: { sensors: ["nvidia_jetson"] },
  },
  ...ORIGIN_COLLECTIONS,
  {
    name: "competition-robots",
    short: "Competition robots",
    title: "Competition robots",
    description: "Robots built for a robotics competition.",
    filters: { labels: ["competition"] },
  },
  {
    name: "work-in-progress",
    short: "Work in progress",
    title: "Robots in progress",
    description:
      "Projects their creators are still working on: worth following, not yet ready to rebuild.",
    filters: { labels: ["work_in_progress"] },
  },
];

/** The collections, in the order of the home page band. */
export const COLLECTIONS: Collection[] = LIST.map((c) => ({
  ...c,
  min: c.min ?? 1,
  path: `/collections/${c.name}`,
}));

export function isCollection(scope: Scope): scope is Collection {
  return "min" in scope;
}

export function collectionByName(name: string): Collection | null {
  return COLLECTIONS.find((c) => c.name === name) ?? null;
}

/** Every page with its own address. */
export function allScopes(): Scope[] {
  return [...CATEGORIES.map(categoryScope), ...COLLECTIONS];
}

/** The query a scope stands for, without sort, view or page. */
export function scopeQuery(scope: Scope): ExploreQuery {
  return { ...NO_FILTERS, ...scope.filters };
}

/** The category or collection whose filters are exactly these; null if none. */
export function scopeOf(query: ExploreQuery): Scope | null {
  const key = filterKey(query);
  if (key === "") return null;
  return allScopes().find((s) => filterKey(scopeQuery(s)) === key) ?? null;
}

/**
 * The address of a query: its category or collection page when the filters
 * are exactly one (one address per page), Explore otherwise.
 */
export function catalogueHref(query: ExploreQuery): string {
  const scope = scopeOf(query);
  if (!scope) return exploreHref(query);
  const search = displayParams(query).toString();
  return search ? `${scope.path}?${search}` : scope.path;
}

export interface ScopeLink {
  href: string;
  label: string;
  /** Real number of robots behind the link. */
  count: number;
}

const countOf = (robots: RobotSummary[], query: ExploreQuery) =>
  robots.filter((r) => matches(r, query)).length;

/** Category pages with robots, the largest first. */
export function typeLinks(robots: RobotSummary[]): ScopeLink[] {
  return CATEGORIES.map((c) => ({
    href: categoryScope(c).path,
    label: CATEGORY_PLURALS[c],
    count: robots.filter((r) => r.category === c).length,
  }))
    .filter((l) => l.count > 0)
    .sort((a, b) => b.count - a.count);
}

/** Whether a collection has enough robots to be linked and indexed. */
export function isListed(collection: Collection, count: number): boolean {
  return count >= collection.min;
}

/**
 * The collections linked anywhere (home, Explore, /collections, the
 * sitemap): those with their minimum of robots, with their real counts.
 */
export function listedCollections(
  robots: RobotSummary[],
): Array<{ collection: Collection; count: number }> {
  return COLLECTIONS.map((collection) => ({
    collection,
    count: countOf(robots, scopeQuery(collection)),
  })).filter(({ collection, count }) => isListed(collection, count));
}

/** Links to the listed collections, with their real counts. */
export function collectionLinks(robots: RobotSummary[]): ScopeLink[] {
  return listedCollections(robots).map(({ collection, count }) => ({
    href: collection.path,
    label: collection.short,
    count,
  }));
}

/**
 * Quick links that narrow a page down (a category: by level, Ready to
 * build, budget, photo; a collection: by type). Only links that leave
 * some robots and remove others.
 */
export function narrowLinks(
  robots: RobotSummary[],
  base: ExploreQuery,
): ScopeLink[] {
  const variants: Array<[string, Partial<ExploreQuery>]> =
    base.categories.length > 0
      ? [
          ...DIFFICULTIES.map((l): [string, Partial<ExploreQuery>] => [
            LEVEL_LABELS[l],
            { levels: [l] },
          ]),
          ["Ready to build", { build: ["ready"] }],
          ["Under €200", { maxEur: 200 }],
          ["Has a photo", { photo: true }],
        ]
      : CATEGORIES.map((c) => [CATEGORY_PLURALS[c], { categories: [c] }]);
  const total = countOf(robots, base);
  return variants
    .map(([label, extra]) => {
      const query = { ...base, ...extra, page: 1 };
      return {
        href: catalogueHref(query),
        label,
        count: countOf(robots, query),
      };
    })
    .filter((l) => l.count > 0 && l.count < total);
}

/**
 * Title, canonical address and indexing of a catalogue page: category and
 * collection pages (and Explore without filters) are indexed, page 2 and
 * later with their own address; sorted, list-view and filtered addresses
 * are not ("noindex, follow"), with a canonical to the closest page, nor
 * is a collection below its minimum of robots (linked nowhere).
 */
export function catalogueMetadata({
  query,
  scope,
  title,
  description,
  total,
}: {
  query: ExploreQuery;
  /** The page's category or collection; null on Explore. */
  scope: Scope | null;
  title: string;
  description: string;
  /** Robots matching the query (for the last page). */
  total: number;
}): Metadata {
  const path = scope?.path ?? "/explore";
  const clean = scope
    ? filterKey(query) === filterKey(scopeQuery(scope))
    : filterKey(query) === "";
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const indexed =
    clean &&
    (!scope || !isCollection(scope) || isListed(scope, total)) &&
    query.sort === DEFAULT_SORT &&
    query.view === "grid" &&
    query.page <= pages;
  const closest =
    scope?.path ??
    (query.categories.length === 1
      ? categoryScope(query.categories[0]).path
      : "/explore");
  return {
    title: query.page > 1 ? `${title}, page ${query.page}` : title,
    description,
    alternates: {
      canonical:
        indexed && query.page > 1 ? `${path}?page=${query.page}` : closest,
    },
    ...(!indexed && { robots: { index: false, follow: true } }),
  };
}
