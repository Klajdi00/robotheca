import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { searchPartLines } from "@/lib/parts/part-search-query";
import { createPrismaClient } from "@/lib/prisma-client";
import { TEST_DATABASE_URL } from "./setup";

// Search inside parts lists (item 22.19) on a real database: the query's
// first narrowing (a model compacted, a word as typed), then the rules of
// src/lib/parts/line-search.ts; drafts never found.

const db = createPrismaClient(TEST_DATABASE_URL);
const PUBLISHED = "test-part-search-arm";
const DRAFT = "test-part-search-draft";

async function clean() {
  await db.robot.deleteMany({ where: { slug: { in: [PUBLISHED, DRAFT] } } });
}

async function robot(
  slug: string,
  status: "PUBLISHED" | "DRAFT",
  lines: Array<[string, number | null]>,
) {
  await db.robot.create({
    data: {
      slug,
      status,
      robotYaml: "name: Test",
      name: slug,
      summary: "A robot for the parts search tests.",
      category: "arm",
      difficulty: "beginner",
      sourceRepo: `https://github.com/someone/${slug}`,
      sourceOwner: "someone",
      sourceRef: "a".repeat(40),
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      bomItems: {
        create: lines.map(([name, quantity], position) => ({
          position,
          name,
          quantity,
        })),
      },
    },
  });
}

beforeAll(async () => {
  await clean();
  await robot(PUBLISHED, "PUBLISHED", [
    ["Raspberry Pi 5, 4 GB", 1],
    ["Feetech STS-3215 servo, 12 V", 6],
    ["Dynamixel XL330-M077-T", 2],
    ["Harmonic drive 50:1", 1],
    ["100% infill PLA_spool", null],
  ]);
  await robot(DRAFT, "DRAFT", [["Feetech STS3215 servo", 6]]);
});

afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("searchPartLines", () => {
  it("finds a model however it is written, published robots only", async () => {
    for (const search of ["STS3215", "sts 3215", "STS-3215"]) {
      const hits = await searchPartLines(db, search);
      expect(hits.get(PUBLISHED)).toEqual({
        line: "Feetech STS-3215 servo, 12 V",
        quantity: 6,
        more: 0,
      });
      expect(hits.has(DRAFT)).toBe(false);
    }
    expect((await searchPartLines(db, "xl330")).get(PUBLISHED)?.line).toBe(
      "Dynamixel XL330-M077-T",
    );
  });

  it("needs every word in one line, at the start of a word", async () => {
    expect((await searchPartLines(db, "dynamixel xl330")).has(PUBLISHED)).toBe(
      true,
    );
    expect((await searchPartLines(db, "dynamixel servo")).has(PUBLISHED)).toBe(
      false,
    );
    expect((await searchPartLines(db, "arm")).has(PUBLISHED)).toBe(false);
  });

  it("treats % and _ in a search as text, and runs nothing too short", async () => {
    expect((await searchPartLines(db, "100%")).has(PUBLISHED)).toBe(true);
    expect((await searchPartLines(db, "%")).size).toBe(0);
    expect((await searchPartLines(db, "_")).size).toBe(0);
    expect((await searchPartLines(db, "a")).size).toBe(0);
  });
});
