import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { BreadcrumbData } from "@/components/layout/breadcrumb-data";
import { LegalPage, link, strong } from "@/components/legal/legal-page";
import { getRobotSummaries } from "@/lib/data/robots";
import {
  CHEAPEST_HUMANOIDS,
  GUIDE_UPDATED,
} from "@/lib/guides/cheapest-humanoids";

// /guides/cheapest-humanoids (the owner's go, 2026-10-21): two-legged
// robots, cheapest first, with each cost quoted from its creator
// (src/lib/guides/cheapest-humanoids.ts). The buildability is read live.

export const metadata: Metadata = {
  title: "The cheapest open-source humanoids to build",
  description:
    "Open-source two-legged robots you can build, cheapest first, with each cost quoted from its creator, its license and its buildability.",
  alternates: { canonical: "/guides/cheapest-humanoids" },
};

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
/** "under 356" → "under approx. €356"; "53–89" → "approx. €53–89". */
const euros = (eur: string) =>
  eur.startsWith("under ")
    ? `under approx. €${eur.slice(6)}`
    : `approx. €${eur}`;

/** The robot's name, linked to its page when it has one. */
function Name({ name, href }: { name: string; href?: string }) {
  return href ? (
    <Link
      href={href}
      className={`-my-2 inline-flex min-h-11 items-center font-semibold ${link}`}
    >
      {name}
    </Link>
  ) : (
    <span className="font-semibold text-text">{name}</span>
  );
}

const cell = "px-2 py-2.5 align-top";
const head = "px-2 py-2 text-left font-semibold";

export default async function CheapestHumanoidsPage() {
  await connection();
  const { robots } = await getRobotSummaries();
  const bySlug = new Map(robots.map((r) => [r.slug, r]));
  const rows = CHEAPEST_HUMANOIDS.map((entry) => {
    const robot = entry.slug ? bySlug.get(entry.slug) : undefined;
    return {
      entry,
      href: robot ? `/robots/${robot.slug}` : entry.href,
      buildability: robot?.buildability ?? null,
    };
  });

  return (
    <LegalPage
      title="The cheapest open-source humanoids to build"
      updated={day(GUIDE_UPDATED)}
      above={
        <>
          <BreadcrumbData
            trail={[
              { name: "Guides", href: "/guides" },
              {
                name: "The cheapest open-source humanoids to build",
                href: "/guides/cheapest-humanoids",
              },
            ]}
          />
          <nav aria-label="Breadcrumb" className="mb-6 text-[14px] font-medium">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                <Link
                  href="/guides"
                  className="inline-flex min-h-11 items-center text-muted hover:text-text"
                >
                  Guides
                </Link>
              </li>
              <li aria-hidden="true" className="text-muted">
                /
              </li>
              <li aria-current="page">
                The cheapest open-source humanoids to build
              </li>
            </ol>
          </nav>
        </>
      }
    >
      <p>
        Two-legged robots you can build yourself, cheapest first, with the cost{" "}
        <strong className={strong}>as their creators state it</strong>. What a
        cost covers differs from one project to another (shipping, filament,
        tools, a phone or a computer may be left out), and prices change: read
        each creator&apos;s note before you buy. Only robots with an open
        license file are listed.
      </p>

      {/* Phones: one block per robot, the cost first in view. */}
      <ol
        aria-label="Open-source humanoids, cheapest first"
        className="flex flex-col border-t border-border/70 md:hidden"
      >
        {rows.map(({ entry, href, buildability }) => (
          <li
            key={entry.name}
            className="flex flex-col gap-1 border-b border-border/70 py-3 text-[15px]"
          >
            <Name name={entry.name} href={href} />
            <p>
              &ldquo;{entry.quote}&rdquo;{" "}
              <span className="text-muted">({entry.source})</span>
            </p>
            <p className="text-[14px]">
              {euros(entry.eur)} · {entry.license}
              {entry.size && ` · ${entry.size}`}
              {buildability !== null && ` · Buildability ${buildability}`}
            </p>
            {entry.tag && <p className="text-[13px] text-muted">{entry.tag}</p>}
            {entry.note && (
              <p className="text-[13px] text-muted">{entry.note}</p>
            )}
          </li>
        ))}
      </ol>

      <div className="-mx-1 hidden overflow-x-auto px-1 md:block">
        <table className="w-full min-w-[640px] border-collapse text-[14px]">
          <caption className="sr-only">
            Open-source humanoids, cheapest first, with their creators&apos;
            stated costs
          </caption>
          <thead>
            <tr className="border-b border-border text-[12px] text-muted">
              <th scope="col" className={head}>
                Robot
              </th>
              <th scope="col" className={head}>
                Size
              </th>
              <th scope="col" className={head}>
                The creator says
              </th>
              <th scope="col" className={head}>
                Approx. €
              </th>
              <th scope="col" className={head}>
                License
              </th>
              <th scope="col" className={head}>
                Buildability
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ entry, href, buildability }) => {
              return (
                <tr key={entry.name} className="border-b border-border/70">
                  <th scope="row" className={`${cell} text-left font-normal`}>
                    <Name name={entry.name} href={href} />
                    {entry.tag && (
                      <span className="mt-1 block text-[12px] text-muted">
                        {entry.tag}
                      </span>
                    )}
                    {entry.note && (
                      <span className="mt-1 block text-[12px] text-muted">
                        {entry.note}
                      </span>
                    )}
                  </th>
                  <td className={cell}>{entry.size || "–"}</td>
                  <td className={cell}>
                    &ldquo;{entry.quote}&rdquo;{" "}
                    <span className="text-muted">({entry.source})</span>
                  </td>
                  <td className={`${cell} whitespace-nowrap tabular-nums`}>
                    {entry.eur}
                  </td>
                  <td className={cell}>{entry.license}</td>
                  <td className={`${cell} tabular-nums`}>
                    {buildability ?? "–"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p>
        <strong className={strong}>Non-commercial licenses:</strong> Microban
        (CC BY-NC-SA 4.0) and PhoneBot&apos;s hardware (CC BY-NC 4.0) may be
        built and shared, not sold.
      </p>
      <p>
        <strong className={strong}>Left out:</strong> robots that state a cost
        but have no license file (so they are not open source), and humanoids
        whose creators state no cost. All humanoids are in{" "}
        <Link href="/explore/humanoids" className={link}>
          Explore
        </Link>
        .
      </p>
      <p>
        <strong className={strong}>How to read the table.</strong> Buildability
        is Robotheca&apos;s score of how completely a robot is documented (
        <Link href="/score" className={link}>
          how we score
        </Link>
        ). On each robot&apos;s page, the parts list can be multiplied for
        several robots (&ldquo;Robots to build&rdquo;).
      </p>
      <p className="text-[14px] text-muted">
        Euro amounts use the ECB rate of 21 October 2026 (1 EUR = 1.12 USD =
        7.50 CNY), for comparison only.
      </p>
    </LegalPage>
  );
}
