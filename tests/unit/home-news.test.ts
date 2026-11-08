import { describe, expect, it } from "vitest";
import { yamlNewsShown } from "@/lib/home-news";

// The home page's "New: robotheca.yaml 1.0" line (the owner, 2026-11-08):
// shown through 23 November 2026, Paris time, gone after.

describe("the robotheca.yaml news line", () => {
  it("shows from the announcement through 23 November in Paris", () => {
    expect(yamlNewsShown(new Date("2026-11-09T14:00:00Z"))).toBe(true);
    // 23:59 in Paris on the 23rd is 22:59 UTC.
    expect(yamlNewsShown(new Date("2026-11-23T22:59:00Z"))).toBe(true);
  });

  it("is gone from 24 November, 00:00 in Paris", () => {
    expect(yamlNewsShown(new Date("2026-11-23T23:00:00Z"))).toBe(false);
    expect(yamlNewsShown(new Date("2026-12-01T10:00:00Z"))).toBe(false);
  });
});
