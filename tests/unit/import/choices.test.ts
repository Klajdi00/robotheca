import { describe, expect, it } from "vitest";
import { classifyTree, fileOptions } from "@/lib/import/classify";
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
