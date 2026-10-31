import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Container } from "@/components/layout/section";
import { RobotCard } from "@/components/robots/robot-card";
import { SoftwareCard } from "@/components/software/catalogue/software-card";
import { EmptyState } from "@/components/ui/empty-state";
import { getRobotSummaries } from "@/lib/data/robots";
import { db } from "@/lib/db";
import { favouriteSlugs } from "@/lib/favourites";
import { cx } from "@/lib/cx";
import { getSession } from "@/lib/session";
import { getPublishedSoftware } from "@/lib/software/public";

// "My favourites" (docs/ACCOUNTS_PLAN.md a): what the person marked with
// the heart, newest first, in three tabs as on Explore (Robots, Software,
// AI models). Private: only the person signed in sees it. A heart tapped
// here empties but its card stays until the page is opened again, so a
// mistaken tap can be undone. Entries no longer published are counted,
// never shown.

export const metadata: Metadata = {
  title: "Your favourites",
  robots: { index: false },
};

const TABS = {
  robots: {
    title: "Robots",
    empty: "Tap the heart on any robot to keep it here.",
    href: "/explore",
    browse: "Explore robots",
  },
  software: {
    title: "Software",
    empty: "Tap the heart on any software to keep it here.",
    href: "/software",
    browse: "Explore software",
  },
  "ai-models": {
    title: "AI models",
    empty: "Tap the heart on any AI model to keep it here.",
    href: "/ai-models",
    browse: "Explore AI models",
  },
} as const;

type Tab = keyof typeof TABS;

const isTab = (value: unknown): value is Tab =>
  typeof value === "string" && value in TABS;

export default async function FavouritesPage({
  searchParams,
}: PageProps<"/account/favourites">) {
  const session = await getSession();
  if (!session) redirect("/login?next=/account/favourites");
  const params = await searchParams;
  const tab: Tab = isTab(params.tab) ? params.tab : "robots";

  const [slugs, { robots, rates }, software] = await Promise.all([
    favouriteSlugs(db, session.user.id),
    getRobotSummaries(),
    getPublishedSoftware(),
  ]);
  const robotsBySlug = new Map(robots.map((r) => [r.slug, r]));
  const softwareBySlug = new Map(software.map((s) => [s.slug, s]));
  const savedRobots = slugs.robots.flatMap((slug) => {
    const robot = robotsBySlug.get(slug);
    return robot ? [robot] : [];
  });
  const savedSoftware = slugs.software.flatMap((slug) => {
    const entry = softwareBySlug.get(slug);
    return entry ? [entry] : [];
  });
  const lists = {
    robots: savedRobots,
    software: savedSoftware.filter((e) => e.kind === "SOFTWARE"),
    "ai-models": savedSoftware.filter((e) => e.kind === "AI_MODEL"),
  };
  const hidden =
    slugs.robots.length -
    savedRobots.length +
    (slugs.software.length - savedSoftware.length);
  const rateDate = rates?.date ?? null;

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <p className="text-[14px]">
          <Link
            href="/account"
            className="inline-flex min-h-11 items-center text-text-2 hover:text-text"
          >
            Your account
          </Link>
        </p>
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          Your favourites
        </h1>
        <p className="mt-2 max-w-[640px] text-[16px] text-text-2">
          Only you see this list. Tap a heart to remove it.
        </p>

        <nav aria-label="Favourites" className="mt-4">
          <ul className="flex gap-x-7 overflow-x-auto border-b-2 border-text">
            {(Object.keys(TABS) as Tab[]).map((t) => (
              <li key={t} className="flex-none">
                <Link
                  href={
                    t === "robots"
                      ? "/account/favourites"
                      : `/account/favourites?tab=${t}`
                  }
                  aria-current={t === tab ? "page" : undefined}
                  className={cx(
                    "-mb-[2px] inline-flex min-h-11 items-baseline gap-[7px] border-b-[3px] pt-2.5 pb-[9px] text-[16px] font-bold whitespace-nowrap",
                    t === tab
                      ? "border-text text-text"
                      : "border-transparent text-muted hover:text-text",
                  )}
                >
                  {TABS[t].title}
                  <span className="text-[13px] font-medium text-muted">
                    {lists[t].length}
                    <span className="sr-only">
                      {lists[t].length === 1 ? " favourite" : " favourites"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-5">
          {tab === "robots" && savedRobots.length > 0 ? (
            // Two columns on phones, as on Explore.
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
              {savedRobots.map((robot, i) => (
                <li key={robot.slug} className="flex">
                  <RobotCard
                    robot={robot}
                    rateDate={rateDate}
                    headingLevel={2}
                    eager={i < 4}
                  />
                </li>
              ))}
            </ul>
          ) : tab !== "robots" && lists[tab].length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] sm:gap-4">
              {lists[tab].map((entry) => (
                <li key={entry.slug} className="flex">
                  <SoftwareCard entry={entry} headingLevel={2} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              message={TABS[tab].empty}
              action={{ href: TABS[tab].href, label: TABS[tab].browse }}
            />
          )}
        </div>

        {hidden > 0 && (
          <p className="mt-6 text-[14px] text-muted">
            {hidden === 1
              ? "1 of your favourites is no longer on Robotheca."
              : `${hidden} of your favourites are no longer on Robotheca.`}
          </p>
        )}
      </Container>
    </div>
  );
}
