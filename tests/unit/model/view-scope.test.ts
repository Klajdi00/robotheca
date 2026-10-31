import { describe, expect, it } from "vitest";
import { modelScope, partsNote, viewLabel } from "@/lib/model/viewer";

// "View in 3D" never shows one part as if it were the robot (the owner,
// 2026-10-31: SUPER MAV's button opened a single battery board).

describe("what the 3D model shows", () => {
  it("is the robot only for a complete URDF or one assembly file", () => {
    expect(
      modelScope({
        kind: "URDF",
        meshes: [{ path: "meshes/base.stl" }, { path: "meshes/arm.stl" }],
        missing: [],
      }),
    ).toBe("robot");
    expect(
      modelScope({
        kind: "PARTS",
        meshes: [{ path: "CAD/Robot_Assembly.step" }],
        missing: [],
      }),
    ).toBe("robot");
  });

  it("is incomplete for a URDF with meshes missing", () => {
    expect(
      modelScope({
        kind: "URDF",
        meshes: [{ path: "meshes/base.stl" }],
        missing: ["meshes/arm.stl"],
      }),
    ).toBe("incomplete");
  });

  it("is loose parts otherwise: one STL, many STLs, or CAD parts", () => {
    // SUPER MAV, 2026-10-31.
    expect(
      modelScope({
        kind: "PARTS",
        meshes: [{ path: "3DPriting/battery_board.stl" }],
        missing: [],
      }),
    ).toBe("parts");
    expect(
      modelScope({
        kind: "PARTS",
        meshes: [{ path: "stl/a.stl" }, { path: "stl/b.stl" }],
        missing: [],
      }),
    ).toBe("parts");
    // One STEP file that is not an assembly is a part, not the robot.
    expect(
      modelScope({
        kind: "PARTS",
        meshes: [{ path: "CAD/Front_Bracket.step" }],
        missing: [],
      }),
    ).toBe("parts");
  });
});

describe("the button says what opens", () => {
  const base = {
    partFiles: 1,
    missing: [] as string[],
    previewBytes: 170_000,
    originalBytes: 2_500_000,
  };

  it("names the robot, the incomplete model, the parts or the one file", () => {
    expect(viewLabel({ ...base, scope: "robot" }, true)).toBe(
      "View the robot in 3D (170 KB)",
    );
    expect(
      viewLabel({ ...base, scope: "incomplete", missing: ["a", "b"] }, true),
    ).toBe("View the incomplete model in 3D (2 parts missing, 170 KB)");
    expect(viewLabel({ ...base, scope: "parts" }, true)).toBe(
      "View the parts in 3D (1 file, 170 KB)",
    );
    expect(viewLabel({ ...base, scope: "parts", partFiles: 12 }, false)).toBe(
      "View the parts in 3D (12 files, 2.5 MB, original files from GitHub)",
    );
    expect(viewLabel({ ...base, scope: "file" }, false)).toBe(
      "View this file in 3D (2.5 MB, original files from GitHub)",
    );
  });

  it("never calls loose parts the robot", () => {
    for (const partFiles of [1, 2, 40]) {
      expect(
        viewLabel({ ...base, scope: "parts", partFiles }, true),
      ).not.toMatch(/the robot/);
    }
    expect(partsNote({ partKind: "printed" })).toBe(
      "These are the robot's printed parts, one by one: its repository has no 3D model of the whole robot.",
    );
  });
});
