import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  ensureRobothecaUser,
  ROBOTHECA_USER,
} from "@/lib/import/robotheca-user";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml, parseRobotYaml } from "@/lib/robot-yaml";
import { fixNames } from "@/lib/robots/name-fix";
import { TEST_DATABASE_URL } from "./setup";

// `npm run robots:name-fix` (2026-10-15): names that read like a file name
// are tidied through the admin's edit; the address (slug) stays.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "name-fix-test";
const REPO = "https://github.com/robot-org/Forge_1";
const OWNER = "name-fix-owner";

async function robot(extra: object = {}) {
  await db.robot.deleteMany({ where: { slug: SLUG } });
  return db.robot.create({
    data: {
      slug: SLUG,
      robotYaml: generateRobotYaml({
        format_version: "0.1",
        name: "Forge_1",
        summary: "A desktop arm.",
        category: "arm",
        difficulty: "intermediate",
        license: { hardware: "MIT", software: "MIT" },
        source: { repository: REPO },
      }),
      name: "Forge_1",
      summary: "A desktop arm.",
      category: "arm",
      difficulty: "intermediate",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: REPO,
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
      addedVia: "SUGGESTION",
      suggestedById: ROBOTHECA_USER.id,
      relatedRepos: [
        { url: "https://github.com/robot-org/forge-cad", note: "the CAD" },
      ],
      ...extra,
    },
  });
}

const decision = {
  slug: SLUG,
  from: "Forge_1",
  to: "Forge 1",
  why: "underscore",
};

beforeEach(async () => {
  await ensureRobothecaUser(db);
});
afterAll(async () => {
  await db.robot.deleteMany({ where: { slug: SLUG } });
  await db.user.deleteMany({ where: { id: OWNER } });
  await db.$disconnect();
});

describe("tidying robot names", () => {
  it("a dry run writes nothing", async () => {
    await robot();
    const result = await fixNames(db, [decision], { apply: false });
    expect(result).toMatchObject({ changed: 1, refused: 0 });
    expect(result.lines[0]).toMatch(/^WOULD .*Forge_1 → Forge 1/);
    expect(
      (await db.robot.findUniqueOrThrow({ where: { slug: SLUG } })).name,
    ).toBe("Forge_1");
  });

  it("changes the name and robot.yaml, nothing else, and keeps the slug", async () => {
    await robot();
    expect(await fixNames(db, [decision], { apply: true })).toMatchObject({
      changed: 1,
      refused: 0,
    });
    const saved = await db.robot.findUniqueOrThrow({ where: { slug: SLUG } });
    expect(saved).toMatchObject({
      name: "Forge 1",
      summary: "A desktop arm.",
      category: "arm",
      difficulty: "intermediate",
      relatedRepos: [
        { url: "https://github.com/robot-org/forge-cad", note: "the CAD" },
      ],
    });
    const parsed = parseRobotYaml(saved.robotYaml);
    expect(parsed.ok && parsed.robot.name).toBe("Forge 1");
    // Again: already right.
    expect(await fixNames(db, [decision], { apply: true })).toMatchObject({
      changed: 0,
      same: 1,
    });
  });

  it("refuses a name changed since, and a robot its creator claimed", async () => {
    await robot({ name: "Forge One" });
    const changed = await fixNames(db, [decision], { apply: true });
    expect(changed.refused).toBe(1);
    expect(changed.lines[0]).toMatch(/its name is now “Forge One”/);

    await db.user.upsert({
      where: { id: OWNER },
      create: { id: OWNER, name: "owner", email: "name-fix@example.com" },
      update: {},
    });
    await robot({ ownerId: OWNER });
    const claimed = await fixNames(db, [decision], { apply: true });
    expect(claimed.refused).toBe(1);
    expect(
      (await db.robot.findUniqueOrThrow({ where: { slug: SLUG } })).name,
    ).toBe("Forge_1");
  });
});
