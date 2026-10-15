import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { catalogueHref } from "@/lib/robots/collections";
import {
  SORTS,
  VIEWS,
  type ExploreQuery,
  type Sort,
  type View,
} from "@/lib/robots/explore";
import { FILTERS_FORM, FILTERS_PANEL } from "./catalogue-filters";

// The results toolbar: search, "Filters" (phones), sort menu and view
// switch. Search belongs to the filters form, so it keeps the filters;
// sort and view are links (no script), kept out of search engines.

export function CatalogueToolbar({
  query,
  activeCount,
}: {
  query: ExploreQuery;
  activeCount: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <div
        role="search"
        className="flex min-w-0 flex-[1_1_100%] gap-2 xl:flex-[1_1_320px]"
      >
        <label htmlFor="catalogue-q" className="sr-only">
          Search robots
        </label>
        <div className="relative min-w-0 flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-muted-dark"
          />
          <input
            id="catalogue-q"
            form={FILTERS_FORM}
            name="q"
            type="search"
            defaultValue={query.q}
            placeholder="Search by name or description"
            className="h-11 w-full rounded-input border border-border-light bg-card-light pr-3 pl-10 text-[15px] text-text-dark placeholder:text-muted-dark"
          />
        </div>
        <button
          type="submit"
          form={FILTERS_FORM}
          className="h-11 flex-none rounded-button bg-accent px-4 font-bold text-white hover:brightness-110 sm:px-5"
        >
          Search
        </button>
      </div>

      {/* Phones: Filters, sort and view on one line; the sort menu gives
          way (its label is cut short) so that the line never wraps. */}
      <div className="flex w-full min-w-0 items-center gap-2 sm:gap-3 xl:w-auto">
        <button
          type="button"
          popoverTarget={FILTERS_PANEL}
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

        <SortMenu query={query} />
        <ViewSwitch query={query} />
      </div>
    </div>
  );
}

function SortMenu({ query }: { query: ExploreQuery }) {
  return (
    <details className="group relative min-w-0 flex-1 lg:ml-auto lg:flex-none">
      <summary className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-button border border-border-light bg-card-light px-3 text-[14px] font-semibold select-none hover:border-accent [&::-webkit-details-marker]:hidden">
        <Icon name="sort" className="size-4 text-muted-dark max-sm:hidden" />
        <span className="max-sm:sr-only">Sort:</span>
        <span className="min-w-0 flex-1 truncate">{SORTS[query.sort]}</span>
        <Icon
          name="chevronDown"
          className="size-4 text-muted-dark group-open:rotate-180 motion-safe:transition-transform max-sm:hidden"
        />
      </summary>
      <ul className="absolute right-0 z-20 mt-1.5 w-60 rounded-card border border-border-light bg-card-light p-1.5 shadow-xl">
        {(Object.keys(SORTS) as Sort[]).map((sort) => (
          <li key={sort}>
            <Link
              href={catalogueHref({ ...query, sort, page: 1 })}
              rel="nofollow"
              aria-current={sort === query.sort ? "true" : undefined}
              className="flex min-h-11 items-center justify-between gap-3 rounded-button px-3 text-[14px] hover:bg-bg-light aria-[current]:font-bold aria-[current]:text-link-light"
            >
              {SORTS[sort]}
              {sort === query.sort && (
                <span className="font-mono text-[11px] tracking-wider text-muted-dark uppercase">
                  Now
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

function ViewSwitch({ query }: { query: ExploreQuery }) {
  return (
    <div
      role="group"
      aria-label="View"
      className="inline-flex flex-none overflow-hidden rounded-button border border-border-light bg-card-light"
    >
      {(Object.keys(VIEWS) as View[]).map((view) => (
        <Link
          key={view}
          href={catalogueHref({ ...query, view })}
          rel="nofollow"
          aria-current={view === query.view ? "true" : undefined}
          className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 px-2.5 text-[14px] font-semibold hover:bg-bg-light aria-[current]:bg-selected aria-[current]:text-white sm:px-3"
        >
          <Icon name={view} className="size-[18px]" />
          <span className="max-sm:sr-only">{VIEWS[view]}</span>
        </Link>
      ))}
    </div>
  );
}
