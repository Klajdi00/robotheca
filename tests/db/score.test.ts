import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { runDescribeJob } from "@/lib/describe/job";
import { fixtureReader } from "@/lib/github/fixtures";
import type { WorkerDeps } from "@/lib/import/jobs";
import { fakeProvider } from "@/lib/llm/fake";
import { createPrismaClient } from "@/lib/prisma-client";
import type { Buildability } from "@/lib/score/buildability";
import { runScoreJob } from "@/lib/score/job";
import { refreshBuildability } from "@/lib/score/store";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// Phase 9: the buildability score of a robot published before the score
// existed. The worker reads its README (fixture robot-org/zh-dog) in a
// sandbox; describing the robot later adds what its documents say.

const db = createPrismaClient(TEST_DATABASE_URL);
const deps: Pick<WorkerDeps, "db" | "reader" | "llm" | "run"> = {
  db,
  reader: fixtureReader(),
  llm: fakeProvider(),
  run: childRunner,
};
const REPO = "https://github.com/robot-org/zh-dog";
const SHA = "dddddddddddddddddddddddddddddddddddddddd";
const TREE = [
  ["LICENSE", 1078],
  ["README.md", 400],
  ["docs/组装教程.md", 200],
  ["firmware/src/main.cpp", 30],
  ["hardware/dog.kicad_sch", 30],
];

const create = () =>
  db.robot.create({
    data: {
      slug: "zh-dog-score",
      robotYaml: "test",
      name: "Robot dog",
      summary: "Test",
      category: "quadruped",
      difficulty: "beginner",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: REPO,
      sourceRef: SHA,
      repoTree: TREE,
      status: "PUBLISHED",
    },
  });

const part = (score: unknown, key: string) =>
  (score as Buildability).components.find((c) => c.key === key)!;

beforeEach(async () => {
  await db.robot.deleteMany({ where: { sourceRepo: REPO } });
});
afterAll(async () => {
  await db.robot.deleteMany({ where: { sourceRepo: REPO } });
  await db.$disconnect();
});

describe("the robot.score job", () => {
  it("reads the README in a sandbox, then scores the robot", async () => {
    const { id } = await create();
    // Not measured yet: nothing to score from the database alone.
    expect(await refreshBuildability(db, id)).toBeNull();

    expect(await runScoreJob(deps, { robotId: id })).toBe("scored");
    const robot = await db.robot.findUniqueOrThrow({ where: { id } });
    expect(robot.readmeFacts).toMatchObject({
      commitSha: SHA,
      readme: { path: "README.md" },
    });
    // v2 (2026-10-21): the fixture has no URDF and no simulation files,
    // so it is counted out of 80 and scaled to 100.
    expect(robot.buildability).toMatchObject({
      version: 2,
      outOf: 80,
      commitSha: SHA,
      total: robot.buildabilityScore,
    });
    expect(part(robot.buildability, "licenses").points).toBe(10);
    // Code, but the documents are not read yet.
    expect(part(robot.buildability, "software")).toMatchObject({
      points: 5,
      reason: "Code in this repository. The documents have not been read yet.",
    });
  });

  it("scores again after the robot is described", async () => {
    const { id } = await create();
    await runScoreJob(deps, { robotId: id });
    const before = (await db.robot.findUniqueOrThrow({ where: { id } }))
      .buildabilityScore!;

    expect(await runDescribeJob(deps, { robotId: id })).toBe("described");
    const after = await db.robot.findUniqueOrThrow({ where: { id } });
    // The fixture's README says how to flash and run it: 5 more points,
    // 15 then 20 of 80, scaled to 100 (19 then 25).
    expect(part(after.buildability, "software").points).toBe(10);
    expect([before, after.buildabilityScore]).toEqual([19, 25]);
  });

  it("a robot without a README is scored without one", async () => {
    const { id } = await create();
    await db.robot.update({
      where: { id },
      data: { repoTree: TREE.filter(([p]) => p !== "README.md") },
    });
    expect(await runScoreJob(deps, { robotId: id })).toBe("scored");
    const robot = await db.robot.findUniqueOrThrow({ where: { id } });
    expect(robot.readmeFacts).toEqual({ commitSha: SHA, readme: null });
    expect(part(robot.buildability, "docs").reason).toBe(
      "No README; 0 build steps.",
    );
  });
});
