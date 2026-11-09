import Link from "next/link";
import { Container } from "@/components/layout/section";
import { RateNote } from "@/components/robots/rate-note";
import { RobotCard } from "@/components/robots/robot-card";
import { RobotListItem, TableHead } from "@/components/robots/robot-list-item";
import { Icon } from "@/components/ui/icon";
import type { EurRates } from "@/lib/money/ecb";
import { type PartHit, partHitText } from "@/lib/parts/line-search";
import { catalogueHref, type ScopeLink } from "@/lib/robots/collections";
import {
  activeFilters,
  exploreRobots,
  isFiltered,
  paginate,
  type ExploreQuery,
  type RobotSummary,
} from "@/lib/robots/explore";
import { CatalogueFilters, FILTERS_PANEL } from "./catalogue-filters";
import { Pagination } from "./pagination";
import { PhoneFiltersBar } from "./phone-filters-bar";
import { ScopeLinks } from "./scope-links";
import { CatalogueToolbar } from "./toolbar";

// The catalogue layout shared by Explore, category pages and collections
// (docs/CATALOGUE_REDESIGN.md; the redesign of 2026-10-28,
// docs/design/Robotheca Explore.dc.html): the page head with the tabs, the
// filters column (search first), then the count, sorting and view, the
// filters in use, one page of robots, numbered pages, and the exchange
// rate's date.

/** Cards shown before any scrolling: their photos load first. */
const EAGER = 4;

export interface Crumb {
  href: string;
  label: string;
}

const outlineButton =
  "mt-3 inline-flex h-11 items-center rounded-button border-2 border-text-dark px-4 text-[14px] font-bold hover:bg-panel-2";

export function Catalogue({
  robots,
  rates,
  query,
  title,
  intro,
  crumbs = [],
  narrow = [],
  more = [],
  emptyMessage,
  tabs,
  partHits,
  alsoInParts,
}: {
  /** A parts search's hits (findPartHits), by slug: the filter and the
   * line each card shows. */
  partHits?: ReadonlyMap<string, PartHit>;
  /** Under a search: how many robots name it in their parts list. */
  alsoInParts?: { count: number; href: string } | null;
  /** Explore's Robots | Software | AI models tabs, on /explore. */
  tabs?: React.ReactNode;
  /** Every public robot (for the counts). */
  robots: RobotSummary[];
  rates: EurRates | null;
  query: ExploreQuery;
  title: string;
  intro: string;
  /** The pages above this one (breadcrumb). */
  crumbs?: Crumb[];
  /** Quick links that narrow this page down. */
  narrow?: ScopeLink[];
  /** Other categories and collections, at the bottom. */
  more?: ScopeLink[];
  /** A category or collection without robots yet (instead of "No robot
   * matches these filters"). */
  emptyMessage?: string;
}) {
  const results = exploreRobots(robots, query, partHits);
  const partLine = (slug: string) => {
    const hit = query.part ? partHits?.get(slug) : undefined;
    return hit ? partHitText(hit) : undefined;
  };
  const page = paginate(results, query.page);
  const filtered = isFiltered(query);
  const active = activeFilters(query, catalogueHref);
  const rateDate = rates?.date ?? null;
  const pageHref = (n: number) => catalogueHref({ ...query, page: n });
  // Links navigate without reloading: a new address remounts the form and
  // the toolbar, so no field keeps a value from the previous one (and the
  // sort menu closes).
  const here = catalogueHref(query);

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      {page.page > 1 && page.page <= page.pages && (
        <link rel="prev" href={pageHref(page.page - 1)} />
      )}
      {page.page < page.pages && (
        <link rel="next" href={pageHref(page.page + 1)} />
      )}

      <PageHead title={title} intro={intro} crumbs={crumbs}>
        {tabs}
        <ScopeLinks
          links={narrow}
          label="Narrow down"
          scroll
          className="mt-3"
        />
      </PageHead>

      <Container className="pt-5">
        <div className="grid items-start gap-x-[clamp(28px,3vw,44px)] gap-y-5 lg:grid-cols-[232px_minmax(0,1fr)]">
          <CatalogueFilters
            key={here}
            robots={robots}
            rates={rates}
            query={query}
            filtered={filtered}
          />

          <section aria-labelledby="results-title" className="min-w-0">
            <PhoneFiltersBar
              panel={FILTERS_PANEL}
              activeCount={active.length}
            />
            <CatalogueToolbar
              key={here}
              query={query}
              total={page.total}
              all={robots.length}
              filtered={filtered}
            />

            {active.length > 0 && (
              <ul aria-label="Filters on" className="mt-3 flex flex-wrap gap-2">
                {active.map((f) => (
                  <li key={f.href}>
                    <Link
                      href={f.href}
                      className="inline-flex min-h-11 items-center gap-2 rounded-button border border-border-light bg-card-light px-3 text-[14px] font-semibold hover:border-text-dark"
                    >
                      {f.label}
                      <Icon name="close" className="size-4 text-muted-dark" />
                      <span className="sr-only">: remove this filter</span>
                    </Link>
                  </li>
                ))}
                {active.length > 1 && (
                  <li>
                    <Link
                      href="/explore"
                      className="inline-flex min-h-11 items-center px-2 text-[14px] font-bold underline underline-offset-4"
                    >
                      Clear all
                    </Link>
                  </li>
                )}
              </ul>
            )}

            {alsoInParts && alsoInParts.count > 0 && (
              <p className="mt-3 flex flex-wrap items-center gap-x-2 border-l-2 border-link-light pl-3 text-[15px]">
                <span>
                  “{query.q}” is in the parts lists of{" "}
                  {alsoInParts.count === 1
                    ? "1 robot"
                    : `${alsoInParts.count} robots`}
                  .
                </span>
                <Link
                  href={alsoInParts.href}
                  className="inline-flex min-h-11 items-center font-bold text-link-light underline underline-offset-4"
                >
                  Show {alsoInParts.count === 1 ? "it" : "them"}
                </Link>
              </p>
            )}

            {page.items.length > 0 ? (
              query.view === "list" ? (
                <div className="mt-1">
                  <TableHead />
                  <ul>
                    {page.items.map((robot, i) => (
                      <li key={robot.slug}>
                        <RobotListItem
                          robot={robot}
                          rateDate={rateDate}
                          eager={i < EAGER}
                          partLine={partLine(robot.slug)}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                // Two columns on phones: half the scrolling.
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
                  {page.items.map((robot, i) => (
                    <li key={robot.slug} className="flex">
                      <RobotCard
                        robot={robot}
                        rateDate={rateDate}
                        eager={i < EAGER}
                        partLine={partLine(robot.slug)}
                      />
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <div className="mt-5 flex flex-col items-start gap-1 border-b border-border-light pb-8">
                <p className="text-[18px] font-bold">
                  {robots.length === 0
                    ? "No robots are published yet."
                    : page.total === 0
                      ? (emptyMessage ?? "No robot matches these filters.")
                      : `There is no page ${page.page}: these robots fit on ${page.pages} ${page.pages === 1 ? "page" : "pages"}.`}
                </p>
                {page.total > 0 ? (
                  <Link href={pageHref(1)} className={outlineButton}>
                    Go to the first page
                  </Link>
                ) : (
                  filtered && (
                    <>
                      {!emptyMessage && (
                        <p className="text-[15px] text-muted-dark">
                          Try a wider cost or a lower buildability.
                        </p>
                      )}
                      <Link href="/explore" className={outlineButton}>
                        {emptyMessage ? "See every robot" : "Clear filters"}
                      </Link>
                    </>
                  )
                )}
              </div>
            )}

            <Pagination page={page.page} pages={page.pages} href={pageHref} />
            {page.items.length > 0 && page.pages > 1 && (
              <p className="mt-3 text-center text-[13px] text-muted-dark">
                Robots {page.from}–{page.to} of {page.total}
              </p>
            )}
          </section>
        </div>

        {more.length > 0 && (
          <section aria-labelledby="more-title" className="mt-14">
            <h2
              id="more-title"
              className="border-b-2 border-text-dark pb-2.5 text-[clamp(20px,1.8vw,24px)] font-extrabold tracking-[-0.02em]"
            >
              More to explore
            </h2>
            <ScopeLinks
              links={more}
              label="Types and collections"
              className="mt-4"
            />
          </section>
        )}

        <RateNote rateDate={rateDate} className="mt-12" />
      </Container>
    </div>
  );
}

/** The page head of catalogue pages: breadcrumb, title and intro. */
export function PageHead({
  title,
  intro,
  crumbs = [],
  children,
}: {
  title: string;
  intro: string;
  crumbs?: Crumb[];
  children?: React.ReactNode;
}) {
  return (
    <div className="bg-bg text-text">
      <Container className="pt-[clamp(20px,2.4vw,32px)]">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-1">
            <ol className="flex flex-wrap items-center gap-x-2 text-[14px] font-medium text-muted">
              {crumbs.map((c) => (
                <li key={c.href} className="flex items-center gap-2">
                  <Link
                    href={c.href}
                    className="inline-flex min-h-11 items-center underline-offset-4 hover:text-text hover:underline"
                  >
                    {c.label}
                  </Link>
                  <span aria-hidden="true">/</span>
                </li>
              ))}
              <li aria-current="page" className="text-text">
                {title}
              </li>
            </ol>
          </nav>
        )}
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h1 className="text-[clamp(26px,2.4vw,32px)] leading-[1.15] font-extrabold tracking-[-0.025em]">
            {title}
          </h1>
          <p className="max-w-[640px] text-[15px] leading-normal text-muted">
            {intro}
          </p>
        </div>
        {children}
      </Container>
    </div>
  );
}
