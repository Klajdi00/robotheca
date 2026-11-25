import type { LicenseReason } from "@/lib/licenses";
import { listKey } from "@/lib/robots/folder";

/** Why commercial use is not allowed or unknown, when no editor note says it. */
export const REASON_NOTE: Partial<Record<LicenseReason, string>> = {
  non_commercial:
    "A non-commercial license (CC-BY-NC) does not allow selling kits or parts.",
  no_derivatives:
    "A no-derivatives license (CC-BY-ND): modified designs may not be shared.",
  not_classified:
    "This license is not one Robotheca can classify yet. Read it before any commercial use.",
  unknown_license:
    "This license is not a recognised SPDX license. Read it before any commercial use.",
  custom_license:
    "This is a custom license. Read it before any commercial use.",
  unknown_exception:
    "The license exception is not recognised. Read it before any commercial use.",
  invalid_expression:
    "The license text could not be read. Check the repository.",
  missing: "No license is stated for part of this robot.",
};

export const USE_LABEL = {
  YES: "Allowed",
  NO: "Not allowed",
  UNKNOWN: "Unknown",
} as const;

/**
 * A creator's own words for "Not allowed", when they told Robotheca how
 * commercial use is granted (the owner, 2026-11-11: Otto, txp666's
 * CC BY-NC-SA hardware). Matched by repository, never by slug.
 */
const NOT_ALLOWED_WORDS: Record<string, string> = {
  "https://github.com/txp666/ottodiy-docs":
    "Requires separate permission from the author",
};

/** The commercial-use words a robot page shows. */
export function commercialUseWords(robot: {
  sourceRepo: string;
  /** Its folder, when its repository holds several robots (listKey). */
  folder?: string | null;
  commercialUse: keyof typeof USE_LABEL;
}): string {
  const repo = listKey(robot).trim().replace(/\/+$/, "").toLowerCase();
  const own =
    robot.commercialUse === "NO"
      ? Object.entries(NOT_ALLOWED_WORDS).find(
          ([r]) => r.toLowerCase() === repo,
        )?.[1]
      : undefined;
  return own ?? USE_LABEL[robot.commercialUse];
}
