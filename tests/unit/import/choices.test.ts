import { describe, expect, it } from "vitest";
import type { Analysis } from "@/lib/import/analyse";
import {
  applyCard,
  cardInputOf,
  fileChoices,
  rereadFor,
  withChosenFiles,
} from "@/lib/import/card";
import {
  type ChosenFiles,
  classifyTree,
  fileOptions,
} from "@/lib/import/classify";
import { bomFileFor } from "@/lib/import/bom-files";

// Item 15 (the forum, 2026-11-04): CubicDoggo_07B keeps its print and CAD
// files in a ROS description package, which detection takes for
// simulation meshes. The person chooses; detection keeps their choice.

const tree = new Map<string, number>([
  ["src/my_robot_description/urdf/cubic_doggo.urdf.xacro", 4000],
  ["src/my_robot_description/mesh/body/body.stl", 200_000],
  ["src/my_robot_description/mesh/body/body.FCStd", 900_000],
  ["src/my_robot_description/mesh/legB/femur.stl", 120_000],
  ["src/my_robot_description/mesh/legB/femur.FCStd", 500_000],
  ["README.md", 3000],
]);

describe("choosing files detection missed", () => {
  it("detection alone finds no parts to print in a description folder", () => {
    expect(classifyTree(tree).partsFolders).toEqual([]);
  });

  it("lists every folder holding print or CAD files", () => {
    const options = fileOptions(tree);
    expect(options.printFolders.map((f) => [f.path, f.count])).toEqual([
      ["src", 2],
      ["src/my_robot_description", 2],
      ["src/my_robot_description/mesh", 2],
      ["src/my_robot_description/mesh/body", 1],
      ["src/my_robot_description/mesh/legB", 1],
    ]);
    expect(options.cadFolders.map((f) => f.path)).toContain(
      "src/my_robot_description/mesh",
    );
    expect(options.urdfs).toEqual([]);
  });

  it("puts the person's folders first", () => {
    const c = classifyTree(tree, [], {
      parts: "src/my_robot_description/mesh",
      cad: "src/my_robot_description/mesh/legB",
    });
    expect(c.partsFolders[0]).toMatchObject({
      path: "src/my_robot_description/mesh",
      count: 2,
    });
    expect(c.cad).toMatchObject({
      path: "src/my_robot_description/mesh/legB",
      count: 1,
      folders: ["src/my_robot_description/mesh/legB"],
    });
  });

  it("a folder that holds none of them is not taken", () => {
    const c = classifyTree(tree, [], { parts: "docs" });
    expect(c.partsFolders).toEqual([]);
  });
});

/** The analysis of the forum's tree, with detection's own findings. */
function analysis(chosen?: ChosenFiles): Analysis {
  const { urdfs: _u, ...found } = classifyTree(tree, [], chosen);
  return {
    urdfs: [
      {
        path: "other/robot.urdf",
        meshes: 0,
        missing: 0,
        bytes: 1000,
        error: "none of its meshes were found",
      },
    ],
    found,
    options: fileOptions(new Map([...tree, ["other/robot.urdf", 1000]])),
    bom: null,
    licenses: { hardware: null, software: null, problems: [], files: [] },
    ...(chosen && { chosen }),
  } as unknown as Analysis;
}

describe("the card's file choices (item 15)", () => {
  it("offers detection's findings first, then every other folder", () => {
    const choices = fileChoices(analysis());
    expect(choices.parts_3d.filter((c) => !c.other)).toEqual([]);
    expect(choices.parts_3d.find((c) => c.other)).toEqual({
      value: "src/",
      label: "src/ (2 files)",
      other: true,
    });
    // CAD: detection's best folder first, the others after it.
    expect(choices.cad[0]).toMatchObject({
      value: "src/my_robot_description/mesh/",
    });
    expect(choices.cad[0].other).toBeUndefined();
    expect(choices.cad.slice(1).every((c) => c.other)).toBe(true);
    // A URDF read with an error is not offered.
    expect(choices.urdf).toEqual([]);
  });

  it("reads the repository again only for a file it did not read", () => {
    const a = analysis();
    expect(rereadFor(a, { cad: "src/my_robot_description/mesh/" })).toBeNull();
    expect(
      rereadFor(a, {
        parts_3d: "src/my_robot_description/mesh/",
        cad: "src/my_robot_description/mesh/",
      }),
    ).toEqual({
      parts: "src/my_robot_description/mesh",
      cad: "src/my_robot_description/mesh",
    });
    expect(rereadFor(a, { urdf: "other/robot.urdf" })).toBeNull();
    // Not in the repository's listing (a robot.yaml's path): never read
    // again, and never handed to a second reading that would drop it.
    expect(rereadFor(a, { urdf: "new/robot.urdf" })).toBeNull();
    expect(rereadFor(a, { cad: "cad/freecad/" })).toBeNull();
    expect(
      rereadFor(a, {
        parts_3d: "src/my_robot_description/mesh/",
        cad: "cad/freecad/",
      }),
    ).toEqual({ parts: "src/my_robot_description/mesh" });
  });

  it("the second reading's findings go on the card", () => {
    const chosen = {
      parts: "src/my_robot_description/mesh",
      cad: "src/my_robot_description/mesh/legB",
      urdf: "other/robot.urdf",
    };
    const draft = withChosenFiles(
      { name: "Cubic Doggo", files: { urdf: "other/robot.urdf" } },
      analysis(chosen),
      chosen,
    );
    expect(draft).toEqual({
      name: "Cubic Doggo",
      files: {
        parts_3d: "src/my_robot_description/mesh/",
        cad: "src/my_robot_description/mesh/legB/",
      },
    });
  });

  it("keeps a robot.yaml's path detection does not list", () => {
    const base = cardInputOf({
      name: "Cubic Doggo",
      summary: "A small quadruped.",
      category: "quadruped",
      difficulty: "intermediate",
      license: { hardware: "MIT", software: "MIT" },
      files: { cad: "cad/freecad/" },
    });
    const kept = applyCard({
      draft: { files: { cad: "cad/freecad/" } },
      input: base,
      kind: "OWNER",
      analysis: analysis(),
      aiFields: [],
    });
    expect(kept.errors.cad).toBeUndefined();
    expect(kept.draft.files?.cad).toBe("cad/freecad/");
    const typed = applyCard({
      draft: {},
      input: { ...base, cad: "elsewhere/" },
      kind: "OWNER",
      analysis: analysis(),
      aiFields: [],
    });
    expect(typed.errors.cad).toBe("Choose one of the files found.");
  });
});

describe("a parts list named for its repository", () => {
  it("MABEL's core.csv, whatever the address's case", () => {
    expect(bomFileFor("robotmabel", "open_mabel")).toBe(
      "hardware/bom/data/core.csv",
    );
    expect(bomFileFor("RobotMabel", "Open_Mabel")).toBe(
      "hardware/bom/data/core.csv",
    );
    expect(bomFileFor("someone", "else")).toBeUndefined();
  });
});
