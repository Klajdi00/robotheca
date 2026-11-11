import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { searchGitHub } from "@/lib/scout/github";
import { readEvidence } from "@/lib/scout/evidence";
import { knownRepos, relatedUrls, runScout } from "@/lib/scout/run";
import { fixtureReader } from "@/lib/github/fixtures";
import { fixtureSearch } from "@/lib/scout/search";
import { TEST_DATABASE_URL } from "./setup";

// The scout's daily run (BUILD_PLAN 2c): matched by repository against the
// catalogue, the survey queue and the imports turned down; at most a cap a
// day into the queue. The finds are tests/fixtures/github/_scout-search.json;
// every row here is named scout-org/… and removed after.

const db = createPrismaClient(TEST_DATABASE_URL);
const NOW = new Date("2026-11-08T06:00:00Z");
const PREFIX = "https://github.com/scout-org/";
const SURVEY = "scout-2026-11-08";
const nothing = async () => {};

async function clean() {
  await db.candidate.deleteMany({ where: { url: { startsWith: PREFIX } } });
  await db.importJob.deleteMany({
    where: { repoUrl: { startsWith: PREFIX } },
  });
  await db.robot.deleteMany({ where: { sourceRepo: { startsWith: PREFIX } } });
}

beforeEach(async () => {
  await clean();
  // Already known: on Robotheca, in the queue, and turned down.
  await db.robot.create({
    data: {
      slug: "scout-test-known-robot",
      robotYaml: "test",
      name: "Known",
      summary: "Test",
      category: "arm",
      difficulty: "beginner",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: `${PREFIX}Known-Robot`,
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
    },
  });
  await db.candidate.create({
    data: {
      survey: "china-2026-10-05",
      url: `${PREFIX}in-queue`,
      platform: "github",
      name: "in-queue",
    },
  });
  const user = await db.user.upsert({
    where: { email: "scout-test@example.com" },
    create: {
      id: "scout-test-user",
      email: "scout-test@example.com",
      name: "Scout test",
    },
    update: {},
  });
  await db.importJob.create({
    data: {
      userId: user.id,
      repoUrl: `${PREFIX}turned-down`,
      repoOwner: "scout-org",
      repoName: "turned-down",
      status: "REJECTED",
      aiFields: [],
    },
  });
});
afterAll(async () => {
  await clean();
  await db.user.deleteMany({ where: { email: "scout-test@example.com" } });
  await db.$disconnect();
});

describe("the scout's daily run", () => {
  it("adds only new repositories, best first, with where it found them", async () => {
    const report = await runScout(
      db,
      await searchGitHub(fixtureSearch(), NOW, nothing),
      NOW,
    );
    expect(report).toMatchObject({
      survey: SURVEY,
      found: 6,
      known: { on_robotheca: 1, in_queue: 1, turned_down: 1, imported: 0 },
      added: [`${PREFIX}with-yaml`, `${PREFIX}new-arm`, `${PREFIX}topic-only`],
      overCap: 0,
      failed: [],
    });
    const arm = await db.candidate.findUniqueOrThrow({
      where: { url: `${PREFIX}new-arm` },
    });
    expect(arm).toMatchObject({
      survey: SURVEY,
      platform: "github",
      name: "new-arm",
      status: "NEW",
      stars: 40,
      summary: "Fixture: a new robot arm with a URDF",
    });
    expect(arm.notes).toBe(
      "Found by the scout on 2026-11-08 (topic:robot, topic:robot-arm, urdf). Files: urdf/new_arm.urdf.",
    );
    // The candidate already in another survey is left as it was.
    expect(
      (
        await db.candidate.findUniqueOrThrow({
          where: { url: `${PREFIX}in-queue` },
        })
      ).survey,
    ).toBe("china-2026-10-05");
  });

  it("reads each new find's files and keeps only those with hardware (the lead's trial, 2026-11-08)", async () => {
    const reader = fixtureReader();
    const report = await runScout(
      db,
      await searchGitHub(fixtureSearch(), NOW, nothing),
      NOW,
      20,
      (fullName) => readEvidence(reader, fullName),
    );
    // with-yaml and topic-only have no fixture repository: not readable.
    expect(report.added).toEqual([`${PREFIX}new-arm`]);
    expect(report.leftOut).toEqual({
      noHardware: 0,
      notBuilds: 0,
      unread: 2,
    });
    // The fixture's badge says MIT: the licence beside the find.
    expect(report.askCreator).toBe(0);
    const arm = await db.candidate.findUniqueOrThrow({
      where: { url: `${PREFIX}new-arm` },
    });
    expect(arm.notes).toMatch(/Files: urdf\/new_arm\.urdf, bom\.csv\./);
    expect(arm.license).toBe("MIT");
  });

  it("knows a robot's other repositories (the third trial's OpenArm: enactic/openarm beside enactic/openarm_hardware)", async () => {
    const openarm = await db.robot.create({
      data: {
        slug: "scout-test-openarm",
        robotYaml: "test",
        name: "OpenArm (test)",
        summary: "Test",
        category: "arm",
        difficulty: "advanced",
        hardwareLicense: "Apache-2.0",
        softwareLicense: "Apache-2.0",
        commercialUse: "YES",
        sourceRepo: "https://github.com/scout-org/openarm_hardware",
        sourceRef: "a".repeat(40),
        status: "PUBLISHED",
        relatedRepos: [
          {
            url: "https://github.com/scout-org/OpenArm",
            note: "The main repository (website and docs)",
          },
        ],
      },
    });
    const known = await knownRepos(db, [
      "https://github.com/scout-org/openarm",
      "https://github.com/scout-org/openarm_hardware",
      "https://github.com/scout-org/openarm_other",
    ]);
    expect([...known].sort()).toEqual([
      ["https://github.com/scout-org/openarm", "on_robotheca"],
      ["https://github.com/scout-org/openarm_hardware", "on_robotheca"],
    ]);
    expect(relatedUrls(openarm.relatedRepos)).toEqual([
      "https://github.com/scout-org/OpenArm",
    ]);
    expect(relatedUrls(null)).toEqual([]);
    expect(relatedUrls([{ note: "no address" }, "junk"])).toEqual([]);
  });

  it("keeps to the daily cap, across runs of the same day", async () => {
    const search = await searchGitHub(fixtureSearch(), NOW, nothing);
    const first = await runScout(db, search, NOW, 2);
    expect(first.added).toEqual([`${PREFIX}with-yaml`, `${PREFIX}new-arm`]);
    expect(first.overCap).toBe(1);
    // The second run finds those two in the queue, and the day is full.
    const second = await runScout(db, search, NOW, 2);
    expect(second.added).toEqual([]);
    expect(second.known.in_queue).toBe(3);
    expect(second.overCap).toBe(1);
    // The next day has room again.
    const next = await runScout(
      db,
      search,
      new Date("2026-11-09T06:00:00Z"),
      2,
    );
    expect(next.added).toEqual([`${PREFIX}topic-only`]);
  });
});
