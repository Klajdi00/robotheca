import type { Metadata } from "next";
import { permanentRedirect, redirect } from "next/navigation";
import { Catalogue } from "@/components/catalogue/catalogue";
import { ExploreTabs } from "@/components/catalogue/explore-tabs";
import { getExploreCounts } from "@/lib/data/explore-counts";
import { getRobotSummaries } from "@/lib/data/robots";
import {
  catalogueHref,
  catalogueMetadata,
  collectionLinks,
  scopeOf,
  typeLinks,
} from "@/lib/robots/collections";
import { SuggestOnExplore } from "@/components/scout/suggest-robot";
import {
  exploreRobots,
  parseExploreQuery,
  requestHref,
} from "@/lib/robots/explore";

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
  const params = await searchParams;
  const query = parseExploreQuery(params);
  // Filters that are exactly a category or a collection: its own page
  // (one address per page, e.g. /explore?category=arm → /explore/robot-arms).
  if (scopeOf(query)) permanentRedirect(catalogueHref(query));
  // The form's address, tidied: no empty fields, the usual order.
  const href = catalogueHref(query);
  if (href !== requestHref("/explore", params)) redirect(href);
  const [{ robots, rates }, counts] = await Promise.all([
    getRobotSummaries(),
    getExploreCounts(),
  ]);

  return (
    <>
      <Catalogue
        tabs={<ExploreTabs current="ROBOTS" counts={counts} />}
        robots={robots}
        rates={rates}
        query={query}
        title="Explore robots"
        intro="Open-source robots with their licenses, parts and source files. Every page is pinned to a commit on GitHub."
        more={[...typeLinks(robots), ...collectionLinks(robots)]}
      />
      <SuggestOnExplore />
    </>
  );
}
