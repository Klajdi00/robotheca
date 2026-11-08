import { describe, expect, it } from "vitest";
import { countDay, type LogEntry, MAX_ROBOT_PAGES } from "@/lib/admin/visits";
import { listedBadgeMarkdown } from "@/lib/creators/badge";
import {
  COUNTED_DAY,
  mondayOf,
  robotViewRows,
  WEEKS_SHOWN,
  weeklyViews,
} from "@/lib/creators/visits";

// A robot's views per week for its creator (track A, item 4): counted with
// the day's totals, numbers only. A day never counted is never a 0.

const FIREFOX =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:131.0) Gecko/20100101 Firefox/131.0";
const view = (uri: string, ip = "1.2.3.4"): LogEntry => ({
  status: 200,
  request: {
    method: "GET",
    uri,
    client_ip: ip,
    headers: { "User-Agent": [FIREFOX] },
  },
  resp_headers: { "Content-Type": ["text/html; charset=utf-8"] },
});
const d = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe("the nightly count keeps each robot page's views", () => {
  it("counts the robot page itself, not its other pages or other sites' pages", () => {
    const totals = countDay([
      view("/robots/so-101"),
      view("/robots/so-101/", "5.6.7.8"),
      view("/robots/so-101?tab=parts"),
      view("/robots/so-101/files"),
      view("/robots/so-101/manage"),
      view("/robots/lekiwi"),
      view("/explore"),
      // A bot is left out, as for every count.
      {
        ...view("/robots/so-101"),
        request: {
          ...view("/robots/so-101").request,
          headers: { "User-Agent": ["Googlebot/2.1"] },
        },
      },
    ]);
    expect(totals.robotPages).toEqual({ "so-101": 3, lekiwi: 1 });
  });

  it("stops adding new slugs after MAX_ROBOT_PAGES (junk addresses)", () => {
    const entries = Array.from({ length: MAX_ROBOT_PAGES + 10 }, (_, i) =>
      view(`/robots/robot-${i}`),
    );
    entries.push(view("/robots/robot-0"));
    const totals = countDay(entries);
    expect(Object.keys(totals.robotPages)).toHaveLength(MAX_ROBOT_PAGES);
    expect(totals.robotPages["robot-0"]).toBe(2);
  });

  it("writes one row per robot, and the day's mark", () => {
    expect(robotViewRows(d("2026-11-07"), { "so-101": 3, lekiwi: 1 })).toEqual([
      { day: d("2026-11-07"), slug: "so-101", views: 3 },
      { day: d("2026-11-07"), slug: "lekiwi", views: 1 },
      { day: d("2026-11-07"), slug: COUNTED_DAY, views: 4 },
    ]);
    // A day with no robot page viewed is still marked as counted.
    expect(robotViewRows(d("2026-11-07"), {})).toEqual([
      { day: d("2026-11-07"), slug: COUNTED_DAY, views: 0 },
    ]);
  });
});

describe("views per week", () => {
  // Sunday 8 November 2026: the week started on Monday 2 November.
  const today = new Date("2026-11-08T15:00:00Z");

  it("weeks start on Monday (UTC)", () => {
    expect(mondayOf(today)).toEqual(d("2026-11-02"));
    expect(mondayOf(d("2026-11-02"))).toEqual(d("2026-11-02"));
  });

  it("adds up counted days by week, newest first, the current one marked", () => {
    const counted = [
      "2026-10-26",
      "2026-10-27",
      "2026-10-28",
      "2026-10-29",
      "2026-10-30",
      "2026-10-31",
      "2026-11-01",
      "2026-11-02",
      "2026-11-03",
    ].map(d);
    const weeks = weeklyViews(
      [
        { day: d("2026-10-27"), views: 5 },
        { day: d("2026-11-01"), views: 2 },
        { day: d("2026-11-03"), views: 4 },
      ],
      counted,
      today,
    );
    expect(weeks).toEqual([
      { start: d("2026-11-02"), views: 4, countedDays: 2, current: true },
      { start: d("2026-10-26"), views: 7, countedDays: 7, current: false },
    ]);
  });

  it("a counted day without views is a real 0; an uncounted week is not shown", () => {
    const weeks = weeklyViews([], [d("2026-10-20")], today);
    expect(weeks).toEqual([
      { start: d("2026-10-19"), views: 0, countedDays: 1, current: false },
    ]);
    // Nothing counted at all: nothing shown, never zeros.
    expect(weeklyViews([], [], today)).toEqual([]);
  });

  it("never adds views of a day that was not counted", () => {
    const weeks = weeklyViews(
      [
        { day: d("2026-11-02"), views: 3 },
        { day: d("2026-11-03"), views: 9 },
      ],
      [d("2026-11-02")],
      today,
    );
    expect(weeks[0].views).toBe(3);
  });

  it(`shows the last ${WEEKS_SHOWN} weeks at most`, () => {
    const counted = Array.from(
      { length: 12 },
      (_, i) => new Date(d("2026-11-02").getTime() - i * 7 * 86_400_000),
    );
    const weeks = weeklyViews([], counted, today);
    expect(weeks).toHaveLength(WEEKS_SHOWN);
    expect(weeks.at(-1)!.start).toEqual(d("2026-09-14"));
  });
});

describe("the badge", () => {
  it("links to the robot's page", () => {
    expect(listedBadgeMarkdown("so-101")).toMatch(
      /^\[!\[Listed on Robotheca\]\(https?:\/\/[^)]+\/robots\/so-101\/badge\.svg\)\]\(https?:\/\/[^)]+\/robots\/so-101\)$/,
    );
  });
});
