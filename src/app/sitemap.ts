import type { MetadataRoute } from "next";
import { getRobotSlugs, getRobotSummaries } from "@/lib/data/robots";
import { collectionLinks, typeLinks } from "@/lib/robots/collections";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [robots, { robots: summaries }] = await Promise.all([
    getRobotSlugs(),
    getRobotSummaries(),
  ]);
  // Category pages with robots and collections with their minimum of
  // robots (docs/CATALOGUE_REDESIGN.md; origin and guide-language
  // collections from 4, 2026-10-15).
  const lists = [...typeLinks(summaries), ...collectionLinks(summaries)];
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/explore`, changeFrequency: "daily", priority: 0.9 },
    ...lists.map((l) => ({
      url: `${siteUrl}${l.href}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    { url: `${siteUrl}/collections`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteUrl}/parts`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/legal`, changeFrequency: "yearly", priority: 0.2 },
    ...robots.map((r) => ({
      url: `${siteUrl}/robots/${r.slug}`,
      lastModified: r.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
