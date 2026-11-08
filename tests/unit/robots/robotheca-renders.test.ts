import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { hasBuildPhoto, photoOf } from "@/lib/robots/photos";
import {
  noDerivatives,
  ROBOTHECA_RENDERS,
} from "@/lib/robots/robotheca-renders";

const publicDir = path.join(import.meta.dirname, "../../../public");

// A render Robotheca made from the creator's CAD files, where a photo goes
// when there is none it may show (the owner, 2026-11-08: YUBI, the glove
// and the gripper, "3D render by Robotheca from Toyota's CAD files").

const yubi = (
  over: Partial<{
    commercialUse: "YES" | "NO" | "UNKNOWN";
    hardwareLicense: string;
    images: string[];
  }> = {},
) => ({
  name: "YUBI",
  files: { images: over.images ?? [] },
  sourceRepo: "https://github.com/Toyota/yubi-hw",
  sourceRef: "dd8bd13d2fd8e5003057243576f88be333d95fc5",
  sourceOwner: "Toyota",
  hardwareLicense: over.hardwareLicense ?? "CERN-OHL-W-2.0",
  commercialUse: over.commercialUse ?? ("YES" as const),
  previewOptOut: false,
});

describe("a render by Robotheca", () => {
  it("stands in for a missing photo, labelled, with its caption and files", () => {
    const photo = photoOf(yubi())!;
    expect(photo.src).toBe("/renders/yubi.jpg");
    expect(photo.render).toBe(true);
    expect(photo.alt).toMatch(/3D render/);
    expect(photo.byRobotheca).toEqual({
      caption: "by Robotheca from Toyota's CAD files (CERN-OHL-W-2.0)",
      linkText: "CAD files",
      sourceUrl:
        "https://github.com/Toyota/yubi-hw/tree/dd8bd13d2fd8e5003057243576f88be333d95fc5/STEP",
    });
  });

  it("never replaces the creator's own photo, and is no proof it was built", () => {
    expect(photoOf(yubi({ images: ["media/built.jpg"] }))?.byRobotheca).toBe(
      undefined,
    );
    expect(hasBuildPhoto(yubi())).toBe(false);
  });

  it("each has its image, a caption naming its source, and pinned files", () => {
    for (const r of ROBOTHECA_RENDERS) {
      expect(existsSync(path.join(publicDir, r.src)), r.src).toBe(true);
      expect(r.caption).toMatch(/^by Robotheca from .+ \([A-Z][\w.+-]+\)$/);
      expect(r.sourceUrl).toMatch(
        new RegExp(`^${r.repo}/tree/[0-9a-f]{40}(/|$)`, "i"),
      );
    }
  });

  it("is not shown under a non-commercial or no-derivatives licence", () => {
    expect(photoOf(yubi({ commercialUse: "NO" }))).toBeNull();
    expect(photoOf(yubi({ hardwareLicense: "CC-BY-ND-4.0" }))).toBeNull();
    expect(noDerivatives("CC-BY-NC-ND-4.0")).toBe(true);
    expect(noDerivatives("CERN-OHL-W-2.0")).toBe(false);
  });
});
