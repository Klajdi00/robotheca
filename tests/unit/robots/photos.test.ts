import { describe, expect, it } from "vitest";
import { isPhotoPath, photoOf, photoWithheld } from "@/lib/robots/photos";

// A robot's photo (2026-10-11): shown, and re-encoded by Robotheca, only
// under the 3D preview rule (commercial use allowed, no opt-out); otherwise
// a neutral placeholder and a link to GitHub.

const robot = (
  commercialUse: "YES" | "NO" | "UNKNOWN",
  previewOptOut = false,
  images: string[] = ["media/arm.jpg"],
) => ({
  name: "Arm",
  files: { images },
  sourceRepo: "https://github.com/a/arm",
  sourceRef: "a".repeat(40),
  sourceOwner: "a",
  hardwareLicense: "MIT",
  commercialUse,
  previewOptOut,
});

describe("a robot's photo", () => {
  it("is shown when the license allows commercial use", () => {
    expect(photoOf(robot("YES"))?.src).toBe(
      `https://raw.githubusercontent.com/a/arm/${"a".repeat(40)}/media/arm.jpg`,
    );
    expect(photoWithheld(robot("YES"))).toBe(false);
  });

  it("stays on GitHub without a license, non-commercial, or opted out", () => {
    for (const r of [robot("UNKNOWN"), robot("NO"), robot("YES", true)]) {
      expect(photoOf(r)).toBeNull();
      expect(photoWithheld(r)).toBe(true);
    }
  });

  it("is not withheld when there is none", () => {
    expect(photoWithheld(robot("UNKNOWN", false, []))).toBe(false);
    expect(isPhotoPath("logo.svg")).toBe(false);
  });
});
