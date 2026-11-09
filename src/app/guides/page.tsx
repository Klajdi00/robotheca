import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/section";
import { PUBLISHED_GUIDES } from "@/lib/guides/published";

// /guides (track C, the brief of 2026-11-09, item 4): the published guides,
// newest first, each with what it holds and when it was last updated.
// Static: the list is in the code (src/lib/guides/published.ts).

export const metadata: Metadata = {
  title: "Guides",
  description:
    "Robotheca's guides to open-source robots: comparisons with each figure quoted from its creator.",
  alternates: { canonical: "/guides" },
};

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export default function GuidesPage() {
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <h1 className="text-[clamp(32px,3.4vw,42px)] leading-tight font-extrabold">
          Guides
        </h1>
        <p className="mt-3 max-w-[60ch] text-[17px] leading-normal text-text-2">
          Comparisons and lists written by Robotheca, each figure quoted from
          the creators&apos; own files.
        </p>
        <ul className="mt-8 flex max-w-[70ch] flex-col border-t-2 border-text">
          {PUBLISHED_GUIDES.map((guide) => (
            <li key={guide.href} className="border-b border-border">
              <Link
                href={guide.href}
                className="group flex min-h-11 flex-col gap-1 py-4"
              >
                <span className="text-[19px] font-bold group-hover:text-link-hover group-hover:underline">
                  {guide.title}
                </span>
                <span className="text-[15px] leading-normal text-text-2">
                  {guide.description}
                </span>
                <span className="text-[13px] text-muted">
                  Last updated: {day(guide.updated)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
