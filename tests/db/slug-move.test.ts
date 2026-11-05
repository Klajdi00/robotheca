import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml } from "@/lib/robot-yaml";
import { moveSlugs } from "@/lib/robots/slug-move";
import { TEST_DATABASE_URL } from "./setup";

// `npm run robots:slug-move` (the owner, 2026-11-05): the slug changes only
// when the old address is the move's repository and the new one is free.

const db = createPrismaClient(TEST_DATABASE_URL);
const REPO = "https://github.com/slug-move-org/open_arm";
const OTHER = "https://github.com/slug-move-org/other";
const FROM = "slug-move-test-2";
const TO = "slug-move-test-open";
const move = { from: FROM, to: TO, repo: REPO, why: "test" };

async function robot(slug: string, repo: string) {
  return db.robot.create({
    data: {
      slug,
      robotYaml: generateRobotYaml({
        format_version: "0.1",
        name: "Arm",
        summary: "A desktop arm.",
        category: "arm",
        difficulty: "intermediate",
        license: { hardware: "MIT", software: "MIT" },
        source: { repository: repo },
      }),
      name: "Arm",
      summary: "A desktop arm.",
      category: "arm",
      difficulty: "intermediate",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: repo,
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
    },
  });
}

const clean = () =>
  db.robot.deleteMany({ where: { slug: { in: [FROM, TO] } } });
beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("moving a robot's address", () => {
  it("a dry run writes nothing; --apply moves it, then it is the same", async () => {
    const r = await robot(FROM, REPO);
    const dry = await moveSlugs(db, [move], { apply: false });
    expect(dry).toMatchObject({ moved: 1, refused: 0 });
    expect(
      (await db.robot.findUniqueOrThrow({ where: { id: r.id } })).slug,
    ).toBe(FROM);

    expect(await moveSlugs(db, [move], { apply: true })).toMatchObject({
      moved: 1,
    });
    expect(
      (await db.robot.findUniqueOrThrow({ where: { id: r.id } })).slug,
    ).toBe(TO);
    expect(await moveSlugs(db, [move], { apply: true })).toMatchObject({
      moved: 0,
      same: 1,
    });
  });

  it("refuses another repository's robot, and a new address that is taken", async () => {
    await robot(FROM, OTHER);
    const wrong = await moveSlugs(db, [move], { apply: true });
    expect(wrong.refused).toBe(1);
    expect(wrong.lines[0]).toContain(`is ${OTHER}`);
    await clean();

    await robot(FROM, REPO);
    await robot(TO, OTHER);
    const taken = await moveSlugs(db, [move], { apply: true });
    expect(taken.refused).toBe(1);
    expect(taken.lines[0]).toContain("is taken");
    expect(await db.robot.findUnique({ where: { slug: FROM } })).not.toBeNull();
  });
});
