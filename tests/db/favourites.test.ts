import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { accountData } from "@/lib/account/data";
import { favouriteSlugs, MAX_FAVOURITES, setFavourite } from "@/lib/favourites";
import { createPrismaClient } from "@/lib/prisma-client";
import { TEST_DATABASE_URL } from "./setup";

// Favourites (docs/ACCOUNTS_PLAN.md a): adding and removing a heart, only
// on published pages, one row per page, at most MAX_FAVOURITES a person,
// exactly one robot or software entry a row, in "Download my data", and
// gone with the account, the robot or the entry.

const db = createPrismaClient(TEST_DATABASE_URL);
const USER = "test-favourites-user";
const OTHER = "test-favourites-other";
const ROBOT = "test-favourites-robot";
const DRAFT = "test-favourites-draft";
const TOOL = "test-favourites-tool";
const MODEL = "test-favourites-model";

const robotData = (slug: string, status: "PUBLISHED" | "DRAFT") => ({
  slug,
  status,
  robotYaml: "name: Test",
  name: `Robot ${slug}`,
  summary: "A robot for the favourites tests.",
  category: "arm" as const,
  difficulty: "beginner" as const,
  sourceRepo: `https://github.com/someone/${slug}`,
  sourceOwner: "someone",
  sourceRef: "a".repeat(40),
  hardwareLicense: "MIT",
  softwareLicense: "MIT",
  commercialUse: "YES" as const,
});

const softwareData = (slug: string, kind: "SOFTWARE" | "AI_MODEL") => ({
  slug,
  name: `Entry ${slug}`,
  status: "PUBLISHED" as const,
  kind,
  category: "PERCEPTION" as const,
  type: kind === "AI_MODEL" ? ("AI_MODEL" as const) : ("LIBRARY" as const),
  sourceUrl: `https://github.com/example/${slug}`,
  platform: "GITHUB" as const,
});

async function clean() {
  await db.user.deleteMany({ where: { id: { in: [USER, OTHER] } } });
  await db.robot.deleteMany({ where: { slug: { in: [ROBOT, DRAFT] } } });
  await db.software.deleteMany({ where: { slug: { in: [TOOL, MODEL] } } });
}

async function users() {
  for (const id of [USER, OTHER]) {
    await db.user.upsert({
      where: { id },
      create: { id, name: id, email: `${id}@example.com` },
      update: {},
    });
  }
}

beforeAll(async () => {
  await clean();
  await users();
  await db.robot.create({ data: robotData(ROBOT, "PUBLISHED") });
  await db.robot.create({ data: robotData(DRAFT, "DRAFT") });
  await db.software.create({ data: softwareData(TOOL, "SOFTWARE") });
  await db.software.create({ data: softwareData(MODEL, "AI_MODEL") });
});

beforeEach(async () => {
  await db.favourite.deleteMany({ where: { userId: { in: [USER, OTHER] } } });
});

afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("setFavourite", () => {
  it("adds and removes robots, software and AI models, newest first", async () => {
    expect(
      await setFavourite(db, USER, { kind: "robot", slug: ROBOT, on: true }),
    ).toBe("ok");
    await new Promise((r) => setTimeout(r, 5));
    await setFavourite(db, USER, { kind: "software", slug: TOOL, on: true });
    await new Promise((r) => setTimeout(r, 5));
    await setFavourite(db, USER, { kind: "software", slug: MODEL, on: true });
    expect(await favouriteSlugs(db, USER)).toEqual({
      robots: [ROBOT],
      software: [MODEL, TOOL],
    });
    // Someone else's list is their own.
    expect(await favouriteSlugs(db, OTHER)).toEqual({
      robots: [],
      software: [],
    });

    await setFavourite(db, USER, { kind: "software", slug: TOOL, on: false });
    expect((await favouriteSlugs(db, USER)).software).toEqual([MODEL]);
  });

  it("keeps one row when the heart is tapped twice", async () => {
    await setFavourite(db, USER, { kind: "robot", slug: ROBOT, on: true });
    await setFavourite(db, USER, { kind: "robot", slug: ROBOT, on: true });
    expect(await db.favourite.count({ where: { userId: USER } })).toBe(1);
  });

  it("adds only what anyone can see, and removes whatever happened since", async () => {
    expect(
      await setFavourite(db, USER, { kind: "robot", slug: DRAFT, on: true }),
    ).toBe("not_found");
    expect(
      await setFavourite(db, USER, {
        kind: "robot",
        slug: "nothing",
        on: true,
      }),
    ).toBe("not_found");
    // Saved while published, then taken down: it can still be removed.
    const draft = await db.robot.findUniqueOrThrow({ where: { slug: DRAFT } });
    await db.favourite.create({ data: { userId: USER, robotId: draft.id } });
    expect(
      await setFavourite(db, USER, { kind: "robot", slug: DRAFT, on: false }),
    ).toBe("ok");
    expect(await db.favourite.count({ where: { userId: USER } })).toBe(0);
  });

  it("stops at the most a person keeps, and still answers for one already saved", async () => {
    expect(MAX_FAVOURITES).toBe(1_000);
    const max = 2;
    const change = (kind: "robot" | "software", slug: string, on = true) =>
      setFavourite(db, USER, { kind, slug, on }, max);
    expect(await change("software", TOOL)).toBe("ok");
    expect(await change("software", MODEL)).toBe("ok");
    expect(await change("robot", ROBOT)).toBe("full");
    expect(await change("software", TOOL)).toBe("ok");
    expect(await db.favourite.count({ where: { userId: USER } })).toBe(2);
    // Removing one makes room.
    await change("software", TOOL, false);
    expect(await change("robot", ROBOT)).toBe("ok");
  });
});

describe("the Favourite table", () => {
  it("holds exactly one robot or one software entry a row", async () => {
    const robot = await db.robot.findUniqueOrThrow({ where: { slug: ROBOT } });
    const tool = await db.software.findUniqueOrThrow({ where: { slug: TOOL } });
    await expect(
      db.favourite.create({ data: { userId: USER } }),
    ).rejects.toThrow();
    await expect(
      db.favourite.create({
        data: { userId: USER, robotId: robot.id, softwareId: tool.id },
      }),
    ).rejects.toThrow();
    expect(await db.favourite.count({ where: { userId: USER } })).toBe(0);
  });

  it("goes with the robot, the entry or the account", async () => {
    const robot = await db.robot.create({
      data: robotData("test-favourites-gone", "PUBLISHED"),
    });
    const entry = await db.software.create({
      data: softwareData("test-favourites-gone-tool", "SOFTWARE"),
    });
    await db.favourite.createMany({
      data: [
        { userId: USER, robotId: robot.id },
        { userId: USER, softwareId: entry.id },
        { userId: OTHER, robotId: robot.id },
      ],
    });
    await db.robot.delete({ where: { id: robot.id } });
    await db.software.delete({ where: { id: entry.id } });
    expect(
      await db.favourite.count({ where: { userId: { in: [USER, OTHER] } } }),
    ).toBe(0);

    await setFavourite(db, OTHER, { kind: "robot", slug: ROBOT, on: true });
    await db.user.delete({ where: { id: OTHER } });
    expect(await db.favourite.count({ where: { userId: OTHER } })).toBe(0);
    await users();
  });
});

describe("Download my data", () => {
  it("lists the favourites with their kind and when", async () => {
    await setFavourite(db, USER, { kind: "robot", slug: ROBOT, on: true });
    await setFavourite(db, USER, { kind: "software", slug: TOOL, on: true });
    await setFavourite(db, USER, { kind: "software", slug: MODEL, on: true });
    const data = (await accountData(db, USER))!;
    expect(data.favourites).toHaveLength(3);
    expect(data.favourites).toEqual(
      expect.arrayContaining([
        { robot: ROBOT, at: expect.any(Date) },
        { software: TOOL, at: expect.any(Date) },
        { aiModel: MODEL, at: expect.any(Date) },
      ]),
    );
  });
});
