import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { lastMonth, monthBounds, visionNumbers } from "@/lib/vision/numbers";
import { TEST_DATABASE_URL } from "./setup";

// docs/VISION.md's three numbers (track A, B12): real figures only; what
// Robotheca cannot count yet is null, never 0. Rows dated 2019 belong to
// this test only.

const db = createPrismaClient(TEST_DATABASE_URL);
const mine = { robotSlug: { startsWith: "vision-test-" } };

beforeEach(async () => {
  await db.correction.deleteMany({ where: mine });
});

afterAll(async () => {
  await db.correction.deleteMany({ where: mine });
  await db.$disconnect();
});

const correction = (slug: string, status: "NEW" | "DONE", doneAt?: string) => ({
  robotSlug: `vision-test-${slug}`,
  area: "cost",
  text: "The parts list changed in the newest commit.",
  status,
  ...(doneAt && { doneAt: new Date(doneAt) }),
});

describe("the vision's numbers", () => {
  it("counts corrections marked done in the month, and only those", async () => {
    await db.correction.createMany({
      data: [
        correction("a", "DONE", "2019-03-01T00:00:00Z"),
        correction("b", "DONE", "2019-03-31T23:59:59Z"),
        correction("c", "DONE", "2019-04-01T00:00:00Z"),
        correction("d", "DONE", "2019-02-28T23:59:59Z"),
        correction("e", "NEW"),
      ],
    });
    expect(await visionNumbers(db, "2019-03")).toEqual({
      month: "2019-03",
      pagesChecked: null,
      correctionsAccepted: 2,
      builtPhotos: null,
    });
  });

  it("never counts what Robotheca does not record yet", async () => {
    const n = await visionNumbers(db, "2019-05");
    expect(n.pagesChecked).toBeNull();
    expect(n.builtPhotos).toBeNull();
    expect(n.correctionsAccepted).toBe(0);
  });

  it("reads months as YYYY-MM, in UTC", () => {
    expect(monthBounds("2026-12")).toEqual({
      from: new Date("2026-12-01T00:00:00Z"),
      to: new Date("2027-01-01T00:00:00Z"),
    });
    expect(() => monthBounds("2026-13")).toThrow(/YYYY-MM/);
    expect(lastMonth(new Date("2026-11-08T12:00:00Z"))).toBe("2026-10");
    expect(lastMonth(new Date("2027-01-03T12:00:00Z"))).toBe("2026-12");
  });
});
