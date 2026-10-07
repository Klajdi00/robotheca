import { describe, expect, it } from "vitest";
import { arScale, formatSize } from "@/lib/model/ar";

const preview = {
  mode: "preview" as const,
  previewUrl: "/robots/x/preview.glb",
};

describe("arScale", () => {
  it("knows the real size of URDF robots (metres) and one STEP file (millimetres)", () => {
    expect(
      arScale({
        ...preview,
        kind: "URDF",
        files: [{ path: "a.urdf", size: 1 }],
      }),
    ).toBe(1);
    expect(
      arScale({
        ...preview,
        kind: "PARTS",
        files: [{ path: "cad/arm.step", size: 1 }],
      }),
    ).toBe(0.001);
  });

  it("gives no AR for loose parts, several STEP parts, or without a stored preview", () => {
    expect(
      arScale({
        ...preview,
        kind: "PARTS",
        files: [{ path: "stl/base.stl", size: 1 }],
      }),
    ).toBeNull();
    expect(
      arScale({
        ...preview,
        kind: "PARTS",
        files: [
          { path: "cad/a.step", size: 1 },
          { path: "cad/b.step", size: 1 },
        ],
      }),
    ).toBeNull();
    expect(
      arScale({ mode: "originals", previewUrl: null, kind: "URDF", files: [] }),
    ).toBeNull();
  });
});

describe("formatSize", () => {
  it("reads width × depth × height in centimetres or metres", () => {
    // three.js axes: x width, y height, z depth.
    expect(formatSize([0.12, 0.42, 0.3])).toBe("12 × 30 × 42 cm");
    expect(formatSize([1.2, 0.9, 0.6])).toBe("1.2 × 0.6 × 0.9 m");
    expect(formatSize([0.004, 0.02, 0.01])).toBe("1 × 1 × 2 cm");
  });
});
