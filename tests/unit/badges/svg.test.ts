import { describe, expect, it } from "vitest";
import {
  BADGE_COLORS,
  badge,
  escapeXml,
  labelColors,
  listedBadge,
  missingBadge,
  scoreBadge,
  textWidth,
} from "@/lib/badges/svg";

// README badges (docs/RELIABILITY_PLAN.md, step A3, 2026-10-23): flat SVGs
// in the site's colors, the label and score as the robot's page shows them.

const widthOf = (svg: string) => Number(svg.match(/width="(\d+)"/)?.[1]);

describe("README badges", () => {
  it("say 'Listed on Robotheca' in the accent color", () => {
    const svg = listedBadge();
    expect(svg).toContain(">Listed on</text>");
    expect(svg).toContain(">Robotheca</text>");
    expect(svg).toContain(`fill="${BADGE_COLORS.accent[0]}"`);
    expect(svg).toContain('aria-label="Listed on: Robotheca"');
    expect(svg).toContain("<title>Listed on: Robotheca</title>");
  });

  it("show the page's label and score, colored like the site's status dots", () => {
    const ready = scoreBadge({ total: 92, label: "Ready to build" });
    expect(ready).toContain(">Ready to build 92/100</text>");
    expect(ready).toContain(`fill="${BADGE_COLORS.ready[0]}"`);
    expect(labelColors("Buildable with some effort")).toEqual(
      BADGE_COLORS.effort,
    );
    expect(labelColors("Well documented, cost unknown")).toEqual(
      BADGE_COLORS.effort,
    );
    expect(labelColors("Incomplete documentation")).toEqual(
      BADGE_COLORS.incomplete,
    );
  });

  it("have their own words when a robot is not scored or not listed", () => {
    expect(scoreBadge(null)).toContain(">not scored yet</text>");
    expect(missingBadge()).toContain(">not listed</text>");
  });

  it("grow with their text, and escape it", () => {
    const short = badge("Robotheca", "Ready to build 92/100", {
      label: BADGE_COLORS.label,
      message: BADGE_COLORS.ready,
    });
    const long = badge(
      "Robotheca",
      "Well documented, not finished yet 85/100",
      {
        label: BADGE_COLORS.label,
        message: BADGE_COLORS.effort,
      },
    );
    expect(widthOf(long)).toBeGreaterThan(widthOf(short));
    expect(textWidth("iiii")).toBeLessThan(textWidth("MMMM"));
    expect(escapeXml(`<a href="x">&'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&amp;&apos;&lt;/a&gt;",
    );
    const odd = badge("<x>", "a & b", {
      label: BADGE_COLORS.label,
      message: BADGE_COLORS.accent,
    });
    expect(odd).not.toContain("<x>");
    expect(odd).toContain("a &amp; b");
  });

  it("carry no script or link of their own", () => {
    for (const svg of [listedBadge(), scoreBadge(null), missingBadge()]) {
      expect(svg).not.toMatch(/<script|href=|on[a-z]+=/i);
    }
  });
});
