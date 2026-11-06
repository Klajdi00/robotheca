import { describe, expect, it } from "vitest";
import {
  classify,
  clickHost,
  isSource,
  PER_MINUTE,
  underCap,
} from "@/lib/links/clicks";

// Outbound clicks, counted per site (the owner, 2026-11-06): only the
// site's name, only sites Robotheca's pages link to, at most PER_MINUTE a
// minute for one site.

const known = {
  shops: new Set(["reichelt.de", "amazon.fr"]),
  others: new Set(["robotmabel.github.io", "arxiv.org"]),
};

describe("outbound clicks", () => {
  it("counts the site's name only", () => {
    expect(
      clickHost("https://www.reichelt.de/raspberry-pi-5-p361260.html?x=1"),
    ).toBe("reichelt.de");
    expect(clickHost("mailto:contact@robotheca.org")).toBe(null);
    expect(clickHost("javascript:alert(1)")).toBe(null);
  });

  it("tells shops, source sites and other sites apart, and counts nothing else", () => {
    expect(classify("github.com", known)).toBe("source");
    expect(classify("thingiverse.com", known)).toBe("source");
    expect(classify("oshwlab.com", known)).toBe("source");
    expect(isSource("gist.github.com")).toBe(true);
    expect(classify("reichelt.de", known)).toBe("shop");
    expect(classify("arxiv.org", known)).toBe("other");
    // A site no page of Robotheca links to: never counted.
    expect(classify("made-up-site.example", known)).toBe(null);
  });

  it("counts at most PER_MINUTE clicks a minute for one site", () => {
    const at = Date.UTC(2026, 10, 6, 9, 0, 0);
    let counted = 0;
    for (let i = 0; i < PER_MINUTE + 50; i++) {
      if (underCap("flood.example", at)) counted++;
    }
    expect(counted).toBe(PER_MINUTE);
    // The next minute counts again.
    expect(underCap("flood.example", at + 60_000)).toBe(true);
  });
});
