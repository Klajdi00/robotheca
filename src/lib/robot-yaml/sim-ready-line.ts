import type { RobotYaml } from "./types";

// The checker's Sim-ready line (track A, item 3; BUILD_PLAN 2b is track
// B's). The checker reads only the file, in the browser, so it cannot run
// the check: it says which model the file names for it. Sim-ready itself
// is the worker's result once the robot is on Robotheca
// (src/lib/simulate/sim-ready.ts). Shown only when the label is
// (simReadyShown, the owner's rule of 2026-11-08).

export interface SimReadyHint {
  /** The model the file names: files.mujoco first, else files.urdf. */
  model: string | null;
  kind: "mujoco" | "urdf" | null;
}

export function simReadyHint(robot: Pick<RobotYaml, "files">): SimReadyHint {
  if (robot.files?.mujoco) return { model: robot.files.mujoco, kind: "mujoco" };
  if (robot.files?.urdf) return { model: robot.files.urdf, kind: "urdf" };
  return { model: null, kind: null };
}
