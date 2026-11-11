import Link from "next/link";
import { Container } from "@/components/layout/section";
import { REASON_NOTE, USE_LABEL } from "@/components/robots/license-notes";
import { External, inlineLink } from "@/components/robots/page-ui";
import { Price } from "@/components/robots/price";
import { RateNote } from "@/components/robots/rate-note";
import {
  noticeClass,
  RobotSection,
  Spec,
} from "@/components/robots/robot-section";
import { RobotIdCard } from "@/components/robots/id-card";
import { NoPhoto } from "@/components/robots/robot-photo";
import type { LoadedIdCard } from "@/lib/data/id-card";
import { qrPath } from "@/lib/qr";
import type { RobotPageData } from "@/lib/data/robots";
import { classifyLicense } from "@/lib/licenses";
import {
  CATEGORY_LABELS,
  CATEGORY_PLURALS,
  LEVEL_LABELS,
} from "@/lib/robots/explore";
import { categoryScope } from "@/lib/robots/collections";
import { spdxUrl } from "@/lib/robots/links";
import type { RelatedRepo } from "@/lib/robots/admin-edit";
import {
  listingSiteName,
  OFFERS,
  PLATFORM_COLUMN,
  PLATFORM_NAMES,
  pagePlatform,
  readListing,
} from "@/lib/robots/listing";

// The page of a robot hosted outside GitHub (docs/HOSTED_ELSEWHERE.md, the
// owner, 2026-10-24): Robotheca's facts, typed by hand on the day they were
// read, and the original page, where every file stays. Nothing here comes
// from a script reading OSHWHub or MakerWorld. Laid out like a robot page
// (the redesign's step 4): the photo plate beside the spec sheet, then the
// lettered sections.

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

/** "youtube.com" for a link's address; the address itself if unreadable. */
function siteOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function HostedElsewhere({
  data,
  idCard,
}: {
  data: RobotPageData;
  /** The Robot ID card (brief 4; every robot has one, the owner, 2026-11-11). */
  idCard: LoadedIdCard | null;
}) {
  const { robot, cost, costEur, rates } = data;
  const listing = readListing(robot.listing);
  const platform = listingSiteName(
    robot.sourcePlatform as keyof typeof PLATFORM_NAMES,
    robot.sourceRepo,
  );
  // The same project on another page (EDA-Robot Dog: OSHWLab first, then
  // OSHWHub; the owner, 2026-11-09), and the build videos the project's
  // makers publish: links only, typed by hand, never read by a script.
  const related = (robot.relatedRepos as RelatedRepo[] | null) ?? [];
  const videos = data.externalLinks.filter((l) => l.type === "video");
  const license = classifyLicense(robot.hardwareLicense);
  const use = robot.commercialUse;
  const note =
    robot.commercialUseNote ??
    (use === "YES" ? undefined : REASON_NOTE[license.reason]);
  const spdxHref = spdxUrl(robot.hardwareLicense);
  const readOn = listing?.readAt ? readableDay(listing.readAt) : null;
  const creator = listing?.creator;
  const tags = [
    `Files on ${platform}`,
    ...(license.reason === "allowed" ? ["Open source"] : []),
  ];

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="pt-[clamp(16px,2vw,24px)]">
        <nav aria-label="Breadcrumb" className="text-[14px] font-medium">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <Link
                href="/explore"
                className="inline-flex min-h-11 items-center text-muted hover:text-text"
              >
                Robots
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted">
              /
            </li>
            <li>
              <Link
                href={categoryScope(robot.category).path}
                className="inline-flex min-h-11 items-center text-muted hover:text-text"
              >
                {CATEGORY_PLURALS[robot.category]}
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted">
              /
            </li>
            <li aria-current="page">{robot.name}</li>
          </ol>
        </nav>

        <header
          id="overview"
          className="mt-2 flex scroll-mt-4 flex-wrap items-start gap-x-[clamp(28px,3.4vw,48px)] gap-y-7"
        >
          <section
            id="photo"
            aria-labelledby="photo-title"
            className="max-w-[600px] min-w-0 flex-[1_1_420px] scroll-mt-4"
          >
            <h2 id="photo-title" className="sr-only">
              Photo
            </h2>
            <figure>
              <div className="bg-image-bg p-[clamp(8px,1.2vw,16px)]">
                <div className="relative aspect-[4/3]">
                  <NoPhoto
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
              </div>
              <figcaption className="mt-1 text-[13px]">
                <External
                  href={robot.sourceRepo}
                  className={`inline-flex min-h-11 items-center ${inlineLink}`}
                >
                  See the photos on {platform}
                </External>
              </figcaption>
            </figure>
          </section>

          <div className="min-w-0 flex-[1_1_400px]">
            <ul
              aria-label="Tags"
              className="flex flex-wrap items-center gap-x-1.5 text-[13px] font-bold"
            >
              {tags.map((tag, i) => (
                <li key={tag}>
                  {i > 0 && (
                    <span aria-hidden="true" className="mr-1.5">
                      ·
                    </span>
                  )}
                  {tag}
                </li>
              ))}
            </ul>
            {/* To the Robot ID card, as on every robot page. */}
            {idCard && (
              <a
                href="#id-card"
                className="inline-flex min-h-11 items-center text-[13px] font-bold text-link underline underline-offset-4 hover:text-link-hover"
              >
                Robot ID
                {idCard.card.rbt && (
                  <span className="ml-1.5 tabular-nums">{idCard.card.rbt}</span>
                )}
              </a>
            )}
            <h1 className="mt-2.5 text-[clamp(32px,3.2vw,44px)] leading-[1.05] font-extrabold tracking-[-0.03em] [overflow-wrap:anywhere]">
              {robot.name}
            </h1>
            <p className="mt-1 text-[15px] text-muted">
              {CATEGORY_LABELS[robot.category]}
            </p>
            {robot.summary && (
              <p className="mt-3.5 max-w-[600px] text-[17px] leading-normal text-pretty">
                {robot.summary}
              </p>
            )}

            <section aria-labelledby="info-title" className="mt-[18px]">
              <h2 id="info-title" className="sr-only">
                Project information
              </h2>
              <dl className="border-t-2 border-text">
                {/* As on robot pages (the owner, 2026-11-07): the price
                    large, under its name. */}
                <Spec term="Estimated cost" stacked={cost !== null}>
                  {cost ? (
                    <>
                      <span className="block text-[24px] leading-tight font-extrabold">
                        <Price
                          amount={cost.amount}
                          min={cost.min}
                          under={cost.under}
                          currency={cost.currency}
                          eur={costEur}
                          rateDate={rates?.date ?? null}
                        />
                      </span>
                      <span className="block text-[12px] font-normal text-muted">
                        As stated by the creator on {platform}.
                      </span>
                    </>
                  ) : (
                    <span className="font-normal text-muted">Not stated</span>
                  )}
                </Spec>
                <Spec term="Level">{LEVEL_LABELS[robot.difficulty]}</Spec>
                <Spec term="Files">On {platform}</Spec>
                <Spec term="License" stacked>
                  {listing?.licenseAsStated ?? robot.hardwareLicense}
                  <span className="block text-[12px] font-normal text-muted">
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
                </Spec>
                <Spec term="Commercial use">
                  <span
                    className={use === "YES" ? "text-success" : "text-warning"}
                  >
                    {USE_LABEL[use]}
                  </span>
                </Spec>
                {readOn && <Spec term="Facts read">{readOn}</Spec>}
              </dl>
            </section>
            {(note || robot.labels.includes("work_in_progress")) && (
              <div className="mt-4 flex flex-col gap-2.5">
                {robot.labels.includes("work_in_progress") && (
                  <p role="note" className={noticeClass("warning")}>
                    Work in progress: the creator is still working on it.
                  </p>
                )}
                {note && (
                  <p role="note" className={noticeClass("warning")}>
                    {note}
                  </p>
                )}
              </div>
            )}

            <div className="mt-[18px] flex flex-wrap gap-2.5">
              <External
                href={robot.sourceRepo}
                className="inline-flex h-[46px] items-center rounded-button bg-accent px-5 text-[15px] font-bold text-white hover:bg-[#1a5cc8]"
              >
                Open on {platform}
              </External>
            </div>
            <p className="mt-3 text-[13px] leading-[1.6] text-muted">
              Created by{" "}
              {creator?.profileUrl ? (
                <External
                  href={creator.profileUrl}
                  className={`font-semibold text-text ${inlineLink}`}
                >
                  {creator.name}
                </External>
              ) : (
                <span className="font-semibold">{creator?.name}</span>
              )}{" "}
              on{" "}
              <External
                href={robot.sourceRepo}
                className={`text-text ${inlineLink}`}
              >
                {platform}
              </External>
              . The files stay on the creator&apos;s page: Robotheca hosts none
              of them.
              {/* How the facts were checked is kept in listing.checked, in
                  the owner's words; the page says only when they were read
                  (the owner, 2026-10-24). */}
              {readOn && <> Facts read on {readOn}.</>}
            </p>
            {related.length > 0 && (
              <ul
                aria-label="Other pages of this project"
                className="mt-1 flex flex-col gap-1 text-[13px] leading-[1.6] text-muted"
              >
                {related.map((page) => {
                  const elsewhere = pagePlatform(page.url);
                  return (
                    <li key={page.url}>
                      Also on{" "}
                      {elsewhere
                        ? listingSiteName(PLATFORM_COLUMN[elsewhere], page.url)
                        : "GitHub"}
                      :{" "}
                      <External
                        href={page.url}
                        className={`text-text ${inlineLink}`}
                      >
                        {page.url.replace(/^https:\/\/(github\.com\/)?/, "")}
                      </External>
                      {page.note && <> ({page.note})</>}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </header>

        <nav
          aria-label="On this page"
          className="mt-[clamp(28px,3vw,40px)] flex flex-wrap items-center gap-x-6 border-t-2 border-b border-text border-b-border text-[14px]"
        >
          {[
            ["A", "Build files", "#files"],
            ["B", "Community", "#community"],
          ].map(([letter, title, href]) => (
            <a
              key={href}
              href={href}
              className="inline-flex min-h-11 items-center font-semibold whitespace-nowrap hover:text-link-hover"
            >
              <span
                aria-hidden="true"
                className="mr-1.5 font-extrabold text-muted"
              >
                {letter}
              </span>
              {title}
            </a>
          ))}
        </nav>
      </Container>

      <Container className="mt-[clamp(40px,4.4vw,64px)] grid grid-cols-[repeat(auto-fit,minmax(min(100%,480px),1fr))] gap-x-12 gap-y-10 pb-4">
        <RobotSection
          id="files"
          letter="A"
          title="Build files"
          aside={`What the creator's page offers${readOn ? `, as read on ${readOn}` : ""}`}
        >
          {listing && listing.offers.length > 0 && (
            <ul className="flex flex-col">
              {listing.offers.map((offer) => (
                <li
                  key={offer}
                  className="border-b border-border py-2.5 text-[15px] font-semibold"
                >
                  {OFFERS[offer]}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[14px] text-muted">
            Download them from{" "}
            <External
              href={robot.sourceRepo}
              className={`font-semibold text-text ${inlineLink}`}
            >
              the creator&apos;s page on {platform}
            </External>
            .
          </p>
          {videos.length > 0 && (
            <div className="mt-5">
              <h3 className="text-[15px] font-bold">Build videos</h3>
              <ul className="mt-1 flex flex-col">
                {videos.map((video) => (
                  <li key={video.url} className="border-b border-border">
                    <External
                      href={video.url}
                      className="flex min-h-11 items-center justify-between gap-4 py-1 text-[15px] font-semibold hover:text-link-hover"
                    >
                      <span className="[overflow-wrap:anywhere]">
                        {video.label ?? "Video"}
                        <span className="block text-[13px] font-normal text-muted">
                          {siteOf(video.url)}
                        </span>
                      </span>
                      <span aria-hidden="true">↗</span>
                    </External>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </RobotSection>

        {/* The Robot ID card (brief 4): its facts as the page states them. */}
        {idCard && (
          <div id="id-card" className="max-w-[760px] scroll-mt-16">
            <RobotIdCard
              card={idCard.card}
              qr={qrPath(idCard.url)}
              url={idCard.url}
              withheldMessage={idCard.noPhotoMessage}
            />
          </div>
        )}

        <RobotSection id="community" letter="B" title="Community">
          <ul className="flex flex-col">
            <li className="border-b border-border">
              <External
                href={robot.sourceRepo}
                className="flex min-h-11 items-center justify-between gap-4 py-1 text-[15px] font-semibold hover:text-link-hover"
              >
                The project on {platform}
                <span aria-hidden="true">↗</span>
              </External>
            </li>
            <li className="border-b border-border">
              <Link
                href={`/robots/${robot.slug}/report`}
                className="flex min-h-11 items-center py-1 text-[15px] text-muted hover:text-link-hover"
              >
                Report this robot
              </Link>
            </li>
          </ul>
          <p className="mt-2 text-[13px] text-muted">
            Questions and improvements go to the creator&apos;s page on{" "}
            {platform}.
          </p>
        </RobotSection>
      </Container>
      <Container>
        <RateNote rateDate={rates?.date ?? null} className="pt-8 pb-2" />
      </Container>
    </div>
  );
}
