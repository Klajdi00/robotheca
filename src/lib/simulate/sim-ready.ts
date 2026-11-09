import type { Adjustment } from "@/lib/simulate/adjust";
import { heldModel } from "@/lib/model/held";
import { heldSimulation } from "@/lib/simulate/held";
import { fellOver, judgePhysics, physicsCheck } from "@/lib/simulate/physics";
import {
  type SimulatedRobot,
  simulationCheck,
  simulationPlan,
} from "@/lib/simulate/plan";

// "Sim-ready" (BUILD_PLAN 2b): the rule, written once. A robot is
// Sim-ready when the worker's check, at the commit the robot is pinned
// to, shows that its model loads in MuJoCo as its creator wrote it, holds
// together for a few seconds with gravity, and passes the physics checks
// (physics.ts). Pure: the robot page, the Try page and tests read it.

/**
 * Whether the label shows on pages at all (the owner, 2026-11-08: on no
 * live page until the owner has seen the lead's dry run on the live
 * robots). Off unless SIM_READY_LABEL=on; the worker's check runs and is
 * stored either way.
 */
export const simReadyShown = (): boolean =>
  process.env.SIM_READY_LABEL === "on";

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
  | {
      ready: true;
      commit: string;
      checkedAt: string;
      /**
       * It tipped over in the check (a free-standing robot without its own
       * controller): still Sim-ready, and its page says it needs its
       * creator's controller to stand (the owner, 2026-11-08).
       */
      fallsOver: boolean;
    }
  | {
      ready: false;
      /** In plain words, for the admin pages and the page's note. */
      reasons: string[];
    };

/**
 * The files the simulation commands name: the URDF, and the creator's
 * MuJoCo scene when that is the model that loaded. Null when it does not
 * load at the pinned commit, or is not on GitHub.
 */
export function simulationFiles(robot: SimulatedRobot): {
  repo: string;
  commit: string;
  urdf: string;
  scene: string | null;
} | null {
  const plan = simulationPlan(robot);
  const repo = /^https:\/\/github\.com\/([^/]+\/[^/]+?)\/*$/.exec(
    robot.sourceRepo,
  )?.[1];
  if (!plan || !repo) return null;
  const check = simulationCheck(robot.model?.simulation);
  return {
    repo,
    commit: robot.sourceRef,
    urdf: plan.urdf.path,
    scene: check?.source === "mjcf" ? (plan.mjcf?.path ?? null) : null,
  };
}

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
  // A model held back after a check by eye is not the robot (or only part
  // of it): a pass on it does not count (the owner, 2026-11-09).
  const wrongModel = heldModel(robot.sourceRepo);
  if (wrongModel) return { ready: false, reasons: [wrongModel] };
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
  // Judged again from the stored measures with today's limits (proposal B,
  // 2026-11-09, changed the judgement only), so no new check is needed.
  else reasons.push(...judgePhysics(physics).problems);
  if (reasons.length > 0) return { ready: false, reasons };
  return {
    ready: true,
    commit: check.commit,
    checkedAt: check.checkedAt,
    fallsOver: physics !== null && fellOver(physics.tiltDegrees),
  };
}
