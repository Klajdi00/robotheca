import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import {
  type CustomLicense,
  customLicenseId,
  type Use,
} from "@/lib/licenses/custom";
import type { Analysis } from "./analyse";
import type { Draft } from "./draft";
import { isRobothecaJob } from "./robotheca-user";
import type { Actor } from "./service";

// An admin reads a license by hand on one of Robotheca's imports (the
// owner, 2026-10-10): the license text is one Robotheca's reader does not
// know. The import's reading of the licenses is updated with it, so the
// usual checks (card, sending, approval) apply as for any other license.

export interface LicenseReading {
  name: string;
  appliesTo: "both" | "hardware" | "software";
  commercialUse: Use;
  note: string;
  url: string;
}

export type LicenseReadingResult =
  | { ok: true; id: string }
  | { ok: false; error: "not_allowed" | "not_found" | "locked" | string };

export async function readLicenseByHand(
  db: PrismaClient,
  admin: Actor,
  jobId: string,
  reading: LicenseReading,
  now = new Date(),
): Promise<LicenseReadingResult> {
  if (!admin.admin) return { ok: false, error: "not_allowed" };
  const job = await db.importJob.findUnique({ where: { id: jobId } });
  if (!job || !isRobothecaJob(job)) return { ok: false, error: "not_found" };
  if (job.status !== "ANALYSED") return { ok: false, error: "locked" };

  const name = reading.name.replace(/\s+/g, " ").trim();
  if (name.length < 3 || name.length > 120)
    return { ok: false, error: "The name has 3 to 120 characters." };
  const note = reading.note.replace(/\s+/g, " ").trim();
  if (note.length > 300)
    return { ok: false, error: "The note has at most 300 characters." };
  if (!/^https:\/\/\S+$/.test(reading.url) || reading.url.length > 500)
    return { ok: false, error: "The link must be an https:// address." };
  if (!["YES", "NO", "UNKNOWN"].includes(reading.commercialUse))
    return { ok: false, error: "Choose whether commercial use is allowed." };
  if (!["both", "hardware", "software"].includes(reading.appliesTo))
    return { ok: false, error: "Choose what the license covers." };

  const id = customLicenseId(name);
  const custom: CustomLicense = {
    name,
    commercialUse: reading.commercialUse,
    note,
    url: reading.url,
    readBy: admin.id,
    readAt: now.toISOString().slice(0, 10),
  };
  const analysis = job.detectedFiles as unknown as Analysis;
  const unread = analysis.licenses.problems.flatMap((p) =>
    p.code === "unrecognised" ? [p.path] : [],
  );
  const finding = { expression: id, files: unread.slice(0, 1) };
  const covers = (role: "hardware" | "software") =>
    reading.appliesTo === "both" || reading.appliesTo === role;
  const licenses = {
    ...analysis.licenses,
    hardware: covers("hardware") ? finding : analysis.licenses.hardware,
    software: covers("software") ? finding : analysis.licenses.software,
    // The texts it could not read are read now.
    problems: analysis.licenses.problems.filter(
      (p) => p.code !== "unrecognised" && p.code !== "several",
    ),
    readByHand: { id, by: admin.id, at: custom.readAt },
  };
  const draft = (job.prefill ?? {}) as Draft & {
    customLicenses?: Record<string, CustomLicense>;
  };
  const updated = {
    ...draft,
    license: {
      hardware: licenses.hardware?.expression ?? "",
      software: licenses.software?.expression ?? "",
    },
    customLicenses: { ...(draft.customLicenses ?? {}), [id]: custom },
  };
  await db.importJob.update({
    where: { id: jobId },
    data: {
      detectedFiles: {
        ...analysis,
        licenses,
      } as unknown as Prisma.InputJsonValue,
      prefill: updated as unknown as Prisma.InputJsonValue,
    },
  });
  return { ok: true, id };
}
