import { describe, expect, it } from "vitest";
import {
  PASTE_MAX_LINKS,
  readPastedLinks,
  SET_ASIDE_NOTE,
} from "@/lib/scout/paste-links";

// The owner's paste box (BUILD_PLAN 2c): GitHub repositories are kept,
// x.com and twitter.com links are set aside and never opened, other sites
// too (the scout reads GitHub only).

describe("readPastedLinks", () => {
  it("keeps GitHub repositories once each, and sets the others aside", () => {
    const links = readPastedLinks(`
      Found today on X: https://x.com/someone/status/123 and
      https://twitter.com/other/status/9, https://mobile.twitter.com/a/status/1
      https://github.com/Alice/Arm, https://github.com/alice/arm/tree/main/cad.
      https://github.com/alice (a profile) https://github.com/topics/robot
      https://oshwhub.com/someone/project https://www.printables.com/model/1
    `);
    expect(links.github).toEqual(["https://github.com/Alice/Arm"]);
    expect(links.setAside).toEqual([
      { link: "https://x.com/someone/status/123", reason: "x" },
      { link: "https://twitter.com/other/status/9", reason: "x" },
      { link: "https://mobile.twitter.com/a/status/1", reason: "x" },
      { link: "https://github.com/alice", reason: "not_a_repository" },
      { link: "https://github.com/topics/robot", reason: "not_a_repository" },
      { link: "https://oshwhub.com/someone/project", reason: "other_site" },
      { link: "https://www.printables.com/model/1", reason: "other_site" },
    ]);
    expect(links.tooMany).toBe(0);
  });

  it("reads at most 50 links at a time", () => {
    const text = Array.from(
      { length: PASTE_MAX_LINKS + 3 },
      (_, i) => `https://github.com/a/r${i}`,
    ).join("\n");
    const links = readPastedLinks(text);
    expect(links.github).toHaveLength(PASTE_MAX_LINKS);
    expect(links.tooMany).toBe(3);
  });

  it("tells the owner what to do with each set-aside link", () => {
    expect(SET_ASIDE_NOTE.x).toMatch(/never opened/);
  });
});
