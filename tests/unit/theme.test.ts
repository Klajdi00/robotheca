import { describe, expect, it } from "vitest";
import { wantedTheme } from "@/components/layout/theme-toggle";

// A first visit follows the device; the visitor's choice wins (the owner,
// 2026-11-06).

describe("wantedTheme", () => {
  it("follows the device when nothing is stored", () => {
    expect(wantedTheme(null, true)).toBe("dark");
    expect(wantedTheme(null, false)).toBe("light");
  });

  it("keeps the visitor's choice whatever the device says", () => {
    expect(wantedTheme("light", true)).toBe("light");
    expect(wantedTheme("dark", false)).toBe("dark");
  });

  it("ignores a stored value it does not know", () => {
    expect(wantedTheme("blue", true)).toBe("dark");
  });
});
