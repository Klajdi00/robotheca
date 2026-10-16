import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { SoftwareKind } from "@/generated/prisma/client";
import { PageHead } from "@/components/catalogue/catalogue";
import { Pagination } from "@/components/catalogue/pagination";
import { Container } from "@/components/layout/section";
import { Icon } from "@/components/ui/icon";
import { paginate, requestHref } from "@/lib/robots/explore";
import {
  activeSoftwareFilters,
  filterSoftware,
  getPublishedSoftware,
  isSoftwareFiltered,
  KIND_IN_SENTENCE,
  KIND_PATHS,
  KIND_TITLES,
  parseSoftwareQuery,
  SOFTWARE_SORTS,
  type SoftwareQuery,
  type SoftwareSort,
  softwareHref,
  softwareListMetadata,
  SORT_NOTES,
} from "@/lib/software/public";
import { KindTabs } from "./kind-tabs";
import { SoftwareCard } from "./software-card";
import {
  SOFTWARE_FILTERS_FORM,
  SOFTWARE_FILTERS_PANEL,
  SoftwareFilters,
} from "./software-filters";

// /software and /ai-models (Phase 10, step 8; docs/SOFTWARE_PLAN.md
// "Pages"): one catalogue with two tabs, laid out like Explore: a dark page
// head with the tabs, the filters column, search and sort, the count, the
// filters in use, 24 cards a page and numbered pages. Published entries
// only. A software page never shows a buy or affiliate action.

type Params = Record<string, string | string[] | undefined>;

const INTROS: Record<SoftwareKind, string> = {
  SOFTWARE:
    "Open software that robots run on, with the license read from each project's license file, whether it is still maintained, and the robots on Robotheca that use it. A reference, not a download site: every entry links to its source.",
  AI_MODEL:
    "Open AI models for robots, with the license of their code and of their weights, whether commercial use is allowed, and the robots on Robotheca that can run them. Every entry links to its source.",
};

const NOUNS: Record<SoftwareKind, [string, string]> = {
  SOFTWARE: ["project", "projects"],
  AI_MODEL: ["AI model", "AI models"],
};

const noun = (kind: SoftwareKind, n: number) => NOUNS[kind][n === 1 ? 0 : 1];

const OTHER: Record<SoftwareKind, SoftwareKind> = {
  SOFTWARE: "AI_MODEL",
  AI_MODEL: "SOFTWARE",
};

const textLink =
  "inline-flex min-h-11 items-center font-semibold text-link-light underline underline-offset-4";

/** The tab's metadata: filtered pages are not indexed. */
export async function softwareCatalogueMetadata(
  kind: SoftwareKind,
  params: Params,
): Promise<Metadata> {
  const query = parseSoftwareQuery(params);
  const entries = await getPublishedSoftware();
  return softwareListMetadata(
    kind,
    query,
    filterSoftware(entries, kind, query).length,
  );
}

export async function SoftwareCatalogue({
  kind,
  params,
}: {
  kind: SoftwareKind;
  params: Params;
}) {
  const query = parseSoftwareQuery(params);
  // The form's address, tidied: no empty fields, the usual order.
  const here = softwareHref(kind, query);
  if (here !== requestHref(KIND_PATHS[kind], params)) redirect(here);

  const all = await getPublishedSoftware();
  const entries = all.filter((e) => e.kind === kind);
  const counts: Record<SoftwareKind, number> = {
    SOFTWARE: all.filter((e) => e.kind === "SOFTWARE").length,
    AI_MODEL: all.filter((e) => e.kind === "AI_MODEL").length,
  };
  const results = filterSoftware(all, kind, query);
  const page = paginate(results, query.page);
  const filtered = isSoftwareFiltered(query);
  const active = activeSoftwareFilters(kind, query);
  const pageHref = (n: number) => softwareHref(kind, { ...query, page: n });
  const other = OTHER[kind];

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      {page.page > 1 && page.page <= page.pages && (
        <link rel="prev" href={pageHref(page.page - 1)} />
      )}
      {page.page < page.pages && (
        <link rel="next" href={pageHref(page.page + 1)} />
      )}

      <PageHead title={KIND_TITLES[kind]} intro={INTROS[kind]}>
        <KindTabs current={kind} counts={counts} />
      </PageHead>

      <Container className="py-6 lg:py-8">
        {entries.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-card border border-dashed border-muted-dark/40 p-6 text-muted-dark">
            <p className="text-[15px]">
              No {KIND_IN_SENTENCE[kind]} {kind === "SOFTWARE" ? "is" : "are"}{" "}
              published on Robotheca yet: each entry is published once a person
              has checked its licenses.
            </p>
            {counts[other] > 0 ? (
              <Link href={KIND_PATHS[other]} className={textLink}>
                See the {KIND_IN_SENTENCE[other]}
              </Link>
            ) : (
              <Link href="/explore" className={textLink}>
                Explore robots
              </Link>
            )}
          </div>
        ) : (
          <div className="grid items-start gap-x-8 gap-y-4 lg:grid-cols-[280px_minmax(0,1fr)]">
            {/* A new address remounts the form and the toolbar, so no
                field keeps a value from the previous one. */}
            <SoftwareFilters
              key={here}
              kind={kind}
              entries={entries}
              query={query}
              filtered={filtered}
            />

            <section aria-labelledby="results-title" className="min-w-0">
              <Toolbar
                key={here}
                kind={kind}
                query={query}
                activeCount={active.length}
              />

              <div aria-live="polite" className="mt-4">
                <h2
                  id="results-title"
                  className="text-[17px] font-extrabold sm:text-[18px]"
                >
                  {page.total} {noun(kind, page.total)}
                  {filtered && page.total !== entries.length && (
                    <span className="font-normal text-muted-dark">
                      {" "}
                      of {entries.length}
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
                <ul
                  aria-label="Filters on"
                  className="mt-3 flex flex-wrap gap-2"
                >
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
                        href={KIND_PATHS[kind]}
                        className="inline-flex min-h-11 items-center px-2 text-[14px] font-semibold text-link-light underline underline-offset-4"
                      >
                        Clear all
                      </Link>
                    </li>
                  )}
                </ul>
              )}

              {page.items.length > 0 ? (
                <ul className="mt-4 grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] sm:gap-4">
                  {page.items.map((entry) => (
                    <li key={entry.slug} className="flex">
                      <SoftwareCard entry={entry} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-4 flex flex-col items-start gap-3 rounded-card border border-dashed border-muted-dark/40 p-6 text-muted-dark">
                  <p className="text-[15px]">
                    {page.total === 0
                      ? `No ${NOUNS[kind][0]} matches these filters.`
                      : `There is no page ${page.page}: these ${NOUNS[kind][1]} fit on ${page.pages} ${page.pages === 1 ? "page" : "pages"}.`}
                  </p>
                  {page.total > 0 ? (
                    <Link href={pageHref(1)} className={textLink}>
                      Go to the first page
                    </Link>
                  ) : (
                    <Link href={KIND_PATHS[kind]} className={textLink}>
                      Clear filters
                    </Link>
                  )}
                </div>
              )}

              <Pagination page={page.page} pages={page.pages} href={pageHref} />
              {page.items.length > 0 && page.pages > 1 && (
                <p className="mt-3 text-center font-mono text-[12px] text-muted-dark">
                  {NOUNS[kind][1].charAt(0).toUpperCase() +
                    NOUNS[kind][1].slice(1)}{" "}
                  {page.from}–{page.to} of {page.total}
                </p>
              )}
            </section>
          </div>
        )}

        <section
          aria-labelledby="how-title"
          className="mt-12 rounded-panel border border-border-light bg-card-light p-5 sm:p-6"
        >
          <h2 id="how-title" className="text-[20px] font-extrabold">
            How Robotheca reads each entry
          </h2>
          <ul className="mt-3 flex max-w-[75ch] list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-text-2">
            <li>
              The code license comes from the project&apos;s license files at a
              pinned commit, never from a badge.
              {kind === "AI_MODEL" &&
                " The weights license comes from the model card, linked on each page."}
            </li>
            <li>
              Maintenance comes from the newest commit: active within 90 days,
              maintained within 12 months, stale after that.
            </li>
            <li>
              Nothing is hosted or run here: every page links to the project
              itself.
            </li>
          </ul>
        </section>
      </Container>
    </div>
  );
}

/** Search, "Filters" (phones) and the sort, like Explore's toolbar. */
function Toolbar({
  kind,
  query,
  activeCount,
}: {
  kind: SoftwareKind;
  query: SoftwareQuery;
  activeCount: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <div
        role="search"
        className="flex min-w-0 flex-[1_1_100%] gap-2 xl:flex-[1_1_320px]"
      >
        <label htmlFor="software-q" className="sr-only">
          Search {KIND_IN_SENTENCE[kind]}
        </label>
        <div className="relative min-w-0 flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-muted-dark"
          />
          <input
            id="software-q"
            form={SOFTWARE_FILTERS_FORM}
            name="q"
            type="search"
            defaultValue={query.q}
            placeholder="Search by name, maker or description"
            className="h-11 w-full rounded-input border border-border-light bg-card-light pr-3 pl-10 text-[15px] text-text-dark placeholder:text-muted-dark"
          />
        </div>
        <button
          type="submit"
          form={SOFTWARE_FILTERS_FORM}
          className="h-11 flex-none rounded-button bg-accent px-4 font-bold text-white hover:brightness-110 sm:px-5"
        >
          Search
        </button>
      </div>

      <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 xl:w-auto">
        <button
          type="button"
          popoverTarget={SOFTWARE_FILTERS_PANEL}
          className="inline-flex h-11 flex-none items-center gap-2 rounded-button border border-border-light bg-card-light px-3 text-[15px] font-bold lg:hidden"
        >
          <Icon name="filters" className="size-[18px]" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-chip bg-accent px-2 font-mono text-[13px] text-white">
              {activeCount}
              <span className="sr-only"> on</span>
            </span>
          )}
        </button>

        <div className="flex items-center gap-2 lg:ml-auto">
          <span
            id="software-sort-label"
            className="font-mono text-[11px] tracking-[0.14em] text-muted-dark uppercase max-sm:sr-only"
          >
            Sort
          </span>
          <div
            role="group"
            aria-labelledby="software-sort-label"
            className="inline-flex flex-none overflow-hidden rounded-button border border-border-light bg-card-light"
          >
            {(Object.keys(SOFTWARE_SORTS) as SoftwareSort[]).map((sort) => (
              <Link
                key={sort}
                href={softwareHref(kind, { ...query, sort, page: 1 })}
                rel="nofollow"
                aria-current={sort === query.sort ? "true" : undefined}
                className="inline-flex h-11 items-center px-3 text-[14px] font-semibold hover:bg-bg-light aria-[current]:bg-selected aria-[current]:text-white"
              >
                {SOFTWARE_SORTS[sort]}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
