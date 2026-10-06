import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  isStepPlan,
  MAX_STEP_FILE_BYTES,
  planStepModel,
  viewerModel,
} from "@/lib/model";
import { parseStep, StepError } from "@/lib/model/step";
import type { StepInput } from "@/worker/child";
import { childRunner } from "@/worker/runner";

// Robots whose only 3D files are STEP (Phase 7): converted into the preview
// by the worker, in a sandboxed child. The cube is one of occt-import-js's
// own test files, read where npm installed it.

const CUBE = path.join(
  process.cwd(),
  "node_modules/occt-import-js/test/testfiles/cube-fcstd/cube.step",
);

describe("which STEP files make the 3D view", () => {
  const tree = (entries: Array<[string, number]>) => new Map(entries);

  it("an assembly alone when there is one", () => {
    const plan = planStepModel(
      "CAD/",
      tree([
        ["CAD/arm.step", 1_000],
        ["CAD/base.stp", 2_000],
        ["CAD/ElectronBot总装.step", 9_000],
        ["CAD/full_assembly.STEP", 8_000],
        ["Other/x.step", 5_000],
      ]),
    );
    expect(plan?.files).toEqual([
      { path: "CAD/ElectronBot总装.step", size: 9_000 },
    ]);
    expect(plan && isStepPlan(plan)).toBe(true);
  });

  it("otherwise the parts, within the limits", () => {
    const plan = planStepModel(
      "CAD",
      tree([
        ["CAD/b.step", 1_000],
        ["CAD/a.stp", 2_000],
        ["CAD/huge.step", MAX_STEP_FILE_BYTES + 1],
        ["CAD/notes.txt", 10],
      ]),
    );
    expect(plan?.files.map((f) => f.path)).toEqual(["CAD/a.stp", "CAD/b.step"]);
    expect(plan?.originalBytes).toBe(3_000);
    expect(planStepModel("CAD", tree([["CAD/a.f3d", 10]]))).toBeNull();
  });
});

describe("the viewer and STEP files", () => {
  const robot = (previewBytes: number | null) => ({
    slug: "s",
    sourceRepo: "https://github.com/a/b",
    sourceRef: "c".repeat(40),
    hardwareLicense: "MIT",
    previewOptOut: false,
    partLinks: null,
    robothecaPartLinks: null,
    bomItems: [],
    model: {
      kind: "PARTS" as const,
      urdfPath: null,
      files: [{ path: "CAD/robot.step", size: 1000 }],
      originalBytes: 1000,
      originalsPath: "CAD",
      missing: [],
      previewBytes,
      converterVersion: previewBytes === null ? null : "1",
    },
  });

  it("shows only the converted preview: browsers cannot read STEP", () => {
    expect(viewerModel(robot(null))).toBeNull();
    expect(viewerModel(robot(5000))?.mode).toBe("preview");
  });
});

describe("reading STEP", { timeout: 120_000 }, () => {
  it("turns a cube into twelve triangles", async () => {
    const positions = await parseStep(new Uint8Array(await readFile(CUBE)));
    expect(positions.length).toBe(12 * 9);
  });

  it("refuses what is not STEP", async () => {
    await expect(
      parseStep(new TextEncoder().encode("solid cube\nendsolid")),
    ).rejects.toBeInstanceOf(StepError);
  });

  it("converts in the sandboxed child, files asked from the parent", async () => {
    const cube = new Uint8Array(await readFile(CUBE));
    const asked: unknown[] = [];
    const input: StepInput = {
      repo: { owner: "a", repo: "b", url: "https://github.com/a/b" },
      sha: "c".repeat(40),
      files: [{ path: "CAD/cube.step", size: cube.byteLength }],
      source: {
        repository: "https://github.com/a/b",
        commit: "c".repeat(40),
        license: "MIT",
      },
    };
    const result = await childRunner<{ glb: Uint8Array; triangles: number }>(
      "model.step",
      input,
      async (method, args) => {
        asked.push([method, args[2]]);
        if (method !== "source.file") throw new Error("unexpected");
        return cube;
      },
    );
    expect(asked).toEqual([["source.file", "CAD/cube.step"]]);
    expect(result.triangles).toBe(12);
    expect(new TextDecoder().decode(result.glb.subarray(0, 4))).toBe("glTF");
  });
});
