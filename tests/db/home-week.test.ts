import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { homeWeekRepos } from "@/lib/data/home-week";
import { createPrismaClient } from "@/lib/prisma-client";
import type { RobotSummary } from "@/lib/robots/explore";
import { weekIndex, weekStart } from "@/lib/robots/featured";
import {
  allowAgain,
  keepOff,
  pinForWeek,
  unpin,
} from "@/lib/robots/home-photos-store";
import { TEST_DATABASE_URL } from "./setup";

// The home photos' weekly pick (track C, the owner, 2026-11-08): stored
// once a week, the same for every visit, last week's left out, an admin's
// pin or block applied without reshuffling the rest.

const db = createPrismaClient(TEST_DATABASE_URL);
// Weeks of the year 2099: no other test uses them.
const NOW = new Date("2099-03-04T12:00:00Z");
const WEEK = weekIndex(NOW);
const NEXT = new Date(weekStart(WEEK + 1).getTime() + 3600_000);

const TYPES = ["arm", "rover", "humanoid", "quadruped", "hexapod", "drone"];
const robots = Array.from(
  { length: 30 },
  (_, i) =>
    ({
      slug: `w${i}`,
      name: `W ${i}`,
      category: TYPES[i % 6],
      image: { src: `/w${i}.jpg`, alt: "" },
      buildability: 90,
      sourceRepo: `https://github.com/wk${i}/r${i}`,
      creator: `wk${i}`,
    }) as unknown as RobotSummary,
);

const clean = async () => {
  await db.homeWeek.deleteMany({ where: { week: { gte: WEEK - 1 } } });
  await db.homePin.deleteMany({ where: { week: { gte: WEEK - 1 } } });
  await db.homeBlock.deleteMany({
    where: { repo: { startsWith: "https://github.com/wk" } },
  });
};
beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

const pick = (now = NOW) => homeWeekRepos(db, { robots, now, count: 6 });

describe("the home photos' week", () => {
  it("is stored once and read back the same all week", async () => {
    const first = await pick();
    expect(first.repos).toHaveLength(6);
    const row = await db.homeWeek.findUniqueOrThrow({ where: { week: WEEK } });
    expect(row.repos).toEqual(first.repos);
    const later = await pick(new Date(NOW.getTime() + 2 * 86400_000));
    expect(later.repos).toEqual(first.repos);
    expect(
      (await db.homeWeek.findUniqueOrThrow({ where: { week: WEEK } }))
        .updatedAt,
    ).toEqual(row.updatedAt);
  });

  it("leaves out last week's robots the next Monday", async () => {
    const one = await pick();
    const two = await pick(NEXT);
    expect(two.week).toBe(WEEK + 1);
    expect(two.repos.some((r) => one.repos.includes(r))).toBe(false);
  });

  it("applies a pin and a block mid-week, keeping the rest", async () => {
    const before = await pick();
    const pinned = robots.find((r) => !before.repos.includes(r.sourceRepo!))!;
    await db.homePin.create({
      data: { week: WEEK, repo: pinned.sourceRepo!, createdBy: "admin" },
    });
    const withPin = await pick();
    expect(withPin.repos[0]).toBe(pinned.sourceRepo);
    expect(
      withPin.repos.filter((r) => before.repos.includes(r)).length,
    ).toBeGreaterThanOrEqual(4);

    const gone = withPin.repos[3];
    await db.homeBlock.create({ data: { repo: gone, createdBy: "admin" } });
    const withBlock = await pick();
    expect(withBlock.repos).not.toContain(gone);
    expect(withBlock.repos).toHaveLength(6);
    expect(
      (await db.homeWeek.findUniqueOrThrow({ where: { week: WEEK } })).repos,
    ).toEqual(withBlock.repos);
  });
});

describe("the admin's pins and blocks", () => {
  const repo = (i: number) => robots[i].sourceRepo!;

  it("pins two robots at most, never one kept off, never twice", async () => {
    expect(await pinForWeek(db, repo(1), "admin", NOW)).toEqual({ ok: true });
    expect(await pinForWeek(db, repo(1), "admin", NOW)).toEqual({
      ok: false,
      reason: "pinned",
    });
    expect(await pinForWeek(db, repo(2), "admin", NOW)).toEqual({ ok: true });
    expect(await pinForWeek(db, repo(3), "admin", NOW)).toEqual({
      ok: false,
      reason: "full",
    });
    await keepOff(db, repo(4), "admin", NOW);
    await unpin(db, repo(2), NOW);
    expect(await pinForWeek(db, repo(4), "admin", NOW)).toEqual({
      ok: false,
      reason: "kept_off",
    });
  });

  it("keeping a pinned robot off unpins it; showing it again lifts the block", async () => {
    await pinForWeek(db, repo(5), "admin", NOW);
    await keepOff(db, repo(5), "admin", NOW);
    expect(await db.homePin.count({ where: { week: WEEK } })).toBe(0);
    expect((await pick()).repos).not.toContain(repo(5));
    await allowAgain(db, repo(5));
    expect(await db.homeBlock.count({ where: { repo: repo(5) } })).toBe(0);
    // A pin for this week only: next week starts without it.
    await pinForWeek(db, repo(6), "admin", NOW);
    expect(
      await db.homePin.count({ where: { week: WEEK + 1, repo: repo(6) } }),
    ).toBe(0);
  });
});
