import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { CONVERTER_VERSION } from "@/lib/model";
import type { UrdfPreviewInput } from "@/lib/model/urdf-convert";
import { runUrdfPreviewJob } from "@/lib/model/urdf-preview-job";
import { createPrismaClient } from "@/lib/prisma-client";
import type { Runner } from "@/worker/runner";
import { SandboxError } from "@/worker/sandbox";
import { TEST_DATABASE_URL } from "./setup";

// The 3D viewer's joints (track C, docs/VIEWER_PLAN.md step 2): the
// worker's "robot.urdf-preview" job converts a URDF robot's older preview
// again, at its commit. The conversion itself (sandboxed child) is tested
// in tests/unit/model/urdf-joints.test.ts; here it is faked.

const db = createPrismaClient(TEST_DATABASE_URL);
const PREFIX = "urdf-preview-test-";
const OLD = new Uint8Array([1, 2, 3]);
const NEW = new Uint8Array([0x67, 0x6c, 0x54, 0x46, 2, 0, 0, 0]);
const SHA = "c".repeat(40);

let asked: UrdfPreviewInput | null = null;
const converts: Runner = (async (task: string, input: unknown) => {
  expect(task).toBe("model.urdf");
  asked = input as UrdfPreviewInput;
  return { glb: NEW, triangles: 30 };
}) as Runner;
const fails: Runner = async () => {
  throw new SandboxError("crashed", "stopped");
};

async function robot(
  name: string,
  over: {
    commercialUse?: "YES" | "NO";
    kind?: "URDF" | "PARTS";
    converterVersion?: string | null;
    preview?: boolean;
  } = {},
) {
  const preview = over.preview ?? true;
  return db.robot.create({
    data: {
      slug: `${PREFIX}${name}`,
      robotYaml: "test",
      name: `URDF robot ${name}`,
      summary: "Test",
      category: "arm",
      difficulty: "beginner",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: over.commercialUse ?? "YES",
      sourceRepo: `https://github.com/robot-org/${PREFIX}${name}`,
      sourceRef: SHA,
      status: "PUBLISHED",
      model: {
        create: {
          kind: over.kind ?? "URDF",
          urdfPath: "robot/arm.urdf",
          files: [
            { path: "robot/arm.urdf", size: 900 },
            {
              path: "robot/meshes/base.stl",
              size: 684,
              ref: "meshes/base.stl",
            },
          ],
          originalBytes: 1584,
          originalsPath: "robot",
          missing: [],
          previewGlb: preview ? Buffer.from(OLD) : null,
          previewBytes: preview ? OLD.byteLength : null,
          converterVersion:
            over.converterVersion === undefined ? "1" : over.converterVersion,
        },
      },
    },
  });
}

const deps = (run: Runner) => ({ db, reader: fixtureReader(), run });
const model = (robotId: string) =>
  db.robotModel.findUniqueOrThrow({ where: { robotId } });
const clean = () =>
  db.robot.deleteMany({ where: { slug: { startsWith: PREFIX } } });

beforeEach(async () => {
  asked = null;
  await clean();
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("the URDF preview job", () => {
  it("converts an older preview again, at the robot's commit, once", async () => {
    const { id } = await robot("old");
    expect(await runUrdfPreviewJob(deps(converts), { robotId: id })).toBe(
      "converted",
    );
    expect(asked).toMatchObject({
      repo: { owner: "robot-org", repo: `${PREFIX}old` },
      sha: SHA,
      urdfPath: "robot/arm.urdf",
      source: { commit: SHA, license: "MIT" },
    });
    expect(asked?.files).toHaveLength(2);
    const saved = await model(id);
    expect(saved.previewBytes).toBe(NEW.byteLength);
    expect(saved.previewTriangles).toBe(30);
    expect(saved.converterVersion).toBe(CONVERTER_VERSION);
    // Up to date now: nothing read again.
    asked = null;
    expect(await runUrdfPreviewJob(deps(converts), { robotId: id })).toBe(
      "up_to_date",
    );
    expect(asked).toBeNull();
  });

  it("leaves alone a robot with no preview, or one it may no longer show", async () => {
    const none = await robot("none", {
      preview: false,
      converterVersion: null,
    });
    expect(await runUrdfPreviewJob(deps(converts), { robotId: none.id })).toBe(
      "no_preview",
    );
    const nc = await robot("nc", { commercialUse: "NO" });
    expect(await runUrdfPreviewJob(deps(converts), { robotId: nc.id })).toBe(
      "refused",
    );
    expect((await model(nc.id)).previewBytes).toBe(OLD.byteLength);
    const parts = await robot("parts", { kind: "PARTS" });
    expect(await runUrdfPreviewJob(deps(converts), { robotId: parts.id })).toBe(
      "not_urdf",
    );
    expect(asked).toBeNull();
  });

  it("keeps the old preview when the conversion fails", async () => {
    const { id } = await robot("fails");
    expect(await runUrdfPreviewJob(deps(fails), { robotId: id })).toBe(
      "failed",
    );
    const saved = await model(id);
    expect(saved.previewBytes).toBe(OLD.byteLength);
    expect(saved.converterVersion).toBe("1");
  });
});
