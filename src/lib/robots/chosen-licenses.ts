// Which of a robot's licenses its creator chose on Robotheca, without a
// license file in the repository (the robot page's note "The creator chose
// the … license on Robotheca"). Only an owner importing their own robot
// chooses: a suggestion's license comes from the files, and "NONE" there
// means the repository has no license file, not a choice (the UniQuad and
// UGV LiDAR Platform pages said otherwise until 2026-10-16).

export type LicenseRole = "hardware" | "software";

export function chosenOnRobotheca(robot: {
  addedVia: string;
  hardwareLicense: string;
  softwareLicense: string;
  licenseSources: unknown;
}): LicenseRole[] {
  if (robot.addedVia !== "OWNER") return [];
  const sources = robot.licenseSources as Record<
    LicenseRole,
    { from?: string } | undefined
  > | null;
  const value = {
    hardware: robot.hardwareLicense,
    software: robot.softwareLicense,
  };
  return (["hardware", "software"] as const).filter(
    (role) =>
      sources?.[role]?.from === "creator" &&
      value[role].toUpperCase() !== "NONE",
  );
}
