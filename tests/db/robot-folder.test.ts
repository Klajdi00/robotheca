import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { checkRobot, type RepoSource } from "@/lib/ingest/check";
import { saveRobot } from "@/lib/ingest/save";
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
const SLUGS = [
  "track-a-folder-dm",
  "track-a-folder-rs",
  "track-a-folder-x",
  "track-a-folder-save",
];

// A robot as an import or a seed saves it (saveRobot), from a checked file.
const savedYaml = `format_version: "1.0"
name: Track A Folder Save
summary: An arm saved from a folder of its repository.
category: arm
difficulty: beginner
license: { hardware: MIT, software: MIT }
source: { repository: "${REPO}", ref: "${"c".repeat(40)}" }
`;
const noFiles: RepoSource = {
  async tree() {
    return new Map();
  },
  async file() {
    return new Uint8Array();
  },
};
const checked = () => checkRobot("arm.robot.yaml", savedYaml, noFiles);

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

  it("is saved with its folder, and never written over by another reading", async () => {
    const SLUG = "track-a-folder-save";
    const first = await checked();
    expect(first.problems).toEqual([]);
    const saved = await saveRobot(db, first, null, { folder: "hardware/dm/" });
    expect(saved.slug).toBe(SLUG);
    // The folder is written in the same save, before the score is measured.
    expect(await folderOf(db, saved.id)).toBe("hardware/dm/");

    // Its own folder read again: fine.
    await saveRobot(db, await checked(), null, { folder: "hardware/dm/" });
    // Another folder's reading, or the whole repository's: refused.
    await expect(
      saveRobot(db, await checked(), null, { folder: "hardware/rs/" }),
    ).rejects.toThrow(/already belongs/);
    await expect(
      saveRobot(db, await checked(), null, { folder: null }),
    ).rejects.toThrow(/already belongs/);
    // A seed says nothing about folders: the folder stays as it is.
    await saveRobot(db, await checked());
    expect(await folderOf(db, saved.id)).toBe("hardware/dm/");
  });

  it("gives a folder to a robot that was the whole repository", async () => {
    const saved = await saveRobot(db, await checked(), null, { folder: null });
    expect(await folderOf(db, saved.id)).toBeNull();
    await saveRobot(db, await checked(), null, { folder: "hardware/dm/" });
    expect(await folderOf(db, saved.id)).toBe("hardware/dm/");
  });

  it("keeps the folder an import was started for", async () => {
    expect(await importFolder(db, "track-a-folder-job")).toBeNull();
    await setImportFolder(db, "track-a-folder-job", "hardware/rs/");
    expect(await importFolder(db, "track-a-folder-job")).toBe("hardware/rs/");
    await setImportFolder(db, "track-a-folder-job", null);
    expect(await importFolder(db, "track-a-folder-job")).toBeNull();
  });
});
