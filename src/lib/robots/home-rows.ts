import { CATEGORIES } from "@/lib/robot-yaml";
import {
  categoryScope,
  type Collection,
  listedCollections,
  type Scope,
  scopeQuery,
  type ScopeLink,
} from "./collections";
import {
  byBuildability,
  CATEGORY_PLURALS,
  isReadyToBuild,
  matches,
  type RobotSummary,
} from "./explore";

// What the home page shows (the redesign's step 3, docs/REDESIGN_PLAN.md,
// from docs/design/Robotheca Home.dc.html): six robot photos beside the
// headline, the "Ready to build" cards, one line per type, the trending and
// new robots, the collection tiles, from real data only. A quality floor (the owner, 2026-10-15):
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

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "en");

/** Real photos before 3D renders (the owner, 2026-10-29), then the order. */
const photosFirst =
  (order: (a: RobotSummary, b: RobotSummary) => number) =>
  (a: RobotSummary, b: RobotSummary) =>
    Number(!!a.image?.render) - Number(!!b.image?.render) || order(a, b);

/**
 * The six photos: the admin's featured robot first (the owner,
 * 2026-10-28), then robots with a photo Robotheca may show, "Ready to
 * build" and the best documented first, one of each type before a second
 * of any, so the six show the range of the catalogue. A real photo comes
 * before a 3D render: a render only when no photo fits (the owner,
 * 2026-10-29).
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
    .sort(photosFirst(byBuildability));
  const picked: RobotSummary[] = featured ? [featured] : [];
  const types = new Set(picked.map((r) => r.category));
  for (const r of others) {
    if (picked.length >= HOME_PHOTOS) break;
    if (types.has(r.category) || r.image?.render) continue;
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
  /** The best documented robot of the type with a photo Robotheca may show
   * (a 3D render only when none has a real photo). */
  image: RobotSummary["image"];
}

/** One line per type with robots, the largest first. */
export function typeTiles(robots: RobotSummary[]): TypeTile[] {
  return CATEGORIES.map((category) => {
    const all = robots.filter((r) => r.category === category);
    const pictured = all
      .filter((r) => r.image !== null && aboveFloor(r))
      .sort(photosFirst(byBuildability))[0];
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

export interface HomeList {
  id: "trending" | "new";
  title: string;
  /** What the list holds, from real data (shown under it). */
  note: string;
  robots: RobotSummary[];
}

/**
 * "Trending this week" (the most new GitHub stars over 7 days, no count
 * shown) and "New this week" (added in the last 7 days); without enough
 * new robots this week, the latest robots added ("New on Robotheca").
 * Robots with a photo Robotheca may show, as photos: the owner found the
 * text lists of robots and software in turn lifeless (2026-10-29);
 * software has its own catalogue. A list with fewer than DATED_LIST_MIN
 * robots is left out.
 */
export function homeLists(
  robots: RobotSummary[],
  now = new Date(),
): HomeList[] {
  const good = robots.filter((r) => aboveFloor(r) && r.image !== null);
  const recent = (date: Date) => now.getTime() - date.getTime() <= WEEK_MS;
  const byGain = (a: RobotSummary, b: RobotSummary) =>
    (b.starsThisWeek ?? 0) - (a.starsThisWeek ?? 0) || byName(a, b);
  const newestFirst = (a: RobotSummary, b: RobotSummary) =>
    b.createdAt.getTime() - a.createdAt.getTime() || byName(a, b);
  const enough = (list: RobotSummary[]) =>
    list.length >= DATED_LIST_MIN ? list.slice(0, LIST_SIZE) : [];

  const trending = enough(
    good.filter((r) => (r.starsThisWeek ?? 0) > 0).sort(byGain),
  );
  const thisWeek = enough(
    good.filter((r) => recent(r.createdAt)).sort(newestFirst),
  );
  const lists: HomeList[] = [];
  if (trending.length > 0) {
    lists.push({
      id: "trending",
      title: "Trending this week",
      note: `The most new stars on GitHub over the last 7 days, among robots with a photo and a buildability of ${HOME_FLOOR} or more.`,
      robots: trending,
    });
  }
  if (thisWeek.length > 0) {
    lists.push({
      id: "new",
      title: "New this week",
      note: `Robots added to Robotheca in the last 7 days, with a photo and a buildability of ${HOME_FLOOR} or more.`,
      robots: thisWeek,
    });
  } else {
    const latest = [...good].sort(newestFirst).slice(0, LIST_SIZE);
    if (latest.length > 0) {
      lists.push({
        id: "new",
        title: "New on Robotheca",
        note: `The latest robots added, with a photo and a buildability of ${HOME_FLOOR} or more.`,
        robots: latest,
      });
    }
  }
  return lists;
}

/**
 * A tile's photo comes from a robot scored this much or more: the best
 * documented robots' photos show the built robot (lower down, slides, a
 * software screenshot, diagrams and a joke picture were found as the
 * stored photo, 2026-10-29).
 */
export const TILE_FLOOR = 80;

/**
 * The collections shown as photo tiles, in this order (the owner found the
 * plain list "too empty", 2026-10-29). "Ready to build" has its own
 * section; collections by origin and guide language, and any collection
 * without a photo to show, stay a line of links.
 */
export const TILE_COLLECTIONS = [
  "beginner",
  "under-200",
  "works-with-ai",
  "3d-printable",
  "with-3d-model",
  "commercial-use",
  "competition-robots",
  "work-in-progress",
];

export interface CollectionTile extends ScopeLink {
  /** One of its robots, with a still photo Robotheca may show. */
  pictured: RobotSummary;
}

const linkOf = ({
  collection,
  count,
}: {
  collection: Collection;
  count: number;
}): ScopeLink => ({
  href: collection.path,
  label: collection.short,
  count,
});

/**
 * The collection tiles, and the other listed collections as links (never
 * "Ready to build", above). Each tile pictures its best documented robot
 * scored TILE_FLOOR or more with a still photo (no video: light on
 * phones), never one another tile pictures, by robot, photo or name (a
 * fork can share its original's), and one of `shown` (the photos beside
 * the headline) only when no other can be; the smallest collections
 * choose first. A collection left without a photo is a link.
 */
export function collectionTiles(
  robots: RobotSummary[],
  shown: RobotSummary[] = [],
): { tiles: CollectionTile[]; others: ScopeLink[] } {
  const listed = listedCollections(robots).filter(
    ({ collection }) => collection.name !== "ready-to-build",
  );
  const tiled = TILE_COLLECTIONS.flatMap((name) => {
    const found = listed.find(({ collection }) => collection.name === name);
    return found ? [found] : [];
  });
  const keys = (r: RobotSummary) => [
    r.slug,
    r.name.toLowerCase(),
    ...(r.image ? [r.image.src] : []),
  ];
  const taken = new Set<string>();
  const beside = new Set(shown.flatMap(keys));
  const outside = (set: Set<string>) => (r: RobotSummary) =>
    !keys(r).some((k) => set.has(k));
  const pictured = new Map<string, RobotSummary>();
  for (const { collection } of [...tiled].sort(
    (a, b) =>
      a.count - b.count || a.collection.name.localeCompare(b.collection.name),
  )) {
    const query = scopeQuery(collection);
    const candidates = robots
      .filter(
        (r) =>
          matches(r, query) &&
          r.buildability !== null &&
          r.buildability >= TILE_FLOOR &&
          r.image !== null &&
          !r.image.video,
      )
      .sort(photosFirst(byBuildability));
    const free = candidates.filter(outside(taken));
    const picked = free.find(outside(beside)) ?? free[0];
    if (!picked) continue;
    keys(picked).forEach((k) => taken.add(k));
    pictured.set(collection.name, picked);
  }
  const withPhotos = tiled.filter(({ collection }) =>
    pictured.has(collection.name),
  );
  return {
    tiles: withPhotos.map((c) => ({
      ...linkOf(c),
      pictured: pictured.get(c.collection.name)!,
    })),
    others: listed.filter((c) => !withPhotos.includes(c)).map(linkOf),
  };
}

/**
 * One photo for each card of /collections (item 22.10, the owner's choice
 * 2A of 2026-11-08), by the collection tiles' rule: the best documented
 * robot of the card scored TILE_FLOOR or more with a still photo, never a
 * robot, photo or name another card on the page shows; the smallest scopes
 * choose first. A scope left out has no photo to show.
 */
export function scopePhotos(
  robots: RobotSummary[],
  scopes: Scope[],
): Map<string, RobotSummary> {
  const keys = (r: RobotSummary) => [
    r.slug,
    r.name.toLowerCase(),
    ...(r.image ? [r.image.src] : []),
  ];
  const taken = new Set<string>();
  const counted = scopes.map((scope) => {
    const query = scopeQuery(scope);
    const inScope = robots.filter((r) => matches(r, query));
    return { scope, inScope };
  });
  const pictured = new Map<string, RobotSummary>();
  for (const { scope, inScope } of counted.sort(
    (a, b) =>
      a.inScope.length - b.inScope.length ||
      a.scope.path.localeCompare(b.scope.path),
  )) {
    const picked = inScope
      .filter(
        (r) =>
          r.buildability !== null &&
          r.buildability >= TILE_FLOOR &&
          r.image !== null &&
          !r.image.video &&
          !keys(r).some((k) => taken.has(k)),
      )
      .sort(photosFirst(byBuildability))[0];
    if (!picked) continue;
    keys(picked).forEach((k) => taken.add(k));
    pictured.set(scope.path, picked);
  }
  return pictured;
}

/**
 * The robot with the lowest known cost (in euros, at the day's rate), for
 * "From €X for … to full humanoids": a figure for the whole robot, never
 * a range, an "under" bound, or one that leaves out a part ("without the
 * Raspberry Pi", the owner, 2026-10-30).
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
          !r.cost.leavesOut &&
          (r.cost.min === undefined || r.cost.min === r.cost.amount),
      )
      .sort((a, b) => a.costEur! - b.costEur! || byName(a, b))[0] ?? null
  );
}
