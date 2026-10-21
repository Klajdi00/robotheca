import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/catalogue/catalogue";
import { EXPLORE_TABS } from "@/components/catalogue/explore-tabs";
import { Container } from "@/components/layout/section";
import { Icon } from "@/components/ui/icon";
import { getExploreCounts } from "@/lib/data/explore-counts";
import { getRobotSummaries } from "@/lib/data/robots";
import { type Example, KIND_EXPLAINERS, KIND_ORDER } from "@/lib/learn/kinds";
import { entryHref, getPublishedSoftware } from "@/lib/software/public";

// /start, "Start here" (the owner, 2026-10-17): robots, software and AI
// models explained for beginners, how they fit together, and where to
// begin a first build. Examples link only to published pages.

export const metadata: Metadata = {
  title: "Start here: robots, software and AI models",
  description:
    "What's the difference between a robot, robot software and an AI model, and how they fit together on Robotheca: the body, the tools and the brain.",
  alternates: { canonical: "/start" },
};

const textLink =
  "font-semibold text-link-light underline underline-offset-4 hover:no-underline";

function Examples({
  examples,
  published,
}: {
  examples: Example[];
  published: Set<string>;
}) {
  return (
    <>
      {examples.map((e, i) => {
        const key = `${e.kind}:${e.slug}`;
        const href =
          e.kind === "robot" ? `/robots/${e.slug}` : entryHref(e.slug);
        return (
          <span key={key}>
            {i > 0 && (i === examples.length - 1 ? " and " : ", ")}
            {published.has(key) ? (
              <Link href={href} className={textLink}>
                {e.name}
              </Link>
            ) : (
              e.name
            )}
          </span>
        );
      })}
    </>
  );
}

export default async function StartPage() {
  const [counts, { robots }, software] = await Promise.all([
    getExploreCounts(),
    getRobotSummaries(),
    getPublishedSoftware(),
  ]);
  const published = new Set([
    ...robots.map((r) => `robot:${r.slug}`),
    ...software.map((s) => `software:${s.slug}`),
  ]);
  const link = (kind: "robot" | "software", slug: string, name: string) =>
    published.has(`${kind}:${slug}`) ? (
      <Link
        href={kind === "robot" ? `/robots/${slug}` : entryHref(slug)}
        className={textLink}
      >
        {name}
      </Link>
    ) : (
      name
    );

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <PageHead
        title="Robots, software and AI models: what's the difference?"
        intro="Start here. Robotheca holds three kinds of open-source things that work together: the body, the tools and the brain."
      />

      <Container className="flex flex-col gap-10 py-8 sm:py-10">
        <ul className="grid gap-4 md:grid-cols-3">
          {KIND_ORDER.map((tab) => {
            const k = KIND_EXPLAINERS[tab];
            const titleId = `kind-${tab.toLowerCase()}`;
            return (
              <li key={tab} className="flex">
                <section
                  aria-labelledby={titleId}
                  className="flex w-full flex-col gap-3 rounded-panel border border-border-light bg-card-light p-5"
                >
                  <h2 id={titleId} className="text-[21px] font-extrabold">
                    <span aria-hidden="true" className="mr-2">
                      {k.emoji}
                    </span>
                    {k.title}
                    <span className="block text-[15px] font-semibold text-muted-dark">
                      {k.role}
                    </span>
                  </h2>
                  <p className="text-[15px] leading-relaxed text-text-2">
                    {k.text}
                  </p>
                  <p className="text-[15px] leading-relaxed text-text-2">
                    Example:{" "}
                    <Examples examples={k.examples} published={published} />
                    {k.more ? ` (${k.more})` : "."}
                  </p>
                  <Link
                    href={EXPLORE_TABS[tab].href}
                    className="mt-auto inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-link-light underline-offset-4 hover:underline"
                  >
                    See the {counts[tab]} {k.noun}
                    <Icon name="arrowRight" className="size-4" />
                  </Link>
                </section>
              </li>
            );
          })}
        </ul>

        <section
          aria-labelledby="linked-title"
          className="rounded-panel border border-border-light bg-card-light p-5 sm:p-6"
        >
          <h2 id="linked-title" className="text-[21px] font-extrabold">
            How they fit together
          </h2>
          <p className="mt-2 max-w-[75ch] text-[15px] leading-relaxed text-text-2">
            On Robotheca the three are linked: the body (
            {link("robot", "so-101", "the SO-101 arm")}), the tools (
            {link("software", "lerobot", "LeRobot")}) and the brain (an AI model
            trained for that robot). Each robot&apos;s page lists the software
            that runs on it, and each software or AI model page lists the robots
            that can run it. Few AI models say yet which robot they were trained
            on: read a model&apos;s card before you rely on it.
          </p>
        </section>

        <section
          aria-labelledby="first-build-title"
          className="rounded-panel border border-border-light bg-card-light p-5 sm:p-6"
        >
          <h2 id="first-build-title" className="text-[21px] font-extrabold">
            Your first build
          </h2>
          <p className="mt-2 max-w-[75ch] text-[15px] leading-relaxed text-text-2">
            Start with a beginner robot whose parts list and guide are complete.
            Each robot shows a buildability score: how complete its published
            files are for rebuilding it (
            <Link href="/score" className={textLink}>
              how we score
            </Link>
            ).
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[15px]">
            <li>
              <Link
                href="/collections/beginner"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link-light underline-offset-4 hover:underline"
              >
                Beginner robots
                <Icon name="arrowRight" className="size-4" />
              </Link>
            </li>
            <li>
              <Link
                href="/collections/under-200"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link-light underline-offset-4 hover:underline"
              >
                Robots under €200
                <Icon name="arrowRight" className="size-4" />
              </Link>
            </li>
            <li>
              <Link
                href="/parts"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link-light underline-offset-4 hover:underline"
              >
                What can I build with my parts?
                <Icon name="arrowRight" className="size-4" />
              </Link>
            </li>
          </ul>
        </section>
      </Container>
    </div>
  );
}
