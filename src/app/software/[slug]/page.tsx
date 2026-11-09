import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FavouriteButton } from "@/components/favourites/favourites";
import { Container } from "@/components/layout/section";
import { External, inlineLink } from "@/components/robots/page-ui";
import {
  noticeClass as notice,
  RobotSection,
  subHeading,
} from "@/components/robots/robot-section";
import {
  RobotLinks,
  shownCount,
} from "@/components/software/catalogue/robot-links";
import { CopyButton } from "@/components/software/copy-button";
import { CreatorReadme } from "@/components/software/creator-readme";
import { SoftwareFacts } from "@/components/software/page-facts";
import { SoftwareLicenses } from "@/components/software/page-licenses";
import { getRobotSummariesForCopy } from "@/lib/data/robots";
import { readSearchMeta } from "@/lib/seo/line";
import { sourceHref } from "@/lib/software/use-it";
import { readVersions } from "@/lib/software/versions";
import { softwareFallbackKind, softwareMeta } from "@/lib/seo/meta";
import {
  CATEGORY_NAMES,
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
  licenseText,
  NO_SOFTWARE_FILTERS,
  shortUrl,
  softwareHref,
  type SoftwarePageData,
} from "@/lib/software/public";

// One entry of the software catalogue, software or AI model (Phase 10,
// step 8; docs/SOFTWARE_PLAN.md "Pages", docs/AI_ASSISTANT.md §3.7).
//
// The layout (item 21, the owner's of 2026-11-04, docs/LAYOUTS_PLAN.md):
// organised the way Hugging Face organises a model page, its
// structure only, in the "assembly manual" design. A header with the name,
// the maker and the tags as one plain line, the labels with their reasons
// and Robotheca's note; the side facts and the licenses beside it on
// desktops, right under it on phones; then lettered sections: A Overview
// (Robotheca's summary, credited; the README or model card), B Files and
// versions (the creator's repository and pages, never hosted here), C Works
// with (the robots on Robotheca that use it), D Use it (the creator's own
// install command or loading snippet, once stored). Real data only, from
// the same loaders as before; what is not stored yet says so plainly.
// Published entries only; a software page never shows a buy or affiliate
// action.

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
    perPackage: data.perPackage,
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
      siteName: "Robotheca",
      url: entryHref(entry.slug),
    },
  };
}

/** A license as a tag: "Apache-2.0", or "MIT (code)" beside the weights'. */
function licenseTag(
  expression: string | null,
  part: string | null,
  perPackage = false,
): string {
  const words =
    expression === null
      ? "License not read yet"
      : licenseText(expression, perPackage);
  return part ? `${words} (${part})` : words;
}

/** The weights' source when it is the model's page on Hugging Face. */
function huggingFacePage(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).host === "huggingface.co" ? url : null;
  } catch {
    return null;
  }
}

/** A row of links on hairlines, as the robot page's "Free files". */
const linkRow =
  "flex min-h-11 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5 hover:text-link-hover";
const rowName = "text-[15px] font-semibold";
const rowNote = "text-[13px] text-muted [overflow-wrap:anywhere]";

const SECTIONS = [
  { id: "overview", title: "Overview" },
  { id: "files", title: "Files and versions" },
  { id: "works-with", title: "Works with" },
  { id: "use", title: "Use it" },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

/** The page's sections and their letters: Works with only with robots. */
function pageSections(withRobots: boolean) {
  const shown = SECTIONS.filter((s) => withRobots || s.id !== "works-with");
  const letters = Object.fromEntries(
    shown.map((s, i) => [s.id, String.fromCharCode(65 + i)]),
  ) as Record<SectionId, string>; // a hidden section is never asked
  return { shown, letters };
}

export default async function SoftwareEntryPage({ params }: Props) {
  const { slug } = await params;
  const data = await getSoftwarePage(slug);
  if (!data) notFound();
  const { entry, about, labels, successor, release } = data;
  const ai = entry.kind === "AI_MODEL";

  // Robot cards only when there are links to show.
  const linked = data.uses.length + data.canRun.length > 0;
  const { robots, rates } = linked
    ? await getRobotSummariesForCopy()
    : { robots: [], rates: null };
  const bySlug = new Map(robots.map((r) => [r.slug, r]));
  const rateDate = rates?.date ?? null;
  const robotsShown = shownCount([...data.uses, ...data.canRun], bySlug);
  // No empty "Works with" for visitors (the owner, 2026-11-06).
  const { shown: sections, letters: LETTERS } = pageSections(robotsShown > 0);

  const tabPath = KIND_PATHS[entry.kind];
  const categoryHref = softwareHref(entry.kind, {
    ...NO_SOFTWARE_FILTERS,
    categories: [entry.category],
  });
  const summary = entry.summary?.trim() || null;
  const platform = PLATFORM_NAMES[entry.platform];
  const repoLabel = shortUrl(entry.sourceUrl);
  // "owner/name" when the code is on GitHub (the README's pictures and
  // links go there).
  const githubRepo =
    entry.platform === "GITHUB"
      ? (/^https:\/\/github\.com\/([^/]+\/[^/]+)$/.exec(entry.sourceUrl)?.[1] ??
        null)
      : null;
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
  const hfPage = huggingFacePage(data.weightsSource);
  // Which version each part was read at, in one line when they differ
  // (the owner, 2026-11-06).
  const dayOf = (value: string | undefined) => {
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime()) ? date : null;
  };
  const versions = readVersions([
    {
      what: "the summary",
      commit:
        about && about.points.length > 0 ? (readme?.commit ?? null) : null,
      at: null,
    },
    { what: "the facts", commit: factsCommit, at: entry.checkedAt },
    {
      what: "the README",
      commit: data.creatorReadme?.commit ?? null,
      at: dayOf(data.creatorReadme?.readAt),
    },
    ...data.useIt.map((block) => ({
      what: "the install commands",
      commit: block.source.commit,
      at: dayOf(block.checkedAt),
    })),
  ]);

  // The header's tags, one plain line: task, type, role, licenses.
  const severalLicenses = ai || entry.weightsLicense || entry.assetsLicense;
  const tags = [
    CATEGORY_NAMES[entry.category],
    entry.type !== "AI_MODEL" ? TYPE_NAMES[entry.type] : null,
    entry.role ? ROLE_NAMES[entry.role] : null,
    licenseTag(
      entry.codeLicense,
      severalLicenses ? "code" : null,
      data.perPackage,
    ),
    ai || entry.weightsLicense
      ? licenseTag(entry.weightsLicense, "weights")
      : null,
    entry.assetsLicense ? licenseTag(entry.assetsLicense, "assets") : null,
  ].filter((t): t is string => Boolean(t));

  const openLabel =
    entry.platform === "OTHER"
      ? "Open the project's page"
      : `Open on ${platform}`;
  const readmeLink = (
    <External
      href={readme?.href ?? entry.sourceUrl}
      className={`inline-flex min-h-11 items-center ${inlineLink}`}
    >
      {readme?.href
        ? `Read the README on ${platform}`
        : `Open the repository on ${platform}`}
    </External>
  );

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="pt-[clamp(16px,2vw,24px)] pb-14">
        <nav aria-label="Breadcrumb" className="text-[14px] font-medium">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <Link
                href={tabPath}
                className="inline-flex min-h-11 items-center text-muted hover:text-text"
              >
                {KIND_TITLES[entry.kind]}
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted">
              /
            </li>
            <li>
              <Link
                href={categoryHref}
                className="inline-flex min-h-11 items-center text-muted hover:text-text"
              >
                {CATEGORY_NAMES[entry.category]}
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted">
              /
            </li>
            <li aria-current="page" className="[overflow-wrap:anywhere]">
              {entry.name}
            </li>
          </ol>
        </nav>

        {/* Desktop: the main column, and the facts beside it over the
            header's and the sections' rows. Phones: one column, the facts
            right under the header (their place in the page's order). */}
        <div className="mt-2 grid grid-cols-1 gap-y-[clamp(28px,3vw,40px)] min-[900px]:grid-cols-[minmax(0,1fr)_minmax(280px,340px)] min-[900px]:grid-rows-[auto_auto_1fr] min-[900px]:gap-x-[clamp(32px,3.4vw,56px)]">
          <header className="min-w-0 min-[900px]:col-start-1 min-[900px]:row-start-1">
            <p className="text-[13px] font-bold">{KIND_NAMES[entry.kind]}</p>
            <h1 className="mt-1.5 text-[clamp(32px,3.2vw,44px)] leading-[1.05] font-extrabold tracking-[-0.03em] [overflow-wrap:anywhere]">
              {entry.name}
            </h1>
            {entry.originalName && (
              <p className="mt-1 text-[17px] text-text-2">
                {entry.originalName}
              </p>
            )}
            <p className="mt-2 text-[15px] leading-relaxed [overflow-wrap:anywhere] text-muted">
              {entry.organisation && (
                <>
                  By{" "}
                  <span className="font-semibold text-text">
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
              {entry.organisation || data.country ? ", from " : "From "}
              <External
                href={entry.sourceUrl}
                className={`text-text ${inlineLink}`}
              >
                {repoLabel}
              </External>
            </p>

            <ul
              aria-label="Tags"
              className="mt-3 flex flex-wrap items-baseline text-[15px] text-text-2"
            >
              {tags.map((tag, i) => (
                <li key={`${i}:${tag}`}>
                  {i > 0 && (
                    <span aria-hidden="true" className="mx-2 text-muted">
                      ·
                    </span>
                  )}
                  {tag}
                </li>
              ))}
            </ul>

            {summary && (
              <p className="mt-3.5 max-w-[65ch] text-[17px] leading-normal text-pretty">
                {summary}
              </p>
            )}

            {/* Every label with its reason, as notices (no chips). */}
            {labels.length > 0 && (
              <ul aria-label="Labels" className="mt-4 flex flex-col gap-2.5">
                {labels.map((l) => (
                  <li
                    key={l.label}
                    className={notice(
                      l.label === "licensed_per_package" ? "plain" : "warning",
                    )}
                  >
                    <span className="font-bold">{l.name}.</span> {l.reason}
                  </li>
                ))}
              </ul>
            )}

            {entry.note && (
              <aside
                aria-labelledby="note-title"
                className="mt-4 border-l-2 border-text py-1 pl-3"
              >
                <h2 id="note-title" className="text-[14px] font-bold">
                  Note from Robotheca
                </h2>
                <p className="mt-0.5 max-w-[75ch] text-[15px] leading-relaxed text-text-2">
                  {entry.note}
                </p>
                {successor?.kind === "entry" && (
                  <p className="text-[15px]">
                    <Link
                      href={entryHref(successor.slug)}
                      className={`inline-flex min-h-11 items-center font-semibold ${inlineLink}`}
                    >
                      See {successor.name}
                    </Link>
                  </p>
                )}
              </aside>
            )}

            <div className="mt-[18px] flex flex-wrap gap-2.5">
              <External
                href={entry.sourceUrl}
                className="inline-flex h-[46px] items-center rounded-button bg-accent px-5 text-[15px] font-bold text-white hover:bg-[#1a5cc8]"
              >
                {openLabel}
              </External>
              {hfPage && (
                <External
                  href={hfPage}
                  className="inline-flex h-[46px] items-center rounded-button border-2 border-text px-[18px] text-[15px] font-bold hover:bg-panel-2"
                >
                  Model card on Hugging Face
                </External>
              )}
              <FavouriteButton
                variant="page"
                kind="software"
                slug={entry.slug}
                name={entry.name}
              />
            </div>
          </header>

          <div className="flex min-w-0 flex-col gap-8 min-[900px]:col-start-2 min-[900px]:row-start-1 min-[900px]:row-end-4">
            <SoftwareFacts data={data} />
            <SoftwareLicenses data={data} />
          </div>

          <nav
            aria-label="On this page"
            className="flex flex-wrap items-center gap-x-6 self-start border-t-2 border-b border-text border-b-border text-[14px] min-[900px]:col-start-1 min-[900px]:row-start-2"
          >
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="inline-flex min-h-11 items-center font-semibold whitespace-nowrap hover:text-link-hover"
              >
                <span
                  aria-hidden="true"
                  className="mr-1.5 font-extrabold text-muted"
                >
                  {LETTERS[s.id]}
                </span>
                {s.title}
              </a>
            ))}
          </nav>

          <div className="flex min-w-0 flex-col gap-[clamp(40px,4.4vw,64px)] min-[900px]:col-start-1 min-[900px]:row-start-3">
            <RobotSection
              id="overview"
              letter={LETTERS.overview}
              title="Overview"
            >
              {about && about.points.length > 0 ? (
                <>
                  <h3 className="mt-4 text-[17px] font-bold">
                    What it does: Robotheca&apos;s summary
                  </h3>
                  <ul className="mt-1.5 flex flex-col border-t border-border">
                    {about.points.map((point, i) => (
                      <li
                        key={i}
                        className="border-b border-border py-2.5 text-[15px] leading-normal text-text-2"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[13px] text-muted">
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
                    , not by its creator.
                  </p>
                </>
              ) : (
                <p className="mt-4 text-[15px] text-text-2">
                  What it does, in its creator&apos;s words:{" "}
                  <External href={entry.sourceUrl} className={inlineLink}>
                    {repoLabel}
                  </External>
                  .
                </p>
              )}

              {/* The creator's README, when its licence allows copying
                  (step 5); otherwise the link below, as before. */}
              {data.creatorReadme && githubRepo && (
                <>
                  <h3 className={subHeading}>The README</h3>
                  <CreatorReadme
                    readme={data.creatorReadme}
                    repo={githubRepo}
                    creator={
                      entry.organisation ?? `@${githubRepo.split("/")[0]}`
                    }
                    licence={entry.codeLicense ?? ""}
                    licenceHref={data.codeSource.files[0]?.href ?? null}
                  />
                </>
              )}
              {(ai || !data.creatorReadme || !githubRepo) && (
                <>
                  {/* The creator's own page: a link, never a box saying
                      what is not stored yet (the owner, 2026-11-06). */}
                  <h3 className={subHeading}>
                    {ai ? "The model card" : "The README"}
                  </h3>
                  <p className="mt-1 text-[15px]">
                    {ai && hfPage ? (
                      <External
                        href={hfPage}
                        className={`inline-flex min-h-11 items-center ${inlineLink}`}
                      >
                        Read the model card on Hugging Face
                      </External>
                    ) : (
                      readmeLink
                    )}
                  </p>
                </>
              )}
            </RobotSection>

            <RobotSection
              id="files"
              letter={LETTERS.files}
              title="Files and versions"
              aside={
                factsCommit ? (
                  <>
                    Facts read at commit{" "}
                    <span className="font-mono text-[12px] text-text">
                      {factsCommit.slice(0, 7)}
                    </span>
                  </>
                ) : undefined
              }
            >
              <ul className="flex flex-col">
                <li className="border-b border-border">
                  <External href={entry.sourceUrl} className={linkRow}>
                    <span className={rowName}>
                      {entry.platform === "OTHER"
                        ? "The project's page"
                        : `Repository on ${platform}`}
                    </span>
                    <span className={rowNote}>{repoLabel}</span>
                  </External>
                </li>
                {factsCommit && (
                  <li className="flex flex-wrap items-center justify-between gap-x-4 border-b border-border py-1">
                    <External
                      href={commitHref(entry, factsCommit)!}
                      className="inline-flex min-h-11 flex-wrap items-baseline gap-x-2 hover:text-link-hover"
                    >
                      <span className={rowName}>
                        The version Robotheca read
                      </span>
                      <span className="font-mono text-[12px] text-muted">
                        {factsCommit.slice(0, 7)}
                      </span>
                    </External>
                    <CopyButton
                      text={factsCommit}
                      label="Copy"
                      hiddenLabel="the full commit id"
                    />
                  </li>
                )}
                {(release || entry.checkedAt) && (
                  <li className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-border py-2.5">
                    <span className={rowName}>Latest release</span>
                    {release ? (
                      <span className="text-[13px] text-muted">
                        <span className="font-mono text-text">
                          {release.name}
                        </span>
                        {release.date && <> ({formatDate(release.date)})</>}
                      </span>
                    ) : (
                      <span className="text-[13px] text-muted">
                        None published on {platform}
                      </span>
                    )}
                  </li>
                )}
                {data.relatedRepos.map((repo) => (
                  <li key={repo.url} className="border-b border-border">
                    <External href={repo.url} className={linkRow}>
                      <span className={rowName}>
                        {repo.note ?? "Another repository"}
                      </span>
                      <span className={rowNote}>{shortUrl(repo.url)}</span>
                    </External>
                  </li>
                ))}
                {data.weightsSource && entry.weightsLicense && (
                  <li className="border-b border-border">
                    <External href={data.weightsSource} className={linkRow}>
                      <span className={rowName}>
                        {hfPage
                          ? "Model card on Hugging Face"
                          : "Where the weights' license was read"}
                      </span>
                      <span className={rowNote}>
                        {shortUrl(data.weightsSource)}
                      </span>
                    </External>
                  </li>
                )}
              </ul>
              {versions && (
                <p className="mt-2 text-[13px] text-muted">
                  Robotheca read the repository at{" "}
                  {["", "", "two", "three", "four"][versions.length] ||
                    versions.length}{" "}
                  versions:{" "}
                  {versions.map((v, i) => (
                    <span key={v.commit}>
                      {i > 0 && (i === versions.length - 1 ? " and " : ", ")}
                      {v.what} at{" "}
                      <span className="font-mono text-text">
                        {v.commit.slice(0, 7)}
                      </span>
                      {v.at && <> (read on {formatDate(v.at)})</>}
                    </span>
                  ))}
                  .
                </p>
              )}
              <p className="mt-2 text-[13px] text-muted">
                {ai
                  ? "Robotheca never hosts the code or the weights: each link goes to the creator's own page."
                  : "Robotheca never hosts the code: each link goes to the creator's own page."}
              </p>
            </RobotSection>

            {/* One list (the owner, 2026-10-16): the robots that use it,
                then those Robotheca linked with a reason; each says how.
                Only when there are some (2026-11-06). */}
            {robotsShown > 0 && (
              <RobotSection
                id="works-with"
                letter={LETTERS["works-with"]}
                title="Works with"
                aside={`${robotsShown} ${robotsShown === 1 ? "robot" : "robots"} on Robotheca`}
              >
                <p className="mt-3 max-w-[820px] text-[14px] leading-normal text-muted">
                  The robots on Robotheca that use it or can run it, each with
                  how the link was found.
                </p>
                <div className="mt-4">
                  <RobotLinks
                    links={[...data.uses, ...data.canRun]}
                    robots={bySlug}
                    rateDate={rateDate}
                  />
                </div>
              </RobotSection>
            )}

            <RobotSection id="use" letter={LETTERS.use} title="Use it">
              {data.useIt.length > 0 ? (
                <div className="mt-4 flex max-w-[820px] flex-col gap-5">
                  <p className="text-[14px] leading-normal text-muted">
                    Copied word for word from the creator&apos;s own
                    documentation; each block links to the lines it comes from.
                  </p>
                  {data.useIt.map((block, i) =>
                    block.show === "link" ? (
                      // The creator's steps on GitHub, not the command
                      // (the owner's rules of 2026-11-06).
                      <div key={i} className="min-w-0">
                        <h3 className="text-[16px] font-bold">{block.label}</h3>
                        {block.linkNote && (
                          <p className="mt-1 text-[15px] text-text-2">
                            {block.linkNote}
                          </p>
                        )}
                        <p className="mt-1 text-[15px]">
                          <External
                            href={sourceHref(block.source)}
                            className={`inline-flex min-h-11 items-center ${inlineLink}`}
                          >
                            <span>
                              The creator&apos;s install steps:{" "}
                              <span className="[overflow-wrap:anywhere]">
                                {block.source.path}
                              </span>{" "}
                              <span className="whitespace-nowrap">
                                at {block.source.commit.slice(0, 7)}
                              </span>
                            </span>
                          </External>
                        </p>
                      </div>
                    ) : (
                      <div key={i} className="min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-x-4">
                          <h3 className="text-[16px] font-bold">
                            {block.label}
                          </h3>
                          <CopyButton
                            text={block.code}
                            label="Copy"
                            hiddenLabel={`the ${block.label} block`}
                          />
                        </div>
                        <pre
                          tabIndex={0}
                          className="relative mt-1 overflow-x-auto rounded-card border border-border bg-panel-2 p-3 font-mono text-[13px] leading-relaxed whitespace-pre"
                        >
                          <code>{block.code}</code>
                        </pre>
                        <p className="mt-1 text-[13px] text-muted">
                          <External
                            href={sourceHref(block.source)}
                            className={inlineLink}
                          >
                            {/* The path may break anywhere on a phone; the
                                commit and the line range never (the
                                owner, 2026-11-06). */}
                            From{" "}
                            <span className="[overflow-wrap:anywhere]">
                              {block.source.path}
                            </span>{" "}
                            <span className="whitespace-nowrap">
                              at {block.source.commit.slice(0, 7)},
                            </span>{" "}
                            <span className="whitespace-nowrap">
                              {block.source.lines[1] > block.source.lines[0]
                                ? `lines ${block.source.lines[0]}–${block.source.lines[1]}`
                                : `line ${block.source.lines[0]}`}
                            </span>
                          </External>
                        </p>
                      </div>
                    ),
                  )}
                </div>
              ) : (
                // No approved block: the creator's own steps, as a link.
                <p className="mt-4 text-[15px]">
                  <span className="text-text-2">
                    {ai ? "How to load it" : "How to install it"}, in the
                    creator&apos;s words:{" "}
                  </span>
                  {about?.howToStart ? (
                    <External
                      href={about.howToStart.url}
                      className={`inline-flex min-h-11 items-center ${inlineLink}`}
                    >
                      {about.howToStart.label}
                    </External>
                  ) : (
                    readmeLink
                  )}
                </p>
              )}
              <p role="note" className={`mt-3 ${notice("plain")}`}>
                Robotheca doesn&apos;t review code. Read it before running it.
              </p>
            </RobotSection>
          </div>
        </div>

        <p className="mt-[clamp(40px,4.4vw,64px)] text-[13px] text-muted">
          Robotheca lists {KIND_IN_SENTENCE[entry.kind]} as a reference: nothing
          is hosted or run here, and every fact links to where it was read.
        </p>
      </Container>
    </div>
  );
}
