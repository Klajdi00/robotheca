import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BUILD_INTEREST_OPEN,
  buildInterestShown,
  countLine,
  MIN_SHOWN,
  parseInterestChange,
  shownCount,
} from "@/lib/build-interest/rules";

// "I'd build this" (track A, B13): a count shows from three people, so a
// number never points at one person; the switch stays off until the
// owner's yes to the /privacy lines.

afterEach(() => vi.unstubAllEnvs());

describe("the count of people who would build a robot", () => {
  it("shows from three people, never below", () => {
    expect(MIN_SHOWN).toBe(3);
    expect(shownCount(0)).toBeNull();
    expect(shownCount(1)).toBeNull();
    expect(shownCount(2)).toBeNull();
    expect(shownCount(3)).toBe(3);
    expect(countLine(null)).toBeNull();
    expect(countLine(2)).toBeNull();
    expect(countLine(3)).toBe("3 people would build this");
    expect(countLine(1234)).toBe("1,234 people would build this");
  });
});

describe("what the button sends", () => {
  it("is a robot's address and on or off", () => {
    expect(parseInterestChange({ slug: "so-101", on: true })).toEqual({
      slug: "so-101",
      on: true,
    });
    expect(parseInterestChange({ slug: "so-101", on: "yes" })).toBeNull();
    expect(parseInterestChange({ slug: "../admin", on: true })).toBeNull();
    expect(parseInterestChange({ on: true })).toBeNull();
    expect(parseInterestChange(null)).toBeNull();
    expect(parseInterestChange("so-101")).toBeNull();
  });
});

describe("the switch", () => {
  it("is off until the owner's yes to the /privacy lines", () => {
    expect(BUILD_INTEREST_OPEN).toBe(false);
    vi.stubEnv("BUILD_INTEREST_PREVIEW", "");
    expect(buildInterestShown()).toBe(false);
    vi.stubEnv("BUILD_INTEREST_PREVIEW", "1");
    expect(buildInterestShown()).toBe(true);
  });
});
