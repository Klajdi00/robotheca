import Link from "next/link";
import { REASON_NOTE, USE_LABEL } from "@/components/robots/license-notes";
import {
  External,
  inlineLink,
  linkStyle,
  panel,
} from "@/components/robots/page-ui";
import { Price } from "@/components/robots/price";
import { NoPhoto } from "@/components/robots/robot-photo";
import type { RobotPageData } from "@/lib/data/robots";
import { classifyLicense } from "@/lib/licenses";
import {
  CATEGORY_LABELS,
  CATEGORY_PLURALS,
  LEVEL_LABELS,
} from "@/lib/robots/explore";
import { categoryScope } from "@/lib/robots/collections";
import { spdxUrl } from "@/lib/robots/links";
import { OFFERS, PLATFORM_NAMES, readListing } from "@/lib/robots/listing";

// The page of a robot hosted outside GitHub (docs/HOSTED_ELSEWHERE.md, the
// owner, 2026-10-24): Robotheca's facts, typed by hand on the day they were
// read, and the original page, where every file stays. Nothing here comes
// from a script reading OSHWHub or MakerWorld.

/** "24 October 2026" for "2026-10-24". */
function readableDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? day
    : date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      });
}

const chip = "rounded-chip border border-border-strong px-2.5 py-1 text-text-2";

export function HostedElsewhere({ data }: { data: RobotPageData }) {
  const { robot, cost, costEur, rates } = data;
  const listing = readListing(robot.listing);
  const platform =
    PLATFORM_NAMES[robot.sourcePlatform as keyof typeof PLATFORM_NAMES];
  const license = classifyLicense(robot.hardwareLicense);
  const use = robot.commercialUse;
  const note =
    robot.commercialUseNote ??
    (use === "YES" ? undefined : REASON_NOTE[license.reason]);
  const spdxHref = spdxUrl(robot.hardwareLicense);
  const readOn = listing?.readAt ? readableDay(listing.readAt) : null;
  const creator = listing?.creator;

  const sections = [
    { id: "overview", label: "Overview" },
    { id: "photo", label: "Photo" },
    { id: "files", label: "Build files" },
    { id: "community", label: "Community" },
  ];

  return (
    <div className="flex-1 bg-bg text-text">
      <div className="mx-auto flex w-full max-w-page flex-col lg:flex-row">
        <nav
          aria-label="Robot sections"
          className="flex gap-1 overflow-x-auto border-b border-border px-4 py-2 sm:px-7 lg:sticky lg:top-0 lg:h-fit lg:w-[200px] lg:flex-none lg:flex-col lg:border-r lg:border-b-0 lg:px-3 lg:py-5"
        >
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="inline-flex min-h-11 flex-none items-center rounded-button px-3 text-[14px] whitespace-nowrap text-text-2 hover:bg-panel hover:text-text"
            >
              {s.label}
            </a>
          ))}
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-5 px-4 pt-5 pb-14 sm:px-7">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href="/explore"
                  className="inline-flex min-h-11 items-center text-text-2 hover:text-text"
                >
                  Robots
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li>
                <Link
                  href={categoryScope(robot.category).path}
                  className="inline-flex min-h-11 items-center text-text-2 hover:text-text"
                >
                  {CATEGORY_PLURALS[robot.category]}
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li aria-current="page" className="text-text">
                {robot.name}
              </li>
            </ol>
          </nav>

          <header
            id="overview"
            className="flex scroll-mt-4 flex-wrap gap-x-8 gap-y-5"
          >
            <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-3">
              <h1 className="text-[clamp(32px,3.4vw,42px)] leading-tight font-extrabold">
                {robot.name}
              </h1>
              <p className="max-w-[65ch] text-[17px] leading-relaxed text-text-2">
                {robot.summary}
              </p>
              <ul
                aria-label="Tags"
                className="flex flex-wrap gap-2 text-[13px]"
              >
                <li className={chip}>{CATEGORY_LABELS[robot.category]}</li>
                <li className={`${chip} font-semibold`}>Files on {platform}</li>
                {license.reason === "allowed" && (
                  <li className={chip}>Open source</li>
                )}
                {robot.labels.includes("work_in_progress") && (
                  <li className="rounded-chip bg-warning-bg px-2.5 py-1 font-semibold text-warning">
                    Work in progress
                  </li>
                )}
              </ul>
              <p className="text-[14px] leading-relaxed text-muted">
                Created by{" "}
                {creator?.profileUrl ? (
                  <External
                    href={creator.profileUrl}
                    className={`font-semibold ${inlineLink}`}
                  >
                    {creator.name}
                  </External>
                ) : (
                  <span className="font-semibold">{creator?.name}</span>
                )}{" "}
                on{" "}
                <External href={robot.sourceRepo} className={inlineLink}>
                  {platform}
                </External>
                . The files stay on the creator&apos;s page: Robotheca hosts
                none of them.
                {/* How the facts were checked is kept in listing.checked,
                    in the owner's words; the page says only when they
                    were read (the owner, 2026-10-24). */}
                {readOn && <> Facts read on {readOn}.</>}
              </p>
            </div>

            <div className="flex flex-[1_1_300px] flex-col gap-4">
              <div className="flex flex-wrap gap-2.5">
                <External
                  href={robot.sourceRepo}
                  className="inline-flex h-11 items-center gap-2 rounded-button bg-accent px-4.5 text-[15px] font-bold text-white hover:brightness-110"
                >
                  Open on {platform}
                </External>
              </div>
              <div className="flex flex-col gap-3">
                <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 text-[14px]">
                  <dt className="text-muted">License</dt>
                  <dd className="flex min-h-11 flex-col justify-center py-1">
                    <span className="font-semibold">
                      {listing?.licenseAsStated ?? robot.hardwareLicense}
                    </span>
                    <span className="text-[12px] text-muted">
                      As {platform} states it, for the whole project
                      {spdxHref && (
                        <>
                          {" "}
                          (SPDX{" "}
                          <External href={spdxHref} className={inlineLink}>
                            {robot.hardwareLicense}
                          </External>
                          )
                        </>
                      )}
                    </span>
                  </dd>
                  <dt className="text-muted">Commercial use</dt>
                  <dd
                    className={`flex min-h-11 items-center font-semibold ${
                      use === "YES" ? "text-success" : "text-warning"
                    }`}
                  >
                    {USE_LABEL[use]}
                  </dd>
                </dl>
                {note && (
                  <p
                    role="note"
                    className="rounded-card bg-warning-bg px-3 py-2 text-[13px] leading-snug text-warning"
                  >
                    {note}
                  </p>
                )}
              </div>
            </div>
          </header>

          <div className="flex flex-wrap items-start gap-5">
            <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-5">
              <section
                id="photo"
                aria-labelledby="photo-title"
                className="scroll-mt-4 overflow-hidden rounded-panel border border-border bg-panel"
              >
                <h2 id="photo-title" className="sr-only">
                  Photo
                </h2>
                <figure>
                  <div className="relative h-[clamp(220px,36vw,380px)] stage">
                    <NoPhoto
                      tone="dark"
                      message={
                        use === "YES"
                          ? `Robotheca doesn't copy photos from ${platform}.`
                          : use === "NO"
                            ? "Its license doesn't let Robotheca show its photos."
                            : "Robotheca shows photos only when commercial use is clearly allowed."
                      }
                      className="absolute inset-0"
                    />
                  </div>
                  <figcaption className="flex min-h-11 flex-wrap items-center gap-x-1.5 border-t border-border px-4 text-[13px] text-muted">
                    <External
                      href={robot.sourceRepo}
                      className={`inline-flex min-h-11 items-center ${inlineLink}`}
                    >
                      See the photos on {platform}
                    </External>
                  </figcaption>
                </figure>
              </section>

              <section
                id="files"
                aria-labelledby="files-title"
                className={`min-w-0 scroll-mt-4 ${panel}`}
              >
                <h2
                  id="files-title"
                  className="mb-1 text-[19px] font-extrabold"
                >
                  Build files
                </h2>
                <p className="mb-3 text-[13px] text-muted">
                  What the creator&apos;s page offers
                  {readOn ? `, as read on ${readOn}` : ""}. Download them from{" "}
                  {platform}.
                </p>
                {listing && listing.offers.length > 0 ? (
                  <ul className="mb-3 flex flex-col gap-1.5 text-[15px]">
                    {listing.offers.map((offer) => (
                      <li key={offer} className="flex items-center gap-2">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          aria-hidden="true"
                          className="flex-none text-success"
                        >
                          <path d="M5 12l5 5 9-10" />
                        </svg>
                        {OFFERS[offer]}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <External
                  href={robot.sourceRepo}
                  className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
                >
                  The files on {platform}
                </External>
              </section>
            </div>

            <aside
              aria-label="About this robot"
              className="flex min-w-0 flex-[1_1_280px] flex-col gap-5"
            >
              <section aria-labelledby="info-title" className={panel}>
                <h2 id="info-title" className="mb-3 text-[19px] font-extrabold">
                  Project information
                </h2>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[14px]">
                  <dt className="text-muted">Difficulty</dt>
                  <dd className="font-semibold">
                    {LEVEL_LABELS[robot.difficulty]}
                  </dd>
                  <dt className="text-muted">Estimated cost</dt>
                  <dd>
                    {cost ? (
                      <>
                        <Price
                          amount={cost.amount}
                          min={cost.min}
                          under={cost.under}
                          currency={cost.currency}
                          eur={costEur}
                          rateDate={rates?.date ?? null}
                          className="font-semibold"
                        />
                        <span className="block text-[12px] text-muted">
                          As stated by the creator on {platform}.
                        </span>
                      </>
                    ) : (
                      <span className="text-muted">Not stated</span>
                    )}
                  </dd>
                  <dt className="text-muted">Files</dt>
                  <dd>On {platform}</dd>
                  {readOn && (
                    <>
                      <dt className="text-muted">Facts read</dt>
                      <dd>{readOn}</dd>
                    </>
                  )}
                </dl>
              </section>

              <section
                id="community"
                aria-labelledby="community-title"
                className={`scroll-mt-4 ${panel}`}
              >
                <h2
                  id="community-title"
                  className="mb-1 text-[19px] font-extrabold"
                >
                  Community
                </h2>
                <p className="mb-2 text-[13px] text-muted">
                  Questions and improvements go to the creator&apos;s page on{" "}
                  {platform}.
                </p>
                <ul className="flex flex-col">
                  <li>
                    <External
                      href={robot.sourceRepo}
                      className={`flex min-h-11 items-center ${linkStyle}`}
                    >
                      The project on {platform}
                    </External>
                  </li>
                  <li>
                    <Link
                      href={`/robots/${robot.slug}/report`}
                      className={`flex min-h-11 items-center ${linkStyle}`}
                    >
                      Report this robot
                    </Link>
                  </li>
                </ul>
              </section>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
