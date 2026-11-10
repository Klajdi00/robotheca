import type { Metadata } from "next";
import { PageHead } from "@/components/catalogue/catalogue";
import { Container } from "@/components/layout/section";
import { External } from "@/components/robots/page-ui";
import { getMentions } from "@/lib/data/mentions";
import { getRobotSummaries, getRobotSummariesForCopy } from "@/lib/data/robots";
import { shownQuote } from "@/lib/mentions";
import { libraryNumbers } from "@/lib/robots/numbers";
import { contactEmail } from "@/lib/site";
import {
  getPublishedSoftware,
  getPublishedSoftwareForCopy,
} from "@/lib/software/public";

// /press (the owner, 2026-11-06, item 4b): every mention of Robotheca,
// names in plain text (no logo unless its outlet allows one), at most one
// short quote each, shown only once the owner recorded the yes; then the
// press kit: key figures counted for a ready copy kept 5 minutes
// (src/lib/ready-copies.ts), Robotheca's own logo,
// screenshots of the site, and the contact address. Mentions are added on
// /admin/mentions.

export const PRESS_METADATA: Metadata = {
  title: "Press",
  description:
    "Where Robotheca was mentioned, and its press kit: key figures, logo, screenshots and contact.",
  alternates: { canonical: "/press" },
};

const DAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const h2 = "border-t-2 border-text pt-3 text-[22px] font-extrabold";
const link =
  "text-link underline decoration-1 underline-offset-4 hover:text-link-hover";

export async function PressPage({
  copy = false,
}: {
  /** A ready copy (src/lib/ready-copies.ts): never connection(). */
  copy?: boolean;
}) {
  const [mentions, { robots }, software] = await Promise.all([
    getMentions(),
    copy ? getRobotSummariesForCopy() : getRobotSummaries(),
    copy ? getPublishedSoftwareForCopy() : getPublishedSoftware(),
  ]);
  const n = libraryNumbers(robots);
  const models = software.filter((s) => s.kind === "AI_MODEL").length;
  const figures = [
    { value: n.robots, what: "open-source robots" },
    { value: n.ready, what: "of them Ready to build" },
    { value: software.length - models, what: "software projects" },
    { value: models, what: "AI models" },
  ];

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <PageHead
        title="Press"
        intro="Where Robotheca was mentioned, and what you need to write about it."
      />
      <Container className="flex max-w-[760px] flex-col gap-10 pb-14 text-[17px] leading-relaxed">
        <section aria-labelledby="press-mentions">
          <h2 id="press-mentions" className={h2}>
            Mentioned by
          </h2>
          {mentions.length === 0 ? (
            <p className="mt-3">No mention yet.</p>
          ) : (
            <ul className="mt-3 flex flex-col">
              {mentions.map((m) => {
                const quote = shownQuote(m);
                return (
                  <li key={m.id} className="border-b border-border py-3">
                    <span className="font-bold">{m.name}</span>,{" "}
                    <External href={m.url} className={link}>
                      {m.title}
                    </External>
                    <span className="text-muted">
                      {" "}
                      · {DAY.format(m.date)}
                      {m.language && ` · in ${m.language}`}
                    </span>
                    {quote && (
                      <blockquote className="mt-1.5 border-l-2 border-text pl-3 text-[16px] text-text-2">
                        &ldquo;{quote}&rdquo;
                      </blockquote>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="press-kit">
          <h2 id="press-kit" className={h2}>
            Press kit
          </h2>

          {/* The owner's own words about Robotheca (brief 3, item 1). */}
          <p className="mt-3">
            <a
              href="/about"
              className={`inline-flex min-h-11 items-center ${link}`}
            >
              About Robotheca, in its founder&apos;s words
            </a>
          </p>

          <h3 className="mt-4 text-[18px] font-bold">Key figures, today</h3>
          <ul className="mt-1.5 flex flex-col">
            {figures.map((f) => (
              <li key={f.what} className="border-b border-border py-2">
                <span className="font-bold">
                  {f.value.toLocaleString("en-GB")}
                </span>{" "}
                {f.what}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[14px] text-muted">
            Counted when this page is read, with the rules the site uses (
            <a href="/numbers" className={link}>
              Robotheca in numbers
            </a>
            ).
          </p>

          <h3 className="mt-6 text-[18px] font-bold">Logo</h3>
          <p className="mt-1">
            <a
              href="/press/robotheca-logo.svg"
              download
              className={`inline-flex min-h-11 items-center ${link}`}
            >
              SVG
            </a>
            <span aria-hidden="true"> · </span>
            <a
              href="/press/robotheca-logo-512.png"
              download
              className={`inline-flex min-h-11 items-center ${link}`}
            >
              PNG, 512 × 512
            </a>
          </p>
          <p className="text-[14px] text-muted">
            Robotheca&apos;s own mark, for writing about Robotheca. It is never
            put on a robot or on a creator&apos;s image.
          </p>

          <h3 className="mt-6 text-[18px] font-bold">Screenshots</h3>
          <ul className="mt-2 grid gap-4 sm:grid-cols-2">
            {[
              {
                file: "/press/robotheca-home.jpg",
                alt: "Robotheca's home page: Build your own robot. The plans are free.",
                what: "The home page",
              },
              {
                file: "/press/robotheca-robot-page.jpg",
                alt: "SO-101's page on Robotheca: its photo, Ready to build, View in 3D and Try it in the browser.",
                what: "A robot's page (SO-101)",
              },
            ].map((s) => (
              <li key={s.file}>
                <a href={s.file} download className="block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.file}
                    alt={s.alt}
                    width={1440}
                    height={900}
                    loading="lazy"
                    className="h-auto w-full border border-border"
                  />
                </a>
                <p className="mt-1 text-[14px]">
                  {s.what}, 1440 × 900, 6 November 2026
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[14px] text-muted">
            The robot photos in them belong to their creators, under the
            licenses named on each robot&apos;s page.
          </p>

          {/* The owner, 2026-11-08: a link only (no file was in the
              project), with its credit line. */}
          <h3 className="mt-6 text-[18px] font-bold">Video</h3>
          <p className="mt-1">
            <External
              href="https://www.instagram.com/reel/DfXp5PZMIjA/"
              className={`inline-flex min-h-11 items-center ${link}`}
            >
              MABEL, the reel on Robotheca&apos;s Instagram
            </External>
          </p>
          <p className="text-[14px] text-muted">
            Robot by the MABEL Authors, NYU &amp; University of Toronto; the
            voice is AI-generated.
          </p>

          <h3 className="mt-6 text-[18px] font-bold">Contact</h3>
          <p className="mt-1">
            <a href={`mailto:${contactEmail}`} className={link}>
              {contactEmail}
            </a>
          </p>
        </section>
      </Container>
    </div>
  );
}
