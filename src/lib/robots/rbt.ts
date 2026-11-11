// The RBT number (track C, brief 4; the owner's rule of 2026-11-11):
// Robotheca's own number for each published robot, written RBT-000001,
// given in order of first publication, never reused. The seven robots
// published together on 4 October come first, in the owner's order; then
// strict creation order (createdAt, ties by id). Matched by repository,
// never by name or slug (lessons.md). Pure: tested; the numbering script
// (scripts/rbt-numbers.ts) and the database counter follow it.

/** The robots published together on 4 October, in the owner's order. */
export const FIRST_ROBOTS: readonly string[] = [
  "https://github.com/TheRobotStudio/SO-ARM100", // SO-101
  "https://github.com/SIGRobotics-UIUC/LeKiwi", // LeKiwi
  "https://github.com/jess-moss/koch-v1-1", // Koch v1.1
  "https://github.com/apirrone/Open_Duck_Mini", // Open Duck Mini v2
  "https://github.com/Source-Robotics/PAROL6-Desktop-robot-arm", // PAROL6
  "https://github.com/Seeed-Projects/reBot-DevArm", // reBot DevArm B601-DM
  "https://github.com/madelinegannon/koriobots", // Koriobots
];

export interface NumberedCandidate {
  id: string;
  sourceRepo: string;
  createdAt: Date;
  /** Published now (status PUBLISHED). */
  published: boolean;
  /** A local test robot: never public, never numbered. */
  localOnly: boolean;
  /** Its number, when it already has one. */
  rbtNumber: number | null;
}

const repoKey = (url: string) => url.trim().replace(/\/+$/, "").toLowerCase();

/**
 * The robots to number, in order: the first seven (when published), then
 * the rest by creation (createdAt, then id). Robots already numbered keep
 * theirs and are left out; a draft or a local test robot gets none.
 */
export function rbtOrder<T extends NumberedCandidate>(robots: T[]): T[] {
  const eligible = robots.filter(
    (r) => r.published && !r.localOnly && r.rbtNumber === null,
  );
  const first = FIRST_ROBOTS.map(repoKey);
  const rank = (r: T) => {
    const i = first.indexOf(repoKey(r.sourceRepo));
    return i === -1 ? first.length : i;
  };
  return [...eligible].sort(
    (a, b) =>
      rank(a) - rank(b) ||
      a.createdAt.getTime() - b.createdAt.getTime() ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}

/**
 * The numbers to write: in rbtOrder, from one past the highest number
 * already given (1 on the first run). Never reuses a number.
 */
export function rbtPlan<T extends NumberedCandidate>(
  robots: T[],
): Array<{ robot: T; number: number }> {
  const highest = robots.reduce((m, r) => Math.max(m, r.rbtNumber ?? 0), 0);
  return rbtOrder(robots).map((robot, i) => ({
    robot,
    number: highest + 1 + i,
  }));
}
