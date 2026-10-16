import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { createPrismaClient } from "@/lib/prisma-client";
import {
  dueRepoStatsIds,
  recordRepoStats,
  utcDay,
} from "@/lib/robots/repo-stats";
import { TEST_DATABASE_URL } from "./setup";

// The daily repo stats job (home page rows, 2026-10-16): one GitHub count
// per public robot and UTC day, and the repository's creation date once.
// The repositories are tests/fixtures/github/stats-org.

const db = createPrismaClient(TEST_DATABASE_URL);
const reader = fixtureReader();
const NOW = new Date("2026-10-16T18:00:00Z");
const SLUGS = ["stats-counted-arm", "stats-gone-arm", "stats-draft-arm"];

const robotData = (slug: string, repo: string, status = "PUBLISHED") => ({
  slug,
  robotYaml: "",
  name: slug,
  summary: "A robot for the stats test.",
  category: "arm" as const,
  difficulty: "beginner" as const,
  hardwareLicense: "MIT",
  softwareLicense: "MIT",
  commercialUse: "YES" as const,
  sourceRepo: `https://github.com/stats-org/${repo}`,
  sourceRef: "6".repeat(40),
  status: status as "PUBLISHED" | "DRAFT",
});

const clean = () => db.robot.deleteMany({ where: { slug: { in: SLUGS } } });
const ids: Record<string, string> = {};

beforeAll(async () => {
  await clean();
  for (const [slug, repo, status] of [
    ["stats-counted-arm", "counted-arm", "PUBLISHED"],
    ["stats-gone-arm", "no-such-repo", "PUBLISHED"],
    ["stats-draft-arm", "counted-arm-draft", "DRAFT"],
  ]) {
    const robot = await db.robot.create({
      data: robotData(slug, repo, status),
    });
    ids[slug] = robot.id;
  }
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("the robots' GitHub counts", () => {
  it("public robots without today's count are due; drafts never", async () => {
    const due = await dueRepoStatsIds(db, NOW, 1000);
    expect(due).toContain(ids["stats-counted-arm"]);
    expect(due).toContain(ids["stats-gone-arm"]);
    expect(due).not.toContain(ids["stats-draft-arm"]);
  });

  it("records today's stars and push, and the creation date once", async () => {
    expect(
      await recordRepoStats(db, reader, ids["stats-counted-arm"], NOW),
    ).toBe("recorded");
    const snapshot = await db.repoSnapshot.findUniqueOrThrow({
      where: {
        robotId_day: { robotId: ids["stats-counted-arm"], day: utcDay(NOW) },
      },
    });
    expect(snapshot).toMatchObject({
      stars: 321,
      pushedAt: new Date("2026-10-15T20:00:00Z"),
    });
    expect(
      (
        await db.robot.findUniqueOrThrow({
          where: { id: ids["stats-counted-arm"] },
        })
      ).repoCreatedAt,
    ).toEqual(new Date("2026-07-01T09:00:00Z"));
    // Once a day: a second read the same day changes nothing.
    expect(
      await recordRepoStats(db, reader, ids["stats-counted-arm"], NOW),
    ).toBe("already_today");
    expect(await dueRepoStatsIds(db, NOW, 1000)).not.toContain(
      ids["stats-counted-arm"],
    );
  });

  it("a repository that is gone records nothing", async () => {
    expect(await recordRepoStats(db, reader, ids["stats-gone-arm"], NOW)).toBe(
      "not_found",
    );
    expect(
      await db.repoSnapshot.count({
        where: { robotId: ids["stats-gone-arm"] },
      }),
    ).toBe(0);
  });
});
