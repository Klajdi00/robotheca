import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import type { EurRates } from "@/lib/money/ecb";
import { formatRateDate } from "@/lib/money/format";
import { CATEGORIES, DIFFICULTIES } from "@/lib/robot-yaml";
import { LANGUAGE_NAMES, type SourceLanguage } from "@/lib/robots/guide";
import { originName } from "@/lib/robots/origin";
import {
  BUILD_BANDS,
  buildBand,
  CATEGORY_PLURALS,
  DEFAULT_SORT,
  LABEL_NAMES,
  LEVEL_LABELS,
  type BuildBand,
  type ExploreQuery,
  type RobotSummary,
} from "@/lib/robots/explore";

// The filters column of the catalogue (a GET form to /explore: works
// without JavaScript). Phones: a sheet opened by "Filters" in the toolbar
// (a popover, no script); wider screens: a column beside the results.
// Counts are over every public robot.

export const FILTERS_FORM = "catalogue-filters";
export const FILTERS_PANEL = "catalogue-filters-panel";

const checkbox = "size-5 flex-none rounded-chip accent-accent";
const option =
  "flex min-h-11 cursor-pointer items-center gap-3 text-[15px] leading-tight";
const legend =
  "mb-1 font-mono text-[11px] tracking-[0.14em] text-muted-dark uppercase";

function Count({ n }: { n: number }) {
  return (
    <span className="ml-auto pl-2 font-mono text-[12px] text-muted-dark">
      {n}
    </span>
  );
}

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
      <Count n={count} />
    </label>
  );
}

export function CatalogueFilters({
  robots,
  rates,
  query,
  filtered,
}: {
  robots: RobotSummary[];
  rates: EurRates | null;
  query: ExploreQuery;
  filtered: boolean;
}) {
  const count = (pred: (r: RobotSummary) => boolean) =>
    robots.filter(pred).length;
  const categories = CATEGORIES.filter((c) =>
    robots.some((r) => r.category === c),
  ).sort(
    (a, b) => count((r) => r.category === b) - count((r) => r.category === a),
  );
  const levels = DIFFICULTIES.filter((l) =>
    robots.some((r) => r.difficulty === l),
  );
  const bands = (Object.keys(BUILD_BANDS) as BuildBand[]).filter((b) =>
    robots.some((r) => buildBand(r) === b),
  );
  const origins = [
    ...new Set(robots.flatMap((r) => (r.origin ? [r.origin] : []))),
  ].sort(
    (a, b) =>
      count((r) => r.origin === b) - count((r) => r.origin === a) ||
      originName(a).localeCompare(originName(b), "en"),
  );
  const labels = Object.keys(LABEL_NAMES).filter((l) =>
    robots.some((r) => r.labels.includes(l)),
  );
  const guideLanguages = (
    Object.keys(LANGUAGE_NAMES) as SourceLanguage[]
  ).filter((g) => robots.some((r) => r.guideFrom === g));
  const priced = count((r) => r.cost !== null);

  return (
    <form
      id={FILTERS_FORM}
      action="/explore"
      aria-label="Filter robots"
      className="lg:sticky lg:top-4"
    >
      {/* Sorting and the view stay as they are; the page goes back to 1. */}
      {query.sort !== DEFAULT_SORT && (
        <input type="hidden" name="sort" value={query.sort} />
      )}
      {query.view !== "grid" && (
        <input type="hidden" name="view" value={query.view} />
      )}
      <div
        id={FILTERS_PANEL}
        popover="auto"
        aria-labelledby="filters-title"
        className="inset-x-0 top-auto bottom-0 m-0 h-auto max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-panel border-0 bg-card-light p-0 text-text-dark shadow-xl backdrop:bg-black/60 lg:static lg:block lg:max-h-[calc(100dvh-2rem)] lg:rounded-panel lg:border lg:border-border-light lg:shadow-none"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border-light bg-card-light px-5 py-2 lg:py-3">
          <h2 id="filters-title" className="text-[17px] font-extrabold">
            Filters
          </h2>
          <button
            type="button"
            popoverTarget={FILTERS_PANEL}
            popoverTargetAction="hide"
            className="inline-flex size-11 items-center justify-center rounded-button hover:bg-bg-light lg:hidden"
          >
            <Icon name="close" />
            <span className="sr-only">Close the filters</span>
          </button>
        </div>

        <div className="flex flex-col gap-5 px-5 pt-4 pb-0">
          {categories.length > 0 && (
            <fieldset>
              <legend className={legend}>Type</legend>
              {categories.map((c) => (
                <Check
                  key={c}
                  name="category"
                  value={c}
                  checked={query.categories.includes(c)}
                  label={CATEGORY_PLURALS[c]}
                  count={count((r) => r.category === c)}
                />
              ))}
            </fieldset>
          )}

          {levels.length > 0 && (
            <fieldset>
              <legend className={legend}>Level</legend>
              {levels.map((l) => (
                <Check
                  key={l}
                  name="level"
                  value={l}
                  checked={query.levels.includes(l)}
                  label={LEVEL_LABELS[l]}
                  count={count((r) => r.difficulty === l)}
                />
              ))}
            </fieldset>
          )}

          {bands.length > 0 && (
            <fieldset>
              <legend className={legend}>Buildability</legend>
              {bands.map((b) => (
                <Check
                  key={b}
                  name="build"
                  value={b}
                  checked={query.build.includes(b)}
                  label={BUILD_BANDS[b]}
                  count={count((r) => buildBand(r) === b)}
                />
              ))}
              <p className="mt-1 text-[12px] leading-snug text-muted-dark">
                Ready to build: a score of 80 or more, a license and a finished
                design.
              </p>
            </fieldset>
          )}

          <fieldset>
            <legend className={legend}>Options</legend>
            <Check
              name="photo"
              checked={query.photo}
              label="Has a photo"
              count={count((r) => r.image !== null)}
            />
            <Check
              name="printable"
              checked={query.printable}
              label="3D printable"
              count={count((r) => r.tools.some((t) => /3d printer/i.test(t)))}
            />
            <Check
              name="urdf"
              checked={query.urdf}
              label="Has a 3D model (URDF)"
              count={count((r) => r.hasUrdf)}
            />
            <Check
              name="commercial"
              checked={query.commercial}
              label="Commercial use allowed"
              count={count((r) => r.commercialUse === "YES")}
            />
            <Check
              name="open"
              checked={query.open}
              label="Open-source license"
              count={count((r) => r.openSource)}
            />
            <Check
              name="english"
              checked={query.english}
              label="Guide in English"
              count={count((r) => r.englishGuide === true)}
            />
            <Check
              name="finished"
              checked={query.finished}
              label="Finished robots only"
              count={count((r) => !r.labels.includes("work_in_progress"))}
            />
          </fieldset>

          {labels.length > 0 && (
            <fieldset>
              <legend className={legend}>Labels</legend>
              {labels.map((l) => (
                <Check
                  key={l}
                  name="label"
                  value={l}
                  checked={query.labels.includes(l)}
                  label={LABEL_NAMES[l]}
                  count={count((r) => r.labels.includes(l))}
                />
              ))}
            </fieldset>
          )}

          {origins.length > 0 && (
            <fieldset aria-describedby="filters-origin-help">
              <legend className={legend}>Origin</legend>
              {origins.map((o) => (
                <Check
                  key={o}
                  name="origin"
                  value={o}
                  checked={query.origins.includes(o)}
                  label={originName(o)}
                  count={count((r) => r.origin === o)}
                />
              ))}
              <p
                id="filters-origin-help"
                className="mt-1 text-[12px] leading-snug text-muted-dark"
              >
                Where the project was published, known for{" "}
                {count((r) => r.origin !== null)} of {robots.length} robots.
                Never guessed.
              </p>
            </fieldset>
          )}

          {guideLanguages.length > 0 && (
            <fieldset aria-describedby="filters-guide-help">
              <legend className={legend}>Guide translated from</legend>
              {guideLanguages.map((g) => (
                <Check
                  key={g}
                  name="guide"
                  value={g}
                  checked={query.guideLanguages.includes(g)}
                  label={LANGUAGE_NAMES[g]}
                  count={count((r) => r.guideFrom === g)}
                />
              ))}
              <p
                id="filters-guide-help"
                className="mt-1 text-[12px] leading-snug text-muted-dark"
              >
                Guides machine-translated into English by Robotheca, with a link
                to the original on each robot page.
              </p>
            </fieldset>
          )}

          <div>
            <label htmlFor="filters-max" className={`block ${legend}`}>
              Maximum budget (€)
            </label>
            <input
              id="filters-max"
              name="max"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              placeholder="e.g. 200"
              defaultValue={query.maxEur ?? ""}
              aria-describedby="filters-max-help"
              className="mt-1.5 h-11 w-full rounded-input border border-border-light bg-card-light px-3 font-mono text-[15px]"
            />
            <p
              id="filters-max-help"
              className="mt-1.5 text-[12px] leading-snug text-muted-dark"
            >
              {priced} of {robots.length} robots state a cost.{" "}
              {rates
                ? `Costs in other currencies are compared using the ECB reference rate of ${formatRateDate(rates.date)}. `
                : "Exchange rates are unavailable right now: only costs in euros can be compared. "}
              Robots without a known cost are hidden unless you include them.
            </p>
            <label className={option}>
              <input
                type="checkbox"
                name="unpriced"
                value="1"
                defaultChecked={query.includeUnpriced}
                className={checkbox}
              />
              Include robots without a price
            </label>
          </div>
        </div>

        <div className="sticky bottom-0 mt-4 flex flex-wrap items-center gap-3 border-t border-border-light bg-card-light px-5 py-3">
          <button
            type="submit"
            className="h-11 rounded-button bg-accent px-5 font-bold text-white hover:brightness-110"
          >
            Show robots
          </button>
          {filtered && (
            <Link
              href="/explore"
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
