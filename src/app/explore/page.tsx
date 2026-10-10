import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { Catalogue } from "@/components/catalogue/catalogue";
import { getRobotSummaries } from "@/lib/data/robots";
import {
  catalogueHref,
  catalogueMetadata,
  collectionLinks,
  scopeOf,
  typeLinks,
} from "@/lib/robots/collections";
import { exploreRobots, parseExploreQuery } from "@/lib/robots/explore";

const DESCRIPTION =
  "Browse open-source robots by type, level, buildability, budget and license. Every robot shows its licenses and its source on GitHub.";

export async function generateMetadata({
  searchParams,
}: PageProps<"/explore">): Promise<Metadata> {
  const query = parseExploreQuery(await searchParams);
  const { robots } = await getRobotSummaries();
  return catalogueMetadata({
    query,
    scope: null,
    title: "Explore robots",
    description: DESCRIPTION,
    total: exploreRobots(robots, query).length,
  });
}

export default async function ExplorePage({
  searchParams,
}: PageProps<"/explore">) {
  const query = parseExploreQuery(await searchParams);
  // Filters that are exactly a category or a collection: its own page
  // (one address per page, e.g. /explore?category=arm → /explore/robot-arms).
  if (scopeOf(query)) permanentRedirect(catalogueHref(query));
  const { robots, rates } = await getRobotSummaries();

  return (
    <Catalogue
      robots={robots}
      rates={rates}
      query={query}
      title="Explore robots"
      intro="Open-source robots with their licenses, parts and source files. Every page is pinned to a commit on GitHub."
      more={[...typeLinks(robots), ...collectionLinks(robots)]}
    />
  );
}
