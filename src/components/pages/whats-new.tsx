import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { getRobotSummaries, getRobotSummariesForCopy } from "@/lib/data/robots";
import { CATEGORY_NAMES } from "@/lib/software/names";
import {
  getPublishedSoftware,
  getPublishedSoftwareForCopy,
} from "@/lib/software/public";
import {
  ADDITION_NAMES,
  additions,
  byWeek,
  isNew,
  weeksHref,
  weeksPage,
} from "@/lib/whats-new";

// "What's new" (the owner, 2026-11-06, item 4a): every robot, software
// entry and AI model added to Robotheca, by week, newest first, with an
// RSS feed (/whats-new/feed.xml). Read from the database for a ready copy
// kept 5 minutes (src/lib/ready-copies.ts), as /numbers is: the days of
// addition are the real ones.

export const WHATS_NEW_METADATA: Metadata = {
  title: "What's new",
  description:
    "Every robot, software project and AI model added to Robotheca, week by week, with an RSS feed.",
  alternates: {
    canonical: "/whats-new",
    types: { "application/rss+xml": "/whats-new/feed.xml" },
  },
};

const WEEK = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const DAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Paris",
});

/** An earlier page's metadata: its own address, its place in the list. */
export function earlierWeeksMetadata(page: number): Metadata {
  return {
    ...WHATS_NEW_METADATA,
    title: `What's new: earlier weeks, page ${page}`,
    alternates: {
      ...WHATS_NEW_METADATA.alternates,
      canonical: weeksHref(page),
    },
  };
}

const pageLink =
  "inline-flex min-h-11 items-center rounded-button border-2 border-text px-[18px] text-[15px] font-bold hover:bg-panel-2";

export async function WhatsNewPage({
  copy = false,
  page: pageNumber = 1,
}: {
  /** A ready copy (src/lib/ready-copies.ts): never connection(). */
  copy?: boolean;
  /** 1: the last 4 weeks (/whats-new); n: /whats-new/earlier/n. */
  page?: number;
}) {
  const [{ robots }, software] = await Promise.all([
    copy ? getRobotSummariesForCopy() : getRobotSummaries(),
    copy ? getPublishedSoftwareForCopy() : getPublishedSoftware(),
  ]);
  const now = new Date();
  // The last 4 weeks on /whats-new, the earlier ones 4 by 4 (the owner,
  // 2026-11-11): one page of every week drew 10,796 elements live.
  const shown = weeksPage(
    byWeek(additions(robots, software, (s) => CATEGORY_NAMES[s.category])),
    pageNumber,
  );
  if (!shown) notFound();
  const { weeks, page, pages, ahead } = shown;

  // A page that will exist in the coming weeks (PAGES_AHEAD): empty, kept
  // out of search engines, never "not found" (src/lib/whats-new.ts).
  if (ahead) {
    return (
      <div className="flex-1 bg-bg text-text">
        <meta name="robots" content="noindex" />
        <Container className="flex flex-col gap-6 py-10 sm:py-14">
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            What&apos;s new: earlier weeks
          </h1>
          <p className="max-w-[70ch] text-[17px] leading-relaxed text-text-2">
            No earlier weeks here yet. The oldest additions are on page {pages}.
          </p>
          <p>
            <Link href={weeksHref(pages)} className={pageLink}>
              The oldest weeks
            </Link>
          </p>
        </Container>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-8 py-10 sm:py-14">
        <header className="max-w-[70ch]">
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            {page === 1 ? "What's new" : "What's new: earlier weeks"}
          </h1>
          <p className="mt-2 text-[17px] leading-relaxed text-text-2">
            Every robot, software project and AI model added to Robotheca, week
            by week, newest first. Also as an{" "}
            <a
              href="/whats-new/feed.xml"
              className="text-link underline underline-offset-4 hover:text-link-hover"
            >
              RSS feed
            </a>
            .
          </p>
        </header>

        {weeks.map(({ week, items }) => (
          <section
            key={week}
            aria-labelledby={`week-${week}`}
            className="flex flex-col"
          >
            <h2
              id={`week-${week}`}
              className="border-b-2 border-text pb-2 text-[20px] font-extrabold"
            >
              Week of {WEEK.format(new Date(`${week}T00:00:00Z`))}
              <span className="ml-2 text-[15px] font-semibold text-muted">
                {items.length} {items.length === 1 ? "addition" : "additions"}
              </span>
            </h2>
            <ul className="flex flex-col">
              {items.map((item) => (
                <li
                  key={`${item.kind}:${item.slug}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-border py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-muted">
                      {isNew(item.addedAt, now) && (
                        <>
                          <span className="font-bold text-link">New</span>{" "}
                          ·{" "}
                        </>
                      )}
                      {ADDITION_NAMES[item.kind]}
                      {item.detail && ` · ${item.detail}`}
                    </p>
                    <p className="text-[16px] font-bold [overflow-wrap:anywhere]">
                      <Link
                        href={item.href}
                        prefetch={false}
                        className="inline-flex min-h-11 items-center hover:text-link-hover"
                      >
                        {item.name}
                      </Link>
                    </p>
                    {item.summary && (
                      <p className="max-w-[80ch] text-[14px] leading-snug text-text-2">
                        {item.summary}
                      </p>
                    )}
                  </div>
                  <time
                    dateTime={item.addedAt.toISOString()}
                    className="text-[13px] whitespace-nowrap text-muted"
                  >
                    {DAY.format(item.addedAt)}
                  </time>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* Between the pages of weeks: real links, 44 px. */}
        {pages > 1 && (
          <nav
            aria-label="More weeks"
            className="flex flex-wrap items-center gap-3"
          >
            {page > 1 && (
              <Link href={weeksHref(page - 1)} className={pageLink}>
                Newer weeks
              </Link>
            )}
            {page < pages && (
              <Link href={weeksHref(page + 1)} className={pageLink}>
                Earlier weeks
              </Link>
            )}
            <span className="text-[14px] text-muted">
              Page {page} of {pages}
            </span>
          </nav>
        )}
      </Container>
    </div>
  );
}
