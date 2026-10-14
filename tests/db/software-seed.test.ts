import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { loadSoftwareSeed } from "@/lib/software/load";
import { parseSoftwareSeed } from "@/lib/software/seed";
import { TEST_DATABASE_URL } from "./setup";

// Phase 10, step 1: the real seed loads as drafts, a second run keeps
// everything, and an editor's change is never overwritten.

const db = createPrismaClient(TEST_DATABASE_URL);
const seed = parseSoftwareSeed(
  readFileSync(
    path.resolve(import.meta.dirname, "../../seed/software.json"),
    "utf8",
  ),
);
if (!seed.ok) throw new Error("seed/software.json is not valid");
const entries = seed.entries;
const slugs = entries.map((e) => e.slug);

const clean = () => db.software.deleteMany({ where: { slug: { in: slugs } } });
beforeAll(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("loading the software seed", () => {
  it("a dry run writes nothing", async () => {
    expect(await loadSoftwareSeed(db, entries, { dryRun: true })).toEqual({
      created: slugs,
      kept: [],
    });
    expect(await db.software.count({ where: { slug: { in: slugs } } })).toBe(0);
  });

  it("creates every entry as a draft, with only what the seed states", async () => {
    expect(await loadSoftwareSeed(db, entries)).toEqual({
      created: slugs,
      kept: [],
    });
    const rows = await db.software.findMany({
      where: { slug: { in: slugs } },
    });
    // The seed's own count is pinned by tests/unit/software/seed.test.ts.
    expect(rows).toHaveLength(entries.length);
    expect(rows.every((r) => r.status === "DRAFT")).toBe(true);
    // Licenses and maintenance come from the source in later steps.
    expect(
      rows.filter(
        (r) => r.codeLicense || r.commercialUse || r.lastCommitAt || r.summary,
      ),
    ).toEqual([]);

    const ros1 = await db.software.findUniqueOrThrow({
      where: { slug: "ros-1" },
    });
    expect(ros1).toMatchObject({
      name: "ROS 1",
      category: "MIDDLEWARE",
      type: "FRAMEWORK",
      platform: "GITHUB",
      aliases: ["ros"],
      movedTo: "ros-2",
      discontinued: { date: "2025-05-31" },
      survey: { status: "end of life 2025-05-31" },
      archived: false,
    });
    expect(ros1.note).toMatch(/^ROS 1 has reached its end of life\./);
    expect(
      (await db.software.findUniqueOrThrow({ where: { slug: "micro-ros" } }))
        .relatedRepos,
    ).toEqual([
      {
        url: "https://github.com/micro-ROS/micro-ROS-Agent",
        note: "micro-ROS Agent",
      },
    ]);
  });

  it("a second run keeps everything", async () => {
    expect(await loadSoftwareSeed(db, entries)).toEqual({
      created: [],
      kept: slugs,
    });
    expect(await db.software.count({ where: { slug: { in: slugs } } })).toBe(
      entries.length,
    );
  });

  it("never overwrites an editor's change", async () => {
    await db.software.update({
      where: { slug: "ros-2" },
      data: {
        name: "ROS 2 (edited)",
        category: "NAVIGATION_MAPPING",
        aliases: ["ros2"],
        status: "PUBLISHED",
        note: "An editor's note.",
      },
    });
    expect(await loadSoftwareSeed(db, entries)).toEqual({
      created: [],
      kept: slugs,
    });
    expect(
      await db.software.findUniqueOrThrow({
        where: { slug: "ros-2" },
        select: {
          name: true,
          category: true,
          aliases: true,
          status: true,
          note: true,
        },
      }),
    ).toEqual({
      name: "ROS 2 (edited)",
      category: "NAVIGATION_MAPPING",
      aliases: ["ros2"],
      status: "PUBLISHED",
      note: "An editor's note.",
    });
  });
});
