import { describe, expect, it } from "vitest";
import type { Analysis } from "@/lib/import/analyse";
import { importViewerModel } from "@/lib/import/preview";

// The review step's 3D preview of the URDF chosen on the card (item 15,
// 2026-11-04): from the URDF's plan read at import, loaded from GitHub at
// the pinned commit.

const plan = {
  kind: "URDF" as const,
  urdfPath: "urdf/arm.urdf",
  files: [
    { path: "urdf/arm.urdf", size: 4000 },
    { path: "urdf/meshes/base.stl", size: 90_000, ref: "meshes/base.stl" },
  ],
  originalBytes: 94_000,
  originalsPath: "urdf",
  missing: [],
};
const analysis = (over: Record<string, unknown> = {}) =>
  ({
    urdfs: [
      { path: "urdf/arm.urdf", meshes: 1, missing: 0, bytes: 94_000, plan },
      ...((over.urdfs as unknown[]) ?? []),
    ],
  }) as unknown as Analysis;
const job = (urdf: string | undefined, a = analysis()) => ({
  analysis: a,
  draft: {
    files: urdf ? { urdf } : {},
    license: { hardware: "MIT", software: "MIT" },
  },
  repoUrl: "https://github.com/alice/arm",
  commitSha: "a".repeat(40),
});

describe("the review step's 3D preview", () => {
  it("shows the chosen URDF's files from GitHub at the pinned commit", () => {
    expect(importViewerModel(job("urdf/arm.urdf"))).toMatchObject({
      kind: "URDF",
      scope: "robot",
      mode: "originals",
      partFiles: 1,
      urdfPath: "urdf/arm.urdf",
      repo: {
        sourceRepo: "https://github.com/alice/arm",
        sourceRef: "a".repeat(40),
      },
    });
  });

  it("none without a URDF, without its plan, or with meshes the browser cannot read", () => {
    expect(importViewerModel(job(undefined))).toBeNull();
    expect(importViewerModel(job("other.urdf"))).toBeNull();
    const dae = analysis();
    dae.urdfs[0] = {
      ...dae.urdfs[0],
      plan: {
        ...plan,
        files: [plan.files[0], { path: "urdf/meshes/base.dae", size: 1 }],
      },
    };
    expect(importViewerModel(job("urdf/arm.urdf", dae))).toBeNull();
  });
});
