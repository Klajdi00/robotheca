import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/section";
import { RobotCard } from "@/components/robots/robot-card";
import { getRobotSummaries } from "@/lib/data/robots";
import { formatRateDate } from "@/lib/money/format";
import { CATEGORIES, DIFFICULTIES } from "@/lib/robot-yaml";
import {
  CATEGORY_LABELS,
  exploreRobots,
  isFiltered,
  LEVEL_LABELS,
  parseExploreQuery,
  SORTS,
} from "@/lib/robots/explore";

export const metadata: Metadata = {
  title: "Explore robots",
  description:
    "Browse open-source robots by type, level, budget and license. Every robot shows its parts, licenses and source on GitHub.",
  alternates: { canonical: "/explore" },
};

const checkbox =
  "size-5 flex-none rounded-chip border border-border-light accent-accent";
const option = "flex min-h-11 items-center gap-3 text-[15px]";

export default async function ExplorePage({
  searchParams,
}: PageProps<"/explore">) {
  const params = await searchParams;
  const query = parseExploreQuery(params);
  const { robots, rates } = await getRobotSummaries();
  const results = exploreRobots(robots, query);
  const filtered = isFiltered(query);
  const categories = CATEGORIES.filter((c) =>
    robots.some((r) => r.category === c),
  );
  const levels = DIFFICULTIES.filter((l) =>
    robots.some((r) => r.difficulty === l),
  );
  const count = (pred: (r: (typeof robots)[number]) => boolean) =>
    robots.filter(pred).length;

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <Container className="py-10">
        <h1 className="text-[42px] leading-tight font-extrabold">
          Explore robots
        </h1>
        <p className="mt-2 max-w-[60ch] text-[17px] text-muted-dark">
          Open-source robots with their licenses, parts and source files. Every
          page is pinned to a commit on GitHub.
        </p>

        <div className="mt-8 flex flex-wrap items-start gap-8">
          <form
            action="/explore"
            aria-label="Filter robots"
            className="w-full flex-[1_1_260px] lg:max-w-[300px]"
          >
            <details
              className="group rounded-panel border border-border-light bg-card-light"
              open
            >
              <summary className="flex min-h-12 cursor-pointer items-center justify-between px-5 text-[17px] font-extrabold lg:hidden">
                Filters
                <span
                  aria-hidden="true"
                  className="transition-transform group-open:rotate-180"
                >
                  ⌄
                </span>
              </summary>
              <div className="flex flex-col gap-6 px-5 pt-2 pb-5 lg:pt-5">
                <div>
                  <label
                    htmlFor="explore-q"
                    className="text-[13px] font-semibold text-muted-dark"
                  >
                    Search
                  </label>
                  <input
                    id="explore-q"
                    name="q"
                    type="search"
                    defaultValue={query.q}
                    placeholder="Name or description"
                    className="mt-1.5 h-11 w-full rounded-input border border-border-light px-3 text-[15px]"
                  />
                </div>

                {categories.length > 0 && (
                  <fieldset>
                    <legend className="text-[13px] font-semibold text-muted-dark">
                      Type
                    </legend>
                    {categories.map((category) => (
                      <label key={category} className={option}>
                        <input
                          type="checkbox"
                          name="category"
                          value={category}
                          defaultChecked={query.categories.includes(category)}
                          className={checkbox}
                        />
                        {CATEGORY_LABELS[category]}
                        <span className="ml-auto text-[13px] text-muted-dark">
                          {count((r) => r.category === category)}
                        </span>
                      </label>
                    ))}
                  </fieldset>
                )}

                {levels.length > 0 && (
                  <fieldset>
                    <legend className="text-[13px] font-semibold text-muted-dark">
                      Level
                    </legend>
                    {levels.map((level) => (
                      <label key={level} className={option}>
                        <input
                          type="checkbox"
                          name="level"
                          value={level}
                          defaultChecked={query.levels.includes(level)}
                          className={checkbox}
                        />
                        {LEVEL_LABELS[level]}
                      </label>
                    ))}
                  </fieldset>
                )}

                <fieldset>
                  <legend className="text-[13px] font-semibold text-muted-dark">
                    Options
                  </legend>
                  <label className={option}>
                    <input
                      type="checkbox"
                      name="printable"
                      value="1"
                      defaultChecked={query.printable}
                      className={checkbox}
                    />
                    3D printable
                  </label>
                  <label className={option}>
                    <input
                      type="checkbox"
                      name="urdf"
                      value="1"
                      defaultChecked={query.urdf}
                      className={checkbox}
                    />
                    Has a 3D model (URDF)
                  </label>
                  <label className={option}>
                    <input
                      type="checkbox"
                      name="commercial"
                      value="1"
                      defaultChecked={query.commercial}
                      className={checkbox}
                    />
                    Commercial use allowed
                  </label>
                  <label className={option}>
                    <input
                      type="checkbox"
                      name="open"
                      value="1"
                      defaultChecked={query.open}
                      className={checkbox}
                    />
                    Open-source license
                  </label>
                  <label className={option}>
                    <input
                      type="checkbox"
                      name="english"
                      value="1"
                      defaultChecked={query.english}
                      className={checkbox}
                    />
                    Guide in English
                  </label>
                  <label className={option}>
                    <input
                      type="checkbox"
                      name="finished"
                      value="1"
                      defaultChecked={query.finished}
                      className={checkbox}
                    />
                    Finished robots only
                  </label>
                </fieldset>

                <div>
                  <label
                    htmlFor="explore-max"
                    className="text-[13px] font-semibold text-muted-dark"
                  >
                    Maximum budget (€)
                  </label>
                  <input
                    id="explore-max"
                    name="max"
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    defaultValue={query.maxEur ?? ""}
                    aria-describedby="explore-max-help"
                    className="mt-1.5 h-11 w-full rounded-input border border-border-light px-3 text-[15px]"
                  />
                  <p
                    id="explore-max-help"
                    className="mt-1.5 text-[12px] leading-snug text-muted-dark"
                  >
                    {rates
                      ? `Costs in other currencies are compared using the ECB reference rate of ${formatRateDate(rates.date)}. `
                      : "Exchange rates are unavailable right now: only costs in euros can be compared. "}
                    Robots without a known cost are hidden unless you include
                    them below.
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

                <div>
                  <label
                    htmlFor="explore-sort"
                    className="text-[13px] font-semibold text-muted-dark"
                  >
                    Sort by
                  </label>
                  <select
                    id="explore-sort"
                    name="sort"
                    defaultValue={query.sort}
                    className="mt-1.5 h-11 w-full rounded-input border border-border-light bg-white px-3 text-[15px]"
                  >
                    {Object.entries(SORTS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-3">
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
            </details>
          </form>

          <section
            aria-labelledby="results-title"
            className="min-w-0 flex-[999_1_520px]"
          >
            <h2
              id="results-title"
              className="text-[15px] font-semibold text-muted-dark"
            >
              {results.length} {results.length === 1 ? "robot" : "robots"}
              {filtered && ` of ${robots.length}`}
            </h2>
            {results.length > 0 ? (
              <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
                {results.map((robot) => (
                  <li key={robot.slug} className="flex">
                    <RobotCard robot={robot} rateDate={rates?.date ?? null} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 flex flex-col items-start gap-3 rounded-card border border-dashed border-muted-dark/40 p-6 text-muted-dark">
                <p className="text-[15px]">
                  {robots.length === 0
                    ? "No robots are published yet."
                    : "No robot matches these filters."}
                </p>
                {filtered && (
                  <Link
                    href="/explore"
                    className="inline-flex min-h-11 items-center font-semibold text-link-light underline underline-offset-4"
                  >
                    Clear filters
                  </Link>
                )}
              </div>
            )}
          </section>
        </div>
      </Container>
    </div>
  );
}
