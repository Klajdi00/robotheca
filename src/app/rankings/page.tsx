import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Container } from "@/components/layout/section";
import {
  LIST_SIZE,
  peopleWords,
  type Ranked,
  START_ROBOTS,
  WINDOW_DAYS,
} from "@/lib/build-interest/ranking";
import { loadRankings } from "@/lib/build-interest/rankings-data";
import { MIN_SHOWN } from "@/lib/build-interest/rules";
import type { RobotCategory } from "@/lib/robot-yaml";
import { CATEGORY_LABELS } from "@/lib/robots/explore";

// Rankings (track A, B13, the owner's yes of 2026-11-08): "Most wanted to
// build" from the "I'd build this" marks (real counts, from three people;
// "Not enough marks yet" until enough robots have them), "New this month",
// and one line for "Most built", which waits for "I built this". Never
// touched by a sponsor (docs/SPONSORS.md). Made at each visit: the counts
// are the database's own at that moment.

export const metadata: Metadata = {
  title: "Rankings",
  description:
    "The robots people most want to build, from their own marks on Robotheca, and the robots added this month.",
  alternates: { canonical: "/rankings" },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";
const h2 = "text-[clamp(22px,2.4vw,28px)] leading-tight font-extrabold";
const h3 = "text-[17px] font-bold";
const DAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Paris",
});
const MONTH = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const typeOf = (category: string) =>
  CATEGORY_LABELS[category as RobotCategory] ?? category;

function RankedList({ robots, period }: { robots: Ranked[]; period: string }) {
  if (robots.length === 0) {
    return (
      <p className="text-[15px] text-text-2">
        No robot was marked by {MIN_SHOWN} people or more {period}.
      </p>
    );
  }
  return (
    <ol className="flex list-decimal flex-col pl-6 text-[16px]">
      {robots.map((robot) => (
        <li key={robot.slug} className="py-2.5 pl-1">
          <Link href={`/robots/${robot.slug}`} className={`font-bold ${link}`}>
            {robot.name}
          </Link>
          <span className="text-text-2">
            {" "}
            · {typeOf(robot.category)} · {peopleWords(robot.count)}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default async function RankingsPage() {
  await connection();
  const now = new Date();
  const { wanted, added } = await loadRankings(now);
  const shown = added.slice(0, LIST_SIZE);

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-10 py-10 sm:py-14">
        <header className="max-w-[70ch]">
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            Rankings
          </h1>
          <p className="mt-2 text-[17px] leading-relaxed text-text-2">
            What people on Robotheca want to build, counted from their own
            marks, and what is new. Real counts only; no sponsor changes an
            order.
          </p>
        </header>

        {wanted.state !== "off" && (
          <section
            aria-labelledby="wanted"
            className="flex max-w-[70ch] flex-col gap-4"
          >
            <h2 id="wanted" className={h2}>
              Most wanted to build
            </h2>
            {wanted.state === "not_yet" ? (
              <>
                <p className="text-[16px] font-bold">Not enough marks yet.</p>
                <p className="text-[15px] leading-relaxed text-text-2">
                  This list starts once {START_ROBOTS} robots have each been
                  marked by {MIN_SHOWN} people or more. To add yours, open a
                  robot&apos;s page and press &ldquo;I&apos;d build this&rdquo;.{" "}
                  <Link href="/explore" className={link}>
                    Browse the robots
                  </Link>
                  .
                </p>
              </>
            ) : (
              <>
                <p className="text-[15px] leading-relaxed text-text-2">
                  Robots that {MIN_SHOWN} people or more marked with
                  &ldquo;I&apos;d build this&rdquo;, the most first. Robotheca
                  shows how many people, never who.
                </p>
                <h3 className={h3}>In the last {WINDOW_DAYS} days</h3>
                <RankedList
                  robots={wanted.last30}
                  period={`in the last ${WINDOW_DAYS} days`}
                />
                <h3 className={h3}>Since the start</h3>
                <RankedList robots={wanted.allTime} period="so far" />
              </>
            )}
          </section>
        )}

        <section
          aria-labelledby="new"
          className="flex max-w-[70ch] flex-col gap-4"
        >
          <h2 id="new" className={h2}>
            New this month
          </h2>
          {shown.length === 0 ? (
            <p className="text-[15px] text-text-2">
              No robot was added yet in {MONTH.format(now)}.
            </p>
          ) : (
            <ul className="flex flex-col text-[16px]">
              {shown.map((robot) => (
                <li key={robot.slug} className="py-2.5">
                  <Link
                    href={`/robots/${robot.slug}`}
                    className={`font-bold ${link}`}
                  >
                    {robot.name}
                  </Link>
                  <span className="text-text-2">
                    {" "}
                    · {typeOf(robot.category)} · added{" "}
                    {DAY.format(robot.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[15px] text-text-2">
            {added.length > shown.length &&
              `${added.length} robots were added in ${MONTH.format(now)}; these are the newest ${shown.length}. `}
            <Link href="/whats-new" className={link}>
              Every addition, week by week
            </Link>
            .
          </p>
        </section>

        <section
          aria-labelledby="built"
          className="flex max-w-[70ch] flex-col gap-2"
        >
          <h2 id="built" className={h2}>
            Most built
          </h2>
          <p className="text-[15px] text-text-2">
            Coming with &ldquo;I built this&rdquo;.
          </p>
        </section>
      </Container>
    </div>
  );
}
