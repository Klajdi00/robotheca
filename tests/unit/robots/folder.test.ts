import { describe, expect, it } from "vitest";
import { folderLicenses } from "@/lib/import/folder-licenses";
import {
  canAddRobot,
  fromFolder,
  planFolder,
  readFolder,
  type RepoRobot,
  repoKey,
  robotKey,
  scopeTree,
} from "@/lib/robots/folder";

// Several robots in one repository (track A, 1.1): a robot's folder, the
// repository's files as that folder sees them, when a second robot may be
// added, and the licence rule for a robot in a folder (the owner,
// 2026-11-11: its folder's licence file when there is one, else the
// root's; both and different: a person decides).

describe("a robot's folder", () => {
  it("is stored with one slash at its end, or not at all", () => {
    expect(readFolder("hardware/reBot_B601_RS")).toBe(
      "hardware/reBot_B601_RS/",
    );
    expect(readFolder("hardware/reBot_B601_RS/")).toBe(
      "hardware/reBot_B601_RS/",
    );
    expect(readFolder(" mechanics/bolt// ")).toBe("mechanics/bolt/");
    for (const whole of ["", " ", "/", ".", "./", null, undefined]) {
      expect(readFolder(whole)).toBeNull();
    }
  });

  it("never leaves the repository", () => {
    for (const bad of [
      "../other",
      "a/../b",
      "/etc",
      "~/x",
      "a\\b",
      "C:/x",
      "https://github.com/a/b",
      "a//b",
      "a/./b",
      "x".repeat(301),
    ]) {
      expect([bad, readFolder(bad)]).toEqual([bad, "invalid"]);
    }
  });

  it("names a robot with its repository", () => {
    expect(repoKey("https://GitHub.com/Seeed-Projects/reBot-DevArm/")).toBe(
      "https://github.com/seeed-projects/rebot-devarm",
    );
    expect(robotKey("https://github.com/A/B", "hardware/Arm_B/")).toBe(
      "https://github.com/a/b#hardware/Arm_B/",
    );
    expect(robotKey("https://github.com/A/B.git", null)).toBe(
      "https://github.com/a/b#",
    );
    expect(fromFolder("hardware/arm_b/stl/x.stl", "hardware/arm_b/")).toBe(
      "stl/x.stl",
    );
  });
});

describe("adding a robot from a repository that has robots", () => {
  const dm: RepoRobot = { slug: "dm", name: "DM", folder: "hardware/dm/" };
  const whole: RepoRobot = { slug: "whole", name: "Whole", folder: null };

  it("needs a folder once the repository is a robot", () => {
    expect(canAddRobot([], null)).toEqual({ ok: true });
    expect(canAddRobot([whole], null)).toEqual({
      ok: false,
      why: "repository_taken",
      robot: whole,
    });
    // The robot that is the whole repository does not block a folder.
    expect(canAddRobot([whole], "hardware/rs/")).toEqual({ ok: true });
  });

  it("refuses a folder that is a robot, or inside or around one", () => {
    expect(canAddRobot([dm], "hardware/rs/")).toEqual({ ok: true });
    expect(canAddRobot([dm], "hardware/dm/")).toMatchObject({
      why: "folder_taken",
    });
    expect(canAddRobot([dm], "hardware/dm/v2/")).toMatchObject({
      why: "folder_overlaps",
    });
    expect(canAddRobot([dm], "hardware/")).toMatchObject({
      why: "folder_overlaps",
    });
    // A name that only starts the same is another folder.
    expect(canAddRobot([dm], "hardware/dm2/")).toEqual({ ok: true });
  });
});

describe("the repository's files as one folder sees them", () => {
  const tree = new Map(
    [
      "README.md",
      "LICENSE",
      "LICENSES/MIT.txt",
      "setup.py",
      "hardware/dm/readme.md",
      "hardware/dm/stl/base.stl",
      "hardware/rs/readme.md",
      "hardware/rs/stl/base.stl",
      "hardware/rs2/x.stl",
      "docs/guide.md",
    ].map((p) => [p, 10]),
  );

  it("holds its folder, the root README and the root licences, nothing else", () => {
    expect([...scopeTree(tree, "hardware/rs/").keys()]).toEqual([
      "README.md",
      "LICENSE",
      "LICENSES/MIT.txt",
      "hardware/rs/readme.md",
      "hardware/rs/stl/base.stl",
    ]);
    expect(scopeTree(tree, null)).toBe(tree);
  });
});

describe("the licence of a robot in a folder", () => {
  const folder = "hardware/rs/";

  it("is its folder's own licence file when there is one", () => {
    const read = folderLicenses(
      [
        { path: "hardware/rs/LICENSE", id: "CERN-OHL-S-2.0" },
        { path: "hardware/dm/LICENSE", id: "MIT" },
      ],
      folder,
    );
    expect(read.from).toBe("folder");
    expect(read.conflict).toBeNull();
    expect(read.licenses.hardware).toEqual({
      expression: "CERN-OHL-S-2.0",
      files: ["hardware/rs/LICENSE"],
    });
    // Another robot's folder is never read.
    expect(read.licenses.files.map((f) => f.path)).toEqual([
      "hardware/rs/LICENSE",
    ]);
  });

  it("is the root's when its folder has none", () => {
    const read = folderLicenses(
      [
        { path: "LICENSE", id: "CERN-OHL-W-2.0" },
        { path: "hardware/rs/firmware/lib/LICENSE", id: "MIT" },
      ],
      folder,
    );
    expect(read.from).toBe("root");
    expect(read.licenses.hardware?.expression).toBe("CERN-OHL-W-2.0");
    expect(read.licenses.hardware?.files).toEqual(["LICENSE"]);
    // A library's licence deep in the folder is a note, with its real path;
    // "hardware/" above the folder gives it no role.
    expect(read.licenses.folders).toEqual([
      {
        folder: "hardware/rs/firmware/lib",
        path: "hardware/rs/firmware/lib/LICENSE",
        id: "MIT",
      },
    ]);
  });

  it("is the same reading when both say the same", () => {
    const read = folderLicenses(
      [
        { path: "LICENSE", id: "MIT" },
        { path: "hardware/rs/LICENSE", id: "MIT" },
      ],
      folder,
    );
    expect(read.from).toBe("folder");
    expect(read.conflict).toBeNull();
    expect(read.licenses.software?.expression).toBe("MIT");
  });

  it("is a person's decision when both exist and differ", () => {
    const read = folderLicenses(
      [
        { path: "LICENSE", id: "CERN-OHL-W-2.0" },
        { path: "hardware/rs/LICENSE", id: "CC-BY-NC-SA-4.0" },
      ],
      folder,
    );
    expect(read.from).toBe("none");
    expect(read.conflict).toEqual({
      folder: ["CC-BY-NC-SA-4.0"],
      root: ["CERN-OHL-W-2.0"],
    });
    expect(read.licenses.hardware).toBeNull();
    expect(read.licenses.software).toBeNull();
    expect(read.licenses.problems.map((p) => p.code)).toEqual([
      "several",
      "several",
    ]);
    // A folder licence that is not recognised differs too.
    expect(
      folderLicenses(
        [
          { path: "LICENSE", id: "MIT" },
          { path: "hardware/rs/LICENSE", id: null },
        ],
        folder,
      ).conflict,
    ).toEqual({ folder: ["not recognised"], root: ["MIT"] });
  });

  it("has none when neither has a file", () => {
    const read = folderLicenses(
      [{ path: "hardware/dm/LICENSE", id: "MIT" }],
      folder,
    );
    expect(read.from).toBe("none");
    expect(read.licenses.hardware).toBeNull();
    expect(read.licenses.problems).toEqual([{ code: "no_license_file" }]);
  });
});

// The lead's `npm run robots:folder`: giving a folder to a robot that is
// the whole repository today (the reBot B601-DM page before the RS arm).
describe("giving a folder to a robot", () => {
  const paths = [
    "README.md",
    "LICENSE",
    "hardware/arm_dm/BOM.md",
    "hardware/arm_dm/stl/base.stl",
    "hardware/arm_rs/BOM.md",
  ];
  const rs: RepoRobot = {
    slug: "arm-rs",
    name: "Arm RS",
    folder: "hardware/arm_rs/",
  };

  it("says how many of its files are in the folder", () => {
    expect(
      planFolder({
        asked: "hardware/arm_dm",
        current: null,
        others: [],
        paths,
      }),
    ).toEqual({
      folder: "hardware/arm_dm/",
      problems: [],
      filesInFolder: 2,
      files: 5,
    });
  });

  it("refuses a folder with none of its files, capitals included", () => {
    for (const asked of ["hardware/arm_x", "Hardware/Arm_DM"]) {
      const plan = planFolder({ asked, current: null, others: [], paths });
      expect(plan.problems).toHaveLength(1);
      expect(plan.problems[0]).toMatch(/None of the 5 files/);
    }
  });

  it("refuses no folder, a path that leaves the repository, and its own folder", () => {
    expect(
      planFolder({ asked: "/", current: null, others: [], paths }).problems[0],
    ).toMatch(/Give a folder/);
    expect(
      planFolder({ asked: "../x", current: null, others: [], paths })
        .problems[0],
    ).toMatch(/not a plain folder/);
    expect(
      planFolder({
        asked: "hardware/arm_dm/",
        current: "hardware/arm_dm/",
        others: [],
        paths,
      }).problems,
    ).toEqual(["It already has this folder."]);
  });

  it("refuses another robot's folder, and one inside or around it", () => {
    expect(
      planFolder({
        asked: "hardware/arm_rs",
        current: null,
        others: [rs],
        paths,
      }).problems[0],
    ).toMatch(/Arm RS \(arm-rs\) already has this folder/);
    expect(
      planFolder({ asked: "hardware", current: null, others: [rs], paths })
        .problems[0],
    ).toMatch(/inside or around this folder/);
    // A neighbour in its own folder is no obstacle.
    expect(
      planFolder({
        asked: "hardware/arm_dm",
        current: null,
        others: [rs],
        paths,
      }).problems,
    ).toEqual([]);
  });
});
