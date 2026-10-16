import { describe, expect, it } from "vitest";
import { starGains, utcDay } from "@/lib/robots/repo-stats";

// The home page's "Trending this week" (2026-10-16): stars gained over
// about a week, from one GitHub count per robot and day.

const NOW = new Date("2026-10-16T18:30:00Z");
const day = (n: number) => new Date(utcDay(NOW).getTime() - n * 86_400_000);

describe("stars gained this week", () => {
  it("the newest count against the newest one 6 to 10 days older", () => {
    const gains = starGains(
      [
        { robotId: "a", day: day(0), stars: 150 },
        { robotId: "a", day: day(3), stars: 140 },
        { robotId: "a", day: day(7), stars: 100 },
        { robotId: "a", day: day(9), stars: 90 },
        { robotId: "b", day: day(1), stars: 12 },
        { robotId: "b", day: day(8), stars: 12 },
      ],
      NOW,
    );
    expect(Object.fromEntries(gains)).toEqual({ a: 50, b: 0 });
  });

  it("nothing without a week of counts, or when the newest is too old", () => {
    const gains = starGains(
      [
        // Only 4 days of counts.
        { robotId: "young", day: day(0), stars: 10 },
        { robotId: "young", day: day(4), stars: 5 },
        // The newest count is 5 days old: the robot is not read any more.
        { robotId: "stale", day: day(5), stars: 30 },
        { robotId: "stale", day: day(12), stars: 20 },
        // Nothing between 6 and 10 days before the newest.
        { robotId: "gap", day: day(0), stars: 30 },
        { robotId: "gap", day: day(13), stars: 2 },
      ],
      NOW,
    );
    expect(gains.size).toBe(0);
  });

  it("days are UTC days", () => {
    expect(utcDay(new Date("2026-10-16T23:59:59Z")).toISOString()).toBe(
      "2026-10-16T00:00:00.000Z",
    );
  });
});
