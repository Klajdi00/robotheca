import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { STEP_PENDING_NOTE } from "@/lib/ingest/model";
import { runStepPreviewJob, STEP_TOO_LARGE_NOTE } from "@/lib/ingest/step-job";
import { createPrismaClient } from "@/lib/prisma-client";
import type { StepInput, StepOutput } from "@/worker/child";
import type { Runner } from "@/worker/runner";
import { SandboxError } from "@/worker/sandbox";
import { TEST_DATABASE_URL } from "./setup";

// Phase 7: a robot whose only 3D files are STEP gets its preview from the
// worker's "robot.preview" job. The conversion itself (sandboxed child) is
// tested in tests/unit/model/step.test.ts; here it is faked. The repository
// files come from tests/fixtures/github/robot-org/step-only and step-lfs
// (Git LFS pointers: the job reads their real sizes before planning).

const db = createPrismaClient(TEST_DATABASE_URL);
const ONLY = "https://github.com/robot-org/step-only";
const LFS = "https://github.com/robot-org/step-lfs";
const GLB = new Uint8Array([0x67, 0x6c, 0x54, 0x46, 2, 0, 0, 0]);

let asked: StepInput | null = null;
const converts = (skipped: StepOutput["skipped"] = []): Runner =>
  (async (
    task: string,
    input: unknown,
    _h: unknown,
    limits?: { timeoutMs?: number },
  ) => {
    expect(task).toBe("model.step");
    expect(limits?.timeoutMs).toBeGreaterThan(180_000);
    asked = input as StepInput;
    return { glb: GLB, triangles: 12, skipped } satisfies StepOutput;
  }) as Runner;
const fails =
  (error: SandboxError): Runner =>
  async () => {
    throw error;
  };

async function robot(
  commercialUse: "YES" | "NO",
  repo = ONLY,
  cad = "CAD",
  files = [{ path: "CAD/arm_assembly.step", size: 5000 }],
) {
  return db.robot.create({
    data: {
      slug: `step-test-${repo.split("/").pop()}-${cad.replace(/\W/g, "")}`,
      robotYaml: "test",
      name: "STEP robot",
      summary: "Test",
      category: "arm",
      difficulty: "beginner",
      hardwareLicense: commercialUse === "YES" ? "MIT" : "CC-BY-NC-4.0",
      softwareLicense: "MIT",
      commercialUse,
      sourceRepo: repo,
      sourceRef: "e".repeat(40),
      status: "PUBLISHED",
      model: {
        create: {
          kind: "PARTS",
          files,
          originalBytes: files.reduce((sum, f) => sum + f.size, 0),
          originalsPath: cad,
          missing: [],
          previewNote: STEP_PENDING_NOTE,
        },
      },
    },
  });
}

const deps = (run: Runner) => ({ db, reader: fixtureReader(), run });
const model = (robotId: string) =>
  db.robotModel.findUniqueOrThrow({ where: { robotId } });

beforeEach(async () => {
  asked = null;
  await db.robot.deleteMany({ where: { sourceRepo: { in: [ONLY, LFS] } } });
});
afterAll(async () => {
  await db.robot.deleteMany({ where: { sourceRepo: { in: [ONLY, LFS] } } });
  await db.$disconnect();
});

describe("the STEP preview job", () => {
  it("stores the converted preview, once", async () => {
    const { id } = await robot("YES");
    expect(await runStepPreviewJob(deps(converts()), { robotId: id })).toBe(
      "converted",
    );
    const saved = await model(id);
    expect(saved.previewBytes).toBe(GLB.byteLength);
    expect(saved.previewTriangles).toBe(12);
    expect(saved.previewNote).toBeNull();
    // The plan is made again from the repository, with real sizes.
    expect(saved.files).toEqual([{ path: "CAD/arm_assembly.step", size: 148 }]);
    expect(
      await runStepPreviewJob(
        deps(fails(new SandboxError("timeout", "took longer than 600 s"))),
        { robotId: id },
      ),
    ).toBe("up_to_date");
  });

  it("stores nothing when the license does not allow a preview", async () => {
    const { id } = await robot("NO");
    expect(await runStepPreviewJob(deps(converts()), { robotId: id })).toBe(
      "refused",
    );
    const saved = await model(id);
    expect(saved.previewBytes).toBeNull();
    expect(saved.previewNote).toMatch(/Commercial use is not confirmed/);
  });

  it("plans with the real sizes of files kept in Git LFS", async () => {
    // Listed at about 130 bytes each: parts of 2 MB, 300 KB and 78 MB (too
    // large: left out, and the page says so).
    const { id } = await robot("YES", LFS, "CAD/parts", [
      { path: "CAD/parts/base.step", size: 132 },
    ]);
    expect(await runStepPreviewJob(deps(converts()), { robotId: id })).toBe(
      "converted",
    );
    expect(asked?.files).toEqual([
      { path: "CAD/parts/base.step", size: 2_000_000 },
      { path: "CAD/parts/thruster.step", size: 300_000 },
    ]);
    const saved = await model(id);
    expect(saved.originalBytes).toBe(2_300_000);
    expect(saved.previewNote).toBe(
      "1 of the 3 STEP files is not in the 3D view: 1 too large.",
    );
  });

  it("says the whole robot is too large, with no piece in its place", async () => {
    // The 1.4 GB assembly is the robot: the parts beside it do not stand in.
    for (const folder of ["CAD/big", "CAD"]) {
      await db.robot.deleteMany({ where: { sourceRepo: LFS } });
      asked = null;
      const { id } = await robot("YES", LFS, folder, [
        { path: "CAD/big/robot_assembly.step", size: 135 },
      ]);
      expect(await runStepPreviewJob(deps(converts()), { robotId: id })).toBe(
        "failed",
      );
      expect(asked).toBeNull();
      const saved = await model(id);
      expect(saved.previewNote).toBe(STEP_TOO_LARGE_NOTE);
      expect(saved.files).toEqual([
        { path: "CAD/big/robot_assembly.step", size: 1_419_617_871 },
      ]);
    }
  });

  it("says which files are left out of the preview, and why", async () => {
    const { id } = await robot("YES", LFS, "CAD/parts", [
      { path: "CAD/parts/base.step", size: 132 },
    ]);
    await runStepPreviewJob(
      deps(
        converts([{ path: "CAD/parts/thruster.step", reason: "no_shapes" }]),
      ),
      { robotId: id },
    );
    expect((await model(id)).previewNote).toBe(
      "2 of the 3 STEP files are not in the 3D view: 1 too large, 1 with no shapes Robotheca can read (some CAD programs save an assembly as references to other files).",
    );
  });

  it("leaves a note with the reason when the conversion fails", async () => {
    const cases: Array<[SandboxError, RegExp]> = [
      [new SandboxError("timeout", "took longer than 600 s"), /took too long/],
      [
        new SandboxError(
          "failed",
          "no STEP file could be converted",
          "no_shapes",
        ),
        /contain no shapes Robotheca can read/,
      ],
      [
        new SandboxError("failed", "too many triangles", "too_detailed"),
        /too detailed for a 3D preview/,
      ],
      [
        new SandboxError("failed", "x is too large", "too_large"),
        /too large to convert/,
      ],
    ];
    for (const [error, note] of cases) {
      await db.robot.deleteMany({ where: { sourceRepo: ONLY } });
      const { id } = await robot("YES");
      expect(await runStepPreviewJob(deps(fails(error)), { robotId: id })).toBe(
        "failed",
      );
      expect((await model(id)).previewNote).toMatch(note);
    }
  });
});
