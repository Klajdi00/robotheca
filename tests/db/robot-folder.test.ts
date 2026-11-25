import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml } from "@/lib/robot-yaml";
import {
  checkAddRobot,
  folderOf,
  importFolder,
  robotsInRepo,
  setFolder,
  setImportFolder,
  siblingsOf,
} from "@/lib/robots/folder-store";
import { TEST_DATABASE_URL } from "./setup";

// Several robots in one repository (track A, 1.1): a robot's folder is
// stored beside it; one folder of one repository is one robot; a second
// robot needs a folder of its own.

const db = createPrismaClient(TEST_DATABASE_URL);
const REPO = "https://github.com/Track-A/Two-Arms";
const SLUGS = ["track-a-folder-dm", "track-a-folder-rs", "track-a-folder-x"];

async function robot(slug: string, sourceRepo = REPO) {
  return db.robot.create({
    data: {
      slug,
      robotYaml: generateRobotYaml({
        format_version: "1.0",
        name: slug,
        summary: "One of two arms in one repository.",
        category: "arm",
        difficulty: "beginner",
        license: { hardware: "MIT", software: "MIT" },
        source: { repository: sourceRepo },
      }),
      name: slug,
      summary: "One of two arms in one repository.",
      category: "arm",
      difficulty: "beginner",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo,
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
    },
  });
}

async function clean() {
  const robots = await db.robot.findMany({
    where: { slug: { in: SLUGS } },
    select: { id: true },
  });
  await db.robotFolder.deleteMany({
    where: { robotId: { in: robots.map((r) => r.id) } },
  });
  await db.robot.deleteMany({ where: { slug: { in: SLUGS } } });
  await db.importJobFolder.deleteMany({
    where: { importJobId: "track-a-folder-job" },
  });
}

beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("two robots in one repository", () => {
  it("each has its folder, and a third needs one of its own", async () => {
    const dm = await robot(SLUGS[0]);
    // The repository is a robot: nothing more without a folder.
    expect(await checkAddRobot(db, REPO, null)).toMatchObject({
      ok: false,
      why: "repository_taken",
    });
    // The whole-repository robot does not block a folder.
    expect(await checkAddRobot(db, REPO, "hardware/rs/")).toEqual({ ok: true });

    // Written in other capitals, it is the same repository.
    const rs = await robot(SLUGS[1], REPO.toLowerCase());
    await setFolder(db, dm, "hardware/dm/");
    await setFolder(db, rs, "hardware/rs/");
    expect(await folderOf(db, dm.id)).toBe("hardware/dm/");
    expect(
      (await robotsInRepo(db, REPO)).map((r) => [r.slug, r.folder]),
    ).toEqual([
      [SLUGS[0], "hardware/dm/"],
      [SLUGS[1], "hardware/rs/"],
    ]);
    expect((await siblingsOf(db, dm)).map((r) => r.slug)).toEqual([SLUGS[1]]);

    expect(await checkAddRobot(db, REPO, "hardware/rs/")).toMatchObject({
      ok: false,
      why: "folder_taken",
      robot: { slug: SLUGS[1] },
    });
    expect(await checkAddRobot(db, REPO, "hardware/rs/v2/")).toMatchObject({
      why: "folder_overlaps",
    });
    expect(await checkAddRobot(db, REPO, "hardware/hand/")).toEqual({
      ok: true,
    });
    // Another repository is another matter.
    expect(
      await checkAddRobot(db, "https://github.com/track-a/other", null),
    ).toEqual({ ok: true });
  });

  it("never gives one folder to two robots", async () => {
    const dm = await robot(SLUGS[0]);
    const x = await robot(SLUGS[2]);
    await setFolder(db, dm, "hardware/dm/");
    await expect(setFolder(db, x, "hardware/dm/")).rejects.toThrow();
    // A robot can move to another folder, or back to the whole repository.
    await setFolder(db, dm, "hardware/dm2/");
    expect(await folderOf(db, dm.id)).toBe("hardware/dm2/");
    await setFolder(db, dm, null);
    expect(await folderOf(db, dm.id)).toBeNull();
  });

  it("keeps the folder an import was started for", async () => {
    expect(await importFolder(db, "track-a-folder-job")).toBeNull();
    await setImportFolder(db, "track-a-folder-job", "hardware/rs/");
    expect(await importFolder(db, "track-a-folder-job")).toBe("hardware/rs/");
    await setImportFolder(db, "track-a-folder-job", null);
    expect(await importFolder(db, "track-a-folder-job")).toBeNull();
  });
});
