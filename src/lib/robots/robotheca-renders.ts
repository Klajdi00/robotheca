// 3D renders Robotheca made from a creator's own CAD files, shown where a
// photo goes when the robot has none it may show (the owner, 2026-11-08:
// "a clean render of the whole robot comes right after a real photo").
// Always labelled as a render, with its caption and a link to the CAD files
// at the pinned commit; only when the licence allows commercial use and
// derivatives (no NC, no ND). The image is Robotheca's own, in
// public/renders/. Matched by repository, never by slug (lessons.md).

export interface RobothecaRender {
  repo: string;
  src: string;
  alt: string;
  /** After "3D render": the owner's caption. */
  caption: string;
  /** The CAD files it was made from, at a pinned commit. */
  sourceUrl: string;
}

export const ROBOTHECA_RENDERS: RobothecaRender[] = [
  {
    // From STEP/glove/YUBI Glove Assy_ver2_R.STEP and STEP/gripper/YUBI
    // Gripper Assy_Dynamixel_ver2.STEP, drawn 2026-11-08; the owner chose it.
    repo: "https://github.com/Toyota/yubi-hw",
    src: "/renders/yubi.jpg",
    alt: "YUBI, a 3D render from Toyota's CAD files: the glove, left, and the gripper, right",
    caption: "by Robotheca from Toyota's CAD files (CERN-OHL-W-2.0)",
    sourceUrl:
      "https://github.com/Toyota/yubi-hw/tree/dd8bd13d2fd8e5003057243576f88be333d95fc5/STEP",
  },
];

export function robothecaRender(sourceRepo: string): RobothecaRender | null {
  const repo = sourceRepo.replace(/\/+$/, "").toLowerCase();
  return ROBOTHECA_RENDERS.find((r) => r.repo.toLowerCase() === repo) ?? null;
}

/** A licence that forbids derivatives (CC BY-ND, CC BY-NC-ND…). */
export const noDerivatives = (license: string) => /-ND\b/i.test(license);
