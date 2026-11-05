import Link from "next/link";
import { GuideCredit, StepList } from "@/components/guides/step-by-step";
import { Collapsible } from "@/components/robots/collapsible";
import { LazyFileView } from "@/components/robots/files/lazy-file-view";
import { External, inlineLink, linkStyle } from "@/components/robots/page-ui";
import { RobotSection, subHeading } from "@/components/robots/robot-section";
import { languageName } from "@/components/robots/translation-note";
import type { RobotPageData } from "@/lib/data/robots";
import type { TranslatedSection } from "@/lib/describe/translate";
import { filesOn, newIssueUrl, rawUrl } from "@/lib/robots/links";
import { thingiverseDesign, thingUrl } from "@/lib/robots/thingiverse";
import { translationCredit } from "@/lib/robots/translation-credit";
import { filesHref } from "@/lib/robots/repo-files";

// The robot page's build guide (Phase 7): the steps from robot.yaml, then
// the creator's guide itself, in English (translated by Robotheca, or the
// original when it is in English) since 2026-10-10, unless the creator
// opted out or, since 2026-10-11, the guide has no license: then Robotheca's
// own notes and a link to the guide. Where the license does not let anyone
// reuse a shown guide, the credit says so and points to the creator. Since
// 2026-10-31, "Step by step": Robotheca's steps written from the guide,
// where its licence allows adaptations and a person published them
// (docs/GUIDES_PLAN.md).

function hours(n: number) {
  return `${n.toLocaleString("en")} ${n === 1 ? "hour" : "hours"}`;
}

/** "huggingface.co" for a step's external instructions. */
function siteOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export function BuildGuide({
  data,
  letter,
}: {
  data: RobotPageData;
  letter?: string;
}) {
  const {
    robot,
    guide,
    guideShown,
    guideHidden,
    guideReusable,
    translations,
    about,
    files,
    stepByStep,
  } = data;
  const steps = robot.buildSteps;
  // A Thingiverse design: every link leaving goes to its page.
  const thing = thingiverseDesign(robot.sourceRepo);
  const repo = {
    sourceRepo: robot.sourceRepo,
    sourceRef: robot.sourceRef,
    filesOn: filesOn(robot.sourceRepo),
  };
  const rawBase = rawUrl(repo, "")?.replace(/\/$/, "") ?? "";
  const filesBase = `/robots/${robot.slug}/files`;
  const languageOf = (path: string) =>
    about?.documents?.find((d) => d.path === path)?.language ?? null;

  // The guide shown on the page: an English README beside the original
  // first, then the README itself.
  const main = guide.englishReadme ?? guide.readme;
  const found = main ? translations.find((t) => t.path === main) : undefined;
  const mainTranslation =
    main && found
      ? {
          fromLanguage: found.fromLanguage,
          text: found.text,
          sections: found.sections as TranslatedSection[] | null,
          credit: translationCredit(robot, main),
        }
      : undefined;
  const mainLanguage = main ? languageOf(main) : null;
  const others = guide.docs.map((path) => ({
    path,
    english: translations.some((t) => t.path === path),
    language: languageOf(path),
  }));
  const owner = robot.sourceOwner ? `@${robot.sourceOwner}` : "the creator";
  const license =
    robot.hardwareLicense === robot.softwareLicense
      ? robot.hardwareLicense
      : `${robot.hardwareLicense} (hardware) and ${robot.softwareLicense} (software)`;

  return (
    <RobotSection
      id="guide"
      letter={letter}
      title="Build it"
      aside={
        steps.length > 0
          ? `The creator's ${steps.length === 1 ? "step" : `${steps.length} steps`}, each linked to its instructions`
          : undefined
      }
    >
      {steps.length > 0 && (
        <ol
          aria-label="Build steps"
          className="mb-6 grid grid-cols-[repeat(auto-fill,minmax(max(min(100%,260px),calc((100%-64px)/3)),1fr))] gap-x-8"
        >
          {steps.map((step) => {
            const where = step.docPath
              ? step.docPath.replace(/\/$/, "").split("/").pop()
              : step.url
                ? `${siteOf(step.url)} ↗`
                : null;
            const meta = [
              where,
              step.hours !== null && `About ${hours(step.hours)}`,
            ]
              .filter(Boolean)
              .join(" · ");
            const body = (
              <>
                <span
                  aria-hidden="true"
                  className="text-[30px] leading-[0.85] font-extrabold text-accent [font-stretch:62%]"
                >
                  {step.position}
                </span>
                <span className="text-[16px] leading-[1.35] font-semibold">
                  {step.title}
                </span>
                {meta && (
                  <span className="col-start-2 text-[13px] break-words text-muted">
                    {meta}
                  </span>
                )}
              </>
            );
            const row =
              "grid grid-cols-[34px_minmax(0,1fr)] items-baseline gap-x-2.5 gap-y-0.5 py-[13px]";
            return (
              <li key={step.position} className="border-b border-border">
                {step.docPath ? (
                  <Link
                    href={filesHref(robot.slug, step.docPath)}
                    rel="nofollow"
                    className={`${row} hover:text-link-hover`}
                  >
                    {body}
                  </Link>
                ) : step.url ? (
                  <External
                    // A Thingiverse design: every link leaving goes there.
                    href={thing ? thingUrl(thing) : step.url}
                    className={`${row} hover:text-link-hover`}
                  >
                    {body}
                  </External>
                ) : (
                  <div className={row}>{body}</div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {stepByStep && (
        <section aria-labelledby="step-by-step-title" className="mb-8">
          <h3 id="step-by-step-title" className={subHeading}>
            Step by step
          </h3>
          <div className="mt-3">
            <GuideCredit
              sources={stepByStep.sources}
              licence={stepByStep.licence}
              shareAlike={stepByStep.shareAlike}
              publishedAt={stepByStep.publishedAt}
            />
          </div>
          <div className="mt-2">
            <Collapsible
              label={`Show all ${stepByStep.sections.reduce((n, s) => n + s.steps.length, 0)} steps`}
            >
              <StepList sections={stepByStep.sections} />
            </Collapsible>
          </div>
        </section>
      )}

      {main && guideShown && (
        <div className="mt-4 flex flex-col gap-3">
          {!mainTranslation && mainLanguage && (
            <p
              role="note"
              className="border-l-2 border-warning py-1 pl-3 text-[14px]"
            >
              This guide is written in {languageName(mainLanguage)}. Its English
              translation isn&apos;t ready yet.
            </p>
          )}
          <Collapsible label="Show the whole guide">
            <LazyFileView
              path={main}
              size={data.guideSizes[main] ?? 0}
              kind="markdown"
              rawBase={rawBase}
              filesBase={filesBase}
              repo={repo}
              license={robot.hardwareLicense}
              mediaAllowed={data.mediaAllowed}
              translation={mainTranslation ?? null}
              headingOffset={2}
              download={false}
            />
          </Collapsible>
          {guideReusable ? (
            <p className="border-t border-border pt-3 text-[14px] text-muted">
              Guide by {owner} ({main}), under {license}.
              {mainTranslation &&
                " The English translation is by Robotheca, shared under the same license."}
            </p>
          ) : (
            <p className="border-t border-border pt-3 text-[14px] text-muted">
              Guide by {owner} ({main}).{" "}
              {robot.hardwareLicense === "NONE" ||
              robot.softwareLicense === "NONE"
                ? "It has no license, so all rights stay with the creator"
                : `Its license (${license}) doesn't let everyone reuse it`}
              {mainTranslation
                ? ": Robotheca's English translation is here so you can read it and build the robot."
                : "."}{" "}
              To reuse it,{" "}
              <External href={newIssueUrl(robot)} className={inlineLink}>
                ask the creator on GitHub
              </External>
              . Creators can ask Robotheca to remove it at{" "}
              <a href="mailto:contact@robotheca.org" className={inlineLink}>
                contact@robotheca.org
              </a>
              .
            </p>
          )}
        </div>
      )}

      {main && !guideShown && (
        <div className="mt-4 flex max-w-[820px] flex-col items-start gap-2 text-[15px]">
          <p>
            {mainLanguage
              ? `The creator's guide is written in ${languageName(mainLanguage)}.`
              : "The creator's guide is in the repository."}{" "}
            {guideHidden === "no_license"
              ? "It has no license, so all rights stay with the creator: Robotheca doesn't show it here or translate it, and gives its own notes about the robot instead."
              : "The creator asked Robotheca not to show it here, so this page gives Robotheca's own notes about the robot instead."}
          </p>
          <Link
            href={filesHref(robot.slug, main)}
            rel="nofollow"
            className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
          >
            Read the creator&apos;s guide
          </Link>
          <External
            href={newIssueUrl(robot)}
            className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
          >
            Ask the creator on GitHub
          </External>
        </div>
      )}

      {!main && steps.length === 0 && (
        <div className="mt-4 flex flex-col items-start gap-2 text-[15px]">
          <p>This repository has no build guide Robotheca can read yet.</p>
          {files.docs && (
            <Link
              href={filesHref(robot.slug, files.docs)}
              rel="nofollow"
              className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
            >
              Read the documentation
            </Link>
          )}
        </div>
      )}

      {others.length > 0 && (
        <>
          <h3 className={subHeading}>More guides</h3>
          <ul className="mt-1 flex flex-col border-t border-border">
            {others.map((doc) => (
              <li key={doc.path} className="border-b border-border">
                <Link
                  href={filesHref(robot.slug, doc.path)}
                  rel="nofollow"
                  className="flex min-h-11 flex-wrap items-center gap-x-2 text-[15px] font-semibold hover:text-link-hover"
                >
                  <span className="break-all">{doc.path}</span>
                  {doc.english ? (
                    <span className="text-[12px] text-muted">in English</span>
                  ) : doc.language ? (
                    <span className="text-[12px] text-muted">
                      in {languageName(doc.language)}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      {!main && others.length > 0 && !guideReusable && (
        <p className="mt-2 text-[13px] text-muted">
          These guides are shown as the creator wrote them.{" "}
          <External href={newIssueUrl(robot)} className={inlineLink}>
            Ask the creator on GitHub
          </External>
        </p>
      )}
    </RobotSection>
  );
}
