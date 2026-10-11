import { classifyLicense, classifyRobotLicenses } from "@/lib/licenses";

// A robot's full build guide, in English (docs/PLAN.md Phase 7, rules of the
// owner of 2026-10-10 and 2026-10-11): guides are shown and translated, so
// that anyone can read them, build the robot and ask its creator for more,
// except when the creator asked us not to (`npm run guide:opt-out`) and when
// the guide has no license at all: those robot pages give Robotheca's facts
// only, and a link to the creator's guide. A creator's permission (recorded
// with `npm run guide:permission`) brings the guide back. Whether the license
// lets anyone reuse a shown guide decides what the credit says: shared under
// the same license, or shown to be read, with "ask the creator".

export interface GuidePermission {
  /** Who gave it: the creator's GitHub login. */
  by: string;
  /** When (ISO date) and how (an issue, an email…). */
  at: string;
  note: string;
}

export interface GuideRights {
  hardwareLicense: string;
  softwareLicense: string;
  documentationLicense?: string | null;
  guidePermission?: unknown;
  guideOptOut?: boolean | null;
}

/** Why Robotheca does not show a guide: null when it does. */
export type GuideHidden = "opt_out" | "no_license";

export function guideHidden(robot: GuideRights): GuideHidden | null {
  if (robot.guideOptOut) return "opt_out";
  if (isGuidePermission(robot.guidePermission)) return null;
  // robot.yaml license.documentation decides when present; otherwise a
  // guide without a hardware or software license has none (2026-10-11).
  const unlicensed = robot.documentationLicense
    ? robot.documentationLicense === "NONE"
    : robot.hardwareLicense === "NONE" || robot.softwareLicense === "NONE";
  return unlicensed ? "no_license" : null;
}

/** Whether Robotheca shows the guide and its English translation. */
export function guideShown(robot: GuideRights): boolean {
  return guideHidden(robot) === null;
}

/** Whether the guide, and so its translation, may be reused by anyone. */
export function guideReuseAllowed(robot: {
  hardwareLicense: string;
  softwareLicense: string;
  documentationLicense?: string | null;
  guidePermission?: unknown;
}): boolean {
  if (isGuidePermission(robot.guidePermission)) return true;
  // robot.yaml license.documentation (2026-10-10): the guide's own license.
  if (robot.documentationLicense) {
    return classifyLicense(robot.documentationLicense).reason === "allowed";
  }
  const { hardware, software } = classifyRobotLicenses({
    hardware: robot.hardwareLicense,
    software: robot.softwareLicense,
  });
  return hardware.reason === "allowed" && software.reason === "allowed";
}

export function isGuidePermission(value: unknown): value is GuidePermission {
  const v = value as Partial<GuidePermission> | null | undefined;
  return (
    typeof v?.by === "string" &&
    v.by.length > 0 &&
    typeof v.at === "string" &&
    typeof v.note === "string"
  );
}
