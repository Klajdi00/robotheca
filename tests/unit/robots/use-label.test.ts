import { describe, expect, it } from "vitest";
import { commercialUseWords } from "@/components/robots/license-notes";

// A creator's own words for commercial use (the owner, 2026-11-11: Otto's
// CC BY-NC-SA hardware, "Requires separate permission from the author").

describe("commercialUseWords", () => {
  it("shows Otto's creator's words instead of Not allowed", () => {
    expect(
      commercialUseWords({
        sourceRepo: "https://github.com/txp666/OttoDIY-docs/",
        commercialUse: "NO",
      }),
    ).toBe("Requires separate permission from the author");
  });

  it("keeps the usual words otherwise", () => {
    expect(
      commercialUseWords({
        sourceRepo: "https://github.com/txp666/ottodiy-docs",
        commercialUse: "UNKNOWN",
      }),
    ).toBe("Unknown");
    expect(
      commercialUseWords({
        sourceRepo: "https://github.com/TheRobotStudio/SO-ARM100",
        commercialUse: "NO",
      }),
    ).toBe("Not allowed");
  });
});
