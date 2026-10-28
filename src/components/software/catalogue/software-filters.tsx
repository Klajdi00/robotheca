import Link from "next/link";
import type {
  SoftwareCategory,
  SoftwareDifficulty,
  SoftwareKind,
} from "@/generated/prisma/client";
import { Icon } from "@/components/ui/icon";
import { CATEGORY_NAMES, DIFFICULTY_NAMES } from "@/lib/software/names";
import {
  DEFAULT_SOFTWARE_SORT,
  KIND_IN_SENTENCE,
  KIND_PATHS,
  type SoftwareQuery,
  type SoftwareSummary,
  valueSlug,
} from "@/lib/software/public";

// The filters column of /software and /ai-models, like Explore's (a GET
// form: works without JavaScript). Phones: a sheet opened by "Filters" in
// the toolbar (a popover, no script); wider screens: a column beside the
// results. Counts are over every published entry of the tab.

export const SOFTWARE_FILTERS_FORM = "software-filters";
export const SOFTWARE_FILTERS_PANEL = "software-filters-panel";

const checkbox = "size-4 flex-none accent-accent";
const option =
  "clear-both flex min-h-11 cursor-pointer items-center gap-2.5 text-[14px] leading-tight";
// Floated, so the fieldset's top line runs above it, not beside it.
const legend = "float-left mb-0.5 w-full text-[14px] font-bold text-text-dark";

function Check({
  name,
  value = "1",
  checked,
  label,
  count,
}: {
  name: string;
  value?: string;
  checked: boolean;
  label: string;
  count: number;
}) {
  return (
    <label className={option}>
      <input
        type="checkbox"
        name={name}
        value={value}
        defaultChecked={checked}
        className={checkbox}
      />
      {label}
      <span className="ml-auto pl-2 text-[13px] text-muted-dark">{count}</span>
    </label>
  );
}

export function SoftwareFilters({
  kind,
  entries,
  query,
  filtered,
}: {
  kind: SoftwareKind;
  /** Every published entry of this tab (for the counts). */
  entries: SoftwareSummary[];
  query: SoftwareQuery;
  filtered: boolean;
}) {
  const count = (pred: (e: SoftwareSummary) => boolean) =>
    entries.filter(pred).length;
  // The plan's order, most entries first.
  const categories = (Object.keys(CATEGORY_NAMES) as SoftwareCategory[])
    .filter((c) => entries.some((e) => e.category === c))
    .sort(
      (a, b) => count((e) => e.category === b) - count((e) => e.category === a),
    );
  const difficulties = (
    Object.keys(DIFFICULTY_NAMES) as SoftwareDifficulty[]
  ).filter((d) => entries.some((e) => e.difficulty === d));
  const path = KIND_PATHS[kind];
  const noun = KIND_IN_SENTENCE[kind];

  return (
    <form
      id={SOFTWARE_FILTERS_FORM}
      action={path}
      aria-label={`Filter ${noun}`}
    >
      {/* The sort stays as it is; the page goes back to 1. */}
      {query.sort !== DEFAULT_SOFTWARE_SORT && (
        <input type="hidden" name="sort" value={query.sort} />
      )}
      <div
        id={SOFTWARE_FILTERS_PANEL}
        popover="auto"
        aria-labelledby="software-filters-title"
        className="inset-x-0 top-auto bottom-0 m-0 h-auto max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain border-0 border-t-2 border-text-dark bg-bg-light p-0 text-text-dark backdrop:bg-black/60 lg:static lg:block lg:max-h-none lg:overflow-visible lg:border-t-0"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border-light bg-bg-light px-5 py-2 lg:hidden">
          <h2
            id="software-filters-title"
            className="text-[17px] font-extrabold"
          >
            Filters
          </h2>
          <button
            type="button"
            popoverTarget={SOFTWARE_FILTERS_PANEL}
            popoverTargetAction="hide"
            className="inline-flex size-11 items-center justify-center rounded-button hover:bg-panel-2"
          >
            <Icon name="close" />
            <span className="sr-only">Close the filters</span>
          </button>
        </div>

        <div className="flex flex-col px-5 pt-1 pb-0 lg:px-0 lg:pt-0 [&>*]:border-t [&>*]:border-border-light [&>*]:pt-3 [&>*]:pb-2 max-lg:[&>*:first-child]:border-t-0">
          {categories.length > 0 && (
            <fieldset>
              <legend className={legend}>Category</legend>
              {categories.map((c) => (
                <Check
                  key={c}
                  name="category"
                  value={valueSlug(c)}
                  checked={query.categories.includes(c)}
                  label={CATEGORY_NAMES[c]}
                  count={count((e) => e.category === c)}
                />
              ))}
            </fieldset>
          )}

          {difficulties.length > 0 && (
            <fieldset aria-describedby="software-difficulty-help">
              <legend className={legend}>Difficulty</legend>
              {difficulties.map((d) => (
                <Check
                  key={d}
                  name="difficulty"
                  value={valueSlug(d)}
                  checked={query.difficulties.includes(d)}
                  label={DIFFICULTY_NAMES[d]}
                  count={count((e) => e.difficulty === d)}
                />
              ))}
              <p
                id="software-difficulty-help"
                className="mt-1 text-[13px] leading-snug text-muted-dark"
              >
                How hard it is to get running, chosen by a person at Robotheca
                for {count((e) => e.difficulty !== null)} of {entries.length}{" "}
                {noun}.
              </p>
            </fieldset>
          )}

          <fieldset aria-describedby="software-options-help">
            <legend className={legend}>Options</legend>
            <Check
              name="commercial"
              checked={query.commercial}
              label="Allows commercial use"
              count={count((e) => e.commercialUse === "YES")}
            />
            <Check
              name="maintained"
              checked={query.maintained}
              label="Maintained"
              count={count(
                (e) => e.status === "active" || e.status === "maintained",
              )}
            />
            <p
              id="software-options-help"
              className="mt-1 text-[13px] leading-snug text-muted-dark"
            >
              Commercial use: its licenses together (code
              {kind === "AI_MODEL" ? ", weights" : ""} and assets) allow it, as
              Robotheca reads them. Maintained: a commit in the last 12 months,
              not archived or discontinued.
            </p>
          </fieldset>
        </div>

        <div className="sticky bottom-0 mt-2 flex flex-wrap items-center gap-3 border-t border-border-light bg-bg-light px-5 py-3 lg:static lg:px-0">
          <button
            type="submit"
            className="h-11 rounded-button bg-accent px-5 font-bold text-white hover:bg-[#1a5cc8]"
          >
            Show {noun}
          </button>
          {filtered && (
            <Link
              href={path}
              className="inline-flex min-h-11 items-center font-semibold text-link-light underline underline-offset-4"
            >
              Clear filters
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}
