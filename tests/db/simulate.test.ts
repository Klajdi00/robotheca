import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { createPrismaClient } from "@/lib/prisma-client";
import { runSimulateJob } from "@/lib/simulate/job";
import { PHYSICS_VERSION } from "@/lib/simulate/physics";
import { simulationCheck, simulationPlan } from "@/lib/simulate/plan";
import { childRunner, type Runner } from "@/worker/runner";
import { SandboxError } from "@/worker/sandbox";
import { TEST_DATABASE_URL } from "./setup";

// "Try it in the browser" (item 22.2, the owner, 2026-11-04): the worker
// loads each robot with a URDF in MuJoCo, in its sandboxed child, as the
// browser loads it, and keeps the result. The fixture robot-org/urdf-package
// names its meshes as Poppy Humanoid does: package:// paths, collision
// meshes, and ".STL" for a file named ".stl".

const db = createPrismaClient(TEST_DATABASE_URL);
const REPO = "https://github.com/robot-org/urdf-package";
const SHA = "d".repeat(40);
const URDF = "hardware/URDF/robots/poppy_like.URDF";
const TREE: Array<[string, number]> = [
  ["LICENSE", 1067],
  [URDF, 1030],
  ["hardware/URDF/meshes/head_respondable.stl", 684],
  ["hardware/URDF/meshes/head_visual.STL", 684],
  ["hardware/URDF/meshes/pelvis_respondable.STL", 684],
  ["hardware/URDF/meshes/pelvis_visual.STL", 684],
];

const deps = (run: Runner = childRunner) => ({
  db,
  reader: fixtureReader(),
  run,
});
const fails =
  (error: SandboxError): Runner =>
  async () => {
    throw error;
  };

async function robot(kind: "URDF" | "PARTS" = "URDF") {
  return db.robot.create({
    data: {
      slug: `simulate-test-${kind.toLowerCase()}`,
      robotYaml: "test",
      name: "Poppy-like",
      summary: "Test",
      category: "humanoid",
      difficulty: "advanced",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: REPO,
      sourceRef: SHA,
      status: "PUBLISHED",
      repoTree: TREE,
      model: {
        create: {
          kind,
          urdfPath: kind === "URDF" ? URDF : null,
          // The viewer's list: visual meshes only.
          files: [
            { path: URDF, size: 1030 },
            {
              path: "hardware/URDF/meshes/pelvis_visual.STL",
              size: 684,
              ref: "package://meshes/pelvis_visual.STL",
            },
          ],
          originalBytes: 1714,
          originalsPath: "hardware/URDF",
          missing: [],
        },
      },
    },
  });
}

const stored = async (robotId: string) =>
  simulationCheck(
    (await db.robotModel.findUniqueOrThrow({ where: { robotId } })).simulation,
  );

beforeEach(async () => {
  await db.robot.deleteMany({ where: { sourceRepo: REPO } });
});
afterAll(async () => {
  await db.robot.deleteMany({ where: { sourceRepo: REPO } });
  await db.$disconnect();
});

describe("the worker's MuJoCo check", () => {
  it("loads the robot in the sandboxed child and keeps every mesh it named", async () => {
    const { id } = await robot();
    expect(await runSimulateJob(deps(), { robotId: id })).toBe("loaded");
    const check = (await stored(id))!;
    expect(check).toMatchObject({
      commit: SHA,
      ok: true,
      source: "urdf",
      error: null,
      missing: [],
    });
    expect(check.files.map((f) => f.path)).toEqual([
      URDF,
      "hardware/URDF/meshes/pelvis_visual.STL",
      "hardware/URDF/meshes/pelvis_respondable.STL",
      "hardware/URDF/meshes/head_visual.STL",
      "hardware/URDF/meshes/head_respondable.stl",
    ]);

    // The page's plan is the checked one, at the pinned commit only.
    const row = await db.robot.findUniqueOrThrow({
      where: { id },
      include: { model: true },
    });
    expect(simulationPlan(row)?.urdf.files).toHaveLength(5);
    expect(simulationPlan({ ...row, sourceRef: "e".repeat(40) })).toBeNull();

    // Once per commit, unless asked again.
    expect(await runSimulateJob(deps(), { robotId: id })).toBe("up_to_date");
    expect(
      await runSimulateJob(
        deps(fails(new SandboxError("timeout", "took longer than 300 s"))),
        { robotId: id, force: true },
      ),
    ).toBe("refused");
    expect(await stored(id)).toMatchObject({
      ok: false,
      error: "Loading it in MuJoCo took too long.",
    });
    expect(
      simulationPlan(
        await db.robot.findUniqueOrThrow({
          where: { id },
          include: { model: true },
        }),
      ),
    ).toBeNull();
  }, 120_000);

  it("runs the physics check in the child, and checks again a robot loaded before it", async () => {
    const { id } = await robot();
    expect(await runSimulateJob(deps(), { robotId: id })).toBe("loaded");
    const check = (await stored(id))!;
    // The fixture's links have masses and its joints limits and efforts.
    expect(check.physics).toMatchObject({
      version: PHYSICS_VERSION,
      seconds: 3,
      finite: true,
    });
    expect(Array.isArray(check.physics?.problems)).toBe(true);

    // A check stored before the physics check existed is not up to date.
    const { physics: _, ...before } = check;
    await db.robotModel.update({
      where: { robotId: id },
      data: { simulation: before as object },
    });
    expect(await runSimulateJob(deps(), { robotId: id })).toBe("loaded");
    expect((await stored(id))?.physics?.version).toBe(PHYSICS_VERSION);
    expect(await runSimulateJob(deps(), { robotId: id })).toBe("up_to_date");
  }, 120_000);

  it("leaves robots without a URDF alone", async () => {
    const { id } = await robot("PARTS");
    expect(await runSimulateJob(deps(), { robotId: id })).toBe("no_urdf");
    expect(await stored(id)).toBeNull();
  });
});
