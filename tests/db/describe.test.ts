import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { Prisma } from "@/generated/prisma/client";
import { runDescribeJob, type StoredAbout } from "@/lib/describe/job";
import { fixtureReader } from "@/lib/github/fixtures";
import type { WorkerDeps } from "@/lib/import/jobs";
import { fakeProvider } from "@/lib/llm/fake";
import { createPrismaClient } from "@/lib/prisma-client";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// Phase 7: Robotheca's facts about a robot and its guide in English. The
// fixture repository robot-org/zh-dog is documented in Chinese; the fake
// model "translates" by giving the text back.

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

async function robot(license: string, extra: object = {}) {
  return db.robot.create({
    data: {
      slug: "zh-dog-test",
      robotYaml: "test",
      name: "Robot dog",
      summary: "Test",
      category: "quadruped",
      difficulty: "beginner",
      hardwareLicense: license,
      softwareLicense: license,
      commercialUse: license === "MIT" ? "YES" : "UNKNOWN",
      sourceRepo: REPO,
      sourceRef: SHA,
      repoTree: TREE,
      status: "PUBLISHED",
      ...extra,
    },
  });
}

beforeEach(async () => {
  await db.robot.deleteMany({ where: { sourceRepo: REPO } });
});
afterAll(async () => {
  await db.robot.deleteMany({ where: { sourceRepo: REPO } });
  await db.$disconnect();
});

describe("describing a robot", () => {
  it("writes the facts and translates the guide when the license allows", async () => {
    const { id } = await robot("MIT");
    expect(await runDescribeJob(deps, { robotId: id })).toBe("described");

    const saved = await db.robot.findUniqueOrThrow({
      where: { id },
      include: { translations: { orderBy: { path: "asc" } } },
    });
    const about = saved.about as unknown as StoredAbout;
    // The README's hidden comment ("999 公斤") is not a source; links are dropped.
    expect(about.capabilities).toEqual([
      "Walks, turns and dances on four legs driven by 12 servos.",
      "Is controlled from a phone over Bluetooth.",
    ]);
    expect(about.wiring).toEqual([
      "The servo cables plug into the driver board.",
    ]);
    expect(about.howToRun).toHaveLength(2);
    expect(about.dropped).toBe(1);
    expect(about.commitSha).toBe(SHA);
    expect(about.usage.facts.inputTokens).toBeGreaterThan(0);
    expect(saved.describedAt).not.toBeNull();

    expect(saved.translations.map((t) => [t.path, t.fromLanguage])).toEqual([
      ["README.md", "zh"],
      ["docs/组装教程.md", "zh"],
    ]);
    expect(saved.translations[0].text).not.toContain("999");
    expect(saved.translations[1].text).toContain("int legs = 4;");
    expect(saved.translations.every((t) => t.commitSha === SHA)).toBe(true);

    // Same commit: nothing to do.
    expect(await runDescribeJob(deps, { robotId: id })).toBe("up_to_date");
  });

  it("writes only facts without a license, until the creator allows more", async () => {
    const { id } = await robot("NONE");
    expect(await runDescribeJob(deps, { robotId: id })).toBe("described");
    expect(await db.translation.count({ where: { robotId: id } })).toBe(0);
    const about = (await db.robot.findUniqueOrThrow({ where: { id } }))
      .about as unknown as StoredAbout;
    expect(about.capabilities.length).toBeGreaterThan(0);

    await db.robot.update({
      where: { id },
      data: {
        guidePermission: { by: "robot-org", at: "2026-10-06", note: "test" },
      },
    });
    expect(await runDescribeJob(deps, { robotId: id, force: true })).toBe(
      "described",
    );
    expect(await db.translation.count({ where: { robotId: id } })).toBe(2);

    // Permission withdrawn: the translations go.
    await db.robot.update({
      where: { id },
      data: { guidePermission: Prisma.DbNull },
    });
    await runDescribeJob(deps, { robotId: id, force: true });
    expect(
      (await db.robot.findUniqueOrThrow({ where: { id } })).guidePermission,
    ).toBeNull();
    expect(await db.translation.count({ where: { robotId: id } })).toBe(0);
  });

  it("stops at the daily limit and without a model", async () => {
    const { id } = await robot("MIT");
    process.env.DESCRIBE_AI_PER_DAY = "0";
    try {
      expect(await runDescribeJob(deps, { robotId: id })).toBe("daily_limit");
    } finally {
      delete process.env.DESCRIBE_AI_PER_DAY;
    }
    expect(await runDescribeJob({ ...deps, llm: null }, { robotId: id })).toBe(
      "no_llm",
    );
  });
});
