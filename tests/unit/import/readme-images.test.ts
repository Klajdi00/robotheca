import { describe, expect, it } from "vitest";
import { isBadge } from "@/components/robots/files/markdown";
import { readmeImages } from "@/lib/import/readme-images";

// Phase 7 trial: ElectronBot's photo was a Unity texture; its README shows
// the robot. Pictures the README shows come first.

const KB = 1024;
const tree = new Map<string, number>([
  ["5.Docs/Images/robot1.jpg", 800 * KB],
  ["5.Docs/Images/robot8.jpg", 400 * KB],
  ["docs/media/arm.png", 300 * KB],
  ["docs/media/icon.png", 2 * KB],
  ["docs/media/logo.svg", 30 * KB],
  ["3.Software/Unity/Assets/canvas_background.png", 860 * KB],
]);
const repo = { owner: "peng-zhihui", name: "ElectronBot" };

describe("pictures the README shows", () => {
  it("in README order, from Markdown and HTML, inside the repository", () => {
    const readme = [
      '<img src="https://img.shields.io/github/stars/x/y" alt="Stars Badge"/>',
      "![](/5.Docs/Images/robot1.jpg)",
      '<img src="https://github.com/peng-zhihui/ElectronBot/blob/main/docs/media/arm.png?raw=true" width=400>',
      "![](5.Docs/Images/robot8.jpg) ![again](5.Docs/Images/robot1.jpg)",
      "![icon](docs/media/icon.png) ![logo](docs/media/logo.svg)",
      "![other repo](https://raw.githubusercontent.com/someone/else/main/a.jpg)",
    ].join("\n");
    expect(readmeImages(readme, "README.md", tree, repo)).toEqual([
      "5.Docs/Images/robot1.jpg",
      "docs/media/arm.png",
      "5.Docs/Images/robot8.jpg",
    ]);
  });

  it("relative to the README's folder", () => {
    expect(
      readmeImages("![arm](media/arm.png)", "docs/README.md", tree, repo),
    ).toEqual(["docs/media/arm.png"]);
  });
});

describe("badges", () => {
  it.each([
    ["https://img.shields.io/github/stars/a/b", "Stars", true],
    ["http://hits.dwyl.com/a/b.svg", "Hits", true],
    ["https://example.com/x.png", "License Badge", true],
    // Seen in the trial: an Actions badge and a star chart.
    [
      "https://github.com/espressif/esp-drone/actions/workflows/build_project.yml/badge.svg",
      "Build project",
      true,
    ],
    [
      "https://raw.githubusercontent.com/a/b/star-history/star-history.svg",
      "Star History Chart",
      true,
    ],
    ["https://example.com/robot.jpg", "The robot", false],
    ["docs/badge.png", "a", false],
  ])("%s", (url, alt, badge) => {
    expect(isBadge(url, alt)).toBe(badge);
  });
});
