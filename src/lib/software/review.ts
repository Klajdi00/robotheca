import {
  type CommercialUse,
  Prisma,
  type PrismaClient,
  type SoftwareDifficulty,
} from "@/generated/prisma/client";
import { formatSpdx, parseSpdx } from "@/lib/licenses";
import { softwareCommercialUse } from "./facts";
import { DIFFICULTY_NAMES } from "./names";

// A person's review of a catalogue entry on /admin/software (Phase 10, step
// 6): the licenses settled by hand (several licenses, a text the reader
// does not know, a README that disagrees), closed parts, a reading of
// custom terms with its note, the difficulty, and the README conflicts
// explained away. Commercial use is computed again from what is saved; the
// review is recorded with its date and who did it.

export interface ReviewInput {
  /** An SPDX expression, or NONE when there is no license. */
  codeLicense: string;
  weightsLicense: string;
  weightsSource: string;
  assetsLicense: string;
  /** One closed part per line: "name | note". */
  closedParts: string;
  /** "" for the automatic rule. */
  commercialUseOverride: string;
  commercialUseNote: string;
  difficulty: string;
  /** The editorial note shown on the entry. */
  note: string;
  /** The README's other licenses are not the code's (docs, dependencies…). */
  dismissConflicts: boolean;
  /**
   * A meta-repository without a root license whose packages each carry
   * their own (ROS 2): "Licensed per package" instead of "No license".
   */
  perPackage: boolean;
}

export type ReviewField = keyof ReviewInput;
export type ReviewErrors = Partial<Record<ReviewField, string>>;

const OVERRIDES = ["YES", "NO", "UNKNOWN"] as const;
const MIN_NOTE = 15;

/** An SPDX expression written the standard way, or null when it is not one. */
function expression(text: string): string | null {
  const tree = parseSpdx(text.trim());
  return tree ? formatSpdx(tree) : null;
}

export interface ReviewData {
  codeLicense: string;
  weightsLicense: string | null;
  weightsSource: string | null;
  assetsLicense: string | null;
  closedParts: Array<{ name: string; note: string }> | null;
  commercialUseOverride: CommercialUse | null;
  commercialUseNote: string | null;
  difficulty: SoftwareDifficulty;
  note: string | null;
  dismissConflicts: boolean;
  perPackage: boolean;
}

/** The review's values checked; every error is listed with its field. */
export function checkReview(
  input: ReviewInput,
): { ok: true; data: ReviewData } | { ok: false; errors: ReviewErrors } {
  const errors: ReviewErrors = {};
  const blank = (s: string) => s.trim() === "";

  const code = input.codeLicense.trim();
  const codeLicense = code === "NONE" ? "NONE" : expression(code);
  if (blank(code)) {
    errors.codeLicense = "Write the code license, or NONE when there is none.";
  } else if (!codeLicense) {
    errors.codeLicense =
      'Not an SPDX expression: write it as "MIT", "EPL-2.0 OR Apache-2.0" or "LicenseRef-Name".';
  }

  const optional = (field: "weightsLicense" | "assetsLicense") => {
    if (blank(input[field])) return null;
    const value = expression(input[field]);
    if (!value) errors[field] = "Not an SPDX expression.";
    return value;
  };
  const weightsLicense = optional("weightsLicense");
  const assetsLicense = optional("assetsLicense");
  const weightsSource = blank(input.weightsSource)
    ? null
    : input.weightsSource.trim();
  if (weightsLicense && !weightsSource) {
    errors.weightsSource = "Say where the weights license was read.";
  } else if (weightsSource && !/^https:\/\/\S+$/.test(weightsSource)) {
    errors.weightsSource = "Must be an https address.";
  } else if (weightsSource && !weightsLicense) {
    errors.weightsLicense = "Goes with its source.";
  }

  const parts: Array<{ name: string; note: string }> = [];
  for (const line of input.closedParts.split(/\r?\n/)) {
    if (blank(line)) continue;
    const [name, ...rest] = line.split("|");
    const note = rest.join("|").trim();
    if (!name.trim() || !note) {
      errors.closedParts = 'Write each closed part as "name | note".';
      break;
    }
    parts.push({ name: name.trim(), note });
  }

  const override = input.commercialUseOverride.trim();
  const note = input.commercialUseNote.trim();
  let commercialUseOverride: CommercialUse | null = null;
  if (override) {
    if (!(OVERRIDES as readonly string[]).includes(override)) {
      errors.commercialUseOverride = "Choose yes, no or unknown.";
    } else {
      commercialUseOverride = override as CommercialUse;
      if (note.length < MIN_NOTE) {
        errors.commercialUseNote = `Say why, shown with it (${MIN_NOTE} characters or more).`;
      }
    }
  } else if (note) {
    errors.commercialUseNote =
      "A note goes with your reading: choose yes, no or unknown, or clear it.";
  }

  if (input.perPackage && codeLicense !== "NONE") {
    errors.codeLicense =
      "Licensed per package goes with NONE: the repository itself has no license.";
  }

  const difficulty = input.difficulty.trim();
  if (!(difficulty in DIFFICULTY_NAMES)) {
    errors.difficulty = "Choose how hard it is to get running.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    data: {
      codeLicense: codeLicense as string,
      weightsLicense,
      weightsSource,
      assetsLicense,
      closedParts: parts.length > 0 ? parts : null,
      commercialUseOverride,
      commercialUseNote: commercialUseOverride ? note : null,
      difficulty: difficulty as SoftwareDifficulty,
      note: blank(input.note) ? null : input.note.trim(),
      dismissConflicts: input.dismissConflicts,
      perPackage: input.perPackage,
    },
  };
}

const json = (value: unknown) => value as Prisma.InputJsonValue;

/** Saves a checked review; commercial use is computed again. */
export async function saveReview(
  db: PrismaClient,
  softwareId: string,
  data: ReviewData,
  reviewerId: string,
  now = new Date(),
): Promise<"saved" | "not_found"> {
  const entry = await db.software.findUnique({
    where: { id: softwareId },
    select: { licenseSources: true },
  });
  if (!entry) return "not_found";
  const sources = entry.licenseSources as {
    conflict?: unknown;
    changedSinceReview?: unknown;
  } | null;
  const conflicts = Array.isArray(sources?.conflict)
    ? (sources.conflict as string[])
    : [];
  // A new review settles a licence change the check marked (check.ts).
  const { changedSinceReview, ...checked } = sources ?? {};
  await db.software.update({
    where: { id: softwareId },
    data: {
      codeLicense: data.codeLicense,
      weightsLicense: data.weightsLicense,
      weightsSource: data.weightsSource,
      assetsLicense: data.assetsLicense,
      // Prisma needs DbNull to clear a Json column.
      closedParts: data.closedParts ? json(data.closedParts) : Prisma.DbNull,
      commercialUseOverride: data.commercialUseOverride,
      commercialUseNote: data.commercialUseNote,
      commercialUse: softwareCommercialUse(data),
      difficulty: data.difficulty,
      note: data.note,
      ...(changedSinceReview !== undefined && {
        licenseSources: json(checked),
      }),
      review: json({
        at: now.toISOString(),
        by: reviewerId,
        dismissedConflicts: data.dismissConflicts ? conflicts : [],
        perPackage: data.perPackage,
      }),
    },
  });
  return "saved";
}
