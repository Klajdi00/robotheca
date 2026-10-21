import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  ensureRobothecaUser,
  ROBOTHECA_USER,
} from "@/lib/import/robotheca-user";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml, parseRobotYaml } from "@/lib/robot-yaml";
import { fixTypes } from "@/lib/robots/type-fix";
import { TEST_DATABASE_URL } from "./setup";

// `npm run robots:type-fix` (2026-10-21): hexapods filed under Quadrupeds
// move to "other" through the admin's edit; the address (slug) stays.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "type-fix-test";
const REPO = "https://github.com/robot-org/hexapod";

async function robot(extra: object = {}) {
  await db.robot.deleteMany({ where: { slug: SLUG } });
  return db.robot.create({
    data: {
      slug: SLUG,
      robotYaml: generateRobotYaml({
        format_version: "0.1",
        name: "Hexapod",
        summary: "A six-legged robot.",
        category: "quadruped",
        difficulty: "intermediate",
        license: { hardware: "MIT", software: "MIT" },
        source: { repository: REPO },
      }),
      name: "Hexapod",
      summary: "A six-legged robot.",
      category: "quadruped",
      difficulty: "intermediate",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: REPO,
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
      addedVia: "SUGGESTION",
      suggestedById: ROBOTHECA_USER.id,
      ...extra,
    },
  });
}

const decision = {
  slug: SLUG,
  from: "quadruped" as const,
  to: "other" as const,
  why: "six legs",
};

beforeEach(async () => {
  await ensureRobothecaUser(db);
});
afterAll(async () => {
  await db.robot.deleteMany({ where: { slug: SLUG } });
  await db.$disconnect();
});

describe("correcting robot types", () => {
  it("a dry run writes nothing", async () => {
    await robot();
    const result = await fixTypes(db, [decision], { apply: false });
    expect(result).toMatchObject({ changed: 1, refused: 0 });
    expect(result.lines[0]).toMatch(/^WOULD .*quadruped → other/);
    expect(
      (await db.robot.findUniqueOrThrow({ where: { slug: SLUG } })).category,
    ).toBe("quadruped");
  });

  it("changes the type and robot.yaml, nothing else, and keeps the slug", async () => {
    await robot();
    expect(await fixTypes(db, [decision], { apply: true })).toMatchObject({
      changed: 1,
      refused: 0,
    });
    const saved = await db.robot.findUniqueOrThrow({ where: { slug: SLUG } });
    expect(saved).toMatchObject({
      name: "Hexapod",
      summary: "A six-legged robot.",
      category: "other",
      difficulty: "intermediate",
    });
    const parsed = parseRobotYaml(saved.robotYaml);
    expect(parsed.ok && parsed.robot.category).toBe("other");
    expect(await fixTypes(db, [decision], { apply: true })).toMatchObject({
      changed: 0,
      same: 1,
    });
  });

  it("refuses a type changed since", async () => {
    await robot({ category: "humanoid" });
    const changed = await fixTypes(db, [decision], { apply: true });
    expect(changed.refused).toBe(1);
    expect(changed.lines[0]).toMatch(/its type is now humanoid/);
  });
});
