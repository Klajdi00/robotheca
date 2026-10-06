import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { STEP_PENDING_NOTE } from "@/lib/ingest/model";
import { runStepPreviewJob } from "@/lib/ingest/step-job";
import { createPrismaClient } from "@/lib/prisma-client";
import type { Runner } from "@/worker/runner";
import { SandboxError } from "@/worker/sandbox";
import { TEST_DATABASE_URL } from "./setup";

// Phase 7: a robot whose only 3D files are STEP gets its preview from the
// worker's "robot.preview" job. The conversion itself (sandboxed child) is
// tested in tests/unit/model/step.test.ts; here it is faked.

const db = createPrismaClient(TEST_DATABASE_URL);
const REPO = "https://github.com/robot-org/step-only";
const GLB = new Uint8Array([0x67, 0x6c, 0x54, 0x46, 2, 0, 0, 0]);

const converts: Runner = (async (
  task: string,
  _input: unknown,
  _h: unknown,
  limits?: { timeoutMs?: number },
) => {
  expect(task).toBe("model.step");
  expect(limits?.timeoutMs).toBeGreaterThan(180_000);
  return { glb: GLB, triangles: 12 };
}) as Runner;
const tooSlow: Runner = async () => {
  throw new SandboxError("timeout", "took longer than 600 s");
};

async function robot(commercialUse: "YES" | "NO") {
  return db.robot.create({
    data: {
      slug: "step-only-test",
      robotYaml: "test",
      name: "STEP robot",
      summary: "Test",
      category: "arm",
      difficulty: "beginner",
      hardwareLicense: commercialUse === "YES" ? "MIT" : "CC-BY-NC-4.0",
      softwareLicense: "MIT",
      commercialUse,
      sourceRepo: REPO,
      sourceRef: "e".repeat(40),
      status: "PUBLISHED",
      model: {
        create: {
          kind: "PARTS",
          files: [{ path: "CAD/arm_assembly.step", size: 5000 }],
          originalBytes: 5000,
          originalsPath: "CAD",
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
  await db.robot.deleteMany({ where: { sourceRepo: REPO } });
});
afterAll(async () => {
  await db.robot.deleteMany({ where: { sourceRepo: REPO } });
  await db.$disconnect();
});

describe("the STEP preview job", () => {
  it("stores the converted preview, once", async () => {
    const { id } = await robot("YES");
    expect(await runStepPreviewJob(deps(converts), { robotId: id })).toBe(
      "converted",
    );
    const saved = await model(id);
    expect(saved.previewBytes).toBe(GLB.byteLength);
    expect(saved.previewTriangles).toBe(12);
    expect(saved.previewNote).toBeNull();
    expect(await runStepPreviewJob(deps(tooSlow), { robotId: id })).toBe(
      "up_to_date",
    );
  });

  it("stores nothing when the license does not allow a preview", async () => {
    const { id } = await robot("NO");
    expect(await runStepPreviewJob(deps(converts), { robotId: id })).toBe(
      "refused",
    );
    const saved = await model(id);
    expect(saved.previewBytes).toBeNull();
    expect(saved.previewNote).toMatch(/Commercial use is not confirmed/);
  });

  it("leaves a note when the conversion fails", async () => {
    const { id } = await robot("YES");
    expect(await runStepPreviewJob(deps(tooSlow), { robotId: id })).toBe(
      "failed",
    );
    expect((await model(id)).previewNote).toBe(
      "Converting the STEP files took too long.",
    );
  });
});
