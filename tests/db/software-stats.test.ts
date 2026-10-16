import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { createPrismaClient } from "@/lib/prisma-client";
import { utcDay } from "@/lib/robots/repo-stats";
import { dueSoftwareStatsIds, recordSoftwareStats } from "@/lib/software/stats";
import { TEST_DATABASE_URL } from "./setup";

// The catalogue's daily GitHub counts (mixed home rows, 2026-10-16): one
// per published entry on GitHub and UTC day, and the repository's creation
// date once. The repository is tests/fixtures/github/stats-org/counted-arm.

const db = createPrismaClient(TEST_DATABASE_URL);
const reader = fixtureReader();
const NOW = new Date("2026-10-16T18:00:00Z");
const SLUGS = ["stats-sw-published", "stats-sw-draft"];

const clean = () => db.software.deleteMany({ where: { slug: { in: SLUGS } } });
const ids: Record<string, string> = {};

beforeAll(async () => {
  await clean();
  for (const [slug, status] of [
    ["stats-sw-published", "PUBLISHED"],
    ["stats-sw-draft", "DRAFT"],
  ] as const) {
    const entry = await db.software.create({
      data: {
        slug,
        status,
        name: slug,
        category: "MIDDLEWARE",
        type: "LIBRARY",
        sourceUrl: `https://github.com/stats-org/${status === "PUBLISHED" ? "counted-arm" : "no-such-repo"}`,
        platform: "GITHUB",
      },
    });
    ids[slug] = entry.id;
  }
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("the catalogue's GitHub counts", () => {
  it("published entries without today's count are due; drafts never", async () => {
    const due = await dueSoftwareStatsIds(db, NOW, 5000);
    expect(due).toContain(ids["stats-sw-published"]);
    expect(due).not.toContain(ids["stats-sw-draft"]);
  });

  it("records today's stars and the creation date once", async () => {
    const id = ids["stats-sw-published"];
    expect(await recordSoftwareStats(db, reader, id, NOW)).toBe("recorded");
    expect(
      await db.softwareSnapshot.findUniqueOrThrow({
        where: { softwareId_day: { softwareId: id, day: utcDay(NOW) } },
      }),
    ).toMatchObject({ stars: 321 });
    expect(
      (await db.software.findUniqueOrThrow({ where: { id } })).repoCreatedAt,
    ).toEqual(new Date("2026-07-01T09:00:00Z"));
    expect(await recordSoftwareStats(db, reader, id, NOW)).toBe(
      "already_today",
    );
    expect(await dueSoftwareStatsIds(db, NOW, 5000)).not.toContain(id);
  });
});
