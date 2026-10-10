import type { Metadata } from "next";
import { permanentRedirect, redirect } from "next/navigation";
import { getRobotSummaries } from "@/lib/data/robots";
import {
  catalogueHref,
  catalogueMetadata,
  collectionLinks,
  narrowLinks,
  scopeQuery,
  typeLinks,
  type Scope,
} from "@/lib/robots/collections";
import {
  exploreRobots,
  filterKey,
  parseExploreQuery,
  requestHref,
  type ExploreQuery,
} from "@/lib/robots/explore";
import { Catalogue, type Crumb } from "./catalogue";

// A category page (/explore/<type>) or a collection (/collections/<name>):
// the catalogue with the page's filters set. Only sort, view and page are
// read from the address; anything more is Explore's (redirected there).

type Params = Record<string, string | string[] | undefined>;

function scopedQuery(scope: Scope, params: Params): ExploreQuery {
  return { ...parseExploreQuery(params), ...scope.filters };
}

const plural = (n: number) => `${n} ${n === 1 ? "robot" : "robots"}`;

function intro(scope: Scope, count: number) {
  return count === 0
    ? `${scope.description} None on Robotheca yet.`
    : `${scope.description} ${plural(count)} on Robotheca, each with its licenses and its source on GitHub.`;
}

export async function scopeMetadata(
  scope: Scope,
  params: Params,
): Promise<Metadata> {
  const query = scopedQuery(scope, params);
  const { robots } = await getRobotSummaries();
  const total = exploreRobots(robots, query).length;
  return catalogueMetadata({
    query,
    scope,
    title: scope.title,
    description: intro(scope, total),
    total,
  });
}

export async function ScopePage({
  scope,
  params,
  crumbs,
}: {
  scope: Scope;
  params: Params;
  crumbs: Crumb[];
}) {
  const query = scopedQuery(scope, params);
  if (filterKey(query) !== filterKey(scopeQuery(scope))) {
    permanentRedirect(catalogueHref(query));
  }
  // Only sort, view and page, defaults left out.
  const href = catalogueHref(query);
  if (href !== requestHref(scope.path, params)) redirect(href);
  const { robots, rates } = await getRobotSummaries();
  const total = exploreRobots(robots, query).length;
  const more = [...typeLinks(robots), ...collectionLinks(robots)].filter(
    (l) => l.href !== scope.path,
  );

  return (
    <Catalogue
      robots={robots}
      rates={rates}
      query={query}
      title={scope.title}
      intro={intro(scope, total)}
      crumbs={crumbs}
      narrow={narrowLinks(robots, scopeQuery(scope))}
      more={more}
      emptyMessage="No robot is listed here yet."
    />
  );
}
