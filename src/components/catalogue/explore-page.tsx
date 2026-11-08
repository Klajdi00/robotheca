import type { Metadata } from "next";
import { permanentRedirect, redirect } from "next/navigation";
import { getExploreCounts } from "@/lib/data/explore-counts";
import { getRobotSummaries, getRobotSummariesForCopy } from "@/lib/data/robots";
import {
  catalogueHref,
  catalogueMetadata,
  collectionLinks,
  scopeOf,
  typeLinks,
} from "@/lib/robots/collections";
import {
  exploreRobots,
  parseExploreQuery,
  requestHref,
} from "@/lib/robots/explore";
import { Catalogue } from "./catalogue";
import { SuggestOnExplore } from "@/components/scout/suggest-robot";
import { ExploreTabs } from "./explore-tabs";

// Explore (/explore): made at each visit when its address holds filters,
// served from a ready copy when it does not (src/lib/ready-copies.ts). A
// ready copy never calls connection(): `copy` picks the *ForCopy loaders.

type Params = Record<string, string | string[] | undefined>;

const DESCRIPTION =
  "Browse open-source robots by type, level, buildability, budget and license. Every robot shows its licenses and its source on GitHub.";

const summaries = (copy: boolean) =>
  copy ? getRobotSummariesForCopy() : getRobotSummaries();

export async function exploreMetadata(
  params: Params,
  copy = false,
): Promise<Metadata> {
  const query = parseExploreQuery(params);
  const { robots } = await summaries(copy);
  return catalogueMetadata({
    query,
    scope: null,
    title: "Explore robots",
    description: DESCRIPTION,
    total: exploreRobots(robots, query).length,
  });
}

export async function ExplorePage({
  params,
  copy = false,
}: {
  params: Params;
  copy?: boolean;
}) {
  const query = parseExploreQuery(params);
  // Filters that are exactly a category or a collection: its own page
  // (one address per page, e.g. /explore?category=arm → /explore/robot-arms).
  if (scopeOf(query)) permanentRedirect(catalogueHref(query));
  // The form's address, tidied: no empty fields, the usual order.
  const href = catalogueHref(query);
  if (href !== requestHref("/explore", params)) redirect(href);
  const [{ robots, rates }, counts] = await Promise.all([
    summaries(copy),
    getExploreCounts(copy),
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
      {/* Track B: "Suggest a robot" (the owner, 2026-11-08). */}
      <SuggestOnExplore />
    </>
  );
}
