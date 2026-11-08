import { describe, expect, it } from "vitest";
import { walksOnLegs } from "@/lib/robots/legged";

describe("walksOnLegs", () => {
  it("is true for robots on legs only", () => {
    expect(walksOnLegs("humanoid")).toBe(true);
    expect(walksOnLegs("quadruped")).toBe(true);
    expect(walksOnLegs("hexapod")).toBe(true);
    // Try it's "Walking and balancing…" note is not for these (BUILD_PLAN 4).
    for (const c of ["rover", "self_driving_scale", "arm", "drone", "home"]) {
      expect(walksOnLegs(c)).toBe(false);
    }
    expect(walksOnLegs("other")).toBe(false);
    expect(walksOnLegs(null)).toBe(false);
    expect(walksOnLegs(undefined)).toBe(false);
  });
});
