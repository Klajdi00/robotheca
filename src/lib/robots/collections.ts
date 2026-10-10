import { CATEGORIES, type RobotCategory } from "@/lib/robot-yaml";
import {
  CATEGORY_PLURALS,
  CATEGORY_SLUGS,
  displayParams,
  exploreHref,
  filterKey,
  NO_FILTERS,
  type ExploreQuery,
} from "./explore";

// Category pages (/explore/<type>) and collections (/collections/<name>):
// saved filters with their own address, title and introduction, indexable
// by search engines (docs/CATALOGUE_REDESIGN.md, decisions of 2026-10-11).
// Every other combination of filters lives on /explore and is not indexed.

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
}

const CATEGORY_TEXT: Record<RobotCategory, string> = {
  arm: "Robot arms, from desk arms for learning to arms for robot learning and research.",
  rover: "Robots on wheels: rovers, mobile bases and robots that carry an arm.",
  humanoid: "Robots with a human shape.",
  quadruped: "Robots that walk on four legs.",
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

const LIST: Array<Omit<Collection, "path">> = [
  {
    name: "ready-to-build",
    short: "Ready to build",
    title: "Ready to build",
    description:
      "Robots with a buildability of 80 or more, a license and a finished design: the most complete documentation on Robotheca.",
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
  {
    name: "from-china",
    short: "From China",
    title: "Robots from China",
    description:
      "Robots published from China: on a platform based there, such as Gitee, or by an organisation that states a location in China. Robotheca never guesses where a person lives: robots by individuals are listed only when their origin is known.",
    filters: { origins: ["CN"] },
  },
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
  path: `/collections/${c.name}`,
}));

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
