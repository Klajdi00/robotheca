import type { MetadataRoute } from "next";
import { READY_ROOT } from "@/lib/ready-copies";
import { HOME_COPY_PATH, siteUrl } from "@/lib/site";

// Search engines skip the sign-in page and the project-file pages (already
// "noindex", but about 60% of Googlebot's visits in October 2026), so they
// spend their visits on the robot pages, whose titles say when they have
// CAD or STL files (the owner, 2026-10-24).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // HOME_COPY_PATH and READY_ROOT: the ready copies' own addresses
      // inside the site (src/lib/ready-copies.ts).
      disallow: ["/login", "/robots/*/files", HOME_COPY_PATH, `${READY_ROOT}/`],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
