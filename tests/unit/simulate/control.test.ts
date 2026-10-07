import loadMujoco from "@mujoco/mujoco";
import { beforeAll, describe, expect, it } from "vitest";
import {
  formatControl,
  jointForce,
  type ModelArrays,
  readControls,
} from "@/lib/simulate/control";

// Real models compiled by MuJoCo (the same WebAssembly build the browser
// loads), read the way the simulator reads them.

type Mujoco = Awaited<ReturnType<typeof loadMujoco>>;
let mujoco: Mujoco;

beforeAll(async () => {
  mujoco = await loadMujoco();
});

function arrays(xml: string): ModelArrays {
  const m = mujoco.MjModel.from_xml_string(xml);
  return Object.assign(m, {
    jointName: (i: number) => m.jnt(i).name,
    actuatorName: (i: number) => m.actuator(i).name,
  }) as unknown as ModelArrays;
}

const ARM = `<mujoco><worldbody><body>
  <joint name="shoulder" type="hinge" range="-90 90" limited="true"/>
  <geom type="capsule" size=".02" fromto="0 0 0 0 0 .2" mass="0.3"/>
  <body pos="0 0 .2">
    <joint name="wrist" type="hinge"/>
    <geom type="box" size=".02 .02 .05" mass="0.1"/>
    <body pos="0 0 .1">
      <joint name="slider" type="slide"/>
      <geom type="sphere" size=".01"/>
    </body>
  </body>
</body></worldbody>`;

describe("readControls", () => {
  it("gives each limited hinge its range, an unlimited one a full turn; skips free slides", () => {
    const { mode, controls } = readControls(arrays(`${ARM}</mujoco>`));
    expect(mode).toBe("joints");
    expect(controls.map((c) => [c.label, c.unit])).toEqual([
      ["shoulder", "rad"],
      ["wrist", "rad"],
    ]);
    expect(controls[0].min).toBeCloseTo(-Math.PI / 2);
    expect(controls[0].max).toBeCloseTo(Math.PI / 2);
    expect(controls[1].min).toBeCloseTo(-Math.PI);
    // Gains grow with what the joint moves: the shoulder carries the wrist.
    expect(controls[0].kp!).toBeGreaterThan(controls[1].kp!);
  });

  it("uses the creator's motors when the model has them", () => {
    const { mode, controls } = readControls(
      arrays(`${ARM}<actuator>
        <position name="shoulder motor" joint="shoulder" kp="20" ctrlrange="-1.5 1.5"/>
        <motor name="wrist torque" joint="wrist" ctrlrange="-1 1"/>
        <motor name="free" joint="slider"/>
      </actuator></mujoco>`),
    );
    expect(mode).toBe("motors");
    expect(controls.map((c) => [c.label, c.unit, c.min, c.max])).toEqual([
      ["shoulder motor", "rad", -1.5, 1.5],
      ["wrist torque", "ctrl", -1, 1],
    ]);
  });
});

describe("jointForce and formatControl", () => {
  it("pulls towards the target and damps speed", () => {
    const c = readControls(arrays(`${ARM}</mujoco>`)).controls[0];
    expect(jointForce(c, 1, 0, 0)).toBeGreaterThan(0);
    expect(jointForce(c, 0, 0, 1)).toBeLessThan(0);
    expect(formatControl(c, -Math.PI / 2)).toBe("-90°");
  });
});
