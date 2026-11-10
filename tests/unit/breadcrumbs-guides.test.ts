import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { breadcrumbList } from "@/components/layout/breadcrumb-data";
import { PUBLISHED_GUIDES } from "@/lib/guides/published";
import { siteUrl } from "@/lib/site";

// Breadcrumbs for search engines and the /guides index (track C, the brief
// of 2026-11-09, item 4).

const src = (file: string) =>
  readFileSync(path.join(process.cwd(), "src", file), "utf8");

describe("breadcrumbList", () => {
  it("lists the trail in order, with full addresses", () => {
    expect(
      breadcrumbList([
        { name: "Robots", href: "/explore" },
        { name: "Robot arms", href: "/explore/robot-arms" },
        { name: "SO-101", href: "/robots/so-101" },
      ]),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Robots",
          item: `${siteUrl}/explore`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Robot arms",
          item: `${siteUrl}/explore/robot-arms`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "SO-101",
          item: `${siteUrl}/robots/so-101`,
        },
      ],
    });
  });

  it("sits beside the visible trail on the robot and software pages", () => {
    for (const page of [
      "app/robots/[slug]/page.tsx",
      "app/software/[slug]/page.tsx",
    ]) {
      const text = src(page);
      const data = text.indexOf("<BreadcrumbData");
      const nav = text.indexOf('<nav aria-label="Breadcrumb"');
      expect(data).toBeGreaterThan(-1);
      expect(nav - data).toBeGreaterThan(0);
      expect(nav - data).toBeLessThan(800);
    }
  });
});

describe("PUBLISHED_GUIDES", () => {
  it("each has its page, a title, a sentence and a date", () => {
    expect(PUBLISHED_GUIDES.length).toBeGreaterThan(0);
    for (const guide of PUBLISHED_GUIDES) {
      expect(guide.href).toMatch(/^\/guides\/[a-z0-9-]+$/);
      expect(
        existsSync(path.join(process.cwd(), "src/app", guide.href, "page.tsx")),
      ).toBe(true);
      expect(guide.title.length).toBeGreaterThan(10);
      expect(guide.description).toMatch(/\.$/);
      expect(guide.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("the guide's own title is the one listed", () => {
    const page = src("app/guides/cheapest-humanoids/page.tsx");
    expect(page).toContain(`title: "${PUBLISHED_GUIDES[0].title}"`);
  });
});
