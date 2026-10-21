import type { RobotSummary } from "./explore";
import { isReadyToBuild } from "./explore";

// The Monday numbers (the owner, 2026-10-21; public at /numbers): how
// complete the library is, measured with the site's own rules, every time
// the page is read. Real numbers only.

export interface LibraryNumbers {
  robots: number;
  ready: number;
  /** Ready to build with a complete cost of €200 or less (ECB rate). */
  readyUnder200: number;
  withPhoto: number;
  /** A cost shown, complete or stated by the creator ("from" not counted). */
  withCost: number;
}

export function libraryNumbers(robots: RobotSummary[]): LibraryNumbers {
  const ready = robots.filter(isReadyToBuild);
  const known = (r: RobotSummary) => r.cost !== null && !r.cost.partial;
  return {
    robots: robots.length,
    ready: ready.length,
    readyUnder200: ready.filter(
      (r) => known(r) && r.costEur !== null && r.costEur <= 200,
    ).length,
    withPhoto: robots.filter((r) => r.image !== null).length,
    withCost: robots.filter(known).length,
  };
}

/** A share as a whole percent: 217 of 409 → 53. */
export const percent = (n: number, of: number) =>
  of === 0 ? 0 : Math.round((100 * n) / of);

/**
 * The latest weekly mission tests (docs/routines/weekly-missions.md):
 * updated with each Monday report.
 */
export const LATEST_MISSIONS = {
  date: "2026-10-21",
  wouldStart: 3,
  of: 4,
  note: "Two of the three started only after checking the robot's repository themselves.",
} as const;
