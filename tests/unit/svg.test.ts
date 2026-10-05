import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { classifyTree } from "@/lib/import/classify";
import { isPhotoPath } from "@/lib/robots/photos";

// docs/SECURITY.md §1.4: SVG files from repositories are never served.

describe("SVG", () => {
  it("is never a robot photo", () => {
    for (const path of ["robot.svg", "docs/robot.SVG", "logo.svgz", "a.svg"]) {
      expect(isPhotoPath(path), path).toBe(false);
    }
    for (const path of [
      "robot.jpg",
      "robot.JPEG",
      "a.png",
      "b.webp",
      "c.gif",
    ]) {
      expect(isPhotoPath(path), path).toBe(true);
    }
  });

  it("is never offered as a photo by the import", () => {
    const found = classifyTree(
      new Map([
        ["media/robot.svg", 300_000],
        ["media/robot.png", 300_000],
      ]),
    );
    expect(found.images).toEqual(["media/robot.png"]);
  });

  it("the image optimizer refuses SVG and serves images as attachments under a strict CSP", () => {
    const images = nextConfig.images!;
    expect(images.dangerouslyAllowSVG).toBe(false);
    expect(images.contentDispositionType).toBe("attachment");
    expect(images.contentSecurityPolicy).toContain("script-src 'none'");
    expect(images.contentSecurityPolicy).toContain("sandbox");
  });
});
