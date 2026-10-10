import { classifyLicense, classifyRobotLicenses } from "@/lib/licenses";

// A robot's full build guide, in English (docs/PLAN.md Phase 7, rule changed
// by the owner on 2026-10-10): every guide is shown and translated, so that
// anyone can read it, build the robot and ask its creator for more, unless
// the creator asked us not to (`npm run guide:opt-out`). Whether the license
// lets anyone reuse the guide (or the creator gave us permission, recorded
// with `npm run guide:permission`) decides only what the credit says: shared
// under the same license, or shown to be read, with "ask the creator".

export interface GuidePermission {
  /** Who gave it: the creator's GitHub login. */
  by: string;
  /** When (ISO date) and how (an issue, an email…). */
  at: string;
  note: string;
}

/** Whether Robotheca shows the guide and its English translation. */
export function guideShown(robot: { guideOptOut?: boolean | null }): boolean {
  return !robot.guideOptOut;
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
