import { classifyLicense } from "@/lib/licenses";

// Which originals Robotheca may rewrite into steps (docs/GUIDES_PLAN.md,
// "By licence", the owner's yes of 2026-10-31): every licence of the
// source must allow reuse and adaptations (CC0, CC BY, CC BY-SA, MIT,
// Apache, BSD, GPL, CERN-OHL, TAPR…). Non-commercial, no-derivatives,
// unknown or missing: no step-by-step guide. A share-alike original keeps
// its licence for the adapted guide, and the page says so.

const SHARE_ALIKE =
  /\b(CC-BY-SA|CC-BY-NC-SA|GFDL|GPL|LGPL|AGPL|CERN-OHL-S|CERN-OHL-W|TAPR-OHL|MPL|EPL|EUPL)\b/i;

export function isShareAlike(expression: string): boolean {
  return SHARE_ALIKE.test(expression);
}

/** Why a licence does not allow a step-by-step guide, or null when it does. */
export function adaptationRefused(expression: string | null): string | null {
  if (!expression || expression === "NONE") return "no licence";
  const { reason } = classifyLicense(expression);
  if (reason === "allowed") return null;
  if (reason === "non_commercial") return "non-commercial licence";
  if (reason === "no_derivatives") return "no-derivatives licence";
  return `licence not recognised as open (${reason})`;
}

/** The licence a guide's credit names, from its sources' licences. */
export function guideLicence(licences: string[]): {
  licence: string;
  shareAlike: boolean;
  problem: string | null;
} {
  const unique = [...new Set(licences)];
  const shareAlike = unique.filter(isShareAlike);
  return {
    licence: unique.join(" and "),
    shareAlike: shareAlike.length > 0,
    // Two different share-alike licences cannot both be the adapted guide's.
    problem:
      shareAlike.length > 1
        ? `two share-alike licences in one guide (${shareAlike.join(", ")})`
        : null,
  };
}

/** The credit's licence sentence (the owner's addition 1). */
export function licenceSentence(licence: string, shareAlike: boolean): string {
  return shareAlike
    ? `This adapted guide is shared under the same licence as the original: ${licence}.`
    : `License of the original: ${licence}.`;
}
