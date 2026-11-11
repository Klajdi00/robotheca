import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  forgetInterestsOf,
  interestOn,
  interestsOf,
  setInterest,
  shownCountFor,
} from "@/lib/build-interest/store";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml } from "@/lib/robot-yaml";
import { TEST_DATABASE_URL } from "./setup";

// "I'd build this" (track A, B13): one mark per person and robot, taken
// back by asking again; the count shows from three people; the marks go
// with the account and are in "Download my data".

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "track-a-interest-rover";
const DRAFT = "track-a-interest-draft";
const people = ["track-a-int-1", "track-a-int-2", "track-a-int-3"];

async function robot(slug: string, status: "PUBLISHED" | "DRAFT") {
  const repository = `https://github.com/track-a/${slug}`;
  await db.robot.deleteMany({ where: { slug } });
  return db.robot.create({
    data: {
      slug,
      robotYaml: generateRobotYaml({
        format_version: "1.0",
        name: "Interest Rover",
        summary: "A rover people would build.",
        category: "rover",
        difficulty: "beginner",
        license: { hardware: "CERN-OHL-S-2.0", software: "MIT" },
        source: { repository },
      }),
      name: "Interest Rover",
      summary: "A rover people would build.",
      category: "rover",
      difficulty: "beginner",
      hardwareLicense: "CERN-OHL-S-2.0",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: repository,
      sourceRef: "a".repeat(40),
      status,
    },
  });
}

async function clean() {
  await db.buildInterest.deleteMany({ where: { userId: { in: people } } });
}

beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.robot.deleteMany({ where: { slug: { in: [SLUG, DRAFT] } } });
  await db.$disconnect();
});

describe("marking a robot", () => {
  it("keeps one mark per person, and shows the count from three people", async () => {
    const r = await robot(SLUG, "PUBLISHED");
    const mark = (userId: string, on = true) =>
      setInterest(db, userId, { slug: SLUG, on });

    expect(await mark(people[0])).toEqual({ status: "ok", count: null });
    // A double tap keeps one row.
    expect(await mark(people[0])).toEqual({ status: "ok", count: null });
    expect(await db.buildInterest.count({ where: { robotId: r.id } })).toBe(1);
    expect(await mark(people[1])).toEqual({ status: "ok", count: null });
    expect(await mark(people[2])).toEqual({ status: "ok", count: 3 });
    expect(await shownCountFor(db, r.id)).toBe(3);

    expect(await interestOn(db, people[0], SLUG)).toEqual({
      marked: true,
      count: 3,
    });
    expect(await interestOn(db, "track-a-int-nobody", SLUG)).toEqual({
      marked: false,
      count: 3,
    });
    expect(await interestOn(db, null, SLUG)).toEqual({
      marked: false,
      count: 3,
    });

    // Taken back: the count hides again below three.
    expect(await mark(people[2], false)).toEqual({ status: "ok", count: null });
    expect(await interestOn(db, people[2], SLUG)).toEqual({
      marked: false,
      count: null,
    });
  });

  it("only marks a robot anyone can see", async () => {
    await robot(DRAFT, "DRAFT");
    expect(await setInterest(db, people[0], { slug: DRAFT, on: true })).toEqual(
      { status: "not_found" },
    );
    expect(
      await setInterest(db, people[0], { slug: "track-a-no-such", on: true }),
    ).toEqual({ status: "not_found" });
    expect(await interestOn(db, people[0], DRAFT)).toBeNull();
  });
});

describe("what is kept", () => {
  it("is in Download my data, and goes with the account", async () => {
    await robot(SLUG, "PUBLISHED");
    await setInterest(db, people[0], { slug: SLUG, on: true });
    await setInterest(db, people[1], { slug: SLUG, on: true });
    const mine = await interestsOf(db, people[0]);
    expect(mine).toHaveLength(1);
    expect(mine[0].robot).toBe(SLUG);
    expect(mine[0].at).toBeInstanceOf(Date);

    await forgetInterestsOf(db, people[0]);
    expect(await interestsOf(db, people[0])).toEqual([]);
    // Someone else's mark stays.
    expect(await interestsOf(db, people[1])).toHaveLength(1);
  });
});
