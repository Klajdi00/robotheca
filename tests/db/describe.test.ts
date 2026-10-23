import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { runDescribeJob, type StoredAbout } from "@/lib/describe/job";
import {
  ensureRobothecaUser,
  ROBOTHECA_USER,
} from "@/lib/import/robotheca-user";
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
  await db.llmSpend.deleteMany({});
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
      include: { translations: true },
    });
    // In code-point order: the database's own order follows its collation
    // (en_US.utf8 puts "docs/" before "README.md", Alpine's did not).
    saved.translations.sort((a, b) =>
      a.path < b.path ? -1 : a.path > b.path ? 1 : 0,
    );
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
    // Section by section: one per heading, each checked on its own.
    const sections = saved.translations[0].sections as Array<{
      translated: boolean;
    }>;
    expect(sections.length).toBeGreaterThan(1);
    expect(sections.every((s) => s.translated)).toBe(true);
    // Every call recorded, as public spending (not the survey batch).
    expect(
      await db.llmSpend.count({
        where: { robotId: id, scope: "public", kind: "robot.facts" },
      }),
    ).toBe(1);
    expect(
      await db.llmSpend.count({
        where: { robotId: id, scope: "public", kind: "robot.translation" },
      }),
    ).toBe(2);

    // Same commit: nothing to do.
    expect(await runDescribeJob(deps, { robotId: id })).toBe("up_to_date");
  });

  it("a guide without a license gets facts only; earlier translations stay, unshown", async () => {
    // The owner's rule since 2026-10-11: no translation without a license.
    const { id: unlicensed } = await robot("NONE");
    expect(await runDescribeJob(deps, { robotId: unlicensed })).toBe(
      "described",
    );
    expect(await db.translation.count({ where: { robotId: unlicensed } })).toBe(
      0,
    );
    const about = (
      await db.robot.findUniqueOrThrow({ where: { id: unlicensed } })
    ).about as unknown as StoredAbout;
    expect(about.capabilities.length).toBeGreaterThan(0);
    await db.robot.delete({ where: { id: unlicensed } });

    // Translated before the rule: kept, in case a license or permission comes.
    const { id } = await robot("MIT");
    await runDescribeJob(deps, { robotId: id });
    expect(await db.translation.count({ where: { robotId: id } })).toBe(2);
    await db.robot.update({
      where: { id },
      data: { hardwareLicense: "NONE", softwareLicense: "NONE" },
    });
    await runDescribeJob(deps, { robotId: id, force: true });
    expect(await db.translation.count({ where: { robotId: id } })).toBe(2);

    // The creator opted out: the translations go.
    await db.robot.update({ where: { id }, data: { guideOptOut: true } });
    await runDescribeJob(deps, { robotId: id, force: true });
    expect(await db.translation.count({ where: { robotId: id } })).toBe(0);
  });

  it("translates only, keeping the facts written for the commit", async () => {
    const { id } = await robot("MIT", { guideOptOut: true });
    expect(await runDescribeJob(deps, { robotId: id })).toBe("described");
    expect(await db.translation.count({ where: { robotId: id } })).toBe(0);
    const before = (await db.robot.findUniqueOrThrow({ where: { id } }))
      .about as unknown as StoredAbout;
    const factsCalls = () =>
      db.llmSpend.count({ where: { robotId: id, kind: "robot.facts" } });
    const calls = await factsCalls();

    await db.robot.update({ where: { id }, data: { guideOptOut: false } });
    // Without translationsOnly, the robot is up to date.
    expect(await runDescribeJob(deps, { robotId: id })).toBe("up_to_date");
    expect(
      await runDescribeJob(deps, { robotId: id, translationsOnly: true }),
    ).toBe("described");
    expect(await db.translation.count({ where: { robotId: id } })).toBe(2);
    const after = (await db.robot.findUniqueOrThrow({ where: { id } }))
      .about as unknown as StoredAbout;
    expect(after.capabilities).toEqual(before.capabilities);
    expect(after.usage.facts).toEqual(before.usage.facts);
    expect(after.usage.translations).not.toBeNull();
    expect(await factsCalls()).toBe(calls);
  });

  it("a robot of the survey batch has the batch's own limit and budget", async () => {
    await ensureRobothecaUser(db);
    const { id } = await robot("MIT", {
      addedVia: "SUGGESTION",
      suggestedById: ROBOTHECA_USER.id,
    });
    process.env.DESCRIBE_AI_PER_DAY = "0";
    try {
      // The public limit is spent; the batch's own is not.
      expect(await runDescribeJob(deps, { robotId: id })).toBe("described");
      expect(
        await db.llmSpend.count({ where: { robotId: id, scope: "batch" } }),
      ).toBeGreaterThan(0);
      // Budget spent: no more calls.
      await db.llmSpend.create({
        data: {
          scope: "batch",
          kind: "robot.facts",
          model: "mistral-small-2603",
          inputTokens: 1,
          outputTokens: 1,
          amount: 5,
          currency: "USD",
          usd: 5,
        },
      });
      expect(await runDescribeJob(deps, { robotId: id, force: true })).toBe(
        "budget_reached",
      );
    } finally {
      delete process.env.DESCRIBE_AI_PER_DAY;
    }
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
