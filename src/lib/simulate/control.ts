// The simulator's sliders, read from a compiled MuJoCo model. A model with
// motors (actuators with a control range) is driven by them; otherwise each
// hinge and slide joint gets a target, held by a position controller that
// Robotheca adds (a spring and damper per joint, scaled by what the joint
// moves). Ranges are the model's own joint limits.

export interface ModelArrays {
  njnt: number;
  jnt_type: ArrayLike<number>;
  jnt_limited: ArrayLike<number>;
  jnt_range: ArrayLike<number>;
  jnt_qposadr: ArrayLike<number>;
  jnt_dofadr: ArrayLike<number>;
  qpos0: ArrayLike<number>;
  dof_invweight0: ArrayLike<number>;
  nu: number;
  actuator_trntype: ArrayLike<number>;
  actuator_trnid: ArrayLike<number>;
  actuator_ctrllimited: ArrayLike<number>;
  actuator_ctrlrange: ArrayLike<number>;
  actuator_biastype: ArrayLike<number>;
  /** mjNGAIN (10) values per actuator. */
  actuator_gainprm: ArrayLike<number>;
  /** mjNBIAS (10) values per actuator. */
  actuator_biasprm: ArrayLike<number>;
  jointName(i: number): string;
  actuatorName(i: number): string;
}

export interface Control {
  /** Actuator index (motors) or joint index (targets). */
  index: number;
  label: string;
  /** The joint it moves (-1: none), to light up what moves in the view. */
  joint: number;
  min: number;
  max: number;
  /** Starting value: the joint's rest position, inside the range. */
  value: number;
  /** For the label: hinge angles in degrees, slides in millimetres. */
  unit: "rad" | "m" | "ctrl";
  /** Joint targets: the joint's position and velocity slots, and gains. */
  qposadr?: number;
  dofadr?: number;
  kp?: number;
  kd?: number;
}

// mjtJoint and mjtTrn values.
const SLIDE = 2;
const HINGE = 3;
const TRN_JOINT = 0;
const BIAS_AFFINE = 1;
const NPRM = 10;

/** How fast a joint follows its target (rad/s): about half a second to settle. */
const STIFFNESS = 2 * Math.PI * 2;

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export function readControls(m: ModelArrays): {
  mode: "motors" | "joints";
  controls: Control[];
} {
  const motors: Control[] = [];
  for (let i = 0; i < m.nu; i++) {
    if (!m.actuator_ctrllimited[i]) continue;
    const min = m.actuator_ctrlrange[2 * i];
    const max = m.actuator_ctrlrange[2 * i + 1];
    if (!(max > min)) continue;
    // A motor on one joint is labelled by the joint. A position motor (a
    // spring towards its control) takes the joint's angle or length; other
    // motors take a plain value (force, speed).
    const joint =
      m.actuator_trntype[i] === TRN_JOINT ? m.actuator_trnid[2 * i] : -1;
    const kp = m.actuator_gainprm[NPRM * i];
    const position =
      joint >= 0 &&
      m.actuator_biastype[i] === BIAS_AFFINE &&
      kp > 0 &&
      m.actuator_biasprm[NPRM * i + 1] === -kp;
    const qpos = position ? m.qpos0[m.jnt_qposadr[joint]] : 0;
    motors.push({
      index: i,
      joint,
      label:
        m.actuatorName(i) ||
        (joint >= 0 ? m.jointName(joint) : `Motor ${i + 1}`),
      min,
      max,
      value: clamp(qpos, min, max),
      unit: !position
        ? "ctrl"
        : m.jnt_type[joint] === HINGE
          ? "rad"
          : m.jnt_type[joint] === SLIDE
            ? "m"
            : "ctrl",
    });
  }
  if (motors.length > 0) return { mode: "motors", controls: motors };
  return { mode: "joints", controls: jointTargets(m) };
}

/**
 * Robotheca's own target for each hinge and slide joint (a spring and
 * damper scaled by what the joint moves): how a model without motors is
 * held, and, in the worker's physics check, the joints only torque or
 * speed motors drive (the owner, 2026-11-08).
 */
export function jointTargets(m: ModelArrays): Control[] {
  const joints: Control[] = [];
  for (let j = 0; j < m.njnt; j++) {
    const type = m.jnt_type[j];
    if (type !== HINGE && type !== SLIDE) continue;
    const limited = Boolean(m.jnt_limited[j]);
    // A slide without limits has no range to show.
    if (!limited && type === SLIDE) continue;
    const min = limited ? m.jnt_range[2 * j] : -Math.PI;
    const max = limited ? m.jnt_range[2 * j + 1] : Math.PI;
    if (!(max > min)) continue;
    const dof = m.jnt_dofadr[j];
    const invWeight = m.dof_invweight0[dof];
    if (!(invWeight > 0)) continue;
    const inertia = 1 / invWeight;
    joints.push({
      index: j,
      joint: j,
      label: m.jointName(j) || `Joint ${j + 1}`,
      min,
      max,
      value: clamp(m.qpos0[m.jnt_qposadr[j]], min, max),
      unit: type === HINGE ? "rad" : "m",
      qposadr: m.jnt_qposadr[j],
      dofadr: dof,
      kp: inertia * STIFFNESS ** 2,
      kd: 2 * inertia * STIFFNESS,
    });
  }
  return joints;
}

/** The force a joint target asks for (critically damped spring). */
export function jointForce(
  control: Control,
  target: number,
  q: number,
  qd: number,
): number {
  return control.kp! * (target - q) - control.kd! * qd;
}

/** What the controls read and write in MuJoCo's MjData. */
export interface ControlData {
  ctrl: { [i: number]: number };
  qfrc_applied: { [i: number]: number };
  qpos: ArrayLike<number>;
  qvel: ArrayLike<number>;
}

/**
 * Where each control starts: a motor at the model's first keyframe when it
 * has one, a joint target where the joint is (after the keyframe), else
 * the control's own value. The browser and the worker's physics check
 * start the same way.
 */
export function startTargets(
  mode: "motors" | "joints",
  controls: Control[],
  data: Pick<ControlData, "qpos">,
  keyCtrl: ArrayLike<number> | null,
): number[] {
  return controls.map((c) =>
    mode === "motors" && keyCtrl
      ? clamp(keyCtrl[c.index] ?? c.value, c.min, c.max)
      : mode === "joints"
        ? clamp(data.qpos[c.qposadr!], c.min, c.max)
        : c.value,
  );
}

/** One step's commands: the motors' controls, or each joint target's force. */
export function applyControls(
  mode: "motors" | "joints",
  controls: Control[],
  targets: number[],
  data: ControlData,
): void {
  if (mode === "motors") {
    for (const [i, c] of controls.entries()) data.ctrl[c.index] = targets[i];
    return;
  }
  for (const [i, c] of controls.entries()) {
    data.qfrc_applied[c.dofadr!] = jointForce(
      c,
      targets[i],
      data.qpos[c.qposadr!],
      data.qvel[c.dofadr!],
    );
  }
}

/**
 * A joint's name as people read it (2026-10-11): "left_shoulder_joint" →
 * "Left shoulder", "shoulderPan" → "Shoulder pan", "joint3" → "Joint 3".
 * The model's own name stays available as the slider's tooltip.
 */
export function displayName(name: string): string {
  const words = name
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Za-z])(\d)/g, "$1 $2")
    .split(/[\s_\-.:/]+/)
    .filter(Boolean);
  const kept = words.filter((w) => !/^(joint|jnt|link)$/i.test(w));
  // "joint3" keeps its word: a number alone says nothing.
  const named = kept.some((w) => !/^\d+$/.test(w)) ? kept : words;
  const shown = named.join(" ").toLowerCase();
  return shown.charAt(0).toUpperCase() + shown.slice(1);
}

/** "−110°", "25 mm", "0.42": a slider value as people read it. */
export function formatControl(control: Control, value: number): string {
  if (control.unit === "rad") return `${Math.round((value * 180) / Math.PI)}°`;
  if (control.unit === "m") return `${Math.round(value * 1000)} mm`;
  return value.toFixed(2);
}
