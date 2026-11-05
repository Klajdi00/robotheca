import type { PrismaClient } from "@/generated/prisma/client";

// "Report outdated info" (item 22.16b, the owner's yes of 2026-11-05):
// anyone tells Robotheca that something on a robot page is out of date. A
// person reads each one on /admin/reports; nothing on the page changes by
// itself. Not a Digital Services Act notice (src/lib/reports): no receipt,
// no statement of reasons.

/**
 * Open since the owner's yes to the /privacy words (2026-11-05, midday;
 * /privacy#outdated). False hides the form and its link again;
 * CORRECTIONS_PREVIEW=1 then shows them on a local preview.
 */
export const CORRECTIONS_OPEN = true;

export function correctionsShown(): boolean {
  return CORRECTIONS_OPEN || process.env.CORRECTIONS_PREVIEW === "1";
}

export const CORRECTION_AREAS = [
  { value: "cost", label: "Cost" },
  { value: "parts", label: "Parts list" },
  { value: "license", label: "License" },
  { value: "photo", label: "Photo" },
  { value: "files", label: "Files or 3D view" },
  { value: "guide", label: "Guide" },
  { value: "other", label: "Something else" },
] as const;

export type CorrectionArea = (typeof CORRECTION_AREAS)[number]["value"];

export const TEXT_MIN = 10;
export const TEXT_MAX = 500;
/** Kept one year after it was sent (/privacy). */
export const KEEP_DAYS = 365;
const DAY = 24 * 60 * 60 * 1000;

export interface CorrectionInput {
  area: string;
  text: string;
  email: string;
}

export type CorrectionField = keyof CorrectionInput;
export type CorrectionErrors = Partial<Record<CorrectionField, string>>;

export function areaLabel(area: string): string {
  return CORRECTION_AREAS.find((a) => a.value === area)?.label ?? area;
}

export function validateCorrection(input: CorrectionInput): CorrectionErrors {
  const errors: CorrectionErrors = {};
  if (!CORRECTION_AREAS.some((a) => a.value === input.area)) {
    errors.area = "Choose what it is about.";
  }
  const text = input.text.trim();
  if (text.length < TEXT_MIN) {
    errors.text = `Say what is out of date, in ${TEXT_MIN} characters or more.`;
  } else if (text.length > TEXT_MAX) {
    errors.text = `${TEXT_MAX} characters at most.`;
  }
  const email = input.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "This email address does not look right.";
  }
  return errors;
}

export async function createCorrection(
  db: PrismaClient,
  robot: { id: string; slug: string },
  input: CorrectionInput,
  userId: string | null,
): Promise<{ id: string }> {
  return db.correction.create({
    data: {
      robotId: robot.id,
      robotSlug: robot.slug,
      area: input.area,
      text: input.text.trim(),
      email: input.email.trim() || null,
      userId,
    },
    select: { id: true },
  });
}

/** An admin read it and dealt with it (or not): it leaves the new ones. */
export async function markCorrectionDone(
  db: PrismaClient,
  id: string,
  adminId: string,
  now = new Date(),
): Promise<boolean> {
  const { count } = await db.correction.updateMany({
    where: { id, status: "NEW" },
    data: { status: "DONE", doneAt: now, doneById: adminId },
  });
  return count === 1;
}

/** Older than a year, deleted (the worker, hourly). */
export async function deleteOldCorrections(
  db: PrismaClient,
  now = new Date(),
): Promise<number> {
  const { count } = await db.correction.deleteMany({
    where: { createdAt: { lt: new Date(now.getTime() - KEEP_DAYS * DAY) } },
  });
  return count;
}
