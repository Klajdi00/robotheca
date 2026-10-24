import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Search engines skip the sign-in page and the project-file pages (already
// "noindex", but about 60% of Googlebot's visits in October 2026), so they
// spend their visits on the robot pages, whose titles say when they have
// CAD or STL files (the owner, 2026-10-24).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/login", "/robots/*/files"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
