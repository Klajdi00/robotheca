import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Container } from "@/components/layout/section";
import { CopyButton } from "@/components/software/copy-button";
import { getRobotSummaries } from "@/lib/data/robots";
import { getUser, isAdmin } from "@/lib/session";
import { siteUrl } from "@/lib/site";
import { isNew, NEW_DAYS, xDraft, xLength } from "@/lib/whats-new";

// A draft X post for each robot added in the last 14 days (the owner,
// 2026-11-06, item 4a), written from the robot's facts only. Robotheca
// never posts: the owner copies a draft, or opens X's own post page with
// the text in it, and presses Post there, or not. Admins only.

export const metadata: Metadata = {
  title: "Draft X posts",
  robots: { index: false },
};

const ADDED = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Paris",
});

export default async function XPostsPage() {
  await connection();
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const { robots } = await getRobotSummaries();
  const now = new Date();
  const fresh = robots
    .filter((r) => isNew(r.createdAt, now))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <h1 className="text-[clamp(28px,3.2vw,40px)] leading-tight font-extrabold">
          Draft X posts
        </h1>
        <p className="max-w-[70ch] text-[16px] text-text-2">
          One draft for each robot added in the last {NEW_DAYS} days, from its
          facts on Robotheca. Robotheca never posts: copy a draft, or open it in
          X, read it, and press Post there yourself.
        </p>
        {fresh.length === 0 ? (
          <p className="text-[16px] text-text-2">
            No robot was added in the last {NEW_DAYS} days.
          </p>
        ) : (
          <ol className="flex max-w-[760px] flex-col gap-6">
            {fresh.map((robot) => {
              const text = xDraft(robot, `${siteUrl}/robots/${robot.slug}`);
              return (
                <li
                  key={robot.slug}
                  className="flex flex-col gap-2 border-t border-border pt-3"
                >
                  <p className="text-[15px]">
                    <Link
                      href={`/robots/${robot.slug}`}
                      className="font-bold text-link underline underline-offset-4 hover:text-link-hover"
                    >
                      {robot.name}
                    </Link>
                    <span className="text-muted">
                      {" "}
                      · added {ADDED.format(robot.createdAt)}
                    </span>
                  </p>
                  <pre className="rounded-card border border-border bg-panel-2 p-3 font-sans text-[15px] leading-relaxed whitespace-pre-wrap">
                    {text}
                  </pre>
                  <div className="flex flex-wrap items-center gap-3 text-[14px]">
                    <CopyButton
                      text={text}
                      label="Copy"
                      hiddenLabel={`the draft for ${robot.name}`}
                    />
                    <a
                      href={`https://x.com/intent/post?text=${encodeURIComponent(text)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-link-hover"
                    >
                      Open in X (nothing is posted until you press Post)
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    <span className="text-muted">{xLength(text)} of 280</span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </Container>
    </div>
  );
}
