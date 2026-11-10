import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { softwareIndexed } from "@/lib/software/indexed";

// Software and AI model pages no robot on Robotheca links to: noindex and
// out of the sitemap, back by themselves once a robot links to them (the
// owner's OK of 2026-11-09).

const read = (file: string) =>
  readFileSync(path.join(process.cwd(), "src", file), "utf8");

describe("softwareIndexed", () => {
  it("indexes a page once a robot links to it", () => {
    expect(softwareIndexed(0)).toBe(false);
    expect(softwareIndexed(1)).toBe(true);
    expect(softwareIndexed(17)).toBe(true);
  });

  it("is what the page's metadata and the sitemap's list both follow", () => {
    const page = read("app/software/[slug]/page.tsx");
    expect(page).toContain("softwareIndexed(robots.size)");
    expect(page).toMatch(
      /!indexed && \{ robots: \{ index: false, follow: true \} \}/,
    );
    // The sitemap's entries: those a listed robot links to.
    const slugs = read("lib/software/public.ts");
    const loader = slugs.slice(
      slugs.indexOf("export async function getSoftwareSlugs"),
    );
    expect(loader.slice(0, 400)).toContain(
      "robotLinks: { some: { robot: listedRobots() } }",
    );
  });
});
