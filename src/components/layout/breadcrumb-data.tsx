import { siteUrl } from "@/lib/site";

// Breadcrumbs for search engines (BreadcrumbList, schema.org): the same
// trail as the page's visible breadcrumb ("Robots › Robot arms › SO-101"),
// never more (track C, the brief of 2026-11-09, item 4; "Task 3, technical
// SEO", approved 2026-10-25). Placed with one line beside the visible
// trail; renders nothing a visitor sees.

export interface Crumb {
  name: string;
  /** The page's path ("/explore"); the current page's own is its path too. */
  href: string;
}

/** The structured data for a trail, the current page last. */
export function breadcrumbList(trail: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: new URL(crumb.href, siteUrl).toString(),
    })),
  };
}

export function BreadcrumbData({ trail }: { trail: Crumb[] }) {
  return (
    <script
      type="application/ld+json"
      // "<" escaped, as Next.js recommends (and as the home page does).
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(breadcrumbList(trail)).replace(/</g, "\\u003c"),
      }}
    />
  );
}
