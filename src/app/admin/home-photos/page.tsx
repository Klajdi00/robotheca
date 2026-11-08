import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { getFeaturedCard } from "@/lib/data/featured";
import { homeWeekRepos } from "@/lib/data/home-week";
import { getRobotSummaries } from "@/lib/data/robots";
import { db } from "@/lib/db";
import { CATEGORY_LABELS, type RobotSummary } from "@/lib/robots/explore";
import { weekIndex, weekStart } from "@/lib/robots/featured";
import { PIN_REASONS } from "@/lib/robots/home-photos-store";
import { HOME_PHOTOS } from "@/lib/robots/home-rows";
import { MAX_PINS, WEEK_FLOOR } from "@/lib/robots/home-week";
import { getUser, isAdmin } from "@/lib/session";
import {
  allowAgainAction,
  keepOffAction,
  pinAction,
  unpinAction,
} from "./actions";

// The home photos, week by week (the owner, 2026-11-08): this week's six,
// up to 2 robots pinned for the week, and the robots kept off.

export const metadata: Metadata = {
  title: "Home photos",
  robots: { index: false },
};

const panel = "rounded-panel border border-border bg-panel p-5";
const link = "text-link underline underline-offset-4 hover:text-link-hover";
const small =
  "inline-flex min-h-11 items-center rounded-button border border-border-strong px-3 text-[14px] font-semibold hover:bg-panel-2";

const DONE: Record<string, string> = {
  pinned: "Pinned for this week: it is on the home page now.",
  unpinned: "Unpinned.",
  kept_off: "Kept off the home photos; another robot takes its place.",
  allowed: "It may show again from the next pick.",
};
const ERRORS: Record<string, string> = {
  ...PIN_REASONS,
  unknown: "No published robot has this address.",
  no_photo: "This robot has no photo Robotheca may show.",
};

const DAY = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

function RobotLine({
  robot,
  children,
}: {
  robot: RobotSummary;
  children?: React.ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border py-2">
      <span className="min-w-0">
        <Link href={`/robots/${robot.slug}`} className={link}>
          {robot.name}
        </Link>{" "}
        <span className="text-[14px] text-muted">
          {CATEGORY_LABELS[robot.category]} · @{robot.creator} · scored{" "}
          {robot.buildability ?? "–"}
          {robot.image?.render ? " · 3D render" : ""}
        </span>
      </span>
      {children}
    </li>
  );
}

export default async function HomePhotosPage({
  searchParams,
}: {
  searchParams: Promise<{ done?: string; error?: string }>;
}) {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const { done, error } = await searchParams;
  const now = new Date();
  const week = weekIndex(now);
  const [{ robots }, featured, pins, blocks] = await Promise.all([
    getRobotSummaries(),
    getFeaturedCard(),
    db.homePin.findMany({ where: { week }, orderBy: { createdAt: "asc" } }),
    db.homeBlock.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  const featuredRobot = featured
    ? robots.find((r) => r.slug === featured.slug)
    : undefined;
  // The same pick as the home page (it is stored for the week).
  const shown = await homeWeekRepos(db, {
    robots,
    now,
    count: HOME_PHOTOS - (featuredRobot ? 1 : 0),
    featuredRepo: featuredRobot?.sourceRepo ?? null,
  });
  const byRepo = new Map(robots.map((r) => [r.sourceRepo, r]));
  const pinned = new Set(pins.map((p) => p.repo));

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex max-w-[860px] flex-col gap-6 py-10 sm:py-14">
        <div>
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            Home photos
          </h1>
          <p className="mt-1 max-w-[70ch] text-[14px] text-text-2">
            The six robots beside the home headline change every Monday at 00:00
            UTC (this week began {DAY.format(weekStart(week))}). Robots scored{" "}
            {WEEK_FLOOR} or more with a real photo, one per creator, every type
            before a second of any, never one shown the week before. The
            featured robot comes first. Code can&apos;t tell a diagram or a
            blurry stage shot from a photo: keep such a robot off here.
          </p>
        </div>

        {done && DONE[done] && (
          <p
            role="status"
            className="rounded-card bg-success-bg px-4 py-3 text-[15px] text-success"
          >
            {DONE[done]}
          </p>
        )}
        {error && ERRORS[error] && (
          <p
            role="alert"
            className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
          >
            {ERRORS[error]}
          </p>
        )}

        <section aria-labelledby="week-title" className={panel}>
          <h2 id="week-title" className="text-[19px] font-extrabold">
            This week&apos;s photos
          </h2>
          <ol className="mt-2 flex flex-col">
            {featuredRobot && (
              <RobotLine robot={featuredRobot}>
                <span className="text-[14px] text-muted">
                  Featured (
                  <Link href="/admin/featured" className={link}>
                    Featured robots
                  </Link>
                  )
                </span>
              </RobotLine>
            )}
            {shown.repos.map((repo) => {
              const robot = byRepo.get(repo);
              if (!robot) return null;
              return (
                <RobotLine key={repo} robot={robot}>
                  <span className="flex flex-wrap items-center gap-2">
                    {pinned.has(repo) && (
                      <span className="text-[14px] font-semibold">Pinned</span>
                    )}
                    <form action={keepOffAction}>
                      <input type="hidden" name="repo" value={repo} />
                      <button type="submit" className={small}>
                        Keep off the home page
                      </button>
                    </form>
                  </span>
                </RobotLine>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="pins-title" className={panel}>
          <h2 id="pins-title" className="text-[19px] font-extrabold">
            Pinned for this week ({pins.length} of {MAX_PINS})
          </h2>
          {pins.length > 0 && (
            <ul className="mt-2 flex flex-col">
              {pins.map((pin) => {
                const robot = byRepo.get(pin.repo);
                return robot ? (
                  <RobotLine key={pin.repo} robot={robot}>
                    <form action={unpinAction}>
                      <input type="hidden" name="repo" value={pin.repo} />
                      <button type="submit" className={small}>
                        Unpin
                      </button>
                    </form>
                  </RobotLine>
                ) : null;
              })}
            </ul>
          )}
          {pins.length < MAX_PINS && (
            <form
              action={pinAction}
              className="mt-3 flex flex-wrap items-end gap-3"
            >
              <label className="flex flex-col gap-1.5 text-[14px] font-bold">
                The robot&apos;s name or address
                <input
                  name="robot"
                  required
                  placeholder="lekiwi, or robotheca.org/robots/lekiwi"
                  className="h-11 w-72 max-w-full rounded-input border border-border-strong bg-bg px-3 text-[16px] font-normal"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-90"
              >
                Pin for this week
              </button>
            </form>
          )}
        </section>

        <section aria-labelledby="off-title" className={panel}>
          <h2 id="off-title" className="text-[19px] font-extrabold">
            Kept off the home photos ({blocks.length})
          </h2>
          {blocks.length === 0 ? (
            <p className="mt-2 text-[15px] text-text-2">None.</p>
          ) : (
            <ul className="mt-2 flex flex-col">
              {blocks.map((block) => {
                const robot = byRepo.get(block.repo);
                const allow = (
                  <form action={allowAgainAction}>
                    <input type="hidden" name="repo" value={block.repo} />
                    <button type="submit" className={small}>
                      Show again
                    </button>
                  </form>
                );
                return robot ? (
                  <RobotLine key={block.repo} robot={robot}>
                    {allow}
                  </RobotLine>
                ) : (
                  <li
                    key={block.repo}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2 text-[14px]"
                  >
                    <span className="break-all">
                      {block.repo} (no longer published)
                    </span>
                    {allow}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </Container>
    </div>
  );
}
