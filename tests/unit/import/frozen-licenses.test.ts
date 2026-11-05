import { describe, expect, it } from "vitest";
import { withFrozenLicenses } from "@/lib/import/frozen-licenses";
import { assignLicenses } from "@/lib/import/licenses";

// The owner, 2026-11-04: six robots keep the licenses their pages show
// until the owner decides, whatever the rule now reads.
describe("frozen licenses", () => {
  // FinsROV at 1bc38e8: the rule now reads the root's MIT for the software.
  const files = [
    { path: "LICENSE", id: "MIT" },
    { path: "Code/Lower_Level_Controller/LICENSE", id: "GPL-3.0-only" },
  ];

  it("keeps the page's reading for a frozen repository", () => {
    const read = assignLicenses(files);
    expect(read.software?.expression).toBe("MIT");
    const kept = withFrozenLicenses(
      "iwin-fins",
      "FinsROV-An-Underwater-Camera-Based-Multi-Robot-Platform",
      read,
    );
    expect(kept.hardware).toEqual({ expression: "MIT", files: ["LICENSE"] });
    expect(kept.software).toEqual({
      expression: "GPL-3.0-only",
      files: ["Code/Lower_Level_Controller/LICENSE"],
    });
    // Its file is the software's, not a folder note.
    expect(kept.folders).toEqual([]);
    expect(kept.files).toEqual(files);
  });

  it("leaves every other repository's reading alone", () => {
    const read = assignLicenses(files);
    expect(withFrozenLicenses("someone", "else", read)).toBe(read);
  });
});
