import type { MetadataRoute } from "next";
import { getRobotSlugs, getRobotSummaries } from "@/lib/data/robots";
import { PUBLISHED_GUIDES } from "@/lib/guides/published";
import { moonshotsShown } from "@/lib/moonshots";
import { collectionLinks, typeLinks } from "@/lib/robots/collections";
import { getSoftwareSlugs } from "@/lib/software/public";
import { simReadyShown } from "@/lib/simulate/sim-ready";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [robots, { robots: summaries }, software] = await Promise.all([
    getRobotSlugs(),
    getRobotSummaries(),
    getSoftwareSlugs(),
  ]);
  // Category pages with robots and collections with their minimum of
  // robots (docs/CATALOGUE_REDESIGN.md; origin and guide-language
  // collections from 4, 2026-10-15).
  const lists = [...typeLinks(summaries), ...collectionLinks(summaries)];
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/explore`, changeFrequency: "daily", priority: 0.9 },
    // "Start here": robots, software and AI models explained (2026-10-17).
    { url: `${siteUrl}/start`, changeFrequency: "monthly", priority: 0.6 },
    // "How we score" (2026-10-21).
    { url: `${siteUrl}/score`, changeFrequency: "monthly", priority: 0.5 },
    // The robotheca.yaml guide (queue item 22.14, 2026-11-04; at
    // /robot-yaml until 2026-11-08) and its checker (BUILD_PLAN item 2).
    {
      url: `${siteUrl}/robotheca-yaml`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteUrl}/robotheca-yaml/check`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    // The 1.0 specification (the owner's approval of 2026-11-08).
    {
      url: `${siteUrl}/robotheca-yaml/spec`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    { url: `${siteUrl}/numbers`, changeFrequency: "weekly", priority: 0.4 },
    // Every addition by week, with its RSS feed (item 4a, 2026-11-06).
    { url: `${siteUrl}/whats-new`, changeFrequency: "daily", priority: 0.5 },
    // Rankings (track A, B13): "Most wanted to build" and "New this month".
    { url: `${siteUrl}/rankings`, changeFrequency: "daily", priority: 0.4 },
    // Mentions and the press kit (item 4b, 2026-11-06).
    { url: `${siteUrl}/press`, changeFrequency: "weekly", priority: 0.4 },
    // About, with "Mentioned in" (queue item 22.26.7, 2026-11-04).
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.4 },
    // The guides and their index (2026-10-21; /guides, 2026-11-09).
    { url: `${siteUrl}/guides`, changeFrequency: "monthly", priority: 0.5 },
    ...PUBLISHED_GUIDES.map((guide) => ({
      url: `${siteUrl}${guide.href}`,
      lastModified: new Date(`${guide.updated}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    // A news page (the owner, 2026-10-21).
    {
      url: `${siteUrl}/news/phonebot`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    ...lists.map((l) => ({
      url: `${siteUrl}${l.href}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    { url: `${siteUrl}/collections`, changeFrequency: "weekly", priority: 0.6 },
    // Moonshots (the owner, 2026-11-09), while the collection is shown.
    ...(moonshotsShown()
      ? [
          {
            url: `${siteUrl}/collections/moonshots`,
            changeFrequency: "weekly" as const,
            priority: 0.6,
          },
        ]
      : []),
    { url: `${siteUrl}/parts`, changeFrequency: "weekly", priority: 0.6 },
    // The software catalogue (Phase 10). Its entries below: only those a
    // robot on Robotheca links to (getSoftwareSlugs, 2026-11-09).
    {
      url: `${siteUrl}/software`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    },
    {
      url: `${siteUrl}/ai-models`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    },
    ...software.map((s) => ({
      url: `${siteUrl}/software/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/legal`, changeFrequency: "yearly", priority: 0.2 },
    ...robots.map((r) => ({
      url: `${siteUrl}/robots/${r.slug}`,
      lastModified: r.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...(simReadyShown()
      ? [
          {
            url: `${siteUrl}/sim-ready`,
            changeFrequency: "monthly" as const,
            priority: 0.4,
          },
        ]
      : []),
  ];
}
