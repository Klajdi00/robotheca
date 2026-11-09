import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { PageHead } from "@/components/catalogue/catalogue";
import {
  EXPLORE_TABS,
  type ExploreTab,
} from "@/components/catalogue/explore-tabs";
import { Container } from "@/components/layout/section";
import { RobotCard } from "@/components/robots/robot-card";
import { SiteSearchForm } from "@/components/search/site-search-form";
import { SoftwareCard } from "@/components/software/catalogue/software-card";
import { Icon } from "@/components/ui/icon";
import { findPartHits } from "@/lib/data/part-search";
import { getRobotSummaries } from "@/lib/data/robots";
import { partHitText } from "@/lib/parts/line-search";
import { clientIp } from "@/lib/rate-limit";
import { searchLimits } from "@/lib/search/limits";
import { testMode } from "@/lib/test-mode";
import { exploreHref, exploreRobots, NO_FILTERS } from "@/lib/robots/explore";
import {
  filterSoftware,
  getPublishedSoftware,
  NO_SOFTWARE_FILTERS,
  softwareHref,
} from "@/lib/software/public";

// /search: one search across robots, software and AI models, like Hugging
// Face's (the owner, 2026-10-16). The results come by kind, a few of each,
// with "See all" into that Explore tab, where the filters are.

/** Cards shown per kind; "See all" leads to the rest. */
const SHOWN = 8;

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const q = first((await searchParams).q).trim();
  return {
    title: q ? `Search: ${q}` : "Search",
    // Result pages are not indexed; /search itself is a form.
    robots: q ? { index: false, follow: true } : undefined,
    alternates: { canonical: "/search" },
  };
}

const NOUNS: Record<ExploreTab, [string, string]> = {
  ROBOTS: ["robot", "robots"],
  SOFTWARE: ["software project", "software projects"],
  AI_MODEL: ["AI model", "AI models"],
};
const noun = (tab: ExploreTab, n: number) => NOUNS[tab][n === 1 ? 0 : 1];

function ResultSection({
  tab,
  total,
  href,
  children,
}: {
  tab: ExploreTab;
  total: number;
  href: string;
  children: React.ReactNode;
}) {
  const titleId = `results-${tab.toLowerCase()}`;
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-4">
        <h2 id={titleId} className="text-[21px] font-extrabold sm:text-[23px]">
          {EXPLORE_TABS[tab].title}{" "}
          <span className="font-mono text-[15px] font-normal text-muted-dark">
            {total}
          </span>
        </h2>
        {total > SHOWN && (
          <Link
            href={href}
            className="inline-flex min-h-11 flex-none items-center gap-1.5 text-[15px] font-semibold text-link-light underline-offset-4 hover:underline"
          >
            See all {total} {noun(tab, total)}
            <Icon name="arrowRight" className="size-4" />
          </Link>
        )}
      </div>
      {total === 0 ? (
        <p className="rounded-card border border-dashed border-muted-dark/40 p-5 text-[15px] text-muted-dark">
          No {NOUNS[tab][0]} matches.{" "}
          <Link
            href={EXPLORE_TABS[tab].href}
            className="text-link-light underline underline-offset-4"
          >
            Browse all {NOUNS[tab][1]}
          </Link>
        </p>
      ) : (
        children
      )}
    </section>
  );
}

const limits = searchLimits(testMode() ? 100 : 1);

export default async function SearchPage({ searchParams }: Props) {
  const q = first((await searchParams).q)
    .trim()
    .slice(0, 100);
  // Too many searches from this connection: a short answer, no search.
  if (q && !limits.allow(clientIp(await headers()))) {
    return (
      <div className="flex-1 bg-bg-light text-text-dark">
        <PageHead
          title="Too many searches"
          intro="Too many searches from your connection. Please wait a minute, then try again."
        >
          <div className="mt-2">
            <SiteSearchForm id="search-page" defaultValue={q} />
          </div>
        </PageHead>
      </div>
    );
  }
  const [{ robots, rates }, software] = await Promise.all([
    getRobotSummaries(),
    getPublishedSoftware(),
  ]);
  const rateDate = rates?.date ?? null;

  const robotQuery = { ...NO_FILTERS, q };
  const softwareQuery = { ...NO_SOFTWARE_FILTERS, q };
  const robotResults = q ? exploreRobots(robots, robotQuery) : [];
  // Search inside parts lists (item 22.19): the robots that use the part,
  // whether or not their name or summary says it.
  const partQuery = { ...NO_FILTERS, part: q };
  const partHits = q ? await findPartHits(q) : new Map();
  const partResults = q ? exploreRobots(robots, partQuery, partHits) : [];
  const softwareResults = q
    ? filterSoftware(software, "SOFTWARE", softwareQuery)
    : [];
  const modelResults = q
    ? filterSoftware(software, "AI_MODEL", softwareQuery)
    : [];
  const total =
    robotResults.length + softwareResults.length + modelResults.length;

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <PageHead
        title={q ? `Results for “${q}”` : "Search"}
        intro={
          q
            ? `${total} ${total === 1 ? "result" : "results"} across robots, software and AI models${
                partResults.length > 0
                  ? `; ${partResults.length} ${partResults.length === 1 ? "robot names" : "robots name"} it in ${partResults.length === 1 ? "its parts list" : "their parts lists"}`
                  : ""
              }.`
            : "Search every open-source robot, software project and AI model on Robotheca at once."
        }
      >
        <div className="mt-2">
          <SiteSearchForm id="search-page" defaultValue={q} autoFocus={!q} />
        </div>
      </PageHead>

      {q && (
        <Container className="flex flex-col gap-10 py-8 sm:py-10">
          <ResultSection
            tab="ROBOTS"
            total={robotResults.length}
            href={exploreHref(robotQuery)}
          >
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] sm:gap-4">
              {robotResults.slice(0, SHOWN).map((robot, i) => (
                <li key={robot.slug} className="flex">
                  <RobotCard robot={robot} rateDate={rateDate} eager={i < 4} />
                </li>
              ))}
            </ul>
          </ResultSection>
          {partResults.length > 0 && (
            <section
              aria-labelledby="results-parts"
              className="flex flex-col gap-3"
            >
              <div className="flex items-end justify-between gap-4">
                <h2
                  id="results-parts"
                  className="text-[21px] font-extrabold sm:text-[23px]"
                >
                  In parts lists{" "}
                  <span className="font-mono text-[15px] font-normal text-muted-dark">
                    {partResults.length}
                  </span>
                </h2>
                {partResults.length > SHOWN && (
                  <Link
                    href={exploreHref(partQuery)}
                    className="inline-flex min-h-11 flex-none items-center gap-1.5 text-[15px] font-semibold text-link-light underline-offset-4 hover:underline"
                  >
                    See all {partResults.length} robots
                    <Icon name="arrowRight" className="size-4" />
                  </Link>
                )}
              </div>
              <p className="-mt-1 text-[15px] text-muted-dark">
                Robots whose parts list names “{q}”.
              </p>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] sm:gap-4">
                {partResults.slice(0, SHOWN).map((robot) => (
                  <li key={robot.slug} className="flex">
                    <RobotCard
                      robot={robot}
                      rateDate={rateDate}
                      partLine={partHitText(partHits.get(robot.slug)!)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <ResultSection
            tab="SOFTWARE"
            total={softwareResults.length}
            href={softwareHref("SOFTWARE", softwareQuery)}
          >
            <ul className="grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] sm:gap-4">
              {softwareResults.slice(0, SHOWN).map((entry) => (
                <li key={entry.slug} className="flex">
                  <SoftwareCard entry={entry} />
                </li>
              ))}
            </ul>
          </ResultSection>
          <ResultSection
            tab="AI_MODEL"
            total={modelResults.length}
            href={softwareHref("AI_MODEL", softwareQuery)}
          >
            <ul className="grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] sm:gap-4">
              {modelResults.slice(0, SHOWN).map((entry) => (
                <li key={entry.slug} className="flex">
                  <SoftwareCard entry={entry} />
                </li>
              ))}
            </ul>
          </ResultSection>
        </Container>
      )}
    </div>
  );
}
