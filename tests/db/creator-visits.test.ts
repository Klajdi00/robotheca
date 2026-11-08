import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { COUNTED_DAY, robotViewRows } from "@/lib/creators/visits";
import { robotWeeklyViews } from "@/lib/creators/visits-data";
import { TEST_DATABASE_URL } from "./setup";

// A robot's views per week on its manage page (track A, item 4), read from
// RobotViewDay as the nightly count writes it. The days used here are in
// 2020, so no other test's rows (or a real count) can mix with them.

const db = createPrismaClient(TEST_DATABASE_URL);
const d = (iso: string) => new Date(`${iso}T00:00:00Z`);
const mine = { day: { gte: d("2020-01-01"), lt: d("2021-01-01") } };

beforeEach(async () => {
  await db.robotViewDay.deleteMany({ where: mine });
});

afterAll(async () => {
  await db.robotViewDay.deleteMany({ where: mine });
  await db.$disconnect();
});

describe("views per week from the nightly rows", () => {
  it("adds up a robot's counted days, and marks the current week", async () => {
    await db.robotViewDay.createMany({
      data: [
        ...robotViewRows(d("2020-03-02"), { "track-a-bot": 5, other: 9 }),
        ...robotViewRows(d("2020-03-08"), { "track-a-bot": 1 }),
        ...robotViewRows(d("2020-03-09"), {}),
        ...robotViewRows(d("2020-03-10"), { "track-a-bot": 2 }),
      ],
    });
    const weeks = await robotWeeklyViews(
      db,
      "track-a-bot",
      new Date("2020-03-11T12:00:00Z"),
    );
    expect(weeks).toEqual([
      { start: d("2020-03-09"), views: 2, countedDays: 2, current: true },
      { start: d("2020-03-02"), views: 6, countedDays: 2, current: false },
    ]);
  });

  it("shows nothing before a day has been counted", async () => {
    expect(
      await robotWeeklyViews(db, "track-a-bot", new Date("2020-06-01")),
    ).toEqual([]);
  });

  it("one counted day marks every robot's week, viewed or not", async () => {
    await db.robotViewDay.createMany({
      data: robotViewRows(d("2020-05-04"), { other: 3 }),
    });
    expect(
      await db.robotViewDay.count({ where: { ...mine, slug: COUNTED_DAY } }),
    ).toBe(1);
    expect(
      await robotWeeklyViews(db, "track-a-bot", new Date("2020-05-05")),
    ).toEqual([
      { start: d("2020-05-04"), views: 0, countedDays: 1, current: true },
    ]);
  });
});
