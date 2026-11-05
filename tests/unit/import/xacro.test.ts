import { describe, expect, it } from "vitest";
import { mainXacro, xacroNote } from "@/lib/import/xacro";

// The forum's case (2026-11-04): CubicDoggo_07B, xacro only.
const cubicDoggo = [
  "src/my_robot_description/urdf/cubic_doggo_legB.xacro",
  "src/my_robot_description/urdf/cubic_doggo.urdf.xacro",
  "src/my_robot_description/urdf/materials.xacro",
];

describe("a repository described in xacro only", () => {
  it("picks the *.urdf.xacro file", () => {
    expect(mainXacro(cubicDoggo)).toBe(
      "src/my_robot_description/urdf/cubic_doggo.urdf.xacro",
    );
  });

  it("falls back to the shortest path", () => {
    expect(mainXacro(["a/b/arm_parts.xacro", "a/arm.xacro"])).toBe(
      "a/arm.xacro",
    );
  });

  it("says what to generate and how", () => {
    expect(xacroNote(cubicDoggo)).toBe(
      "Robotheca reads URDF, not xacro (xacro can run code). Add the generated file to the repository, then import again: xacro src/my_robot_description/urdf/cubic_doggo.urdf.xacro > cubic_doggo.urdf",
    );
  });
});
