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
