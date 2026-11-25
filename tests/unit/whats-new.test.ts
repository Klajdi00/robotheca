import { describe, expect, it } from "vitest";
import type { RobotSummary } from "@/lib/robots/explore";
import type { SoftwareSummary } from "@/lib/software/public";
import {
  additions,
  byWeek,
  isNew,
  newOnRobotheca,
  weekOf,
  xDraft,
  xLength,
} from "@/lib/whats-new";

// What is new on Robotheca (the owner, 2026-11-06, item 4a).

const now = new Date("2026-11-06T18:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000);

const robot = (slug: string, added: Date, more: Partial<RobotSummary> = {}) =>
  ({
    slug,
    name: slug.toUpperCase(),
    summary: `${slug} summary.`,
    category: "arm",
    createdAt: added,
    image: { src: `/media/${slug}.jpg`, alt: slug },
    noBuildPhoto: false,
    buildability: 80,
    noLicense: false,
    openSource: true,
    commercialUse: "YES",
    ...more,
  }) as unknown as RobotSummary;

const software = (slug: string, published: Date | null, ai = false) =>
  ({
    slug,
    name: slug,
    summary: `${slug} does things.`,
    kind: ai ? "AI_MODEL" : "SOFTWARE",
    publishedAt: published,
  }) as unknown as SoftwareSummary;

describe("isNew", () => {
  it("marks 14 days, no more", () => {
    expect(isNew(daysAgo(0), now)).toBe(true);
    expect(isNew(daysAgo(14), now)).toBe(true);
    expect(isNew(daysAgo(15), now)).toBe(false);
    expect(isNew(null, now)).toBe(false);
  });
});

describe("newOnRobotheca", () => {
  const all = additions(
    [
      robot("old-arm", daysAgo(40)),
      robot("render-only", daysAgo(1), {
        image: { src: "/r.png", alt: "", render: true },
      }),
      robot("low-score", daysAgo(1), { buildability: 30 }),
      robot("new-arm", daysAgo(2)),
      robot("newest-arm", daysAgo(0)),
    ],
    [
      software("nav-lib", daysAgo(3)),
      software("policy", daysAgo(1), true),
      software("draft", null),
    ],
  );

  it("puts the newest robots with a real photo first, then software and models", () => {
    expect(newOnRobotheca(all, now).map((a) => a.slug)).toEqual([
      "newest-arm",
      "new-arm",
      "policy",
      "nav-lib",
    ]);
  });

  it("never shows a draft, a render or a robot below the floor", () => {
    const slugs = newOnRobotheca(all, now, { robots: 9, total: 20 }).map(
      (a) => a.slug,
    );
    expect(slugs).not.toContain("draft");
    expect(slugs).not.toContain("render-only");
    expect(slugs).not.toContain("low-score");
  });
});

describe("byWeek", () => {
  it("groups additions by their Monday, newest week first", () => {
    expect(weekOf(new Date("2026-11-06T18:00:00Z"))).toBe("2026-11-02");
    expect(weekOf(new Date("2026-11-02T00:30:00Z"))).toBe("2026-11-02");
    expect(weekOf(new Date("2026-11-01T23:59:00Z"))).toBe("2026-10-26");
    const weeks = byWeek(
      additions(
        [robot("a", daysAgo(0)), robot("b", daysAgo(9))],
        [software("c", daysAgo(1))],
      ),
    );
    expect(weeks.map((w) => [w.week, w.items.map((i) => i.slug)])).toEqual([
      ["2026-11-02", ["a", "c"]],
      ["2026-10-26", ["b"]],
    ]);
  });
});

describe("xDraft", () => {
  it("says what the robot is and its license, with the link, within 280", () => {
    const text = xDraft(
      robot("so-101", now, { name: "SO-101", summary: "A low-cost arm." }),
      "https://robotheca.org/robots/so-101",
    );
    expect(text).toBe(
      "New on Robotheca: SO-101, a robot arm.\nA low-cost arm.\nOpen source, free files.\nhttps://robotheca.org/robots/so-101",
    );
    expect(text).not.toMatch(/@/);
  });

  it("shortens a long summary and says a non-commercial license", () => {
    const text = xDraft(
      robot("long", now, {
        summary: "word ".repeat(100).trim(),
        commercialUse: "NO",
        openSource: false,
      }),
      "https://robotheca.org/robots/long",
    );
    expect(xLength(text)).toBeLessThanOrEqual(280);
    expect(text).toContain("…");
    expect(text).toContain("Free files under a non-commercial license.");
  });
});

describe("weeksPage (the last 4 weeks, then Earlier weeks)", () => {
  const weeks = Array.from({ length: 10 }, (_, i) => `w${i + 1}`);

  it("cuts the weeks into pages of 4, newest first", async () => {
    const { weeksPage } = await import("@/lib/whats-new");
    expect(weeksPage(weeks, 1)).toEqual({
      weeks: ["w1", "w2", "w3", "w4"],
      page: 1,
      pages: 3,
    });
    expect(weeksPage(weeks, 3)?.weeks).toEqual(["w9", "w10"]);
  });

  it("answers nothing far past the last page or for a page that is not a number", async () => {
    const { weeksPage } = await import("@/lib/whats-new");
    for (const page of [0, 6, 2.5, Number.NaN, -1]) {
      expect(weeksPage(weeks, page)).toBeNull();
    }
    // The next two pages are coming (a page every 4 weeks): empty, never
    // "not found", which a ready copy would keep once they exist.
    expect(weeksPage(weeks, 4)).toEqual({
      weeks: [],
      page: 4,
      pages: 3,
      ahead: true,
    });
    expect(weeksPage(weeks, 5)?.ahead).toBe(true);
    expect(weeksPage(weeks, 3)?.ahead).toBeUndefined();
    // An empty list still has its first page (an empty one).
    expect(weeksPage([], 1)).toEqual({ weeks: [], page: 1, pages: 1 });
  });

  it("gives each page its address", async () => {
    const { weeksHref } = await import("@/lib/whats-new");
    expect(weeksHref(1)).toBe("/whats-new");
    expect(weeksHref(2)).toBe("/whats-new/earlier/2");
  });
});
