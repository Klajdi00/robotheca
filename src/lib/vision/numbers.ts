import type { PrismaClient } from "@/generated/prisma/client";

// The three numbers of docs/VISION.md, each month, real figures only (the
// owner, 2026-11-08). A number Robotheca cannot count yet is null, shown
// as "not counted yet", never 0 and never a guess.

const DAY = 24 * 60 * 60 * 1000;

export interface VisionNumbers {
  /** The month counted, "YYYY-MM" (UTC). */
  month: string;
  /**
   * Robot pages compared with their repository's newest commit in the
   * 30 days before the month's end. Null until a job does that comparison
   * and records it (the weekly update, track B): no such record exists
   * yet.
   */
  pagesChecked: number | null;
  /**
   * Corrections accepted in the month: "Report outdated info" reports an
   * admin marked done (Correction.doneAt), and "Suggest a correction"
   * suggestions an admin accepted (B12, CorrectionSuggestion.decidedAt).
   */
  correctionsAccepted: number;
  /**
   * "I built this" photos received in the month. Null until that feature
   * exists (item 17, after the lawyer).
   */
  builtPhotos: number | null;
}

/** The first instant of a "YYYY-MM" month and of the next one (UTC). */
export function monthBounds(month: string): { from: Date; to: Date } {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 12) {
    throw new Error(
      `A month is written YYYY-MM, like 2026-11 (got "${month}")`,
    );
  }
  const year = Number(m[1]);
  const index = Number(m[2]) - 1;
  return {
    from: new Date(Date.UTC(year, index, 1)),
    to: new Date(Date.UTC(year, index + 1, 1)),
  };
}

/** The month before `now`'s, "YYYY-MM": the one a monthly report counts. */
export function lastMonth(now = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  return d.toISOString().slice(0, 7);
}

export async function visionNumbers(
  db: PrismaClient,
  month: string,
): Promise<VisionNumbers> {
  const { from, to } = monthBounds(month);
  const correctionsAccepted =
    (await db.correction.count({
      where: { status: "DONE", doneAt: { gte: from, lt: to } },
    })) +
    (await db.correctionSuggestion.count({
      where: { status: "ACCEPTED", decidedAt: { gte: from, lt: to } },
    }));
  return {
    month,
    pagesChecked: null,
    correctionsAccepted,
    builtPhotos: null,
  };
}

/** The window "pages checked" will count: the 30 days before the month's end. */
export function checkedWindow(month: string): { from: Date; to: Date } {
  const { to } = monthBounds(month);
  return { from: new Date(to.getTime() - 30 * DAY), to };
}
