import { describe, expect, it } from "vitest";
import {
  hasPrintableParts,
  buildabilityScore,
  type ScoreFacts,
  labelFacts,
  scoreLabel,
  weakest,
} from "@/lib/score/buildability";
import {
  isCodeLink,
  partsListDocument,
  readmeFacts,
  treeFacts,
} from "@/lib/score/facts";

const complete: ScoreFacts = {
  printableParts: 30,
  cadFiles: 4,
  cadLink: false,
  urdf: { missing: 0 },
  bom: { lines: 10, priced: 10, linked: 10 },
  linkedPartsList: false,
  code: true,
  linkedCode: false,
  howToRun: true,
  framework: "lerobot",
  readme: { chars: 4000, pictures: 6 },
  buildSteps: 5,
  simulationFiles: 2,
  hardwareLicense: "Apache-2.0",
  softwareLicense: "Apache-2.0",
  closedParts: [],
};
const empty: ScoreFacts = {
  printableParts: 0,
  cadFiles: 0,
  cadLink: false,
  urdf: null,
  bom: null,
  linkedPartsList: false,
  code: false,
  linkedCode: false,
  howToRun: false,
  framework: null,
  readme: null,
  buildSteps: 0,
  simulationFiles: 0,
  hardwareLicense: "NONE",
  softwareLicense: "NONE",
  closedParts: [],
};

const points = (facts: ScoreFacts) =>
  Object.fromEntries(
    buildabilityScore(facts).components.map((c) => [c.key, c.points]),
  );

describe("buildabilityScore", () => {
  it("gives 100 to a complete robot and 0 to an empty one, with no hints left or a hint everywhere", () => {
    const full = buildabilityScore(complete);
    expect(full.total).toBe(100);
    expect(full.components.every((c) => c.hint === null)).toBe(true);
    const none = buildabilityScore(empty);
    expect(none.total).toBe(0);
    expect(none.components.every((c) => c.hint !== null)).toBe(true);
  });

  it("weighs each part as in v1", () => {
    expect(points(complete)).toEqual({
      cad: 20,
      description: 15,
      parts: 20,
      software: 15,
      docs: 15,
      simulation: 5,
      licenses: 10,
    });
  });

  it("3D and CAD: printable parts 10, CAD source (file or link) 10", () => {
    expect(points({ ...empty, printableParts: 3 }).cad).toBe(10);
    expect(points({ ...empty, cadFiles: 1 }).cad).toBe(10);
    expect(points({ ...empty, cadLink: true }).cad).toBe(10);
  });

  it("a URDF with missing meshes gets 10 of 15", () => {
    const score = buildabilityScore({ ...empty, urdf: { missing: 2 } });
    expect(score.components[1]).toMatchObject({
      points: 10,
      reason: "A URDF, but 2 mesh files it names are not in the repository.",
      hint: "Add the missing mesh files of the URDF to the repository.",
    });
  });

  it("parts list: 5 for having one, then shares of priced and linked lines", () => {
    const score = buildabilityScore({
      ...empty,
      bom: { lines: 20, priced: 12, linked: 3 },
    });
    // 5 + round(10 × 12/20) + round(5 × 3/20) = 5 + 6 + 1
    expect(score.components[2]).toMatchObject({
      points: 12,
      reason: "20 lines: 12 with a price, 3 with a shop link.",
      hint: "Add prices to 8 lines. Add shop links to 17 lines.",
    });
  });

  it("software: install instructions not read yet count nothing, and say so", () => {
    const score = buildabilityScore({ ...empty, code: true, howToRun: null });
    expect(score.components[3].points).toBe(5);
    expect(score.components[3].reason).toBe(
      "Code in this repository. The documents have not been read yet.",
    );
    expect(score.components[3].hint).not.toContain("README");
  });

  it("documentation: 1,500 characters, 3 steps, a picture", () => {
    expect(
      points({ ...empty, readme: { chars: 1499, pictures: 0 }, buildSteps: 2 })
        .docs,
    ).toBe(0);
    expect(
      points({ ...empty, readme: { chars: 1500, pictures: 1 }, buildSteps: 3 })
        .docs,
    ).toBe(15);
  });

  it("licenses: NONE scores nothing, any license 5", () => {
    expect(
      points({ ...empty, hardwareLicense: "CC-BY-NC-SA-4.0" }).licenses,
    ).toBe(5);
  });

  it("closed parts take 10 each, at most 20, never below 0", () => {
    const one = buildabilityScore({
      ...complete,
      closedParts: ["control board"],
    });
    expect(one.total).toBe(90);
    expect(one.closedParts).toEqual({
      names: ["control board"],
      points: -10,
      hint: "Publish the design of control board.",
    });
    expect(
      buildabilityScore({ ...complete, closedParts: ["a", "b", "c"] }).total,
    ).toBe(80);
    expect(
      buildabilityScore({
        ...empty,
        printableParts: 1,
        closedParts: ["a", "b"],
      }).total,
    ).toBe(0);
  });

  it("a parts list linked outside the repository counts 10 of 20, and says it can't be checked", () => {
    const linked = buildabilityScore({ ...empty, linkedPartsList: true });
    expect(linked.components[2]).toMatchObject({
      points: 10,
      reason:
        "A parts list linked outside the repository: Robotheca can't check its quantities, prices or shop links.",
    });
    // A thin list in the repository: the linked one counts instead.
    expect(
      points({
        ...empty,
        linkedPartsList: true,
        bom: { lines: 10, priced: 0, linked: 0 },
      }).parts,
    ).toBe(10);
    // A full list in the repository keeps its own points.
    expect(points({ ...complete, linkedPartsList: true }).parts).toBe(20);
  });

  it("code in another repository counts 3 of 5; the tips ask for links", () => {
    const linked = buildabilityScore({ ...empty, linkedCode: true });
    expect(linked.components[3]).toMatchObject({
      points: 3,
      reason: "Code linked in another repository (not checked by Robotheca).",
    });
    const none = buildabilityScore(empty);
    expect(none.components[2].hint).toMatch(/^Link to your parts list/);
    expect(none.components[3].hint).toMatch(/^Link to your code/);
    // A framework is not the robot's own code: the tip says so (LeKiwi).
    const framework = buildabilityScore({ ...empty, framework: "lerobot" });
    expect(framework.components[3].hint).toContain(
      "Link to this robot's own code (its folder in the LeRobot repository, for example), or add it to this repository: LeRobot counts as its framework, not as its code.",
    );
    // A ROS 2 or Arduino robot's code is not kept in the framework's own
    // repository: no "its folder" example.
    const ros = buildabilityScore({ ...empty, framework: "ros2" });
    expect(ros.components[3].hint).toContain(
      "Link to this robot's own code, or add it to this repository: ROS 2 counts as its framework, not as its code.",
    );
    const arduino = buildabilityScore({ ...empty, framework: "arduino" });
    expect(arduino.components[3].hint).toContain(
      "Arduino counts as its framework",
    );
    // The reason names the framework as the site writes it, never
    // robot.yaml's key ("built on arduino", BUILD_PLAN 4).
    expect(arduino.components[3].reason).toBe("Built on Arduino.");
    expect(ros.components[3].reason).toBe("Built on ROS 2.");
    const unknown = buildabilityScore({ ...empty, framework: "micro-ros" });
    expect(unknown.components[3].reason).toBe("Built on micro-ros.");
  });

  it("labels the score", () => {
    expect(scoreLabel(100)).toBe("Ready to build");
    expect(scoreLabel(80)).toBe("Ready to build");
    expect(scoreLabel(79)).toBe("Buildable with some effort");
    expect(scoreLabel(50)).toBe("Buildable with some effort");
    expect(scoreLabel(49)).toBe("Incomplete documentation");
    expect(scoreLabel(0)).toBe("Incomplete documentation");
  });

  // 2026-10-07 and 2026-10-10: never "Ready to build" without a license
  // or for a project not finished.
  it("keeps Ready to build for licensed, finished robots", () => {
    const facts = (noLicense: boolean, unfinished: boolean) => ({
      noLicense,
      unfinished,
    });
    expect(scoreLabel(90, facts(true, false))).toBe(
      "Well documented, no license",
    );
    expect(scoreLabel(90, facts(false, true))).toBe(
      "Well documented, not finished yet",
    );
    expect(scoreLabel(90, facts(false, false))).toBe("Ready to build");
    expect(scoreLabel(60, facts(true, true))).toBe(
      "Buildable with some effort",
    );
    expect(
      labelFacts({
        hardwareLicense: "NONE",
        softwareLicense: "MIT",
        projectStatus: "BUILT",
      }),
    ).toEqual(facts(true, false));
    expect(
      labelFacts({
        hardwareLicense: "MIT",
        softwareLicense: "MIT",
        projectStatus: "IN_PROGRESS",
      }).unfinished,
    ).toBe(true);
    expect(
      labelFacts({
        hardwareLicense: "MIT",
        softwareLicense: "MIT",
        labels: ["work_in_progress"],
      }).unfinished,
    ).toBe(true);
  });

  // v2 (the owner, 2026-10-21): no URDF or no simulation is left out, and
  // the score is counted out of the parts that apply, scaled to 100.
  it("leaves out a missing URDF and missing simulation, and scales to 100", () => {
    const noModel = { ...complete, urdf: null, simulationFiles: 0 };
    const full = buildabilityScore(noModel);
    expect(full.total).toBe(100);
    expect(full.outOf).toBe(80);
    expect(
      full.components
        .filter((c) => c.counted === false)
        .map((c) => [c.key, c.reason]),
    ).toEqual([
      [
        "description",
        "No URDF. Not counted: the score is made of the parts that apply.",
      ],
      [
        "simulation",
        "No simulation files. Not counted: the score is made of the parts that apply.",
      ],
    ]);
    // The /score page's example: 72 of 80 gives 90 (docs 10, parts 17).
    const example = buildabilityScore({
      ...noModel,
      readme: { chars: 4000, pictures: 0 },
      bom: { lines: 10, priced: 10, linked: 4 },
    });
    expect(example.outOf).toBe(80);
    expect(example.total).toBe(90);
    // A URDF but no simulation: out of 95.
    const urdfOnly = buildabilityScore({ ...complete, simulationFiles: 0 });
    expect([urdfOnly.outOf, urdfOnly.total]).toEqual([95, 100]);
    // A URDF with missing meshes still counts, with its 10 of 15.
    expect(buildabilityScore({ ...complete, urdf: { missing: 1 } }).total).toBe(
      95,
    );
  });

  it("never names a part that is not counted as the one to work on", () => {
    expect(
      weakest(
        buildabilityScore({ ...complete, urdf: null, simulationFiles: 0 }),
      ),
    ).toBeNull();
  });

  it("is deterministic", () => {
    expect(buildabilityScore(complete)).toEqual(buildabilityScore(complete));
  });

  it("names the part with the most points missing", () => {
    expect(weakest(buildabilityScore({ ...complete, bom: null }))?.key).toBe(
      "parts",
    );
    expect(weakest(buildabilityScore(complete))).toBeNull();
  });
});

describe("treeFacts", () => {
  it("counts printable parts (not the URDF's meshes), CAD, simulation and code", () => {
    const tree: Array<[string, number]> = [
      ["STL/base.stl", 1],
      ["STL/arm.3mf", 1],
      ["urdf/meshes/base_link.STL", 1],
      ["CAD/arm.step", 1],
      ["CAD/arm.f3d", 1],
      ["sim/mjcf/robot.xml", 1],
      ["sim/scene.xml", 1],
      ["gazebo/world.sdf", 1],
      ["firmware/main.cpp", 1],
      ["third_party/lib/model.stl", 1],
      ["docs/package.xml", 1],
    ];
    expect(treeFacts(tree, new Set(["urdf/meshes/base_link.STL"]))).toEqual({
      printableParts: 2,
      cadFiles: 2,
      simulationFiles: 3,
      code: true,
      partsListDocument: null,
    });
  });

  it("finds MuJoCo models named otherwise (the missions, 2026-10-21)", () => {
    // ASTRA: a ROS package for MuJoCo holds the model.
    const astra: Array<[string, number]> = [
      ["ros2_ws/src/mujoco_interface/package.xml", 1],
      ["ros2_ws/src/mujoco_interface/model/model.xml", 1],
      ["ros2_ws/src/mujoco_interface/model/quadruped_UJ_activated.xml", 1],
      ["ros2_ws/src/leg_command/package.xml", 1],
    ];
    expect(treeFacts(astra).simulationFiles).toBe(2);
    // Physical Ant: sim/assets/*.xml next to a MuJoCo script.
    const ant: Array<[string, number]> = [
      ["sim/ant_mujoco.py", 1],
      ["sim/assets/ant_with_camera_after_sys_id.xml", 1],
    ];
    expect(treeFacts(ant).simulationFiles).toBe(1);
    // A sim folder in a repository that never names MuJoCo: not counted.
    expect(treeFacts([["sim/config/params.xml", 1]]).simulationFiles).toBe(0);
  });

  it("counts a simulation folder's XML when the README names MuJoCo (2026-10-23)", () => {
    // The inverted pendulum: files named in French, MuJoCo named in its README.
    const pendulum: Array<[string, number]> = [
      ["simulation/modele.py", 1],
      ["simulation/modeles/balancier.xml", 1],
    ];
    expect(treeFacts(pendulum).simulationFiles).toBe(0);
    expect(treeFacts(pendulum, new Set(), true).simulationFiles).toBe(1);
    // Still never a ROS package file.
    expect(
      treeFacts([["simulation/package.xml", 1]], new Set(), true)
        .simulationFiles,
    ).toBe(0);
  });
});

describe("isCodeLink", () => {
  const own = "https://github.com/TheRobotStudio/SO-ARM100";
  it("is a link to another repository on a code host", () => {
    expect(
      isCodeLink(
        { type: "docs", url: "https://github.com/huggingface/lerobot" },
        own,
      ),
    ).toBe(true);
    expect(
      isCodeLink(
        { type: "docs", url: "https://gitee.com/someone/firmware.git" },
        own,
      ),
    ).toBe(true);
  });

  it("is not the robot's own repository, a shop, a profile or a document", () => {
    expect(
      isCodeLink(
        {
          type: "docs",
          url: "https://github.com/TheRobotStudio/SO-ARM100/tree/main",
        },
        own,
      ),
    ).toBe(false);
    expect(
      isCodeLink({ type: "shop", url: "https://github.com/someone/shop" }, own),
    ).toBe(false);
    expect(
      isCodeLink({ type: "docs", url: "https://github.com/huggingface" }, own),
    ).toBe(false);
    expect(
      isCodeLink(
        { type: "docs", url: "https://huggingface.co/docs/lerobot/so101" },
        own,
      ),
    ).toBe(false);
  });
});

describe("readmeFacts", () => {
  it("counts what a reader sees and the pictures shown", () => {
    const readme = [
      "# Arm <!-- hidden note -->",
      "![photo](media/arm.jpg) ![badge](https://img.shields.io/badge/x-y-blue)",
      'See [the guide](docs/guide.md). <img src="https://github.com/user-attachments/assets/abc-123" width="300">',
    ].join("\n");
    const tree: Array<[string, number]> = [["media/arm.jpg", 50_000]];
    expect(
      readmeFacts(readme, "README.md", tree, { owner: "o", name: "r" }),
    ).toEqual({
      path: "README.md",
      chars: "# Arm See the guide.".length,
      pictures: 2,
      namesMujoco: false,
    });
  });

  it("says whether it names MuJoCo", () => {
    const facts = (text: string) =>
      readmeFacts(text, "README.md", [], { owner: "o", name: "r" });
    expect(facts("Simulated in MuJoCo, then on the robot.").namesMujoco).toBe(
      true,
    );
    expect(facts("A model in MJCF.").namesMujoco).toBe(true);
    // A link's address is not text a reader sees.
    expect(
      facts("[sim](https://github.com/google-deepmind/mujoco)").namesMujoco,
    ).toBe(false);
  });

  it("counts Chinese characters one by one", () => {
    expect(
      readmeFacts("机械臂", "README.md", [], { owner: "o", name: "r" }).chars,
    ).toBe(3);
  });
});

describe("the 3D-printable tag (the missions, 2026-10-21)", () => {
  const cad = (reason: string) => ({
    components: [
      {
        key: "cad" as const,
        label: "3D and CAD files",
        points: 10,
        max: 20,
        reason,
        hint: null,
      },
    ],
  });
  it("follows the printable files the score counted, not the card's tools", () => {
    // EzRover: STL and 3MF files, no "3D printer" among its tools.
    expect(hasPrintableParts(cad("2 printable parts (STL, 3MF)."), [])).toBe(
      true,
    );
    // LibreRover: STEP files only, a 3D printer among its tools.
    expect(hasPrintableParts(cad("19 CAD source files."), ["3D printer"])).toBe(
      false,
    );
    // Not scored yet: the tools decide.
    expect(hasPrintableParts(null, ["3D printer"])).toBe(true);
  });
});

describe("Ready to build needs a known cost (the missions, 2026-10-21)", () => {
  it("a well-scored robot whose cost nobody can tell is not Ready to build", () => {
    const facts = { noLicense: false, unfinished: false };
    expect(scoreLabel(81, { ...facts, noCost: true })).toBe(
      "Well documented, cost unknown",
    );
    expect(scoreLabel(81, { ...facts, noCost: false })).toBe("Ready to build");
    // Where the caller cannot tell (an import's review), as before.
    expect(scoreLabel(81, facts)).toBe("Ready to build");
    expect(scoreLabel(60, { ...facts, noCost: true })).toBe(
      "Buildable with some effort",
    );
  });
});

describe("Ready to build needs a build photo (the owner, 2026-10-30)", () => {
  it("a well-scored robot with only a render or no picture is not Ready to build", () => {
    const facts = { noLicense: false, unfinished: false, noCost: false };
    expect(scoreLabel(92, { ...facts, noBuildPhoto: true })).toBe(
      "Well documented, no build photo yet",
    );
    expect(scoreLabel(92, { ...facts, noBuildPhoto: false })).toBe(
      "Ready to build",
    );
    // The other reasons come first.
    expect(scoreLabel(92, { ...facts, noCost: true, noBuildPhoto: true })).toBe(
      "Well documented, cost unknown",
    );
    expect(scoreLabel(70, { ...facts, noBuildPhoto: true })).toBe(
      "Buildable with some effort",
    );
  });
});

describe("a parts list kept as a spreadsheet or PDF (the owner, 2026-10-30)", () => {
  it("is found by its own name, nearest the top, never in a copied project", () => {
    const kb = 5000;
    expect(
      partsListDocument([
        ["README.md", kb],
        ["docs/servo-datasheet.pdf", kb],
        ["vendor/lib/bom.xlsx", kb],
        ["hardware/bom/BOM.xlsx", kb],
        ["misc/BOM.xlsx", kb],
      ]),
    ).toBe("misc/BOM.xlsx");
    for (const path of [
      "BOM/HEX_BOM_college.xlsx",
      "popi_reports/POPI_bill_of_materials.xlsx",
      "RapidHandHardware/mechanical_structure/BOM_and_Assembly_Guide.pdf",
      "03_hardware/轮足BOM表（初版）.xlsx",
      "docs/parts-list.ods",
      "docs/UKMARSbotBOM.xlsx",
      "BOM and Instructions/BOM & Wiring Instructions.xlsx",
    ]) {
      expect(partsListDocument([[path, kb]])).toBe(path);
    }
    // Not a parts list by its name, or not a document.
    for (const path of [
      "docs/bombardier.pdf",
      "bom/assembly.pdf",
      "BOM.csv",
      "Reference/RoboMaster manual.pdf",
      // A circuit board's own parts, not the robot's.
      "pcb/uno-BOM.xlsx",
      "hardware/kicad/main_board_BOM.xlsx",
      "boards/robotling2_BOM_v4.pdf",
      // Another project's boards, copied in with its code.
      "software/OpenPilot-RELEASE-15.02.02/hardware/beta/OpenPilot_BOM.xlsx",
      // Only some of the parts.
      "orca_v2/electronics/ORCA_Motor_Connectors_BOM.xls",
      "03_Harness/RP1_Harness_BOM.xlsx",
      "hardware/wall-sensors/ukmarsbot-wall-sensor-basic-BOM.xlsx",
      "etc/PrintPupper_v02_PrintPartList.xlsx",
      // Another build's list (checked by hand, 2026-10-30).
      "cad/model_exports/flappy_wings/Parts_Lists_Flappingwing.pdf",
      "Static Version (no motors)/Static_BOM.xlsx",
      "hardware/ESP32_S2_Drone_Flow_Deck/Bom/BOM_200616.xlsx",
    ]) {
      expect(partsListDocument([[path, kb]])).toBeNull();
    }
    // An empty file or a Git LFS pointer is not the list.
    expect(partsListDocument([["mechanical/bom.xlsx", 0]])).toBeNull();
    expect(
      partsListDocument([["fiberglass/fiberglass-bom.xlsx", 129]]),
    ).toBeNull();
    // robot.yaml's own choice wins.
    expect(partsListDocument([["a/BOM.xlsx", kb]], "parts/list.pdf")).toBe(
      "parts/list.pdf",
    );
    expect(partsListDocument([["a/BOM.xlsx", kb]], "BOM.md")).toBe(
      "a/BOM.xlsx",
    );
  });

  it("counts 10 of 20 like a linked one, and says what it is", () => {
    const doc = buildabilityScore({
      ...empty,
      partsListDocument: "hardware/bom/BOM.xlsx",
    });
    expect(doc.components[2]).toMatchObject({
      points: 10,
      reason:
        "A parts list in the repository as a spreadsheet (BOM.xlsx): Robotheca can't read its quantities, prices or shop links.",
    });
    expect(
      buildabilityScore({ ...empty, partsListDocument: "BOM_guide.pdf" })
        .components[2].reason,
    ).toContain("as a PDF (BOM_guide.pdf)");
    // A thin list Robotheca reads: the document counts instead.
    const thin = buildabilityScore({
      ...empty,
      partsListDocument: "BOM.xlsx",
      bom: { lines: 10, priced: 0, linked: 0 },
    }).components[2];
    expect(thin.points).toBe(10);
    expect(thin.reason).toContain("The list Robotheca reads: 10 lines");
    // A full list keeps its own points.
    expect(points({ ...complete, partsListDocument: "BOM.xlsx" }).parts).toBe(
      20,
    );
  });
});
