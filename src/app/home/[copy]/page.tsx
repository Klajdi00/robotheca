import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  NewAdditionsRow,
  TrendingBlock,
} from "@/components/catalogue/robot-row";
import { CollectionTiles } from "@/components/home/collection-tiles";
import { MoonshotCards } from "@/components/home/moonshot-cards";
import { NumbersLine } from "@/components/home/numbers-line";
import { HeroPhotos } from "@/components/home/featured-robot";
import { asideLink, SectionHead } from "@/components/home/section-head";
import { Container } from "@/components/layout/section";
import { RateNote } from "@/components/robots/rate-note";
import { approxEur, RobotCard } from "@/components/robots/robot-card";
import { RobotImage } from "@/components/robots/robot-photo";
import { SiteSearchForm } from "@/components/search/site-search-form";
import { EmptyState } from "@/components/ui/empty-state";
import { exploreCounts } from "@/lib/data/explore-counts";
import { getFeaturedCard } from "@/lib/data/featured";
import { getRobotSummariesForCopy } from "@/lib/data/robots";
import { formatCostAmount } from "@/lib/money/format";
import {
  MOONSHOTS,
  MOONSHOTS_LINE,
  MOONSHOTS_SHOWN,
  moonshots,
  moonshotsShown,
} from "@/lib/moonshots";
import { catalogueHref } from "@/lib/robots/collections";
import { libraryNumbers } from "@/lib/robots/numbers";
import {
  exploreRobots,
  NO_FILTERS,
  type ExploreQuery,
} from "@/lib/robots/explore";
import {
  cheapestRobot,
  collectionTiles,
  heroRobots,
  homeLists,
  READY_SHOWN,
  readyRobots,
  typeTiles,
} from "@/lib/robots/home-rows";
import { CATEGORY_NAMES as SOFTWARE_CATEGORY_NAMES } from "@/lib/software/names";
import { getPublishedSoftwareForCopy } from "@/lib/software/public";
import {
  contactEmail,
  HOME_COPY_PATH,
  siteName,
  siteUrl,
  socialLinks,
} from "@/lib/site";
import { additions, newOnRobotheca } from "@/lib/whats-new";

// The home page (the redesign's step 3, docs/design/Robotheca Home.dc.html):
// the headline with six robot photos and the search, the three steps,
// "Ready to build", the types, the trending and new robots, the collection
// tiles, and the import band. Served at "/" (next.config.ts rewrites it here).

export const metadata: Metadata = {
  title: { absolute: "Robotheca: the open-source robot library" },
  description:
    "Discover open-source physical robots you can actually rebuild: photos, parts lists with prices, licenses, code and build guides, pinned to the source on GitHub.",
  alternates: { canonical: "/" },
};

// A ready copy, the same for every visitor (the owner's queue item 3, the
// landing page for Hacker News and Hackaday): made on the first visit,
// kept 5 minutes, then made again in the background; never when the site
// is built (no database there). An admin's featured pick refreshes it.
export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}
const COPY = HOME_COPY_PATH.split("/").pop();

/**
 * Schema.org Organization and WebSite, on the home page as Google
 * recommends: WebSite's name is the site name Google shows in results
 * (developers.google.com/search/docs/appearance/site-names, read
 * 2026-11-06; the owner: "robotheca" found only our Discourse thread).
 */
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: siteName,
      url: siteUrl,
      logo: `${siteUrl}/icon.svg`,
      description: "The open-source library for physical robots.",
      email: contactEmail,
      sameAs: socialLinks.map((link) => link.href),
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: siteName,
      alternateName: "robotheca.org",
      url: siteUrl,
      publisher: { "@id": `${siteUrl}/#organization` },
    },
  ],
};

const query = (q: Partial<ExploreQuery>): ExploreQuery => ({
  ...NO_FILTERS,
  ...q,
});

/** "Try" searches under the box, shown only when they find robots. */
const TRIES: Array<{ label: string; query: ExploreQuery }> = [
  {
    label: "robot arm under €300",
    query: query({ categories: ["arm"], maxEur: 300 }),
  },
  {
    label: "beginner quadruped",
    query: query({ categories: ["quadruped"], levels: ["beginner"] }),
  },
  { label: "works with LeRobot", query: query({ q: "LeRobot" }) },
];

/**
 * Which "Ready to build" cards show at each width: two rows of 5, 4, or
 * three rows of 3, 2 (the design), from one list of READY_SHOWN.
 */
function readyCardClass(i: number): string {
  if (i < 6) return "";
  if (i < 8) return "hidden min-[600px]:block";
  if (i < 9)
    return "hidden min-[600px]:block min-[900px]:hidden min-[1200px]:block";
  return "hidden min-[1200px]:block";
}

const stepNumber =
  "text-[34px] leading-[0.85] font-extrabold text-accent [font-stretch:62%]";

export default async function HomePage({ params }: PageProps<"/home/[copy]">) {
  if ((await params).copy !== COPY) notFound();
  const now = new Date();
  const [{ robots, rates }, software, featured] = await Promise.all([
    getRobotSummariesForCopy(),
    getPublishedSoftwareForCopy(),
    // This week's pick of an admin (the owner, 2026-10-25): the first photo.
    getFeaturedCard(),
  ]);
  const rateDate = rates?.date ?? null;
  const shots = moonshotsShown() ? moonshots(MOONSHOTS, robots, software) : [];
  const counts = exploreCounts(robots, software);
  // The numbers band (1A, 2026-11-08), counted as /numbers counts them.
  const library = libraryNumbers(robots);
  const photos = heroRobots(robots, featured?.slug ?? null);
  const ready = readyRobots(robots);
  const types = typeTiles(robots);
  const lists = homeLists(robots, now);
  const trending = lists.find((l) => l.id === "trending");
  // "New on Robotheca" under the top section (the owner, 2026-11-06): it
  // replaces the robots-only "New this week" row lower down.
  const fresh = newOnRobotheca(
    additions(robots, software, (s) => SOFTWARE_CATEGORY_NAMES[s.category]),
    now,
  );
  const collections = collectionTiles(robots, photos);
  const cheapest = cheapestRobot(robots);
  const tries = TRIES.filter((t) => exploreRobots(robots, t.query).length > 0);
  const hasHumanoids = robots.some((r) => r.category === "humanoid");
  const catalogues = [
    { label: "Robots", count: counts.ROBOTS, href: "/explore" },
    { label: "Software", count: counts.SOFTWARE, href: "/software" },
    { label: "AI models", count: counts.AI_MODEL, href: "/ai-models" },
  ];

  return (
    <>
      {/* Robotheca for search engines, with its own accounts as "sameAs"
          (the owner, 2026-10-24). "<" escaped, as Next.js recommends. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="bg-bg-light text-text-dark">
        <Container className="pt-[clamp(24px,3vw,44px)]">
          <section
            aria-labelledby="home-title"
            // Wide: the photos span both rows; the search sits right under
            // the intro (the second row takes the extra height).
            className="grid items-start gap-y-5 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] min-[900px]:grid-rows-[auto_1fr] min-[900px]:gap-x-[clamp(32px,4vw,64px)]"
          >
            <div className="min-w-0 min-[900px]:col-start-1 min-[900px]:row-start-1">
              <h1
                id="home-title"
                className="max-w-[620px] text-[clamp(32px,3.7vw,52px)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance"
              >
                Build your own robot. The plans are free.
              </h1>
              {/* "Open-source robots" here, for search engines (the owner,
                  2026-10-29). */}
              <p className="mt-4 max-w-[600px] text-[clamp(17px,1.4vw,19px)] leading-normal text-pretty text-muted-dark">
                <span className="font-semibold text-text-dark">
                  {counts.ROBOTS} open-source robots
                </span>{" "}
                you can actually build, shared by their creators: 3D files, code
                and parts lists, free to download. You print the parts, buy the
                rest and build it.
              </p>
            </div>

            <div className="min-w-0 min-[900px]:col-start-2 min-[900px]:row-span-2 min-[900px]:row-start-1">
              <HeroPhotos
                robots={photos}
                featured={featured}
                rateDate={rateDate}
              />
            </div>

            <div className="min-w-0 min-[900px]:col-start-1 min-[900px]:row-start-2">
              <SiteSearchForm id="search-home" />
              {/* On phones, the three catalogues with their live counts
                  (the owner, 2026-10-28), ink only. */}
              <nav
                aria-label="Catalogues"
                className="mt-3 max-w-[600px] border-y border-border-light md:hidden"
              >
                <ul className="flex flex-wrap items-center gap-x-1 text-[15px]">
                  {catalogues.map((c, i) => (
                    <li key={c.href} className="flex items-center gap-x-1">
                      {i > 0 && (
                        <span aria-hidden="true" className="text-muted-dark">
                          ·
                        </span>
                      )}
                      <Link
                        href={c.href}
                        className="inline-flex min-h-11 items-center gap-1.5 px-1 font-bold underline-offset-4 hover:underline"
                      >
                        {c.label}
                        <span className="font-normal text-muted-dark">
                          {c.count}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <p className="mt-3 max-w-[600px] text-[15px] leading-normal text-pretty">
                Open source means the creator shares the plans for free.
                Robotheca doesn&apos;t sell robots.
              </p>
              {tries.length > 0 && (
                <p className="mt-1.5 flex flex-wrap items-center gap-x-[18px] text-[14px] font-medium">
                  <span className="text-muted-dark">Try</span>
                  {tries.map((t) => (
                    <Link
                      key={t.label}
                      href={catalogueHref(t.query)}
                      className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-link-hover"
                    >
                      {t.label}
                    </Link>
                  ))}
                </p>
              )}
            </div>
          </section>

          <div className="mt-[clamp(24px,2.6vw,36px)]">
            <NumbersLine
              figures={{
                robots: library.robots,
                ready: library.ready,
                software: counts.SOFTWARE,
                models: counts.AI_MODEL,
              }}
            />
          </div>

          {fresh.length > 0 && (
            <div className="mt-[clamp(32px,3.4vw,48px)]">
              <NewAdditionsRow
                items={fresh}
                aside={
                  <Link href="/whats-new" className={asideLink}>
                    Everything added, week by week
                  </Link>
                }
              />
            </div>
          )}

          {robots.length === 0 && (
            <div className="mt-10">
              <EmptyState
                tone="light"
                message="No robots are published yet. The first real, buildable robots are on their way."
              />
            </div>
          )}

          <section
            aria-label="How it works"
            className="mt-[clamp(32px,3.4vw,48px)]"
          >
            <ol className="grid border-t-2 border-text-dark sm:grid-cols-3 sm:gap-x-8">
              <li className="grid grid-cols-[36px_minmax(0,1fr)] gap-3 border-b border-border-light py-4">
                <span aria-hidden="true" className={stepNumber}>
                  1
                </span>
                <div>
                  <span className="block text-[17px] font-bold">
                    Pick a robot
                  </span>
                  <p className="mt-[3px] text-[15px] leading-[1.45] text-muted-dark">
                    {cheapest?.cost ? (
                      <>
                        From{" "}
                        {formatCostAmount(
                          cheapest.cost.amount,
                          cheapest.cost.currency,
                        )}
                        {approxEur(cheapest, rateDate) &&
                          ` (${approxEur(cheapest, rateDate)})`}{" "}
                        for{" "}
                        <Link
                          href={`/robots/${cheapest.slug}`}
                          prefetch={false}
                          className="underline underline-offset-4 hover:text-link-hover"
                        >
                          {cheapest.name}
                        </Link>
                        {hasHumanoids ? " to full humanoids." : "."}
                      </>
                    ) : (
                      "Arms, rovers, robot dogs, drones and humanoids."
                    )}
                  </p>
                </div>
              </li>
              <li className="grid grid-cols-[36px_minmax(0,1fr)] gap-3 border-b border-border-light py-4">
                <span aria-hidden="true" className={stepNumber}>
                  2
                </span>
                <div>
                  <span className="block text-[17px] font-bold">
                    Get the free files
                  </span>
                  <p className="mt-[3px] text-[15px] leading-[1.45] text-muted-dark">
                    3D files, code and the parts list, from the creator&apos;s
                    own repository.
                  </p>
                </div>
              </li>
              <li className="grid grid-cols-[36px_minmax(0,1fr)] gap-3 border-b border-border-light py-4">
                <span aria-hidden="true" className={stepNumber}>
                  3
                </span>
                <div>
                  <span className="block text-[17px] font-bold">Build it</span>
                  <p className="mt-[3px] text-[15px] leading-[1.45] text-muted-dark">
                    Print the parts, order the rest from the list, follow the
                    creator&apos;s guide.
                  </p>
                </div>
              </li>
            </ol>
          </section>

          {ready.length > 0 && (
            <section
              aria-labelledby="home-ready"
              className="mt-[clamp(48px,5vw,72px)]"
            >
              <SectionHead
                id="home-ready"
                title="Ready to build"
                aside={
                  <>
                    {ready.length} {ready.length === 1 ? "robot" : "robots"}:
                    well documented, with a license and a known cost ·{" "}
                    <Link
                      href={catalogueHref(query({ build: ["ready"] }))}
                      className={asideLink}
                    >
                      See all
                      <span className="sr-only"> Ready to build robots</span>
                    </Link>
                  </>
                }
              />
              <ul className="mt-5 grid grid-cols-2 gap-5 min-[600px]:grid-cols-3 min-[900px]:grid-cols-4 min-[1200px]:grid-cols-5">
                {ready.slice(0, READY_SHOWN).map((robot, i) => (
                  <li key={robot.slug} className={readyCardClass(i)}>
                    <RobotCard robot={robot} rateDate={rateDate} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Moonshots (src/lib/moonshots.ts): chosen by hand, below Ready
              to build; only published picks with a real description. */}
          {shots.length > 0 && (
            <section
              aria-labelledby="home-moonshots"
              className="mt-[clamp(48px,5vw,72px)]"
            >
              <SectionHead
                id="home-moonshots"
                title="Moonshots"
                aside={
                  <>
                    {MOONSHOTS_LINE}
                    {shots.length > MOONSHOTS_SHOWN && (
                      <>
                        {" · "}
                        <Link
                          href="/collections/moonshots"
                          className={asideLink}
                        >
                          See all {shots.length}
                          <span className="sr-only"> Moonshots</span>
                        </Link>
                      </>
                    )}
                  </>
                }
              />
              <MoonshotCards
                items={shots.slice(0, MOONSHOTS_SHOWN)}
                rateDate={rateDate}
              />
            </section>
          )}

          {types.length > 0 && (
            <section
              aria-labelledby="home-types"
              className="mt-[clamp(48px,5vw,72px)]"
            >
              <SectionHead
                id="home-types"
                title="Browse by type"
                aside={
                  <Link href="/explore" className={asideLink}>
                    All {counts.ROBOTS} robots
                  </Link>
                }
              />
              <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
                {types.map((t) => (
                  <li key={t.href} className="border-b border-border-light">
                    <Link
                      href={t.href}
                      className="group flex items-center gap-3 py-2.5"
                    >
                      <span className="relative h-[54px] w-[72px] flex-none overflow-hidden bg-image-bg">
                        {t.image && (
                          <RobotImage
                            src={t.image.src}
                            alt=""
                            sizes="72px"
                            video={t.image.video}
                            render={t.image.render}
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 text-[16px] font-bold group-hover:text-link-hover">
                        {t.label}
                      </span>
                      <span className="text-[14px] text-muted-dark">
                        {t.count}
                        <span className="sr-only"> robots</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {trending && (
            <div className="mt-[clamp(48px,5vw,72px)]">
              <TrendingBlock list={trending} />
            </div>
          )}

          {collections.tiles.length + collections.others.length > 0 && (
            <section
              aria-labelledby="home-collections"
              className="mt-[clamp(48px,5vw,72px)]"
            >
              <SectionHead
                id="home-collections"
                title="Collections"
                aside={
                  <Link href="/collections" className={asideLink}>
                    All collections
                  </Link>
                }
              />
              <CollectionTiles
                tiles={collections.tiles}
                others={collections.others}
              />
            </section>
          )}
        </Container>

        <section
          aria-labelledby="home-import"
          // The same blue in both themes: white text, a white focus ring.
          className="mt-[clamp(56px,6vw,88px)] bg-accent text-white [&_:focus-visible]:outline-white"
        >
          <Container className="flex flex-wrap items-end justify-between gap-x-14 gap-y-7 py-[clamp(40px,4.4vw,64px)]">
            <div className="min-w-0 flex-[1_1_480px]">
              <h2
                id="home-import"
                className="text-[clamp(26px,2.6vw,36px)] leading-[1.1] font-extrabold tracking-[-0.025em]"
              >
                Your robot is on GitHub? Share it here.
              </h2>
              <ol className="mt-[18px] flex flex-wrap gap-x-7 gap-y-2 text-[16px] leading-[1.45]">
                {[
                  "Paste the link",
                  "We sort your files and prepare the page",
                  "You check it, then publish",
                ].map((step, i) => (
                  <li key={step} className="flex items-baseline gap-2.5">
                    <span
                      aria-hidden="true"
                      className="text-[26px] leading-[0.9] font-extrabold [font-stretch:62%]"
                    >
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <form
              action="/import"
              className="flex h-[54px] max-w-[520px] min-w-0 flex-[1_1_380px] overflow-hidden rounded-input bg-white"
            >
              <label htmlFor="home-repository" className="sr-only">
                GitHub repository link
              </label>
              <input
                id="home-repository"
                name="repository"
                type="text"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                placeholder="github.com/you/your-robot"
                className="min-w-0 flex-1 bg-white px-4 text-[16px] text-[#0b0b0c] placeholder:text-[#55585f] focus-visible:[outline-offset:-4px] focus-visible:outline-[#0b0b0c]"
              />
              <button
                type="submit"
                className="flex-none bg-[#0b0b0c] px-[22px] text-[15px] font-bold text-white hover:bg-[#2b2d31] focus-visible:[outline-offset:-4px]"
              >
                Import
              </button>
            </form>
          </Container>
        </section>

        <Container>
          <RateNote rateDate={rateDate} className="pt-8 pb-2" />
        </Container>
      </div>
    </>
  );
}
