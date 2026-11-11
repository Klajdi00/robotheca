import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { numberRobots } from "@/lib/robots/rbt-numbering";
import { giveRbtNumber } from "@/lib/robots/rbt-store";
import { TEST_DATABASE_URL } from "./setup";

// The RBT numbers on a real database (the owner's rule of 2026-11-11): the
// lead's run numbers the robots already live (the first seven in the
// owner's order, then creation order), moves the counter, and from then on
// a robot becoming public gets the next number, once.

const db = createPrismaClient(TEST_DATABASE_URL);
const P = "test-rbt-";

async function clean() {
  await db.robot.deleteMany({ where: { slug: { startsWith: P } } });
}

async function robot(
  slug: string,
  repo: string,
  createdAt: Date,
  status: "PUBLISHED" | "DRAFT" = "PUBLISHED",
  localOnly = false,
) {
  return db.robot.create({
    data: {
      slug: P + slug,
      status,
      localOnly,
      robotYaml: "name: Test",
      name: slug,
      summary: "A robot for the RBT number tests.",
      category: "arm",
      difficulty: "beginner",
      sourceRepo: repo,
      sourceOwner: "someone",
      sourceRef: "a".repeat(40),
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      createdAt,
    },
  });
}

const numberOf = async (slug: string) =>
  (await db.robot.findUnique({ where: { slug: P + slug } }))?.rbtNumber ?? null;

beforeAll(async () => {
  await clean();
  // The test database's other robots start without a number, the counter
  // at its start (a test database only).
  await db.robot.updateMany({ data: { rbtNumber: null } });
  await db.$executeRaw`ALTER SEQUENCE robot_rbt_seq RESTART WITH 1`;
  await robot("late", "https://github.com/x/late", new Date("2026-10-20"));
  await robot("early", "https://github.com/x/early", new Date("2026-10-05"));
  // LeKiwi's repository, saved after the others: still among the first.
  await robot(
    "lekiwi",
    "https://github.com/SIGRobotics-UIUC/LeKiwi",
    new Date("2026-10-30"),
  );
  await robot(
    "draft",
    "https://github.com/x/draft",
    new Date("2026-10-06"),
    "DRAFT",
  );
  await robot(
    "local",
    "https://github.com/x/local",
    new Date("2026-10-06"),
    "PUBLISHED",
    true,
  );
});

afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("the RBT numbers", () => {
  it("give nothing before the lead's run", async () => {
    const r = await robot(
      "before",
      "https://github.com/x/before",
      new Date("2026-10-07"),
    );
    await giveRbtNumber(db, r.id);
    expect(await numberOf("before")).toBeNull();
  });

  it("a dry run writes nothing", async () => {
    const { written, lines } = await numberRobots(db, { write: false });
    expect(written).toBe(false);
    expect(lines.length).toBeGreaterThan(0);
    expect(await numberOf("early")).toBeNull();
  });

  it("the run numbers the first seven first, then creation order", async () => {
    const { written } = await numberRobots(db, { write: true });
    expect(written).toBe(true);
    const lekiwi = (await numberOf("lekiwi"))!;
    const early = (await numberOf("early"))!;
    const before = (await numberOf("before"))!;
    const late = (await numberOf("late"))!;
    expect(lekiwi).toBeLessThan(early);
    expect(early).toBeLessThan(before);
    expect(before).toBeLessThan(late);
    expect(await numberOf("draft")).toBeNull();
    expect(await numberOf("local")).toBeNull();
  });

  it("then a robot becoming public gets the next number, once", async () => {
    const highest = (await db.robot.aggregate({ _max: { rbtNumber: true } }))
      ._max.rbtNumber!;
    const r = await db.robot.update({
      where: { slug: P + "draft" },
      data: { status: "PUBLISHED" },
    });
    await giveRbtNumber(db, r.id);
    expect(await numberOf("draft")).toBe(highest + 1);
    // Saved again: it keeps its number.
    await giveRbtNumber(db, r.id);
    expect(await numberOf("draft")).toBe(highest + 1);
    // A local test robot never gets one.
    const local = await db.robot.findUnique({ where: { slug: P + "local" } });
    await giveRbtNumber(db, local!.id);
    expect(await numberOf("local")).toBeNull();
  });

  it("a second run gives nothing new", async () => {
    const { lines } = await numberRobots(db, { write: true });
    expect(lines.filter((l) => l.slug.startsWith(P))).toEqual([]);
  });
});
