import { GUIDE_UPDATED as CHEAPEST_HUMANOIDS_UPDATED } from "./cheapest-humanoids";

// The published guides (track C, the brief of 2026-11-09, item 4; "Task 3,
// technical SEO", approved 2026-10-25): what /guides lists and the sitemap
// names. A new guide adds one entry here, newest first. Pure: tested.

export interface PublishedGuide {
  href: string;
  title: string;
  /** One sentence: what the guide holds. */
  description: string;
  /** Its "Last updated" date, YYYY-MM-DD, as the guide states it. */
  updated: string;
}

export const PUBLISHED_GUIDES: PublishedGuide[] = [
  {
    href: "/guides/cheapest-humanoids",
    title: "The cheapest open-source humanoids to build",
    description:
      "Open-source two-legged robots you can build, cheapest first, with each cost quoted from its creator, its license and its buildability.",
    updated: CHEAPEST_HUMANOIDS_UPDATED,
  },
];
