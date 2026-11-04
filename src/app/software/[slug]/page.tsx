import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FavouriteButton } from "@/components/favourites/favourites";
import { Container } from "@/components/layout/section";
import { External, inlineLink, panel } from "@/components/robots/page-ui";
import { StatusDot } from "@/components/robots/status-dot";
import { LicensePanel } from "@/components/software/catalogue/license-panel";
import {
  RobotLinks,
  shownCount,
} from "@/components/software/catalogue/robot-links";
import {
  SoftwareLabelChips,
  STATUS_TONES,
} from "@/components/software/catalogue/software-card";
import { getRobotSummariesForCopy } from "@/lib/data/robots";
import { readSearchMeta } from "@/lib/seo/line";
import { softwareFallbackKind, softwareMeta } from "@/lib/seo/meta";
import {
  CATEGORY_NAMES,
  DIFFICULTY_NAMES,
  KIND_NAMES,
  PLATFORM_NAMES,
  ROLE_NAMES,
  TYPE_NAMES,
} from "@/lib/software/names";
import {
  commitHref,
  entryHref,
  fileHref,
  formatDate,
  getSoftwarePage,
  KIND_IN_SENTENCE,
  KIND_PATHS,
  KIND_TITLES,
  NO_SOFTWARE_FILTERS,
  shortUrl,
  softwareHref,
  type SoftwarePageData,
  STATUS_NAMES,
  STATUS_RULES,
} from "@/lib/software/public";

// One entry of the software catalogue, software or AI model (Phase 10,
// step 8; docs/SOFTWARE_PLAN.md "Pages", docs/AI_ASSISTANT.md §3.7): what
// it does in Robotheca's words with the README it comes from, the maker,
// the licenses with where each was read, commercial use, the labels with
// their reasons, maintenance, difficulty, links, and the robots on
// Robotheca that use it or can run it. Published entries only; a software
// page never shows a buy or affiliate action.

type Props = { params: Promise<{ slug: string }> };

/** A description that says what the page holds when there is no summary. */
function describe(entry: SoftwarePageData["entry"]): string {
  const what = entry.kind === "AI_MODEL" ? "an AI model" : "software";
  return `${entry.name}, ${what} in ${CATEGORY_NAMES[entry.category]} on Robotheca: its licenses read from its license files, whether it is maintained, and the robots on Robotheca linked to it.`;
}

// A ready copy, the same for every visitor (the owner's capacity fix 3,
// 2026-10-28): made on the first visit, kept 5 minutes, then made again in
// the background. None is made when the site is built (no database there).
export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getSoftwarePage(slug);
  if (!data) return { title: "Not found" };
  const { entry, codeSource } = data;
  const robots = new Map(
    [...data.uses, ...data.canRun].map((l) => [l.slug, l.name]),
  );
  const { title, description } = softwareMeta({
    name: entry.name,
    kind: entry.kind,
    summary: entry.summary?.trim() || describe(entry),
    search: readSearchMeta(entry.searchMeta, entry.summary),
    fallbackKind: softwareFallbackKind(entry.type),
    codeLicense: entry.codeLicense,
    weightsLicense: entry.weightsLicense,
    licenseChecked:
      codeSource.files.length > 0 && codeSource.commit && !codeSource.problem
        ? "files"
        : entry.checkedByHandAt
          ? "hand"
          : null,
    commercialUse: data.commercialUse,
    robots: robots.size,
    firstRobot: robots.size === 1 ? [...robots.values()][0] : null,
    difficulty: entry.difficulty,
    lastCommitAt: entry.lastCommitAt,
  });
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: entryHref(entry.slug) },
    openGraph: {
      title,
      description,
      type: "article",
      url: entryHref(entry.slug),
    },
  };
}

const chip = "rounded-chip border border-border-strong px-2.5 py-1 text-text-2";
const sectionTitle = "text-[19px] font-extrabold";
const term = "text-[13px] text-muted";

export default async function SoftwareEntryPage({ params }: Props) {
  const { slug } = await params;
  const data = await getSoftwarePage(slug);
  if (!data) notFound();
  const { entry, about, labels, status, successor, discontinued, release } =
    data;

  // Robot cards only when there are links to show.
  const linked = data.uses.length + data.canRun.length > 0;
  const { robots, rates } = linked
    ? await getRobotSummariesForCopy()
    : { robots: [], rates: null };
  const bySlug = new Map(robots.map((r) => [r.slug, r]));
  const rateDate = rates?.date ?? null;
  const robotsShown = shownCount([...data.uses, ...data.canRun], bySlug);

  const tabPath = KIND_PATHS[entry.kind];
  const categoryHref = softwareHref(entry.kind, {
    ...NO_SOFTWARE_FILTERS,
    categories: [entry.category],
  });
  const summary = entry.summary?.trim() || null;
  const repoLabel = shortUrl(entry.sourceUrl);
  const factsCommit =
    entry.sourceRef && commitHref(entry, entry.sourceRef)
      ? entry.sourceRef
      : null;
  const readme = about?.from
    ? {
        path: about.from.path,
        commit: about.from.commit,
        href: fileHref(entry, about.from.commit, about.from.path),
      }
    : null;
  const successorLink =
    successor?.kind === "entry" ? (
      <Link href={entryHref(successor.slug)} className={inlineLink}>
        {successor.name}
      </Link>
    ) : successor?.kind === "url" ? (
      <External href={successor.url} className={inlineLink}>
        {shortUrl(successor.url)}
      </External>
    ) : null;

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 pt-5 pb-14">
        <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link
                href={tabPath}
                className="inline-flex min-h-11 items-center text-text-2 hover:text-text"
              >
                {KIND_TITLES[entry.kind]}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <Link
                href={categoryHref}
                className="inline-flex min-h-11 items-center text-text-2 hover:text-text"
              >
                {CATEGORY_NAMES[entry.category]}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page" className="text-text">
              {entry.name}
            </li>
          </ol>
        </nav>

        <header className="flex flex-wrap gap-x-8 gap-y-5">
          <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-3">
            <div>
              <h1 className="text-[clamp(32px,3.4vw,42px)] leading-tight font-extrabold">
                {entry.name}
              </h1>
              {entry.originalName && (
                <p className="mt-1 text-[17px] text-text-2">
                  {entry.originalName}
                </p>
              )}
            </div>
            <ul aria-label="Tags" className="flex flex-wrap gap-2 text-[13px]">
              <li className="rounded-chip bg-pill-humanoid-bg px-2.5 py-1 font-semibold text-pill-humanoid">
                {KIND_NAMES[entry.kind]}
              </li>
              <li className={chip}>{CATEGORY_NAMES[entry.category]}</li>
              {entry.type !== "AI_MODEL" && (
                <li className={chip}>{TYPE_NAMES[entry.type]}</li>
              )}
              {entry.role && <li className={chip}>{ROLE_NAMES[entry.role]}</li>}
            </ul>
            <p
              className={
                summary
                  ? "max-w-[65ch] text-[17px] leading-relaxed text-text-2"
                  : "max-w-[65ch] text-[15px] text-muted"
              }
            >
              {summary ?? "Description coming soon"}
            </p>
            <SoftwareLabelChips labels={labels.map((l) => l.label)} />
            {(entry.organisation || data.country) && (
              <p className="text-[14px] leading-relaxed text-muted">
                {entry.organisation && (
                  <>
                    Made by{" "}
                    <span className="font-semibold text-text-2">
                      {entry.organisation}
                    </span>
                  </>
                )}
                {data.country && (
                  <>
                    {entry.organisation ? ", " : "Country: "}
                    <span className="text-text-2">{data.country.name}</span>
                    {data.country.source && (
                      <>
                        {" "}
                        (checked on{" "}
                        <External
                          href={data.country.source}
                          className={inlineLink}
                        >
                          {shortUrl(data.country.source)}
                        </External>
                        )
                      </>
                    )}
                  </>
                )}
                .
              </p>
            )}
            <p className="text-[14px] leading-relaxed text-muted">
              Source on {PLATFORM_NAMES[entry.platform]}:{" "}
              <External href={entry.sourceUrl} className={inlineLink}>
                {repoLabel}
              </External>
              {factsCommit && (
                <>
                  . Facts read at commit{" "}
                  <External
                    href={commitHref(entry, factsCommit)!}
                    className={`font-mono ${inlineLink}`}
                  >
                    {factsCommit.slice(0, 7)}
                  </External>
                </>
              )}
              .
            </p>
            <div>
              <FavouriteButton
                variant="page"
                kind="software"
                slug={entry.slug}
                name={entry.name}
              />
            </div>
          </div>

          <div className="flex flex-[1_1_320px] flex-col gap-4">
            <LicensePanel data={data} />
          </div>
        </header>

        {entry.note && (
          <aside
            aria-labelledby="note-title"
            className="rounded-panel border border-border-strong bg-panel-2 p-5"
          >
            <h2
              id="note-title"
              className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase"
            >
              Note from Robotheca
            </h2>
            <p className="mt-1.5 max-w-[75ch] text-[15px] leading-relaxed">
              {entry.note}
            </p>
            {successor?.kind === "entry" && (
              <p className="mt-2 text-[15px]">
                <Link
                  href={entryHref(successor.slug)}
                  className="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4 hover:text-link-hover"
                >
                  See {successor.name}
                </Link>
              </p>
            )}
          </aside>
        )}

        {labels.length > 0 && (
          <section id="labels" aria-labelledby="labels-title" className={panel}>
            <h2 id="labels-title" className={sectionTitle}>
              Labels
            </h2>
            <ul className="mt-3 flex flex-col gap-3">
              {labels.map((l) => (
                <li
                  key={l.label}
                  className="flex flex-col gap-1 text-[15px] leading-snug sm:flex-row sm:items-baseline sm:gap-3"
                >
                  <span
                    className={
                      l.label === "licensed_per_package"
                        ? "w-fit flex-none rounded-chip border border-border-strong px-2 py-0.5 text-[13px] font-semibold text-text-2"
                        : "w-fit flex-none rounded-chip bg-warning-bg px-2 py-0.5 text-[13px] font-semibold text-warning"
                    }
                  >
                    {l.name}
                  </span>
                  <span className="text-text-2">{l.reason}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="grid gap-5 lg:grid-cols-2">
          <section aria-labelledby="about-title" className={panel}>
            <h2 id="about-title" className={sectionTitle}>
              What it does
              {about && about.points.length > 0 && (
                <>: Robotheca&apos;s summary</>
              )}
            </h2>
            {about && about.points.length > 0 ? (
              <>
                <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-text-2">
                  {about.points.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ul>
                <p className="mt-3 text-[13px] text-muted">
                  Written by Robotheca from the project&apos;s{" "}
                  {readme ? (
                    <>
                      {readme.href ? (
                        <External href={readme.href} className={inlineLink}>
                          README
                        </External>
                      ) : (
                        "README"
                      )}{" "}
                      at commit{" "}
                      <span className="font-mono">
                        {readme.commit.slice(0, 7)}
                      </span>
                    </>
                  ) : (
                    "documents"
                  )}
                  .
                </p>
              </>
            ) : (
              <p className="mt-3 text-[15px] text-muted">
                Robotheca has not written what it does yet. Until then, see the
                project&apos;s own page:{" "}
                <External href={entry.sourceUrl} className={inlineLink}>
                  {repoLabel}
                </External>
                .
              </p>
            )}
          </section>

          <section aria-labelledby="start-title" className={panel}>
            <h2 id="start-title" className={sectionTitle}>
              Getting started
            </h2>
            <dl className="mt-3 flex flex-col gap-3 text-[15px]">
              <div>
                <dt className={term}>Difficulty</dt>
                <dd className="mt-0.5">
                  {entry.difficulty ? (
                    DIFFICULTY_NAMES[entry.difficulty]
                  ) : (
                    <span className="text-muted">Not rated yet</span>
                  )}
                </dd>
              </div>
              {about?.hardware && (
                <div>
                  <dt className={term}>
                    Hardware it needs, as the project states it
                  </dt>
                  <dd className="mt-0.5 text-text-2">{about.hardware}</dd>
                </div>
              )}
              {about?.howToStart && (
                <div>
                  <dt className={term}>How to start</dt>
                  <dd className="mt-0.5">
                    <External
                      href={about.howToStart.url}
                      className={`inline-flex min-h-11 items-center ${inlineLink}`}
                    >
                      {about.howToStart.label}
                    </External>
                  </dd>
                </div>
              )}
            </dl>
          </section>

          <section aria-labelledby="maintenance-title" className={panel}>
            <h2 id="maintenance-title" className={sectionTitle}>
              Maintenance
            </h2>
            <dl className="mt-3 flex flex-col gap-3 text-[15px]">
              <div>
                <dt className={term}>Status</dt>
                <dd className="mt-0.5 flex flex-wrap items-center gap-x-2">
                  {status ? (
                    <>
                      <StatusDot tone={STATUS_TONES[status]} />
                      <span className="font-semibold">
                        {STATUS_NAMES[status]}
                      </span>
                      <span className="text-text-2">
                        : {STATUS_RULES[status]}
                      </span>
                    </>
                  ) : (
                    <span className="text-muted">Not checked yet</span>
                  )}
                </dd>
              </div>
              {entry.lastCommitAt && (
                <div>
                  <dt className={term}>Newest commit</dt>
                  <dd className="mt-0.5">
                    {formatDate(entry.lastCommitAt)}
                    {entry.defaultBranch && (
                      <span className="text-text-2">
                        {" "}
                        on{" "}
                        <span className="font-mono">{entry.defaultBranch}</span>
                      </span>
                    )}
                  </dd>
                </div>
              )}
              {(release || entry.checkedAt) && (
                <div>
                  <dt className={term}>Latest release</dt>
                  <dd className="mt-0.5">
                    {release ? (
                      <>
                        <span className="font-mono">{release.name}</span>
                        {release.date && (
                          <span className="text-text-2">
                            {" "}
                            ({formatDate(release.date)})
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-muted">
                        None published on {PLATFORM_NAMES[entry.platform]}
                      </span>
                    )}
                  </dd>
                </div>
              )}
              {entry.archived && status !== "archived" && (
                <div>
                  <dt className={term}>Archived</dt>
                  <dd className="mt-0.5 text-text-2">
                    The repository is archived on{" "}
                    {PLATFORM_NAMES[entry.platform]} (read-only).
                  </dd>
                </div>
              )}
              {discontinued && (
                <div>
                  <dt className={term}>Discontinued</dt>
                  <dd className="mt-0.5 text-text-2">
                    {discontinued.date
                      ? `Ended on ${formatDate(discontinued.date)}`
                      : "Ended by its makers"}
                    {discontinued.note ? `: ${discontinued.note}` : "."}
                    {discontinued.source && (
                      <>
                        {" "}
                        <External
                          href={discontinued.source}
                          className={inlineLink}
                        >
                          Source: {shortUrl(discontinued.source)}
                        </External>
                      </>
                    )}
                  </dd>
                </div>
              )}
              {successor && (
                <div>
                  <dt className={term}>Moved</dt>
                  <dd className="mt-0.5 text-text-2">
                    {successorLink ? (
                      <>Its successor or new home: {successorLink}.</>
                    ) : (
                      "Its new home is not on Robotheca yet."
                    )}
                  </dd>
                </div>
              )}
            </dl>
            {(entry.checkedAt || entry.checkedByHandAt) && (
              <p className="mt-3 text-[13px] text-muted">
                {entry.checkedAt &&
                  `Checked on ${PLATFORM_NAMES[entry.platform]} on ${formatDate(entry.checkedAt)}.`}
                {entry.checkedAt && entry.checkedByHandAt && " "}
                {entry.checkedByHandAt &&
                  `Checked by hand on ${formatDate(entry.checkedByHandAt)}.`}
              </p>
            )}
          </section>

          <section aria-labelledby="links-title" className={panel}>
            <h2 id="links-title" className={sectionTitle}>
              Links
            </h2>
            <ul className="mt-2 flex flex-col text-[15px]">
              <li>
                <External
                  href={entry.sourceUrl}
                  className={`inline-flex min-h-11 items-center ${inlineLink}`}
                >
                  Repository on {PLATFORM_NAMES[entry.platform]}: {repoLabel}
                </External>
              </li>
              {data.relatedRepos.map((repo) => (
                <li key={repo.url}>
                  <External
                    href={repo.url}
                    className={`inline-flex min-h-11 items-center ${inlineLink}`}
                  >
                    {repo.note ? `${repo.note}: ` : ""}
                    {shortUrl(repo.url)}
                  </External>
                </li>
              ))}
              {data.weightsSource && entry.weightsLicense && (
                <li>
                  <External
                    href={data.weightsSource}
                    className={`inline-flex min-h-11 items-center ${inlineLink}`}
                  >
                    Model card: {shortUrl(data.weightsSource)}
                  </External>
                </li>
              )}
            </ul>
          </section>
        </div>

        {/* One list (the owner, 2026-10-16): the robots that use it, then
            those Robotheca linked with a reason; each says how. */}
        <section aria-labelledby="robots-title" className="flex flex-col gap-3">
          <h2 id="robots-title" className="text-[22px] font-extrabold">
            Robots that can run it
          </h2>
          {robotsShown > 0 ? (
            <RobotLinks
              links={[...data.uses, ...data.canRun]}
              robots={bySlug}
              rateDate={rateDate}
            />
          ) : (
            <p className="rounded-card border border-dashed border-muted/40 p-6 text-[15px] text-muted">
              No robot on Robotheca is linked to it yet. Links come from a
              robot&apos;s robot.yaml, from its dependency files read as text,
              or from Robotheca&apos;s editors.
            </p>
          )}
        </section>

        <p className="text-[13px] text-muted">
          Robotheca lists {KIND_IN_SENTENCE[entry.kind]} as a reference: nothing
          is hosted or run here, and every fact links to where it was read.
        </p>
      </Container>
    </div>
  );
}
