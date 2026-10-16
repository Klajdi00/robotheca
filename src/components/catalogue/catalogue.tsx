import Link from "next/link";
import { Container } from "@/components/layout/section";
import { RobotCard } from "@/components/robots/robot-card";
import { RobotListItem } from "@/components/robots/robot-list-item";
import { Icon } from "@/components/ui/icon";
import type { EurRates } from "@/lib/money/ecb";
import { catalogueHref, type ScopeLink } from "@/lib/robots/collections";
import {
  activeFilters,
  exploreRobots,
  isFiltered,
  paginate,
  type ExploreQuery,
  type RobotSummary,
  type Sort,
} from "@/lib/robots/explore";
import { CatalogueFilters } from "./catalogue-filters";
import { Pagination } from "./pagination";
import { ScopeLinks } from "./scope-links";
import { CatalogueToolbar } from "./toolbar";

// The catalogue layout shared by Explore, category pages and collections
// (docs/CATALOGUE_REDESIGN.md): a dark page head, the filters column, then
// search, sorting, view, the count, the filters in use, one page of robots
// and numbered pages.

const SORT_NOTES: Record<Sort, string> = {
  buildability: "Ready to build first, then by buildability",
  newest: "newest first",
  name: "by name",
  "cost-asc": "cheapest first",
  "cost-desc": "most expensive first",
};

/** Cards shown before any scrolling: their photos load first. */
const EAGER = 4;

export interface Crumb {
  href: string;
  label: string;
}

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
}: {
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
  const results = exploreRobots(robots, query);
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
          tone="dark"
          scroll
          className="mt-2"
        />
      </PageHead>

      <Container className="py-6 lg:py-8">
        <div className="grid items-start gap-x-8 gap-y-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <CatalogueFilters
            key={here}
            robots={robots}
            rates={rates}
            query={query}
            filtered={filtered}
          />

          <section aria-labelledby="results-title" className="min-w-0">
            <CatalogueToolbar
              key={here}
              query={query}
              activeCount={active.length}
            />

            <div aria-live="polite" className="mt-4">
              <h2
                id="results-title"
                className="text-[17px] font-extrabold sm:text-[18px]"
              >
                {page.total} {page.total === 1 ? "robot" : "robots"}
                {filtered && page.total !== robots.length && (
                  <span className="font-normal text-muted-dark">
                    {" "}
                    of {robots.length}
                  </span>
                )}
              </h2>
              {page.total > 0 && (
                <p className="mt-0.5 font-mono text-[12px] text-muted-dark">
                  Page {page.page} of {page.pages} · {SORT_NOTES[query.sort]}
                </p>
              )}
            </div>

            {active.length > 0 && (
              <ul aria-label="Filters on" className="mt-3 flex flex-wrap gap-2">
                {active.map((f) => (
                  <li key={f.href}>
                    <Link
                      href={f.href}
                      className="inline-flex min-h-11 items-center gap-2 rounded-chip border border-border-light bg-card-light px-3 text-[14px] font-semibold hover:border-accent hover:glow-accent motion-safe:transition-[border-color,box-shadow]"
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
                      className="inline-flex min-h-11 items-center px-2 text-[14px] font-semibold text-link-light underline underline-offset-4"
                    >
                      Clear all
                    </Link>
                  </li>
                )}
              </ul>
            )}

            {page.items.length > 0 ? (
              query.view === "list" ? (
                <ul className="mt-4 divide-y divide-border-light overflow-hidden rounded-card border border-border-light bg-card-light">
                  {page.items.map((robot, i) => (
                    <li key={robot.slug}>
                      <RobotListItem
                        robot={robot}
                        rateDate={rateDate}
                        eager={i < EAGER}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                // Two columns on phones: half the scrolling.
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] sm:gap-4">
                  {page.items.map((robot, i) => (
                    <li key={robot.slug} className="flex">
                      <RobotCard
                        robot={robot}
                        rateDate={rateDate}
                        eager={i < EAGER}
                      />
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <div className="mt-4 flex flex-col items-start gap-3 rounded-card border border-dashed border-muted-dark/40 p-6 text-muted-dark">
                <p className="text-[15px]">
                  {robots.length === 0
                    ? "No robots are published yet."
                    : page.total === 0
                      ? (emptyMessage ?? "No robot matches these filters.")
                      : `There is no page ${page.page}: these robots fit on ${page.pages} ${page.pages === 1 ? "page" : "pages"}.`}
                </p>
                {page.total > 0 ? (
                  <Link
                    href={pageHref(1)}
                    className="inline-flex min-h-11 items-center font-semibold text-link-light underline underline-offset-4"
                  >
                    Go to the first page
                  </Link>
                ) : (
                  filtered && (
                    <Link
                      href="/explore"
                      className="inline-flex min-h-11 items-center font-semibold text-link-light underline underline-offset-4"
                    >
                      {emptyMessage ? "See every robot" : "Clear filters"}
                    </Link>
                  )
                )}
              </div>
            )}

            <Pagination page={page.page} pages={page.pages} href={pageHref} />
            {page.items.length > 0 && page.pages > 1 && (
              <p className="mt-3 text-center font-mono text-[12px] text-muted-dark">
                Robots {page.from}–{page.to} of {page.total}
              </p>
            )}
          </section>
        </div>

        {more.length > 0 && (
          <section
            aria-labelledby="more-title"
            className="mt-12 rounded-panel border border-border-light bg-card-light p-5 sm:p-6"
          >
            <h2 id="more-title" className="text-[20px] font-extrabold">
              More to explore
            </h2>
            <ScopeLinks
              links={more}
              label="Types and collections"
              className="mt-3"
            />
          </section>
        )}
      </Container>
    </div>
  );
}

/** The dark page head of catalogue pages, on a blueprint grid. */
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
    <div className="relative isolate overflow-hidden border-b border-border bg-bg text-text">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 blueprint [mask-image:linear-gradient(to_bottom,black,transparent_95%)] opacity-70"
      />
      <Container className="flex flex-col gap-3 py-8 sm:py-10">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 font-mono text-[13px] text-muted">
              {crumbs.map((c) => (
                <li key={c.href} className="flex items-center gap-2">
                  <Link
                    href={c.href}
                    className="inline-flex min-h-11 items-center text-text-2 underline-offset-4 hover:text-text hover:underline"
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
        <h1 className="text-[32px] leading-tight font-extrabold tracking-[-0.01em] sm:text-[42px]">
          {title}
        </h1>
        <p className="max-w-[68ch] text-[16px] leading-relaxed text-text-2 sm:text-[17px]">
          {intro}
        </p>
        {children}
      </Container>
    </div>
  );
}
