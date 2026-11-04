import { classifyLicense } from "@/lib/licenses";

// Custom licences a person read in a project's own licence file (the owner,
// 2026-11-04: a code licence that itself forbids commercial use shows
// "Non-commercial"). A reading holds only for the repositories it was read
// in: the same LicenseRef id may name another text elsewhere (Isaac GR00T's
// weights also say "NVIDIA License", with statements that disagree).

interface Reading {
  commercialUse: "NO";
  /** The sentence that decides it, word for word. */
  quote: string;
  /** Where it was read, each at the commit named beside it. */
  readIn: readonly string[];
}

export const LICENSE_READINGS: Readonly<Record<string, Reading>> = {
  "LicenseRef-NVIDIA-License": {
    commercialUse: "NO",
    quote:
      "The Work and any derivative works thereof only may be used or intended for use non-commercially.",
    readIn: [
      "https://github.com/NVlabs/FoundationPose", // LICENSE at a1b694b
      "https://github.com/NVlabs/GraspGen", // LICENSE at 2dd8852
    ],
  },
};

/**
 * Whether a licence forbids commercial use: a standard licence that does,
 * or a custom one a person read in this repository.
 */
export function forbidsCommercialUse(
  license: string | null,
  sourceUrl?: string | null,
): boolean {
  if (!license) return false;
  if (classifyLicense(license).commercialUse === "NO") return true;
  const reading = LICENSE_READINGS[license];
  const repo = sourceUrl?.replace(/\/+$/, "");
  return Boolean(reading && repo && reading.readIn.includes(repo));
}
