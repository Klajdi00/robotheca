import { classifyRobotLicenses } from "@/lib/licenses";

// Whether Robotheca may show a robot's full build guide, translated
// (docs/PLAN.md Phase 7): only where both licenses let anyone reuse and
// modify the work (MIT, Apache, GPL, CC-BY(-SA), CERN-OHL…), or where the
// creator gave us permission (recorded with `npm run guide:permission`).
// Everything else gets facts written by Robotheca, never the creator's text.

export interface GuidePermission {
  /** Who gave it: the creator's GitHub login. */
  by: string;
  /** When (ISO date) and how (an issue, an email…). */
  at: string;
  note: string;
}

export function guideReuseAllowed(robot: {
  hardwareLicense: string;
  softwareLicense: string;
  guidePermission?: unknown;
}): boolean {
  if (isGuidePermission(robot.guidePermission)) return true;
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
