import type { LicenseReason } from "@/lib/licenses";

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
