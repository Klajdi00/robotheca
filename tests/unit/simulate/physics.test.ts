import loadMujoco from "@mujoco/mujoco";
import { describe, expect, it } from "vitest";
import {
  fellOver,
  judgePhysics,
  measurePhysics,
  PHYSICS_VERSION,
  type PhysicsMeasures,
  physicsCheck,
} from "@/lib/simulate/physics";

// The worker's physics check (BUILD_PLAN 2b): a loaded model runs 3 s with
// gravity, held by the browser's own controls, and judgePhysics says
// whether it held together.

const inertial = (mass: number, at = "0 0 0.1") =>
  `<inertial><origin xyz="${at}"/><mass value="${mass}"/><inertia ixx="0.001" iyy="0.001" izz="0.001" ixy="0" ixz="0" iyz="0"/></inertial>`;
const box = `<collision><geometry><box size="0.02 0.02 0.2"/></geometry></collision>`;

/** A two-link arm on a fixed base, its joints as given. */
const arm = (joint1: string, joint2: string) => `<robot name="arm">
  <link name="base">${inertial(1, "0 0 0")}</link>
  <link name="upper">${inertial(0.2)}${box}</link>
  <link name="lower">${inertial(0.1)}${box}</link>
  <joint name="shoulder" ${joint1}><parent link="base"/><child link="upper"/><origin xyz="0 0 0.1"/><axis xyz="1 0 0"/></joint>
  <joint name="elbow" ${joint2}><parent link="upper"/><child link="lower"/><origin xyz="0 0 0.2"/><axis xyz="1 0 0"/></joint>
</robot>`;
const revolute = `type="revolute"><limit lower="-1.5" upper="1.5" effort="3" velocity="1"/></joint`;

async function run(xml: string, name = "robot.urdf") {
  const mujoco = await loadMujoco();
  const vfs = new mujoco.MjVFS();
  vfs.addBuffer(name, new TextEncoder().encode(xml));
  const model = mujoco.MjModel.from_xml_path(name, vfs);
  try {
    return measurePhysics(mujoco, model);
  } finally {
    model.delete();
    vfs.delete();
  }
}

// `type="revolute"><limit …/></joint` closes the joint tag the template opens.
const joint = (j: string) => j.replace(/<\/joint$/, "");

describe("the settle test in MuJoCo", () => {
  it("passes an arm with limits and effort limits, held where it starts", async () => {
    const measures = await run(arm(joint(revolute), joint(revolute)));
    expect(measures).toMatchObject({
      seconds: 3,
      finite: true,
      unstable: false,
      movingBodies: 2,
      invalidMasses: 0,
      joints: 2,
      limited: 2,
      unlimitedHinges: 0,
      driven: 2,
      motors: 0,
    });
    expect(measures.endSpeed).toBeLessThan(0.5);
    const check = judgePhysics(measures);
    expect(check.problems).toEqual([]);
    expect(check.passed).toBe(true);
  }, 60_000);

  it("counts a wheel (continuous joint) as a hinge without limits", async () => {
    const measures = await run(
      arm(
        joint(revolute),
        `type="continuous"><limit effort="1" velocity="5"/>`,
      ),
    );
    expect(measures).toMatchObject({
      joints: 2,
      limited: 1,
      unlimitedHinges: 1,
    });
    expect(judgePhysics(measures).passed).toBe(true);
  }, 60_000);

  it("finds joints with no motor and no effort limit", async () => {
    const measures = await run(
      arm(
        `type="revolute"><limit lower="-1" upper="1" velocity="1"/>`,
        `type="revolute"><limit lower="-1" upper="1" velocity="1"/>`,
      ),
    );
    expect(measures.driven).toBe(0);
    expect(judgePhysics(measures).problems).toContain(
      "2 joints have no motor and no effort limit.",
    );
  }, 60_000);

  it("finds a free robot that falls away (no floor)", async () => {
    const measures = await run(
      `<mujoco><worldbody><body name="b" pos="0 0 1"><freejoint/><geom type="box" size="0.1 0.1 0.1" mass="1"/>
        <body name="c" pos="0 0 0.2"><joint name="h" type="hinge" range="-1 1" actuatorfrcrange="-2 2"/><geom type="box" size="0.05 0.05 0.05" mass="0.2"/></body>
      </body></worldbody></mujoco>`,
      "scene.xml",
    );
    expect(measures.maxDisplacement).toBeGreaterThan(30);
    const check = judgePhysics(measures);
    expect(check.passed).toBe(false);
    expect(check.problems.join(" ")).toMatch(/flew off or fell away/);
  }, 60_000);

  it("passes the same robot standing on a floor", async () => {
    const measures = await run(
      `<mujoco><worldbody><geom type="plane" size="5 5 0.1"/><body name="b" pos="0 0 0.1"><freejoint/><geom type="box" size="0.1 0.1 0.1" mass="1"/>
        <body name="c" pos="0 0 0.2"><joint name="h" type="hinge" range="-1 1" actuatorfrcrange="-2 2"/><geom type="box" size="0.05 0.05 0.05" mass="0.2"/></body>
      </body></worldbody></mujoco>`,
      "scene.xml",
    );
    expect(judgePhysics(measures).problems).toEqual([]);
  }, 60_000);
});

describe("joints that follow another, and a robot that tips over", () => {
  // Asimov 1 (the lead's dry run, 2026-11-08): its gripper fingers follow
  // a driven joint (URDF <mimic>) and have no effort limit of their own.
  const gripper = (mimic: boolean) => `<robot name="gripper">
  <link name="base">${inertial(1, "0 0 0")}</link>
  <link name="left">${inertial(0.05)}${box}</link>
  <link name="right">${inertial(0.05)}${box}</link>
  <joint name="lead" type="prismatic"><parent link="base"/><child link="left"/><axis xyz="1 0 0"/><limit lower="0" upper="0.02" effort="5" velocity="1"/></joint>
  <joint name="follow" type="prismatic"><parent link="base"/><child link="right"/><axis xyz="-1 0 0"/><limit lower="0" upper="0.02" velocity="1"/>${mimic ? '<mimic joint="lead" multiplier="1" offset="0"/>' : ""}</joint>
</robot>`;

  it("counts a mimic joint as driven by the joint it follows", async () => {
    const measures = await run(gripper(true));
    expect(measures).toMatchObject({ joints: 2, driven: 2, coupled: 1 });
    expect(judgePhysics(measures).problems).toEqual([]);
  }, 60_000);

  it("still finds a joint that follows nothing and has no effort limit", async () => {
    const measures = await run(gripper(false));
    expect(measures).toMatchObject({ driven: 1, coupled: 0 });
    expect(judgePhysics(measures).problems).toContain(
      "1 joint has no motor and no effort limit.",
    );
  }, 60_000);

  it("records how far a free-standing robot tipped, and none for a fixed one", async () => {
    const tall = await run(
      `<mujoco><worldbody><geom type="plane" size="5 5 0.1"/>
        <body name="b" pos="0 0 0.52" euler="0 20 0"><freejoint/><geom type="box" size="0.03 0.03 0.5" mass="1"/>
        <body name="c" pos="0 0 0.5"><joint name="h" type="hinge" range="-1 1" actuatorfrcrange="-2 2"/><geom type="box" size="0.02 0.02 0.02" mass="0.1"/></body>
      </body></worldbody></mujoco>`,
      "scene.xml",
    );
    expect(tall.tiltDegrees).toBeGreaterThan(45);
    // Recorded only: falling over is the owner's question.
    expect(judgePhysics(tall).problems.join(" ")).not.toMatch(/tip|fell over/);
    expect(fellOver(tall.tiltDegrees)).toBe(true);
    expect((await run(arm(joint(revolute), joint(revolute)))).tiltDegrees).toBe(
      null,
    );
  }, 60_000);
});

describe("reading 'still moving' (the dry run, 2026-11-08)", () => {
  // MJCF ranges are in degrees.
  const arm = (actuators: string) => `<mujoco><worldbody>
    <body name="upper" pos="0 0 0.5"><joint name="j1" type="hinge" axis="1 0 0" range="-170 170"/><geom type="capsule" fromto="0 0 0 0 0.3 0" size="0.02" mass="0.3"/>
      <body name="lower" pos="0 0.3 0"><joint name="j2" type="hinge" axis="1 0 0" range="-170 170"/><geom type="capsule" fromto="0 0 0 0 0.3 0" size="0.02" mass="0.2"/></body>
    </body></worldbody><actuator>${actuators}</actuator></mujoco>`;

  it("holds a robot with torque motors by its joints, so it settles (the owner, 2026-11-08)", async () => {
    // Without that it hung limp and swung at about 1 m/s after 3 s.
    const torque = await run(
      arm(
        '<motor joint="j1" ctrlrange="-5 5"/><motor joint="j2" ctrlrange="-5 5"/>',
      ),
      "scene.xml",
    );
    expect(torque.heldJoints).toBe(2);
    expect(torque.endSpeed).toBeLessThan(0.05);
    expect(torque.endDrift).toBeLessThan(0.01);
    expect(judgePhysics(torque).passed).toBe(true);
  }, 60_000);

  it("holds the same arm with position servos", async () => {
    const held = await run(
      arm(
        '<position joint="j1" kp="20" kv="1" ctrlrange="-3 3"/><position joint="j2" kp="20" kv="1" ctrlrange="-3 3"/>',
      ),
      "scene.xml",
    );
    expect(held.heldJoints).toBe(0);
    expect(held.endDrift).toBeLessThan(0.01);
    expect(judgePhysics(held).passed).toBe(true);
  }, 60_000);
});

const good: PhysicsMeasures = {
  seconds: 3,
  finite: true,
  unstable: false,
  extent: 0.4,
  maxDisplacement: 0.05,
  endSpeed: 0.001,
  endSpin: 0.01,
  movingBodies: 6,
  invalidMasses: 0,
  totalMass: 1.2,
  joints: 6,
  limited: 6,
  unlimitedHinges: 0,
  driven: 6,
  coupled: 0,
  tiltDegrees: null,
  endDrift: 0,
  fastestPart: null,
  heldJoints: 0,
  motors: 6,
};

describe("judgePhysics", () => {
  it("names each problem in plain words", () => {
    const check = judgePhysics({
      ...good,
      finite: false,
      unstable: true,
      invalidMasses: 1,
      limited: 4,
      driven: 5,
    });
    expect(check.passed).toBe(false);
    expect(check.problems).toEqual([
      "Its numbers became invalid while it ran (NaN).",
      "MuJoCo found it unstable and had to reset it.",
      "1 moving part has no valid mass or inertia.",
      "2 sliding joints have no limits.",
      "1 joint has no motor and no effort limit.",
    ]);
  });

  it("allows a small robot to sag up to a metre, a large one three sizes", () => {
    const small = { ...good, extent: 0.2 };
    expect(judgePhysics({ ...small, maxDisplacement: 0.9 }).passed).toBe(true);
    expect(judgePhysics({ ...small, maxDisplacement: 1.1 }).passed).toBe(false);
    expect(
      judgePhysics({ ...good, extent: 2, maxDisplacement: 5.9 }).passed,
    ).toBe(true);
  });

  it("judges 'still moving' on the last half second's drift, 1 cm (proposal B, the owner, 2026-11-09)", () => {
    // The second dry run's numbers: shaking in place passes, however fast.
    const popi = { ...good, endSpeed: 0.52, endSpin: 3, endDrift: 0.001 };
    const armsync = { ...good, endSpeed: 2.35, endSpin: 4.7, endDrift: 0.002 };
    const openMabel = {
      ...good,
      endSpeed: 0.35,
      endSpin: 10.3,
      endDrift: 0.005,
    };
    const openzero = { ...good, endSpeed: 2.26, endSpin: 10.4, endDrift: 0.01 };
    for (const robot of [popi, armsync, openMabel, openzero])
      expect(judgePhysics(robot).passed).toBe(true);
    const nanoloong = {
      ...good,
      endSpeed: 15.3,
      endSpin: 149.2,
      endDrift: 0.028,
    };
    expect(judgePhysics(nanoloong).problems).toEqual([
      "It was still moving after 3 seconds (a part moved 28.0 mm in the last half second).",
    ]);
  });

  it("compares the exact drift with the 1 cm limit, never a rounded one (the owner, 2026-11-11)", () => {
    // Rounded to the millimetre, 10.4 mm read as 10 mm and passed.
    expect(judgePhysics({ ...good, endDrift: 0.0104 }).problems).toEqual([
      "It was still moving after 3 seconds (a part moved 10.4 mm in the last half second).",
    ]);
    expect(judgePhysics({ ...good, endDrift: 0.01 }).passed).toBe(true);
    expect(judgePhysics({ ...good, endDrift: 0.0099 }).passed).toBe(true);
    expect(judgePhysics({ ...good, endDrift: 0.010001 }).passed).toBe(false);
  });

  it("fails a model with nothing that moves", () => {
    expect(
      judgePhysics({ ...good, joints: 0, limited: 0, driven: 0 }).problems,
    ).toEqual(["It has no joints that move."]);
  });

  it("reads back only a stored check of the current version", () => {
    const stored = JSON.parse(JSON.stringify(judgePhysics(good)));
    expect(physicsCheck(stored)?.passed).toBe(true);
    expect(physicsCheck({ ...stored, version: PHYSICS_VERSION - 1 })).toBe(
      null,
    );
    expect(physicsCheck(null)).toBe(null);
  });
});

describe("the stored drift is the measured one", () => {
  it("keeps more than millimetre precision from the check", async () => {
    // A box still falling at the end: its drift is no whole number of
    // millimetres.
    const sag = await run(
      `<mujoco><worldbody><body name="b" pos="0 0 1"><freejoint/><geom type="box" size="0.1 0.1 0.1" mass="1"/>
        <body name="c" pos="0 0 0.2"><joint name="h" type="hinge" range="-1 1" actuatorfrcrange="-2 2"/><geom type="box" size="0.05 0.05 0.05" mass="0.2"/></body>
      </body></worldbody></mujoco>`,
      "scene.xml",
    );
    expect(sag.endDrift).toBeGreaterThan(0);
    expect(Math.round(sag.endDrift * 1000) / 1000).not.toBe(sag.endDrift);
  }, 60_000);
});
