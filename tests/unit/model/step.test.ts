import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GitHubError } from "@/lib/github";
import {
  isStepPlan,
  MAX_STEP_FILE_BYTES,
  planStepModel,
  stepFilesLeftOut,
  stepPointerPaths,
  viewerModel,
} from "@/lib/model";
import { parseStep, StepError } from "@/lib/model/step";
import type { StepInput, StepOutput } from "@/worker/child";
import { childRunner } from "@/worker/runner";
import { SandboxError } from "@/worker/sandbox";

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

  it("a whole-robot configuration counts as an assembly (FinsROV)", () => {
    const plan = planStepModel(
      "Structure",
      tree([
        ["Structure/Configuration.STEP", 18_893_504],
        ["Structure/En/Cabin/Cabin.STEP", 2_027_730],
        ["Structure/En/Thruster/Thruster.STEP", 18_579],
      ]),
    );
    expect(plan?.files).toEqual([
      { path: "Structure/Configuration.STEP", size: 18_893_504 },
    ]);
  });

  it("keeps the whole robot even when too large: no piece stands in (QingLoong)", () => {
    const tree = new Map([
      ["Q/Master Assembly.STEP", 1_419_617_871],
      ["Q/Head Assembly.STEP", 60_000_000],
      ["Q/Head/Front Assembly Plate V2.5.step", 358_520],
      ["Q/Head/camera.step", 1_000_000],
    ]);
    const plan = planStepModel("Q", tree);
    expect(plan?.files).toEqual([
      { path: "Q/Master Assembly.STEP", size: 1_419_617_871 },
    ]);
    expect(plan && stepFilesLeftOut("Q", tree, plan)).toEqual([]);
  });

  it("lists the parts a plan leaves out, and why", () => {
    const tree = new Map<string, number>([
      ["CAD/huge.step", MAX_STEP_FILE_BYTES + 1],
      ...Array.from({ length: 42 }, (_, i): [string, number] => [
        `CAD/p${String(i).padStart(2, "0")}.step`,
        1_000,
      ]),
    ]);
    const plan = planStepModel("CAD", tree);
    expect(plan?.files).toHaveLength(40);
    expect(plan && stepFilesLeftOut("CAD", tree, plan)).toEqual([
      { path: "CAD/huge.step", reason: "too_large" },
      { path: "CAD/p40.step", reason: "over_limits" },
      { path: "CAD/p41.step", reason: "over_limits" },
    ]);
    expect(
      planStepModel(
        "CAD",
        new Map([["CAD/huge.step", MAX_STEP_FILE_BYTES + 1]]),
      ),
    ).toBeNull();
  });

  it("lists the files whose listed size is a Git LFS pointer's", () => {
    expect(
      stepPointerPaths(
        "CAD",
        tree([
          ["CAD/assembly.step", 135],
          ["CAD/part.stp", 130_000],
          ["CAD/notes.txt", 100],
          ["Other/x.step", 135],
        ]),
      ),
    ).toEqual(["CAD/assembly.step"]);
  });
});

describe("the viewer and STEP files", () => {
  const robot = (
    previewBytes: number | null,
    commercialUse: "YES" | "NO" = "YES",
  ) => ({
    slug: "s",
    sourceRepo: "https://github.com/a/b",
    sourceRef: "c".repeat(40),
    hardwareLicense: "MIT",
    commercialUse,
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
    // Without commercial use, no converted preview: no 3D view of STEP.
    expect(viewerModel(robot(5000, "NO"))).toBeNull();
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

  const stepInput = (paths: string[]): StepInput => ({
    repo: { owner: "a", repo: "b", url: "https://github.com/a/b" },
    sha: "c".repeat(40),
    files: paths.map((path) => ({ path, size: 1_000 })),
    source: {
      repository: "https://github.com/a/b",
      commit: "c".repeat(40),
      license: "MIT",
    },
  });
  // The parent's answer per file: the cube, a file too large to download,
  // or a "STEP" file with nothing in it.
  const parent =
    (cube: Uint8Array) => async (method: string, args: unknown[]) => {
      if (method !== "source.file") throw new Error("unexpected");
      const path = String(args[2]);
      if (path.includes("big")) {
        throw new GitHubError("too_large", `${path} is too large`);
      }
      if (path.includes("refs")) {
        return new TextEncoder().encode(
          "ISO-10303-21;\nHEADER;\nENDSEC;\nDATA;\nENDSEC;\nEND-ISO-10303-21;\n",
        );
      }
      return cube;
    };

  it("leaves out files too large or with no shapes, and says which", async () => {
    const cube = new Uint8Array(await readFile(CUBE));
    const result = await childRunner<StepOutput>(
      "model.step",
      stepInput(["CAD/big.step", "CAD/cube.step", "CAD/refs.step"]),
      parent(cube),
    );
    expect(result.triangles).toBe(12);
    expect(result.skipped).toEqual([
      { path: "CAD/big.step", reason: "too_large" },
      { path: "CAD/refs.step", reason: "no_shapes" },
    ]);
  });

  it("fails with the reason when no file could be converted", async () => {
    const cube = new Uint8Array(await readFile(CUBE));
    const error = await childRunner(
      "model.step",
      stepInput(["CAD/big.step", "CAD/big2.step"]),
      parent(cube),
    ).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(SandboxError);
    expect((error as SandboxError).detail).toBe("too_large");
  });
});
