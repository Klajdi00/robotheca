import type { Adjustment } from "@/lib/simulate/adjust";
import { heldSimulation } from "@/lib/simulate/held";
import { physicsCheck } from "@/lib/simulate/physics";
import { simulationCheck } from "@/lib/simulate/plan";

// "Sim-ready" (BUILD_PLAN 2b): the rule, written once. A robot is
// Sim-ready when the worker's check, at the commit the robot is pinned
// to, shows that its model loads in MuJoCo as its creator wrote it, holds
// together for a few seconds with gravity, and passes the physics checks
// (physics.ts). Pure: the robot page, the Try page and tests read it.

/**
 * Physics changes that leave the creator's physics as it is: a mesh
 * simplified to fit MuJoCo changes the shape's detail, not masses or
 * joints. Any other change means MuJoCo refused the creator's physics.
 */
const NEUTRAL: ReadonlySet<Adjustment> = new Set(["mesh_simplified"]);

export interface SimReadyRobot {
  sourceRepo: string;
  sourceRef: string;
  /** RobotModel.simulation, as stored. */
  simulation: unknown;
}

export type SimReady =
  | { ready: true; commit: string; checkedAt: string }
  | {
      ready: false;
      /** In plain words, for the admin pages and the page's note. */
      reasons: string[];
    };

export function simReady(robot: SimReadyRobot): SimReady {
  const check = simulationCheck(robot.simulation);
  if (!check) return { ready: false, reasons: ["Not checked yet."] };
  if (check.commit !== robot.sourceRef)
    return {
      ready: false,
      reasons: ["Checked at another commit: waiting for a new check."],
    };
  if (!check.ok)
    return {
      ready: false,
      reasons: [check.error ?? "It did not load in MuJoCo."],
    };
  const held = heldSimulation(robot.sourceRepo);
  if (held) return { ready: false, reasons: [held] };
  const reasons: string[] = [];
  const changed = (check.adjustments ?? []).filter((a) => !NEUTRAL.has(a));
  if (changed.length > 0)
    reasons.push(
      "MuJoCo loads it only with adjusted physics (its masses, inertias or meshes as written are refused).",
    );
  const raw = (check as { physics?: unknown }).physics;
  const physics = physicsCheck(raw);
  if (!physics)
    reasons.push(
      raw ? "Checked with an older physics check." : "Physics not checked yet.",
    );
  else reasons.push(...physics.problems);
  if (reasons.length > 0) return { ready: false, reasons };
  return { ready: true, commit: check.commit, checkedAt: check.checkedAt };
}
