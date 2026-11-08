import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { SoftwareKind } from "@/generated/prisma/client";
import { PageHead } from "@/components/catalogue/catalogue";
import { Pagination } from "@/components/catalogue/pagination";
import { PhoneFiltersBar } from "@/components/catalogue/phone-filters-bar";
import { Container } from "@/components/layout/section";
import { Icon } from "@/components/ui/icon";
import { paginate, requestHref } from "@/lib/robots/explore";
import {
  activeSoftwareFilters,
  filterSoftware,
  getPublishedSoftware,
  getPublishedSoftwareForCopy,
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
import { ExploreTabs } from "@/components/catalogue/explore-tabs";
import { getExploreCounts } from "@/lib/data/explore-counts";
import { SoftwareRow } from "./software-card";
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
  /** For a page kept as a ready copy (src/lib/ready-copies.ts). */
  copy = false,
): Promise<Metadata> {
  const query = parseSoftwareQuery(params);
  const entries = await (copy
    ? getPublishedSoftwareForCopy()
    : getPublishedSoftware());
  return softwareListMetadata(
    kind,
    query,
    filterSoftware(entries, kind, query).length,
  );
}

export async function SoftwareCatalogue({
  kind,
  params,
  copy = false,
}: {
  kind: SoftwareKind;
  params: Params;
  /** For a page kept as a ready copy: never connection() (lessons.md). */
  copy?: boolean;
}) {
  const query = parseSoftwareQuery(params);
  // The form's address, tidied: no empty fields, the usual order.
  const here = softwareHref(kind, query);
  if (here !== requestHref(KIND_PATHS[kind], params)) redirect(here);

  const [all, counts] = await Promise.all([
    copy ? getPublishedSoftwareForCopy() : getPublishedSoftware(),
    getExploreCounts(copy),
  ]);
  const entries = all.filter((e) => e.kind === kind);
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
        <ExploreTabs current={kind} counts={counts} />
      </PageHead>

      <Container className="pt-5">
        {entries.length === 0 ? (
          <div className="flex flex-col items-start gap-1 border-b border-border-light pb-8">
            <p className="text-[17px] font-bold">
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
          <div className="grid items-start gap-x-[clamp(28px,3vw,44px)] gap-y-5 lg:grid-cols-[232px_minmax(0,1fr)]">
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
              <Toolbar key={here} kind={kind} query={query} />
              <PhoneFiltersBar
                panel={SOFTWARE_FILTERS_PANEL}
                activeCount={active.length}
              />

              <div
                aria-live="polite"
                className="mt-4 border-b border-border-light pb-2.5"
              >
                <h2
                  id="results-title"
                  className="text-[14px] font-normal text-muted-dark"
                >
                  <span className="font-bold text-text-dark">{page.total}</span>{" "}
                  {noun(kind, page.total)}
                  {filtered && page.total !== entries.length && (
                    <> of {entries.length}</>
                  )}
                  {page.total > 0 && <span> · {SORT_NOTES[query.sort]}</span>}
                </h2>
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
                        href={KIND_PATHS[kind]}
                        className="inline-flex min-h-11 items-center px-2 text-[14px] font-bold underline underline-offset-4"
                      >
                        Clear all
                      </Link>
                    </li>
                  )}
                </ul>
              )}

              {page.items.length > 0 ? (
                <ol>
                  {page.items.map((entry, i) => (
                    <li key={entry.slug}>
                      <SoftwareRow entry={entry} number={page.from + i} />
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="mt-5 flex flex-col items-start gap-1 border-b border-border-light pb-8">
                  <p className="text-[17px] font-bold">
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
                <p className="mt-3 text-center text-[13px] text-muted-dark">
                  {NOUNS[kind][1].charAt(0).toUpperCase() +
                    NOUNS[kind][1].slice(1)}{" "}
                  {page.from}–{page.to} of {page.total}
                </p>
              )}
            </section>
          </div>
        )}

        <section aria-labelledby="how-title" className="mt-14">
          <h2
            id="how-title"
            className="border-b-2 border-text-dark pb-2.5 text-[clamp(20px,1.8vw,24px)] font-extrabold tracking-[-0.02em]"
          >
            How Robotheca reads each entry
          </h2>
          <ul className="mt-4 flex max-w-[75ch] list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-text-2">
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

/** Search and the sort, like Explore's toolbar. */
function Toolbar({
  kind,
  query,
}: {
  kind: SoftwareKind;
  query: SoftwareQuery;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <div
        role="search"
        className="flex h-12 min-w-0 flex-[1_1_100%] overflow-hidden rounded-input border-2 border-text-dark bg-card-light focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-accent xl:flex-[1_1_320px]"
      >
        <label htmlFor="software-q" className="sr-only">
          Search {KIND_IN_SENTENCE[kind]}
        </label>
        <input
          id="software-q"
          form={SOFTWARE_FILTERS_FORM}
          name="q"
          type="search"
          defaultValue={query.q}
          // Whole at 360px (it was cut, 2026-11-04).
          placeholder="Name, maker or description"
          className="min-w-0 flex-1 bg-transparent px-3 text-[15px] text-text-dark outline-none placeholder:text-muted-dark"
        />
        <button
          type="submit"
          form={SOFTWARE_FILTERS_FORM}
          className="flex-none bg-accent px-4 text-[14px] font-bold text-white hover:bg-[#1a5cc8]"
        >
          Search
        </button>
      </div>

      {/* Phones open the filters from the results' bar (PhoneFiltersBar,
          below the toolbar). */}
      <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 xl:w-auto">
        <div className="flex items-center gap-2 lg:ml-auto">
          <span
            id="software-sort-label"
            className="text-[13px] text-muted-dark max-sm:sr-only"
          >
            Sort
          </span>
          <div
            role="group"
            aria-labelledby="software-sort-label"
            className="inline-flex flex-none overflow-hidden rounded-button border-2 border-text-dark"
          >
            {(Object.keys(SOFTWARE_SORTS) as SoftwareSort[]).map((sort, i) => (
              <Link
                key={sort}
                href={softwareHref(kind, { ...query, sort, page: 1 })}
                rel="nofollow"
                aria-current={sort === query.sort ? "true" : undefined}
                className={`inline-flex h-11 items-center px-3 text-[14px] font-bold hover:bg-panel-2 aria-[current]:bg-text-dark aria-[current]:text-bg-light ${i > 0 ? "border-l-2 border-text-dark" : ""}`}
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
