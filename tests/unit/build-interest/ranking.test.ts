import { describe, expect, it } from "vitest";
import {
  addedThisMonth,
  LIST_SIZE,
  type ListedRobot,
  peopleWords,
  ranked,
  rankingOpen,
  START_ROBOTS,
  windowStart,
} from "@/lib/build-interest/ranking";

// The Rankings page (track A, B13): "Most wanted to build" starts once ten
// robots have three marks each; a robot shows only with three marks or
// more; ties go by name; "New this month" is the month of `now`.

const robot = (n: number, at = "2026-11-05T10:00:00Z"): ListedRobot => ({
  id: `id-${n}`,
  slug: `robot-${n}`,
  name: `Robot ${String(n).padStart(2, "0")}`,
  category: "arm",
  createdAt: new Date(at),
});

describe("when the ranking starts", () => {
  it("needs ten robots with three marks each", () => {
    expect(START_ROBOTS).toBe(10);
    const counts = new Map<string, number>();
    for (let i = 1; i <= 9; i++) counts.set(`id-${i}`, 3);
    counts.set("id-10", 2);
    expect(rankingOpen(counts)).toBe(false);
    counts.set("id-10", 3);
    expect(rankingOpen(counts)).toBe(true);
    // One robot with a hundred marks is not a ranking.
    expect(rankingOpen(new Map([["id-1", 100]]))).toBe(false);
    expect(rankingOpen(new Map())).toBe(false);
  });
});

describe("the ranked list", () => {
  const robots = Array.from({ length: 14 }, (_, i) => robot(i + 1));

  it("puts the most marked first, ties by name, and never a count under three", () => {
    const counts = new Map([
      ["id-1", 3],
      ["id-2", 12],
      ["id-3", 2],
      ["id-4", 12],
      ["id-5", 7],
      ["id-99", 50],
    ]);
    expect(ranked(counts, robots).map((r) => [r.slug, r.count])).toEqual([
      ["robot-2", 12],
      ["robot-4", 12],
      ["robot-5", 7],
      ["robot-1", 3],
    ]);
  });

  it("shows ten at most", () => {
    const counts = new Map(robots.map((r, i) => [r.id, 20 - i]));
    const list = ranked(counts, robots);
    expect(list).toHaveLength(LIST_SIZE);
    expect(list[0].slug).toBe("robot-1");
    expect(list.at(-1)!.slug).toBe("robot-10");
  });

  it("writes the count as people", () => {
    expect(peopleWords(3)).toBe("3 people");
    expect(peopleWords(1200)).toBe("1,200 people");
  });
});

describe("the periods", () => {
  const now = new Date("2026-11-11T12:00:00Z");

  it("counts the last 30 days from now", () => {
    expect(windowStart(now).toISOString()).toBe("2026-10-12T12:00:00.000Z");
  });

  it("lists the robots added this month, the newest first", () => {
    const robots = [
      robot(1, "2026-10-31T23:59:59Z"),
      robot(2, "2026-11-01T00:00:00Z"),
      robot(3, "2026-11-10T08:00:00Z"),
      robot(4, "2026-11-10T08:00:00Z"),
      // Never one from the future (a clock that differs).
      robot(5, "2026-11-12T00:00:00Z"),
    ];
    expect(addedThisMonth(robots, now).map((r) => r.slug)).toEqual([
      "robot-3",
      "robot-4",
      "robot-2",
    ]);
  });
});
