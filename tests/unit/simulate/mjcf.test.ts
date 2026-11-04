import { describe, expect, it } from "vitest";
import { mjcfFiles, normalise, scanMjcf } from "@/lib/simulate/mjcf";
import { mjcfScene, planWithFiles, simulationPlan } from "@/lib/simulate/plan";

describe("scanMjcf", () => {
  it("reads includes, compiler folders, meshes and textures, not comments", () => {
    expect(
      scanMjcf(`<mujoco>
        <!-- <include file="old.xml"/> -->
        <compiler angle="radian" meshdir='../meshes'/>
        <include file="robot.xml"/>
        <asset>
          <mesh name="base" file="base.STL"/>
          <mesh name="box" vertex="0 0 0 1 0 0 0 1 0 0 0 1"/>
          <texture type="skybox" builtin="gradient"/>
          <texture name="t" file="wood.png"/>
          <hfield name="h" file="hills.png"/>
        </asset>
      </mujoco>`),
    ).toEqual({
      includes: ["robot.xml"],
      meshes: ["base.STL"],
      textures: ["wood.png"],
      others: ["hills.png"],
      meshdir: "../meshes",
    });
  });
});

describe("normalise", () => {
  it("resolves ../ inside the repository, refuses absolute paths", () => {
    expect(normalise("a/x/../m/box.stl")).toBe("a/m/box.stl");
    expect(normalise("../outside.stl")).toBeNull();
    expect(normalise("/home/someone/meshes/base.stl")).toBeNull();
    expect(normalise("C:\\Users\\someone\\base.stl")).toBeNull();
  });
});

describe("mjcfFiles", () => {
  const texts: Record<string, string> = {
    "sim/xml/scene.xml": `<mujoco><include file="robot.xml"/></mujoco>`,
    "sim/xml/robot.xml": `<mujoco><compiler meshdir="../meshes"/><asset><mesh file="base.stl"/></asset></mujoco>`,
  };
  const files = [
    { path: "sim/xml/scene.xml", size: 100 },
    { path: "sim/xml/robot.xml", size: 200 },
    { path: "sim/meshes/BASE.STL", size: 5000 },
  ];
  const read = async (f: { path: string }) => texts[f.path];

  it("lists the model's files, matching names that differ in case", async () => {
    expect(await mjcfFiles("sim/xml/scene.xml", files, read)).toEqual({
      ok: true,
      xml: [
        { name: "sim/xml/scene.xml", path: "sim/xml/scene.xml", size: 100 },
        { name: "sim/xml/robot.xml", path: "sim/xml/robot.xml", size: 200 },
      ],
      assets: [
        {
          name: "sim/meshes/base.stl",
          path: "sim/meshes/BASE.STL",
          size: 5000,
        },
      ],
    });
  });

  it("stops at a file that is not in the repository", async () => {
    expect(
      await mjcfFiles("sim/xml/scene.xml", files.slice(0, 2), read),
    ).toEqual({ ok: false, missing: "base.stl" });
  });

  it("names a folder on the creator's computer", async () => {
    // HighTorque Mini Dog's scene (2026-10-07).
    const own = {
      "x/scene.xml": `<mujoco><compiler meshdir="/home/sunteng/robots/meshes/"/><asset><mesh file="base_link_simple.STL"/></asset></mujoco>`,
    };
    expect(
      await mjcfFiles(
        "x/scene.xml",
        [{ path: "x/scene.xml", size: 1 }],
        async (f) => own[f.path as keyof typeof own],
      ),
    ).toEqual({
      ok: false,
      missing: "/home/sunteng/robots/meshes/base_link_simple.STL",
    });
  });
});

describe("mjcfScene", () => {
  it("finds scene.xml beside the URDF, or in a sibling xml folder", () => {
    // SO-101 and HighTorque Mini Dog.
    expect(
      mjcfScene("Simulation/SO101/so101_new_calib.urdf", [
        ["Simulation/SO101/so101_new_calib.xml", 1],
        ["Simulation/SO101/scene.xml", 1],
        ["Simulation/SO100/scene.xml", 1],
      ]),
    ).toBe("Simulation/SO101/scene.xml");
    expect(
      mjcfScene("hw/dog/urdf/dog.urdf", [
        ["hw/dog/xml/dog.xml", 1],
        ["hw/dog/xml/scene.xml", 1],
      ]),
    ).toBe("hw/dog/xml/scene.xml");
  });

  it("prefers scene.xml, and ignores other XML files and other robots' folders", () => {
    expect(
      mjcfScene("r/duck/robot.urdf", [
        ["r/duck/scene_position.xml", 1],
        ["r/duck/scene.xml", 1],
        ["r/bdx/scene.xml", 1],
      ]),
    ).toBe("r/duck/scene.xml");
    expect(
      mjcfScene("r/arm/arm.urdf", [
        ["r/arm/package.xml", 1],
        ["r/arm/arm.xml", 1],
        ["r/other/scene.xml", 1],
      ]),
    ).toBeNull();
  });
});

describe("simulationPlan", () => {
  const files = [
    { path: "urdf/arm.urdf", size: 10 },
    {
      path: "meshes/base.stl",
      size: 1000,
      ref: "package://arm/meshes/base.stl",
    },
  ];
  // The worker's check (item 22.2): a collision mesh the viewer never lists.
  const checked = [
    ...files,
    {
      path: "meshes/collision/base.stl",
      size: 500,
      ref: "../meshes/collision/base.STL",
    },
  ];
  const check = {
    commit: "a".repeat(40),
    files: checked,
    missing: [],
    ok: true,
    source: "mjcf",
    error: null,
    checkedAt: "2026-11-04T10:00:00.000Z",
  };
  const robot = {
    slug: "arm",
    name: "Arm",
    sourceRepo: "https://github.com/someone/arm",
    sourceRef: "a".repeat(40),
    repoTree: [
      ["urdf/arm.urdf", 10],
      ["urdf/scene.xml", 10],
      ["meshes/base.stl", 1000],
      ["meshes/collision/base.stl", 500],
    ],
    model: {
      kind: "URDF" as const,
      urdfPath: "urdf/arm.urdf",
      files,
      originalBytes: 1010,
      simulation: check,
    },
  };

  it("plans the checked files, collision meshes included, and the creator's scene", () => {
    const plan = simulationPlan(robot)!;
    expect(plan.urdf.files).toEqual(checked);
    expect(plan.urdf.bytes).toBe(1510);
    expect(plan.mjcf?.path).toBe("urdf/scene.xml");
  });

  it("has no plan unless the worker loaded the robot at its pinned commit", () => {
    const withCheck = (simulation: unknown) => ({
      ...robot,
      model: { ...robot.model, simulation },
    });
    expect(simulationPlan(withCheck(null))).toBeNull();
    expect(
      simulationPlan(
        withCheck({ ...check, ok: false, error: "Error opening file" }),
      ),
    ).toBeNull();
    expect(
      simulationPlan(withCheck({ ...check, commit: "b".repeat(40) })),
    ).toBeNull();
  });

  it("has no plan without a URDF, with meshes MuJoCo can't read, or above the limit", () => {
    expect(planWithFiles({ ...robot, model: null }, files)).toBeNull();
    expect(
      planWithFiles(robot, [files[0], { path: "meshes/base.dae", size: 1 }]),
    ).toBeNull();
    expect(
      planWithFiles(robot, [
        files[0],
        { path: "meshes/base.stl", size: 81 * 1024 * 1024 },
      ]),
    ).toBeNull();
  });
});
