import type { MainModule, MjModel } from "@mujoco/mujoco";
import {
  applyControls,
  type ControlData,
  type ModelArrays,
  jointTargets,
  readControls,
  startTargets,
} from "@/lib/simulate/control";

// The worker's physics check (BUILD_PLAN 2b, docs/SIM_REPLAY_PLAN.md b):
// once a robot's model loads in MuJoCo, it runs for a few seconds with
// gravity, held where it starts by the same controls as "Try it in the
// browser" (control.ts). The measures are kept with the load check
// (RobotModel.simulation.physics); judgePhysics, a pure function, reads
// them; sim-ready.ts decides the badge. Nothing here reads the database.

/** Bumped when the check or its thresholds change: older results re-run. */
// 2 (2026-11-08): joints that follow a driven one count as driven; the
// tilt of a free-standing robot is recorded (the lead's dry run).
// 3 (2026-11-08): endDrift, fastestPart and the torque-driven joints recorded, to
// read the dry run's "still moving" failures.
// 4 (2026-11-08): joints only torque or speed motors drive are held by
// Robotheca's joint targets during the check (the owner's yes).
// 5 (2026-11-11): the drift is stored exact, not rounded to the
// millimetre, so the 1 cm limit compares the real value.
export const PHYSICS_VERSION = 5;

/** Simulated time: long enough for a held robot to settle. */
export const SETTLE_SECONDS = 3;
/** At most this many steps, whatever the model's time step. */
const MAX_STEPS = 30_000;
/** The speeds are read over the last half second. */
const END_SECONDS = 0.5;

/**
 * A free-standing robot tipped further than this fell over: recorded, not
 * a failure (the owner, 2026-11-08: it needs its controller to stand).
 */
export const FELL_OVER_DEGREES = 45;
export const fellOver = (tiltDegrees: number | null | undefined): boolean =>
  typeof tiltDegrees === "number" && tiltDegrees > FELL_OVER_DEGREES;

/** Thresholds (calibrated on the live models after a deploy). */
export const PHYSICS_LIMITS = {
  /**
   * How far any part may still move in the last half second (m): the
   * owner's 1 cm of 2026-11-09 (proposal B). A part shaking in place
   * reads fast but stays put; the speed and spin are recorded, not judged.
   */
  endDrift: 0.01,
  /** A part farther than this many model sizes from its start flew off. */
  extents: 3,
  /** ...and never less than this (m): a small robot may still sag. */
  minDisplacement: 1,
};

export interface PhysicsMeasures {
  /** Simulated seconds. */
  seconds: number;
  /** No invalid number (NaN, infinity) in positions or speeds. */
  finite: boolean;
  /** MuJoCo's own warnings of a blow-up (bad accelerations, positions, speeds). */
  unstable: boolean;
  /** The model's size (m), MuJoCo's extent. */
  extent: number;
  /** The farthest any part moved from where it started (m). */
  maxDisplacement: number;
  /** The fastest part during the last half second (m/s). */
  endSpeed: number;
  /** The fastest spin during the last half second (rad/s). */
  endSpin: number;
  /** Parts that can move. */
  movingBodies: number;
  /** Moving parts without a positive, finite mass and inertia. */
  invalidMasses: number;
  /** All parts' mass (kg). */
  totalMass: number;
  /** Hinge and slide joints. */
  joints: number;
  /** Of them, joints with limits. */
  limited: number;
  /** Hinges without limits (continuous joints: wheels). */
  unlimitedHinges: number;
  /**
   * Joints a motor drives or that have an effort limit, or that follow one
   * of those (a URDF mimic joint).
   */
  driven: number;
  /** Of the driven joints, those driven only by following another. */
  coupled: number;
  /**
   * How far a free-standing robot (a free joint) tipped in the 3 seconds,
   * in degrees; null for a robot fixed to the ground. Recorded, never a
   * reason to fail (falling over is the owner's question, 2026-11-08).
   */
  tiltDegrees: number | null;
  /**
   * How far any part moved during the last half second (m): a swing or a
   * drift moves far, a jitter of touching parts barely at all. Recorded to
   * read "still moving" (the lead's dry run, 2026-11-08).
   */
  endDrift: number;
  /** The part moving fastest at the end, by the model's name for it. */
  fastestPart: string | null;
  /**
   * Joints driven only by torque or speed motors, held during the check by
   * Robotheca's own joint targets (else the robot hangs limp and swings).
   */
  heldJoints: number;
  /** The model's motors (actuators). */
  motors: number;
}

export interface PhysicsCheck extends PhysicsMeasures {
  version: number;
  passed: boolean;
  /** Why not, in plain words; empty when it passed. */
  problems: string[];
}

// mjtJoint and mjtTrn values.
const SLIDE = 2;
const HINGE = 3;
const FREE = 0;
const TRN_JOINT = 0;
// mjtEq: a joint tied to another (URDF mimic joints).
const EQ_JOINT = 2;

const finiteAll = (a: ArrayLike<number>) => {
  for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) return false;
  return true;
};

/** Runs the settle test on a compiled model; the model is not changed. */
export function measurePhysics(
  mujoco: MainModule,
  model: MjModel,
): PhysicsMeasures {
  const m = model as unknown as Record<string, ArrayLike<number>> & {
    nbody: number;
    njnt: number;
    nu: number;
    nkey: number;
    opt: { timestep: number };
    stat: { extent: number };
  };
  const statics = countStatics(m);
  const data = new mujoco.MjData(model);
  try {
    if (m.nkey > 0) mujoco.mj_resetDataKeyframe(model, data, 0);
    mujoco.mj_forward(model, data);
    const arrays = Object.assign(model, {
      jointName: (i: number) => model.jnt(i).name,
      actuatorName: (i: number) => model.actuator(i).name,
    }) as unknown as ModelArrays;
    const { mode, controls } = readControls(arrays);
    const d = data as unknown as ControlData & {
      xpos: ArrayLike<number>;
      xmat: ArrayLike<number>;
      xipos: ArrayLike<number>;
      cvel: ArrayLike<number>;
      warning: { get(i: number): { number: number } | undefined };
    };
    const targets = startTargets(
      mode,
      controls,
      d,
      m.nkey > 0 ? m.key_ctrl : null,
    );
    // Joints only torque or speed motors drive are held by Robotheca's own
    // joint targets during the check, as the browser holds a model without
    // motors: the check is about the model holding together, not about its
    // creator's controller (the owner, 2026-11-08). Position servos keep
    // their own targets.
    const servoJoints = new Set<number>();
    const motorJoints = new Set<number>();
    if (mode === "motors")
      for (const c of controls) {
        if (c.joint < 0) continue;
        (c.unit === "ctrl" ? motorJoints : servoJoints).add(c.joint);
      }
    const held = jointTargets(arrays).filter(
      (c) => motorJoints.has(c.joint) && !servoJoints.has(c.joint),
    );
    const heldTargets = startTargets("joints", held, d, null);
    const start = Float64Array.from(d.xpos);
    const moving = movingBodies(m);
    // A free-standing robot's root: its up axis now, to measure its tilt.
    let root = -1;
    for (let j = 0; j < m.njnt && root < 0; j++)
      if (m.jnt_type[j] === FREE) root = m.jnt_bodyid[j];
    const upOf = (b: number) => [
      d.xmat[9 * b + 2],
      d.xmat[9 * b + 5],
      d.xmat[9 * b + 8],
    ];
    const startUp = root >= 0 ? upOf(root) : null;
    const timestep = m.opt.timestep;
    const steps = Math.min(MAX_STEPS, Math.round(SETTLE_SECONDS / timestep));
    const endFrom = steps - Math.round(END_SECONDS / timestep);

    let finite = true;
    let maxDisplacement = 0;
    let endSpeed = 0;
    let endSpin = 0;
    let fastest = -1;
    // Where each part was when the last half second began.
    let endStart: Float64Array | null = null;
    // Each part's centre of mass before the step (the last half second).
    let prevCom: Float64Array | null = null;
    for (let s = 0; s < steps; s++) {
      if (s >= endFrom) prevCom = Float64Array.from(d.xipos);
      applyControls(mode, controls, targets, d);
      if (held.length > 0) applyControls("joints", held, heldTargets, d);
      mujoco.mj_step(model, data);
      if (s % 25 !== 0 && s < endFrom) continue;
      if (!finiteAll(d.qpos) || !finiteAll(d.qvel)) {
        finite = false;
        break;
      }
      if (s >= endFrom && !endStart) endStart = Float64Array.from(d.xpos);
      for (const b of moving) {
        const dx = d.xpos[3 * b] - start[3 * b];
        const dy = d.xpos[3 * b + 1] - start[3 * b + 1];
        const dz = d.xpos[3 * b + 2] - start[3 * b + 2];
        maxDisplacement = Math.max(maxDisplacement, Math.hypot(dx, dy, dz));
        if (s >= endFrom) {
          // The spin is the same at every point of a part; cvel's linear
          // part is not the part's own speed (it is taken at a point near
          // the robot's root), so the speed comes from how far the part's
          // centre of mass moved in this one step (version 3).
          const v = d.cvel;
          endSpin = Math.max(
            endSpin,
            Math.hypot(v[6 * b], v[6 * b + 1], v[6 * b + 2]),
          );
          if (!prevCom) continue;
          const speed =
            Math.hypot(
              d.xipos[3 * b] - prevCom[3 * b],
              d.xipos[3 * b + 1] - prevCom[3 * b + 1],
              d.xipos[3 * b + 2] - prevCom[3 * b + 2],
            ) / timestep;
          if (speed > endSpeed) {
            endSpeed = speed;
            fastest = b;
          }
        }
      }
    }
    // How far any part really moved in the last half second: a swing or a
    // drift moves far, a jitter of touching parts barely at all.
    let endDrift = 0;
    if (endStart && finite)
      for (const b of moving)
        endDrift = Math.max(
          endDrift,
          Math.hypot(
            d.xpos[3 * b] - endStart[3 * b],
            d.xpos[3 * b + 1] - endStart[3 * b + 1],
            d.xpos[3 * b + 2] - endStart[3 * b + 2],
          ),
        );
    const warned = [
      mujoco.mjtWarning.mjWARN_BADQACC,
      mujoco.mjtWarning.mjWARN_BADQPOS,
      mujoco.mjtWarning.mjWARN_BADQVEL,
    ].some((w) => (d.warning.get(w.value as number)?.number ?? 0) > 0);
    let tiltDegrees: number | null = null;
    if (startUp && finite) {
      const up = upOf(root);
      const cos = Math.min(
        1,
        Math.max(
          -1,
          up[0] * startUp[0] + up[1] * startUp[1] + up[2] * startUp[2],
        ),
      );
      tiltDegrees = Math.round((Math.acos(cos) * 180) / Math.PI);
    }

    return {
      tiltDegrees,
      // The exact drift (the owner, 2026-11-11): rounded to the millimetre,
      // 10.4 mm read as 10 mm and passed the 1 cm limit.
      endDrift,
      fastestPart: fastest >= 0 ? model.body(fastest).name || null : null,
      heldJoints: held.length,
      seconds: Math.round(steps * timestep * 1000) / 1000,
      finite,
      unstable: warned,
      extent: m.stat.extent,
      // Up to the first invalid number (JSON keeps no infinity).
      maxDisplacement,
      endSpeed,
      endSpin,
      movingBodies: moving.length,
      ...statics,
    };
  } finally {
    data.delete();
  }
}

type Arrays = Record<string, ArrayLike<number>> & {
  nbody: number;
  njnt: number;
  nu: number;
  neq?: number;
};

/** Parts that can move: those not welded to the world. */
function movingBodies(m: Arrays): number[] {
  const out: number[] = [];
  for (let b = 1; b < m.nbody; b++) if (m.body_weldid[b] !== 0) out.push(b);
  return out;
}

/** The model's masses, joints and motors, as compiled. */
export function countStatics(
  m: Arrays,
): Pick<
  PhysicsMeasures,
  | "invalidMasses"
  | "totalMass"
  | "joints"
  | "limited"
  | "unlimitedHinges"
  | "driven"
  | "coupled"
  | "motors"
> {
  let invalidMasses = 0;
  let totalMass = 0;
  for (let b = 1; b < m.nbody; b++) {
    const mass = m.body_mass[b];
    if (Number.isFinite(mass)) totalMass += mass;
    if (m.body_weldid[b] === 0) continue;
    const inertia = [0, 1, 2].map((k) => m.body_inertia[3 * b + k]);
    if (
      !(Number.isFinite(mass) && mass > 0) ||
      !inertia.every((v) => Number.isFinite(v) && v > 0)
    )
      invalidMasses++;
  }
  const motorOn = new Set<number>();
  for (let a = 0; a < m.nu; a++)
    if (m.actuator_trntype[a] === TRN_JOINT)
      motorOn.add(m.actuator_trnid[2 * a]);
  let joints = 0;
  let limited = 0;
  let unlimitedHinges = 0;
  const own = new Set<number>();
  const moving: number[] = [];
  for (let j = 0; j < m.njnt; j++) {
    const type = m.jnt_type[j];
    if (type !== HINGE && type !== SLIDE) continue;
    joints++;
    moving.push(j);
    if (m.jnt_limited[j]) limited++;
    else if (type === HINGE) unlimitedHinges++;
    if (motorOn.has(j) || m.jnt_actfrclimited?.[j]) own.add(j);
  }
  // A joint that follows another (a URDF <mimic>, which MuJoCo loads as an
  // active joint equality; the lead's dry run of 2026-11-08: Asimov 1's
  // gripper) is driven when the one it is tied to is; a joint locked to a
  // fixed value (no second joint) is held. Followed through chains.
  const driven = new Set(own);
  for (let changed = true; changed;) {
    changed = false;
    for (let e = 0; e < (m.neq ?? 0); e++) {
      if (m.eq_type[e] !== EQ_JOINT || !m.eq_active0?.[e]) continue;
      const a = m.eq_obj1id[e];
      const b = m.eq_obj2id[e];
      const tie = (from: number, to: number) => {
        if (to >= 0 && !driven.has(to) && (from < 0 || driven.has(from))) {
          driven.add(to);
          changed = true;
        }
      };
      tie(b, a);
      tie(a, b);
    }
  }
  const drivenMoving = moving.filter((j) => driven.has(j)).length;
  return {
    invalidMasses,
    totalMass: Math.round(totalMass * 1e6) / 1e6,
    joints,
    limited,
    unlimitedHinges,
    driven: drivenMoving,
    coupled: drivenMoving - moving.filter((j) => own.has(j)).length,
    motors: m.nu,
  };
}

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

/** Whether the measures pass, and why not, in plain words. */
export function judgePhysics(measures: PhysicsMeasures): PhysicsCheck {
  const problems: string[] = [];
  const m = measures;
  if (!m.finite)
    problems.push("Its numbers became invalid while it ran (NaN).");
  if (m.unstable)
    problems.push("MuJoCo found it unstable and had to reset it.");
  if (
    m.finite &&
    m.maxDisplacement >
      Math.max(
        PHYSICS_LIMITS.extents * m.extent,
        PHYSICS_LIMITS.minDisplacement,
      )
  )
    problems.push(
      `A part moved ${m.maxDisplacement.toFixed(1)} m from where it started: it flew off or fell away.`,
    );
  if (m.finite && m.endDrift > PHYSICS_LIMITS.endDrift)
    problems.push(
      `It was still moving after ${m.seconds} seconds (a part moved ${(m.endDrift * 1000).toFixed(1)} mm in the last half second).`,
    );
  if (m.invalidMasses > 0)
    problems.push(
      `${plural(m.invalidMasses, "moving part has", "moving parts have")} no valid mass or inertia.`,
    );
  if (m.joints === 0) problems.push("It has no joints that move.");
  const noLimit = m.joints - m.limited - m.unlimitedHinges;
  if (noLimit > 0)
    problems.push(
      `${plural(noLimit, "sliding joint has", "sliding joints have")} no limits.`,
    );
  const undriven = m.joints - m.driven;
  if (m.joints > 0 && undriven > 0)
    problems.push(
      `${plural(undriven, "joint has", "joints have")} no motor and no effort limit.`,
    );
  return {
    version: PHYSICS_VERSION,
    ...m,
    passed: problems.length === 0,
    problems,
  };
}

/** A check that could not run to its end (MuJoCo stopped during the steps). */
export function failedPhysics(message: string): PhysicsCheck {
  return {
    version: PHYSICS_VERSION,
    seconds: 0,
    finite: false,
    unstable: true,
    extent: 0,
    maxDisplacement: 0,
    endSpeed: 0,
    endSpin: 0,
    movingBodies: 0,
    invalidMasses: 0,
    totalMass: 0,
    joints: 0,
    limited: 0,
    unlimitedHinges: 0,
    driven: 0,
    coupled: 0,
    tiltDegrees: null,
    endDrift: 0,
    fastestPart: null,
    heldJoints: 0,
    motors: 0,
    passed: false,
    problems: [`The physics check stopped: ${message.slice(0, 200)}`],
  };
}

/** The stored physics check, when it is one of the current version. */
export function physicsCheck(value: unknown): PhysicsCheck | null {
  if (!value || typeof value !== "object") return null;
  const p = value as Partial<PhysicsCheck>;
  return p.version === PHYSICS_VERSION &&
    typeof p.passed === "boolean" &&
    Array.isArray(p.problems)
    ? (p as PhysicsCheck)
    : null;
}
