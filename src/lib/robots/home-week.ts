import type { RobotSummary } from "./explore";

// The six robots beside the home headline change every Monday (the owner,
// 2026-11-08). Pure rules here; src/lib/data/home-week.ts stores each
// week's pick, so every visitor sees the same six all week (the home
// page's ready copy stays valid) and the next week can leave them out.
//
// - Only robots scored 80 or more with a real photo (no 3D render).
//   Diagrams or blurry stage shots can't be told apart by code: an admin
//   keeps such a robot off the home page (/admin/home-photos).
// - At most one robot per creator, every type once before any twice.
// - Never a robot shown the week before.
// - Up to 2 robots an admin pins for the week, first; the featured robot
//   keeps its place before them (src/lib/robots/featured.ts).

export const WEEK_FLOOR = 80;
export const MAX_PINS = 2;

/** A robot with the key this needs: its repository. */
type Keyed = RobotSummary & { sourceRepo: string };

export interface WeekInput {
  robots: RobotSummary[];
  /** The week's number (featured.ts weekIndex): seeds the order. */
  week: number;
  /** How many to pick (the six, less the featured robot). */
  count: number;
  /** The featured robot's repository, when one shows this week. */
  featured?: string | null;
  /** Repositories pinned for this week, in their order. */
  pins?: string[];
  /** Repositories kept off the home page. */
  blocked?: ReadonlySet<string>;
  /** Last week's pick: never shown two weeks in a row. */
  previous?: string[];
  /** This week's pick so far: kept where it still fits (a pin added). */
  keep?: string[];
}

/** FNV-1a: a fixed, evenly spread order for one week. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

const lower = (repo: string) => repo.toLowerCase();

/** A real photo of a robot scored `floor` or more. */
export function photoFits(r: RobotSummary, floor = WEEK_FLOOR): boolean {
  return (
    r.buildability !== null &&
    r.buildability >= floor &&
    r.image !== null &&
    !r.image.render
  );
}

/** The week's repositories, in the order they show. */
export function pickWeek(input: WeekInput): string[] {
  const keyed = input.robots.filter((r): r is Keyed => !!r.sourceRepo);
  const byRepo = new Map(keyed.map((r) => [lower(r.sourceRepo), r]));
  const blocked = new Set([...(input.blocked ?? [])].map(lower));
  const previous = new Set((input.previous ?? []).map(lower));
  const featured = input.featured ? byRepo.get(lower(input.featured)) : null;

  const picked: Keyed[] = [];
  const creators = new Set<string>();
  const types = new Set<string>();
  if (featured) {
    if (featured.creator) creators.add(featured.creator);
    types.add(featured.category);
  }
  const taken = (r: Keyed) =>
    r === featured ||
    picked.includes(r) ||
    blocked.has(lower(r.sourceRepo)) ||
    (!!r.creator && creators.has(r.creator));
  const add = (r: Keyed) => {
    picked.push(r);
    if (r.creator) creators.add(r.creator);
    types.add(r.category);
  };
  const full = () => picked.length >= input.count;

  // 1. The admin's pins: a robot with a photo, not kept off.
  for (const repo of (input.pins ?? []).slice(0, MAX_PINS)) {
    const r = byRepo.get(lower(repo));
    if (r && r.image && !full() && !taken(r)) add(r);
  }
  // 2. This week's pick so far, where it still fits.
  for (const repo of input.keep ?? []) {
    const r = byRepo.get(lower(repo));
    if (r && !full() && !taken(r) && photoFits(r) && !previous.has(lower(repo)))
      add(r);
  }
  // 3. The rest, in the week's order: a new type first, then any type.
  const order = (floor: number) =>
    keyed
      .filter(
        (r) =>
          photoFits(r, floor) &&
          !previous.has(lower(r.sourceRepo)) &&
          !taken(r),
      )
      .sort(
        (a, b) =>
          hash(`${input.week}:${lower(a.sourceRepo)}`) -
          hash(`${input.week}:${lower(b.sourceRepo)}`),
      );
  for (const r of order(WEEK_FLOOR)) {
    if (full()) break;
    if (!taken(r) && !types.has(r.category)) add(r);
  }
  for (const r of order(WEEK_FLOOR)) {
    if (full()) break;
    if (!taken(r)) add(r);
  }
  // 4. Too few robots scored 80 (a young catalogue, the browser tests'
  // database): real photos of robots scored 50 or more, still never last
  // week's. Never a 3D render.
  for (const r of order(50)) {
    if (full()) break;
    if (!taken(r)) add(r);
  }
  return picked.map((r) => r.sourceRepo);
}
