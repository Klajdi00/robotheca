import { describe, expect, it } from "vitest";
import type { RobotSummary } from "@/lib/robots/explore";
import { pickWeek, WEEK_FLOOR } from "@/lib/robots/home-week";

// The six robots beside the home headline, changing every Monday (the
// owner, 2026-11-08).

const CATEGORIES = [
  "arm",
  "rover",
  "humanoid",
  "quadruped",
  "hexapod",
  "drone",
];

function robot(
  n: number,
  over: Partial<RobotSummary> = {},
): RobotSummary & { sourceRepo: string } {
  return {
    slug: `r${n}`,
    name: `Robot ${n}`,
    summary: "",
    category: CATEGORIES[n % CATEGORIES.length],
    difficulty: "intermediate",
    tools: [],
    printable: false,
    hasUrdf: false,
    commercialUse: "YES",
    cost: null,
    costEur: null,
    image: { src: `/p${n}.jpg`, alt: "" },
    createdAt: new Date("2026-10-01"),
    labels: [],
    sensors: [],
    noLicense: false,
    noCost: true,
    noBuildPhoto: false,
    photoWithheld: false,
    filesOn: null,
    openSource: true,
    englishGuide: true,
    guideFrom: null,
    buildability: 90,
    unfinished: false,
    origin: null,
    sourceRepo: `https://github.com/maker${n}/robot${n}`,
    creator: `maker${n}`,
    ...over,
  } as RobotSummary & { sourceRepo: string };
}

const pool = Array.from({ length: 30 }, (_, i) => robot(i));

describe("the week's six home photos", () => {
  it("is the same all week, and changes with the week", () => {
    const a = pickWeek({ robots: pool, week: 2500, count: 6 });
    expect(a).toHaveLength(6);
    expect(
      pickWeek({ robots: [...pool].reverse(), week: 2500, count: 6 }),
    ).toEqual(a);
    expect(pickWeek({ robots: pool, week: 2501, count: 6 })).not.toEqual(a);
  });

  it("takes one robot per creator and every type before a second of any", () => {
    const same = [
      ...pool,
      robot(100, { creator: "maker1", category: "drone" }),
      robot(101, { creator: "maker1", category: "arm" }),
    ];
    for (let week = 2500; week < 2520; week++) {
      const six = of2(same, pickWeek({ robots: same, week, count: 6 }));
      expect(new Set(six.map((r) => r.creator)).size).toBe(6);
      expect(new Set(six.map((r) => r.category)).size).toBe(6);
    }
  });

  it("never takes a 3D render, a robot under 80, or one kept off", () => {
    const robots = [
      robot(200, { image: { src: "/r.png", alt: "", render: true } }),
      robot(201, { buildability: WEEK_FLOOR - 1 }),
      robot(202, { image: null }),
      robot(203),
      ...pool.slice(0, 8),
    ];
    const blocked = new Set([robots[3].sourceRepo!]);
    for (let week = 2500; week < 2510; week++) {
      const six = pickWeek({ robots, week, count: 6, blocked });
      for (const repo of robots.slice(0, 4).map((r) => r.sourceRepo!)) {
        expect(six).not.toContain(repo);
      }
    }
  });

  it("never shows a robot two weeks in a row", () => {
    let previous: string[] = [];
    for (let week = 2500; week < 2530; week++) {
      const six = pickWeek({ robots: pool, week, count: 6, previous });
      expect(six.some((r) => previous.includes(r))).toBe(false);
      previous = six;
    }
  });

  it("puts the admin's pins first (two at most), after the featured robot", () => {
    const pins = [pool[3].sourceRepo, pool[9].sourceRepo, pool[15].sourceRepo];
    const five = pickWeek({
      robots: pool,
      week: 2500,
      count: 5,
      featured: pool[0].sourceRepo,
      pins,
    });
    expect(five.slice(0, 2)).toEqual(pins.slice(0, 2));
    expect(five).not.toContain(pins[2]);
    expect(five).not.toContain(pool[0].sourceRepo);
  });

  it("keeps the rest of the week when a pin is added", () => {
    const before = pickWeek({ robots: pool, week: 2500, count: 6 });
    const pin = pool.find((r) => !before.includes(r.sourceRepo))!;
    const after = pickWeek({
      robots: pool,
      week: 2500,
      count: 6,
      pins: [pin.sourceRepo],
      keep: before,
    });
    expect(after[0]).toBe(pin.sourceRepo);
    // Five of the six stay (the pin's creator or type may push one out).
    expect(
      after.filter((r) => before.includes(r)).length,
    ).toBeGreaterThanOrEqual(4);
  });
});

function of2(robots: RobotSummary[], repos: string[]) {
  const map = new Map(robots.map((r) => [r.sourceRepo, r]));
  return repos.map((r) => map.get(r)!);
}
