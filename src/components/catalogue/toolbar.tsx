import Link from "next/link";
import { CurrencySelect } from "@/components/robots/currency";
import { Icon } from "@/components/ui/icon";
import { catalogueHref } from "@/lib/robots/collections";
import {
  SORTS,
  VIEWS,
  type ExploreQuery,
  type Sort,
  type View,
} from "@/lib/robots/explore";

// The results bar (the redesign, 2026-10-28): the count, then the sort menu
// and the Grid / Table switch, over a hairline. Search and "Filters" are at
// the top of the filters column. Sort and view are links (no script), kept
// out of search engines. The "≈ prices in" menu (the owner's choice 4C)
// sits beside Sort.

export function CatalogueToolbar({
  query,
  total,
  all,
  filtered,
}: {
  query: ExploreQuery;
  /** Robots that match. */
  total: number;
  /** Every public robot. */
  all: number;
  filtered: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-b border-border-light pb-2.5">
      <h2
        id="results-title"
        aria-live="polite"
        className="text-[14px] font-normal text-muted-dark"
      >
        <span className="font-bold text-text-dark">{total}</span>{" "}
        {total === 1 ? "robot" : "robots"}
        {filtered && total !== all && <> of {all}</>}
      </h2>
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <SortMenu query={query} />
        {/* The visitor's "≈" currency (4C, 2026-11-08); in the browser
            only, so it shows once the page's script runs. */}
        <CurrencySelect className="flex items-center gap-1.5" />
        <ViewSwitch query={query} />
      </div>
    </div>
  );
}

function SortMenu({ query }: { query: ExploreQuery }) {
  return (
    <details className="group relative min-w-0">
      <summary className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-button border-2 border-text-dark bg-card-light px-3 text-[14px] font-semibold select-none hover:bg-panel-2 [&::-webkit-details-marker]:hidden">
        <span className="text-muted-dark max-sm:sr-only">Sort:</span>
        <span className="min-w-0 truncate">{SORTS[query.sort]}</span>
        <Icon
          name="chevronDown"
          className="size-4 flex-none group-open:rotate-180 motion-safe:transition-transform"
        />
      </summary>
      <ul className="absolute right-0 z-20 mt-1 w-60 border-2 border-text-dark bg-card-light p-1">
        {(Object.keys(SORTS) as Sort[]).map((sort) => (
          <li key={sort}>
            <Link
              href={catalogueHref({ ...query, sort, page: 1 })}
              rel="nofollow"
              aria-current={sort === query.sort ? "true" : undefined}
              className="flex min-h-11 items-center px-3 text-[14px] hover:bg-panel-2 aria-[current]:font-bold aria-[current]:underline aria-[current]:underline-offset-4"
            >
              {SORTS[sort]}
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
      className="inline-flex flex-none overflow-hidden rounded-button border-2 border-text-dark"
    >
      {(Object.keys(VIEWS) as View[]).map((view, i) => (
        <Link
          key={view}
          href={catalogueHref({ ...query, view })}
          rel="nofollow"
          aria-current={view === query.view ? "true" : undefined}
          className={`inline-flex h-11 items-center px-3 text-[14px] font-bold hover:bg-panel-2 aria-[current]:bg-text-dark aria-[current]:text-bg-light ${i > 0 ? "border-l-2 border-text-dark" : ""}`}
        >
          {VIEWS[view]}
        </Link>
      ))}
    </div>
  );
}
