import { describe, expect, it } from "vitest";
import { classifyTree } from "@/lib/import/classify";
import { assignLicenses, identifyLicenseText } from "@/lib/import/licenses";
import { parseRepoInput } from "@/lib/import/url";

describe("repository links", () => {
  it.each([
    ["owner/repo", { owner: "owner", repo: "repo", ref: null }],
    [
      "github.com/TheRobotStudio/SO-ARM100",
      { owner: "TheRobotStudio", repo: "SO-ARM100", ref: null },
    ],
    [
      "https://github.com/a-b/c.d_e.git",
      { owner: "a-b", repo: "c.d_e", ref: null },
    ],
    ["https://www.github.com/x/y/", { owner: "x", repo: "y", ref: null }],
    ["https://github.com/x/y/tree/dev", { owner: "x", repo: "y", ref: "dev" }],
    [
      "https://github.com/x/y/tree/feature/arm",
      { owner: "x", repo: "y", ref: "feature/arm" },
    ],
  ])("reads %s", (input, expected) => {
    expect(parseRepoInput(input)).toEqual(expected);
  });

  it.each([
    "",
    "repo",
    "https://gitlab.com/x/y",
    "https://github.com.evil.example/x/y",
    "https://user:pass@github.com/x/y",
    "https://github.com:8443/x/y",
    "https://github.com/x",
    "https://github.com/x/y/blob/main/README.md",
    "https://github.com/x/y/tree/../../etc",
    "https://github.com/-x/y",
    "https://github.com/x/..",
    "javascript:alert(1)",
    "ftp://github.com/x/y",
  ])("refuses %s", (input) => {
    expect(parseRepoInput(input)).toBeNull();
  });
});

describe("file classification", () => {
  const tree = new Map<string, number>([
    ["README.md", 5000],
    ["LICENSE", 1000],
    ["hardware/LICENSE-CERN-OHL-S", 9000],
    ["robot.yaml", 800],
    ["urdf/arm.urdf", 4000],
    ["urdf/arm.xacro", 4000],
    ["urdf/meshes/base.stl", 100_000],
    ["hardware/stl/arm/upper.stl", 200_000],
    ["hardware/stl/arm/lower.stl", 200_000],
    ["hardware/stl/base.3mf", 300_000],
    ["hardware/cad/arm.step", 1_000_000],
    ["pcb/board.kicad_pcb", 50_000],
    ["software/package.xml", 900],
    ["hardware/bom.csv", 2000],
    ["docs/assembly.md", 3000],
    ["media/robot.jpg", 400_000],
    ["media/logo.png", 30_000],
    ["docs/tiny.png", 2_000],
    ["node_modules/x/LICENSE", 1000],
  ]);

  it("finds each kind of file, and the parts folder apart from URDF meshes", () => {
    const c = classifyTree(tree, ["urdf/meshes"]);
    expect(c.robotYaml).toBe("robot.yaml");
    expect(c.readme).toBe("README.md");
    expect(c.urdfs).toEqual(["urdf/arm.urdf"]);
    expect(c.xacros).toEqual(["urdf/arm.xacro"]);
    expect(c.partsFolders[0]).toEqual({
      path: "hardware/stl",
      count: 3,
      bytes: 700_000,
    });
    expect(c.cad).toMatchObject({ count: 1, path: "hardware/cad" });
    expect(c.electronics).toMatchObject({ count: 1, path: "pcb" });
    expect(c.software).toEqual(["software/package.xml"]);
    expect(c.bomCandidates).toEqual(["hardware/bom.csv", "README.md"]);
    expect(c.docs).toBe("docs");
    expect(c.images).toEqual(["media/robot.jpg"]);
    expect(c.licenseFiles).toEqual(["LICENSE", "hardware/LICENSE-CERN-OHL-S"]);
  });

  // The JPL Open Source Rover keeps its parts tables in parts_list/README.md
  // (2026-10-21): a parts folder's README is a candidate before the root's.
  it("reads a README inside a parts folder as a parts list", () => {
    const c = classifyTree(
      new Map([
        ["README.md", 4000],
        ["parts_list/README.md", 30_000],
        ["parts_list/digikey_bom.csv", 2000],
        ["docs/README.md", 1000],
      ]),
    );
    expect(c.bomCandidates).toEqual([
      "parts_list/digikey_bom.csv",
      "parts_list/README.md",
      "README.md",
    ]);
  });

  // Sawppy prices its parts in docs/Price breakdown.md (2026-10-30).
  it("reads a price breakdown as a parts list", () => {
    const c = classifyTree(
      new Map([
        ["README.md", 4000],
        ["docs/Parts List.md", 9000],
        ["docs/Price breakdown.md", 1500],
        ["docs/Pricing strategy notes.md", 900],
      ]),
    );
    expect(c.bomCandidates).toEqual([
      "docs/Parts List.md",
      "docs/Price breakdown.md",
      "README.md",
    ]);
  });

  // Thor: 49 parts in stl/ and 23 in mods/stl/; no folder holds 80 %.
  it("points to the folder with the most parts, never to the whole repository", () => {
    const split = new Map<string, number>([
      ...Array.from({ length: 49 }, (_, i) => [`stl/p${i}.stl`, 1000] as const),
      ...Array.from(
        { length: 23 },
        (_, i) => [`mods/stl/m${i}.stl`, 1000] as const,
      ),
      ...Array.from({ length: 6 }, (_, i) => [`step/s${i}.step`, 1] as const),
      ...Array.from(
        { length: 7 },
        (_, i) => [`freecad-src/f${i}.FCStd`, 1] as const,
      ),
    ]);
    const c = classifyTree(split);
    expect(c.partsFolders[0]).toMatchObject({ path: "stl", count: 49 });
    // The whole repository is only the last option.
    expect(c.partsFolders.map((f) => f.path)).toEqual([
      "stl",
      "mods/stl",
      "mods",
      "",
    ]);
    expect(c.cad).toMatchObject({ path: "freecad-src", count: 13 });
  });

  // XLeRobot, ToddlerBot: simulator meshes are not the parts to print.
  it("does not count simulation and description meshes as printable parts", () => {
    const c = classifyTree(
      new Map<string, number>([
        ["simulation/mujoco/assets/a.stl", 1],
        ["simulation/mujoco/assets/b.stl", 1],
        ["simulation/mujoco/assets/c.stl", 1],
        ["toddlerbot/descriptions/arm/meshes/d.stl", 1],
        ["ros/my_robot_description/meshes/e.stl", 1],
        ["hardware/wheel.stl", 1],
        ["hardware/mount.3mf", 1],
      ]),
    );
    expect(c.partsFolders.map((f) => f.path)).toEqual(["hardware", ""]);
  });
});

describe("license files", () => {
  it.each([
    [
      "MIT License\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software... The above copyright notice and this permission notice shall be included in all copies",
      "MIT",
    ],
    [
      "Apache License\n                           Version 2.0, January 2004",
      "Apache-2.0",
    ],
    [
      "GNU GENERAL PUBLIC LICENSE\n                       Version 3, 29 June 2007",
      "GPL-3.0-only",
    ],
    ["GNU LESSER GENERAL PUBLIC LICENSE\n Version 3", "LGPL-3.0-only"],
    [
      "CERN Open Hardware Licence Version 2 - Strongly Reciprocal\n\nPreamble",
      "CERN-OHL-S-2.0",
    ],
    [
      "CERN Open Hardware Licence Version 2 - Weakly Reciprocal",
      "CERN-OHL-W-2.0",
    ],
    [
      "Attribution-NonCommercial-ShareAlike 4.0 International",
      "CC-BY-NC-SA-4.0",
    ],
    [
      "Creative Commons Attribution-ShareAlike 4.0 International Public License",
      "CC-BY-SA-4.0",
    ],
    [
      "Redistribution and use in source and binary forms, with or without modification, are permitted ... Neither the name of",
      "BSD-3-Clause",
    ],
    ["SPDX-License-Identifier: CERN-OHL-W-2.0", "CERN-OHL-W-2.0"],
    ["All rights reserved.", null],
  ])("identifies %#", (text, id) => {
    expect(identifyLicenseText(text)).toBe(id);
  });

  it("one general license covers both", () => {
    const found = assignLicenses([{ path: "LICENSE", id: "Apache-2.0" }]);
    expect(found.hardware).toEqual({
      expression: "Apache-2.0",
      files: ["LICENSE"],
    });
    expect(found.software).toEqual({
      expression: "Apache-2.0",
      files: ["LICENSE"],
    });
    expect(found.problems).toEqual([]);
  });

  // SO-ARM 102 (2026-10-11): no LICENSE, one file per role at the root.
  it("finds license files named after their role", () => {
    const c = classifyTree(
      new Map<string, number>([
        ["HARDWARE-LICENSE.txt", 9000],
        ["SOFTWARE-LICENSE.txt", 11000],
        ["DOCS-LICENSE.txt", 18000],
        ["README.md", 4000],
        ["LICENSEE.md", 10],
      ]),
      [],
    );
    expect(c.licenseFiles).toEqual([
      "DOCS-LICENSE.txt",
      "HARDWARE-LICENSE.txt",
      "SOFTWARE-LICENSE.txt",
    ]);
    expect(
      assignLicenses([
        { path: "DOCS-LICENSE.txt", id: "CC-BY-4.0" },
        { path: "HARDWARE-LICENSE.txt", id: "CERN-OHL-P-2.0" },
        { path: "SOFTWARE-LICENSE.txt", id: "Apache-2.0" },
      ]),
    ).toMatchObject({
      hardware: { expression: "CERN-OHL-P-2.0" },
      software: { expression: "Apache-2.0" },
      problems: [],
    });
  });

  it("a hardware license file goes to the hardware", () => {
    const found = assignLicenses([
      { path: "LICENSE", id: "MIT" },
      { path: "hardware/LICENSE", id: "CERN-OHL-S-2.0" },
    ]);
    expect(found.hardware?.expression).toBe("CERN-OHL-S-2.0");
    expect(found.software?.expression).toBe("MIT");
    // A CERN license at the root is still a hardware license.
    expect(
      assignLicenses([
        { path: "LICENSE", id: "CERN-OHL-W-2.0" },
        { path: "LICENSE-SOFTWARE", id: "GPL-3.0-only" },
      ]),
    ).toMatchObject({
      hardware: { expression: "CERN-OHL-W-2.0" },
      software: { expression: "GPL-3.0-only" },
    });
  });

  // MABEL (448a2af, 2026-11-04): a library's MIT license deep inside
  // firmware/ was read as the robot's software license.
  it("a role folder further up does not make a library's license the robot's", () => {
    const found = assignLicenses([
      { path: "LICENSE", id: "Apache-2.0" },
      { path: "LICENSE-DOCS.txt", id: "CC-BY-4.0" },
      { path: "LICENSE-HARDWARE.txt", id: "CERN-OHL-S-2.0" },
      { path: "firmware/swerve_drive/sparkcan_py/LICENSE", id: "MIT" },
    ]);
    expect(found.hardware).toEqual({
      expression: "CERN-OHL-S-2.0",
      files: ["LICENSE-HARDWARE.txt"],
    });
    expect(found.software).toEqual({
      expression: "Apache-2.0",
      files: ["LICENSE"],
    });
    expect(found.problems).toEqual([]);
    expect(found.folders).toEqual([
      {
        folder: "firmware/swerve_drive/sparkcan_py",
        path: "firmware/swerve_drive/sparkcan_py/LICENSE",
        id: "MIT",
      },
    ]);
    // The role folder's own license still is the role's.
    expect(
      assignLicenses([
        { path: "LICENSE", id: "Apache-2.0" },
        { path: "firmware/LICENSE", id: "MIT" },
      ]).software?.expression,
    ).toBe("MIT");
    // A design license deeper in hardware/ stays the hardware's (ProtoBot,
    // checked on the live data the same day).
    expect(
      assignLicenses([
        { path: "LICENSE.txt", id: "Apache-2.0" },
        {
          path: "hardware/robot/DIY EDITION/LICENSE.txt",
          id: "CC-BY-NC-SA-4.0",
        },
      ]),
    ).toMatchObject({
      hardware: { expression: "CC-BY-NC-SA-4.0" },
      software: { expression: "Apache-2.0" },
    });
  });

  // XLeRobot (decided 2026-10-06): the root LICENSE applies to the robot; a
  // sub-folder's own license applies to that folder only.
  it("lets the root license win over a sub-folder's own license", () => {
    const found = assignLicenses([
      { path: "LICENSE", id: "Apache-2.0" },
      { path: "XLeVR/LICENSE", id: "MIT" },
    ]);
    expect(found.hardware?.expression).toBe("Apache-2.0");
    expect(found.software).toEqual({
      expression: "Apache-2.0",
      files: ["LICENSE"],
    });
    expect(found.problems).toEqual([]);
    expect(found.folders).toEqual([
      { folder: "XLeVR", path: "XLeVR/LICENSE", id: "MIT" },
    ]);
    // Without a root license, folders' licenses cover only their folders:
    // the robot has none.
    const noRoot = assignLicenses([
      { path: "a/LICENSE", id: "MIT" },
      { path: "b/LICENSE", id: "GPL-3.0-only" },
    ]);
    expect(noRoot.software).toBeNull();
    expect(noRoot.problems).toEqual([{ code: "no_root_license" }]);
    expect(noRoot.folders?.map((f) => f.folder)).toEqual(["a", "b"]);
  });

  // 2026-10-10: a bundled library's license was taken as the robot's
  // (roverlite32: MIT from lib/ArduinoJson).
  it("never takes a bundled library's license for the robot", () => {
    const library = assignLicenses([
      { path: "roverlite/lib/ArduinoJson/LICENSE.md", id: "MIT" },
    ]);
    expect(library.hardware).toBeNull();
    expect(library.software).toBeNull();
    expect(library.problems).toEqual([{ code: "no_root_license" }]);
    expect(library.folders).toEqual([
      {
        folder: "roverlite/lib/ArduinoJson",
        path: "roverlite/lib/ArduinoJson/LICENSE.md",
        id: "MIT",
      },
    ]);
    // Even inside a firmware folder, with a root license.
    expect(
      assignLicenses([
        { path: "LICENSE", id: "Apache-2.0" },
        { path: "firmware/Drivers/CMSIS/LICENSE.txt", id: "BSD-3-Clause" },
      ]),
    ).toMatchObject({
      hardware: { expression: "Apache-2.0" },
      software: { expression: "Apache-2.0" },
      problems: [],
    });
  });

  it("without a root license, counts only hardware or software folders at the top", () => {
    expect(
      assignLicenses([
        { path: "hardware/LICENSE", id: "CERN-OHL-W-2.0" },
        { path: "firmware/LICENSE", id: "GPL-3.0-only" },
      ]),
    ).toMatchObject({
      hardware: { expression: "CERN-OHL-W-2.0" },
      software: { expression: "GPL-3.0-only" },
      problems: [],
    });
    // Modules deeper in the code are notes (Fast-Drone-250).
    const modules = assignLicenses([
      { path: "src/px4ctrl/LICENSE", id: "GPL-3.0-only" },
      { path: "src/realsense-ros/LICENSE", id: "Apache-2.0" },
      { path: "src/drone_detect/README_LICENSE", id: null },
    ]);
    expect(modules.problems).toEqual([{ code: "no_root_license" }]);
    expect(modules.folders).toHaveLength(2);
  });

  it("lets a hardware license at the root cover a repository without software", () => {
    expect(
      assignLicenses([{ path: "LICENCE.md", id: "CERN-OHL-S-2.0" }]),
    ).toMatchObject({
      hardware: { expression: "CERN-OHL-S-2.0" },
      software: { expression: "CERN-OHL-S-2.0" },
      problems: [],
    });
  });

  // Batch 9 (2026-10-23): three robots held because a code license and a
  // design license sat in two root files.
  it("splits a code license and a design license kept in two root files", () => {
    // The delta robot: LICENSE (MIT) and LICENSE-DATA.md (CC-BY-4.0).
    const delta = [
      { path: "LICENSE", id: "MIT" },
      { path: "LICENSE-DATA.md", id: "CC-BY-4.0" },
    ];
    expect(
      assignLicenses(
        delta,
        null,
        "## License\n- **Code and firmware:** [MIT](LICENSE)\n- **Dataset, CAD files, videos and figures:** [CC BY 4.0](LICENSE-DATA.md).",
      ),
    ).toMatchObject({
      hardware: { expression: "CC-BY-4.0", files: ["LICENSE-DATA.md"] },
      software: { expression: "MIT", files: ["LICENSE"] },
      problems: [],
    });
    // Without the README tying it to the design files: unclear, as before.
    expect(
      assignLicenses(delta, null, "# Delta robot").problems,
    ).toContainEqual({
      code: "several",
      role: "hardware",
      ids: ["MIT", "CC-BY-4.0"],
    });
    // OnesArm: a documentation license file that also covers the CAD.
    const onesArm = [
      { path: "LICENSE.md", id: "MIT" },
      { path: "LICENSE-docs.md", id: "CC-BY-4.0" },
    ];
    expect(
      assignLicenses(
        onesArm,
        null,
        "- **Code, firmware and scripts:** [MIT](LICENSE.md).\n- **Documentation, original CAD, photos and diagrams:** [CC BY 4.0](LICENSE-docs.md).",
      ),
    ).toMatchObject({
      hardware: { expression: "CC-BY-4.0", files: ["LICENSE-docs.md"] },
      software: { expression: "MIT" },
      problems: [],
    });
    // A documentation license the README keeps to the documents stays out.
    expect(
      assignLicenses(onesArm, null, "Docs: [CC BY 4.0](LICENSE-docs.md)."),
    ).toMatchObject({
      hardware: { expression: "MIT" },
      software: { expression: "MIT" },
    });
    // Two code licenses are still several (dual licensing).
    expect(
      assignLicenses(
        [
          { path: "LICENSE-MIT", id: "MIT" },
          { path: "LICENSE-APACHE", id: "Apache-2.0" },
        ],
        null,
        "CAD files: MIT",
      ).software,
    ).toBeNull();
  });

  it("reads REUSE's LICENSES folder as the root (Desktop Robot)", () => {
    const c = classifyTree(
      new Map<string, number>([
        ["LICENSE.md", 2000],
        ["LICENSES/MIT.txt", 1000],
        ["LICENSES/CERN-OHL-S-2.0.txt", 20000],
        ["README.md", 4000],
      ]),
      [],
    );
    expect(c.licenseFiles).toEqual([
      "LICENSE.md",
      "LICENSES/CERN-OHL-S-2.0.txt",
      "LICENSES/MIT.txt",
    ]);
    expect(
      assignLicenses([
        { path: "LICENSE.md", id: "CERN-OHL-S-2.0" },
        { path: "LICENSES/CERN-OHL-S-2.0.txt", id: "CERN-OHL-S-2.0" },
        { path: "LICENSES/MIT.txt", id: "MIT" },
      ]),
    ).toMatchObject({
      hardware: { expression: "CERN-OHL-S-2.0" },
      software: { expression: "MIT", files: ["LICENSES/MIT.txt"] },
      problems: [],
    });
  });

  it("is unclear without license files, with unknown texts or several candidates", () => {
    expect(assignLicenses([]).problems).toEqual([{ code: "no_license_file" }]);
    expect(assignLicenses([{ path: "LICENSE", id: null }]).problems).toEqual([
      { code: "unrecognised", path: "LICENSE" },
    ]);
    // GitHub's detection fills in an unrecognised root license.
    expect(
      assignLicenses([{ path: "LICENSE", id: null }], "MIT").software
        ?.expression,
    ).toBe("MIT");
    const two = assignLicenses([
      { path: "LICENSE-MIT", id: "MIT" },
      { path: "LICENSE-APACHE", id: "Apache-2.0" },
    ]);
    expect(two.software).toBeNull();
    expect(two.problems).toContainEqual({
      code: "several",
      role: "software",
      ids: ["MIT", "Apache-2.0"],
    });
  });
});

describe("IMPORT_ANY_OWNER", () => {
  it("works in development and is refused in production", async () => {
    const { importAnyOwner } = await import("@/lib/test-mode");
    const env = process.env as Record<string, string | undefined>;
    const saved = { flag: env.IMPORT_ANY_OWNER, node: env.NODE_ENV };
    try {
      env.IMPORT_ANY_OWNER = "1";
      env.NODE_ENV = "development";
      expect(importAnyOwner()).toBe(true);
      env.NODE_ENV = "production";
      expect(() => importAnyOwner()).toThrow(/refused in production/);
      env.IMPORT_ANY_OWNER = undefined;
      expect(importAnyOwner()).toBe(false);
    } finally {
      env.IMPORT_ANY_OWNER = saved.flag;
      env.NODE_ENV = saved.node;
    }
  });
});
