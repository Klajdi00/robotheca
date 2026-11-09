import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import type { EurRates } from "@/lib/money/ecb";
import { formatRateDate } from "@/lib/money/format";
import { CATEGORIES, DIFFICULTIES } from "@/lib/robot-yaml";
import { LANGUAGE_NAMES, type SourceLanguage } from "@/lib/robots/guide";
import { originName } from "@/lib/robots/origin";
import { type TagGroup, tagsOf } from "@/lib/robots/sensors";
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
// without JavaScript). The redesign (2026-10-28): search by name at the
// top, then plain checklists with counts under hairlines. Phones: the
// list is a sheet opened by "Filters" (a popover, no script); wider
// screens: a column beside the results. Counts are over every public
// robot.

export const FILTERS_FORM = "catalogue-filters";
export const FILTERS_PANEL = "catalogue-filters-panel";

const checkbox = "size-4 flex-none accent-accent";
const option =
  "clear-both flex min-h-11 cursor-pointer items-center gap-2.5 text-[14px] leading-tight";
// Floated, so the fieldset's top line runs above it, not beside it.
const legend = "float-left mb-0.5 w-full text-[14px] font-bold text-text-dark";

function Count({ n }: { n: number }) {
  return <span className="ml-auto pl-2 text-[13px] text-muted-dark">{n}</span>;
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
  // Sensor tags (item 22.17) and the board they run on: only those some
  // robot here has.
  const present = (group: TagGroup) =>
    tagsOf(group).filter((t) =>
      robots.some((r) => r.sensors.includes(t.value)),
    );
  const tagGroups = [
    { legend: "Sensors", tags: present("sensor") },
    { legend: "Runs on", tags: present("compute") },
  ];
  const guideLanguages = (
    Object.keys(LANGUAGE_NAMES) as SourceLanguage[]
  ).filter((g) => robots.some((r) => r.guideFrom === g));
  const priced = count((r) => r.cost !== null);

  return (
    <form id={FILTERS_FORM} action="/explore" aria-label="Filter robots">
      {/* Sorting and the view stay as they are; the page goes back to 1. */}
      {query.sort !== DEFAULT_SORT && (
        <input type="hidden" name="sort" value={query.sort} />
      )}
      {query.view !== "grid" && (
        <input type="hidden" name="view" value={query.view} />
      )}
      <div
        role="search"
        className="flex h-12 overflow-hidden rounded-input border-2 border-text-dark bg-card-light focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-accent"
      >
        <label htmlFor="catalogue-q" className="sr-only">
          Search robots
        </label>
        <input
          id="catalogue-q"
          name="q"
          type="search"
          defaultValue={query.q}
          placeholder="Filter by name"
          className="min-w-0 flex-1 bg-transparent px-3 text-[15px] text-text-dark outline-none placeholder:text-muted-dark"
        />
        <button
          type="submit"
          className="flex-none bg-accent px-3.5 text-[14px] font-bold text-white hover:bg-[#1a5cc8]"
        >
          Search
        </button>
      </div>
      {/* Phones open this sheet from the results' bar (phone-filters-bar). */}
      <div
        id={FILTERS_PANEL}
        popover="auto"
        aria-labelledby="filters-title"
        className="inset-x-0 top-auto bottom-0 m-0 h-auto max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain border-0 border-t-2 border-text-dark bg-bg-light p-0 text-text-dark backdrop:bg-black/60 lg:static lg:mt-3.5 lg:block lg:max-h-none lg:overflow-visible lg:border-t-0"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border-light bg-bg-light px-5 py-2 lg:hidden">
          <h2 id="filters-title" className="text-[17px] font-extrabold">
            Filters
          </h2>
          <button
            type="button"
            popoverTarget={FILTERS_PANEL}
            popoverTargetAction="hide"
            className="inline-flex size-11 items-center justify-center rounded-button hover:bg-panel-2"
          >
            <Icon name="close" />
            <span className="sr-only">Close the filters</span>
          </button>
        </div>

        <div className="flex flex-col px-5 pt-1 pb-0 lg:px-0 lg:pt-0 [&>*]:border-t [&>*]:border-border-light [&>*]:pt-3 [&>*]:pb-2 max-lg:[&>*:first-child]:border-t-0">
          {/* Search inside parts lists (item 22.19): robots that use a
              part, by its name or model. */}
          <div>
            <label htmlFor="catalogue-part" className={legend}>
              In the parts list
            </label>
            <input
              id="catalogue-part"
              name="part"
              type="search"
              defaultValue={query.part}
              placeholder="STS3215, ESP32, Dynamixel…"
              aria-describedby="catalogue-part-hint"
              className="mt-1 h-11 w-full min-w-0 rounded-input border border-border-light bg-card-light px-3 text-[15px] text-text-dark placeholder:text-muted-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
            <p
              id="catalogue-part-hint"
              className="mt-1 text-[12px] text-muted-dark"
            >
              A part&apos;s name or model, in the creators&apos; own lists.
            </p>
          </div>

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
              <p className="mt-1 text-[13px] leading-snug text-muted-dark">
                Ready to build: a score of 80 or more, a license, a finished
                design, a known cost and a real photo of it built.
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
              count={count((r) => r.printable)}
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

          {tagGroups.map(
            (g) =>
              g.tags.length > 0 && (
                <fieldset key={g.legend}>
                  <legend className={legend}>{g.legend}</legend>
                  {g.tags.map((t) => (
                    <Check
                      key={t.value}
                      name="sensor"
                      value={t.value}
                      checked={query.sensors.includes(t.value)}
                      label={t.label}
                      count={count((r) => r.sensors.includes(t.value))}
                    />
                  ))}
                </fieldset>
              ),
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
                className="mt-1 text-[13px] leading-snug text-muted-dark"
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
                className="mt-1 text-[13px] leading-snug text-muted-dark"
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
              className="mt-1.5 h-11 w-full rounded-input border-2 border-text-dark bg-card-light px-3 text-[15px]"
            />
            <p
              id="filters-max-help"
              className="mt-1.5 text-[13px] leading-snug text-muted-dark"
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

        <div className="sticky bottom-0 mt-2 flex flex-wrap items-center gap-3 border-t border-border-light bg-bg-light px-5 py-3 lg:static lg:px-0">
          <button
            type="submit"
            className="h-11 rounded-button bg-accent px-5 font-bold text-white hover:bg-[#1a5cc8]"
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
