import { describe, expect, it } from "vitest";
import type { Evidence } from "@/lib/scout/evidence";
import type { Find } from "@/lib/scout/github";
import {
  hardwareIn,
  keptToRead,
  licenceOf,
  NO_LICENCE,
  notABuild,
  READ_FIRST,
} from "@/lib/scout/hardware";
import { scoutNotes, withEvidence } from "@/lib/scout/run";

// The scout's tighter rule (the owner's brief of 2026-11-10): hardware is
// a parts list, CAD or print files OUTSIDE a model's folder; simulators and
// collections are left out; a find without a licence file is never
// "possibly buildable". Sample file lists here; the second trial's 20 real
// lists get their own test when the lead sends them.

describe("hardwareIn", () => {
  it("does not count a robot's meshes inside its model folders", () => {
    const model = hardwareIn([
      "README.md",
      "my_robot_description/urdf/robot.urdf",
      "my_robot_description/meshes/base.stl",
      "assets/arm.STL",
      "mjcf/scene.xml",
      "mjcf/parts/link1.stl",
      "sim/robot/robot.urdf",
      "sim/robot/link.stl",
      "sim/robot/cad/link.step",
    ]);
    expect(model.kinds).toEqual([]);
    expect(model.modelFiles).toBe(5);
  });

  it("counts print and CAD files outside them, and a parts list anywhere", () => {
    const build = hardwareIn([
      "LICENSE",
      "hardware/print/leg.stl",
      "hardware/cad/body.step",
      "pcb/board.kicad_pcb",
      "docs/BOM.csv",
      "urdf/robot.urdf",
      "urdf/meshes/leg.stl",
    ]);
    expect(build.kinds).toEqual(["cad", "board", "parts", "print"]);
    expect(build.files.map((f) => f.path)).toEqual([
      "urdf/robot.urdf",
      "hardware/cad/body.step",
      "pcb/board.kicad_pcb",
      "docs/BOM.csv",
      "hardware/print/leg.stl",
    ]);
    expect(build.licenceFiles).toEqual(["LICENSE"]);
    // A parts list inside a model folder still counts.
    expect(hardwareIn(["description/parts_list.md"]).kinds).toEqual(["parts"]);
    // A URDF at the root does not make the whole repository a model.
    expect(
      hardwareIn(["robot.urdf", "stl/leg.stl", "stl/arm.stl"]).kinds,
    ).toEqual(["print"]);
  });
});

describe("no separate model folder (the owner, 2026-11-11)", () => {
  it("counts a top-level meshes/ as print files when the model file is at the top", () => {
    expect(
      hardwareIn(["robot.urdf", "meshes/Chassis.stl", "meshes/Holder.stl"])
        .kinds,
    ).toEqual(["print"]);
  });

  it("keeps the rule when the repository has a model folder of its own", () => {
    // The URDF in its own folder, or a description folder beside meshes/.
    expect(hardwareIn(["urdf/robot.urdf", "meshes/base.stl"]).kinds).toEqual(
      [],
    );
    expect(
      hardwareIn(["robot.urdf", "meshes/a.stl", "arm_description/b.stl"]).kinds,
    ).toEqual([]);
    // Meshes with no model file at all (a model-only repository).
    expect(hardwareIn(["meshes/base.stl", "scene/x.py"]).kinds).toEqual([]);
  });
});

describe("notABuild", () => {
  const few = { urdfFolders: 1 };
  it("leaves out simulators, models for them and datasets, by name or description", () => {
    for (const name of [
      "webots",
      "object_sim",
      "mujoco-learning",
      "mujoco-ur5-model",
      "jvrc_mj_description",
      "allex_model",
      "x2_human_mujoco",
      "mc_mujoco",
      "simulations",
    ])
      expect(notABuild({ name, description: null, hardware: few })).toBe(
        "simulator",
      );
    expect(
      notABuild({
        name: "cool-project",
        description: "An open-source robot simulator",
        hardware: few,
      }),
    ).toBe("simulator");
  });

  it("leaves out a collection of many models", () => {
    expect(
      notABuild({
        name: "robot-universe",
        description: null,
        hardware: { urdfFolders: 40 },
      }),
    ).toBe("collection");
  });

  it("keeps a robot, even one that comes with a simulation", () => {
    for (const name of ["Marcos", "SlabRobot", "modulino_smars"])
      expect(notABuild({ name, description: null, hardware: few })).toBe(null);
    expect(
      notABuild({
        name: "small-quadruped",
        description: "A 3D printed quadruped, with a simulation in Gazebo",
        hardware: few,
      }),
    ).toBe(null);
  });
});

describe("the licence beside each find", () => {
  it("names GitHub's reading, a file to read, or no licence at all", () => {
    expect(licenceOf("GPL-3.0", ["LICENSE"])).toEqual({
      group: "buildable",
      licence: "GPL-3.0",
    });
    expect(licenceOf(null, ["LICENSE.md"])).toEqual({
      group: "buildable",
      licence: "Licence file not recognised (LICENSE.md): read it",
    });
    expect(licenceOf(null, [])).toEqual({
      group: "ask_creator",
      licence: NO_LICENCE,
    });
  });
});

describe("withEvidence with the tighter rule", () => {
  const find = (fullName: string): Find => ({
    url: `https://github.com/${fullName}`,
    fullName,
    description: null,
    stars: null,
    topics: [],
    files: [],
    via: ["urdf"],
    fork: false,
    archived: false,
  });
  const ev = (over: Partial<Evidence>): Evidence => ({
    stars: 1,
    description: null,
    fork: false,
    archived: false,
    files: [],
    kinds: ["print"],
    notABuild: null,
    readFirst: false,
    licence: "MIT",
    group: "buildable",
    ...over,
  });

  it("drops what is not a build, and lists finds without a licence below the buildable ones", async () => {
    const evidence: Record<string, Evidence> = {
      "a/no-licence-popular": ev({
        stars: 900,
        kinds: ["print", "parts"],
        licence: NO_LICENCE,
        group: "ask_creator",
      }),
      "a/licensed": ev({ stars: 2 }),
      "a/simulator": ev({ notABuild: "simulator", stars: 5000 }),
      "a/collection": ev({ notABuild: "collection" }),
      "a/model-only": ev({ kinds: [] }),
    };
    const { kept, leftOut } = await withEvidence(
      Object.keys(evidence).map(find),
      async (name) => evidence[name],
    );
    expect(kept.map((f) => [f.fullName, f.group, f.licence])).toEqual([
      ["a/licensed", "buildable", "MIT"],
      ["a/no-licence-popular", "ask_creator", NO_LICENCE],
    ]);
    expect(leftOut).toEqual({ noHardware: 1, notBuilds: 2, unread: 0 });
  });
});

// The third trial (2026-11-11, docs/sim-ready/scout-third-trial-2026-11-11.md):
// its finds came without file lists, so these are sample lists shaped as
// the lead's write-up describes each one.
describe("the third trial's three changes", () => {
  it("does not count print files inside a simulation's resources (IHMC's examples)", () => {
    const ihmc = hardwareIn([
      "example-simulations/src/main/resources/models/valkyrie/pelvis.stl",
      "example-simulations/src/main/resources/models/valkyrie/torso.stl",
      "ihmc-robotics-toolkit/src/main/java/Robot.java",
    ]);
    expect(ihmc.kinds).toEqual([]);
    expect(ihmc.modelFiles).toBe(2);
  });

  it("does not count one printable file beside a robot model (the student simulation projects)", () => {
    expect(
      hardwareIn(["robot.urdf", "base_link.STL", "sim.slx"]).kinds,
    ).toEqual([]);
    // Several print files beside a model count; one with no model too
    // (Climbing-Robot: one STL in 3D_Printing/).
    expect(
      hardwareIn(["robot.urdf", "print/a.stl", "print/b.stl"]).kinds,
    ).toEqual(["print"]);
    expect(hardwareIn(["3D_Printing/holder.stl", "main.ino"]).kinds).toEqual([
      "print",
    ]);
  });

  it("keeps a find named like a model when it has a parts list or CAD, for a person to read", () => {
    const sim = notABuild({
      name: "legged_robot_model",
      description: null,
      hardware: { urdfFolders: 1 },
    });
    expect(sim).toBe("simulator");
    expect(keptToRead(sim, ["parts", "print"])).toBe(true);
    expect(keptToRead(sim, ["cad"])).toBe(true);
    expect(keptToRead(sim, ["board"])).toBe(true);
    // Print files alone do not save it; a collection is never kept.
    expect(keptToRead(sim, ["print"])).toBe(false);
    expect(keptToRead(sim, [])).toBe(false);
    expect(keptToRead("collection", ["cad", "parts"])).toBe(false);
    expect(keptToRead(null, ["parts"])).toBe(false);
  });

  it("marks such a find in the run, and still drops one without a parts list or CAD", async () => {
    const find = (fullName: string): Find => ({
      url: `https://github.com/${fullName}`,
      fullName,
      description: null,
      stars: null,
      topics: [],
      files: [],
      via: ["urdf"],
      fork: false,
      archived: false,
    });
    const base: Evidence = {
      stars: 1,
      description: null,
      fork: false,
      archived: false,
      files: [],
      kinds: ["parts"],
      notABuild: "simulator",
      readFirst: true,
      licence: "MIT",
      group: "buildable",
    };
    const evidence: Record<string, Evidence> = {
      "a/arm_model": base,
      "a/arm_sim": { ...base, kinds: ["print"], readFirst: false },
    };
    const { kept, leftOut } = await withEvidence(
      Object.keys(evidence).map(find),
      async (name) => evidence[name],
    );
    expect(kept.map((f) => [f.fullName, f.note])).toEqual([
      ["a/arm_model", READ_FIRST],
    ]);
    expect(leftOut.notBuilds).toBe(1);
    expect(scoutNotes(kept[0], "2026-11-11")).toContain("Read it first:");
  });
});
