import Link from "next/link";
import { Collapsible } from "@/components/robots/collapsible";
import { LazyFileView } from "@/components/robots/files/lazy-file-view";
import {
  External,
  inlineLink,
  linkStyle,
  panel,
} from "@/components/robots/page-ui";
import { languageName } from "@/components/robots/translation-note";
import type { RobotPageData } from "@/lib/data/robots";
import type { TranslatedSection } from "@/lib/describe/translate";
import { rawUrl } from "@/lib/robots/links";
import { translationCredit } from "@/lib/robots/translation-credit";
import { filesHref } from "@/lib/robots/repo-files";

// The robot page's build guide (Phase 7): the steps from robot.yaml, then
// the creator's guide itself, in English (translated by Robotheca, or the
// original when it is in English) since 2026-10-10, unless the creator
// opted out or, since 2026-10-11, the guide has no license: then Robotheca's
// own notes and a link to the guide. Where the license does not let anyone
// reuse a shown guide, the credit says so and points to the creator.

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

export function BuildGuide({ data }: { data: RobotPageData }) {
  const {
    robot,
    guide,
    guideShown,
    guideHidden,
    guideReusable,
    translations,
    about,
    files,
  } = data;
  const steps = robot.buildSteps;
  const repo = { sourceRepo: robot.sourceRepo, sourceRef: robot.sourceRef };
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
    <section
      id="guide"
      aria-labelledby="guide-title"
      className={`min-w-0 scroll-mt-4 ${panel}`}
    >
      <h2 id="guide-title" className="mb-3 text-[19px] font-extrabold">
        Build guide
      </h2>

      {steps.length > 0 && (
        <>
          <p className="mb-3 text-[13px] text-muted">
            The creator&apos;s steps, each with its instructions.
          </p>
          <ol aria-label="Build steps" className="mb-5 flex flex-col gap-3">
            {steps.map((step) => {
              const where = step.docPath
                ? step.docPath.replace(/\/$/, "").split("/").pop()
                : step.url
                  ? siteOf(step.url)
                  : null;
              const title = step.docPath ? (
                <Link
                  href={filesHref(robot.slug, step.docPath)}
                  className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
                >
                  {step.title}
                </Link>
              ) : step.url ? (
                <External
                  href={step.url}
                  className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
                >
                  {step.title}
                </External>
              ) : (
                <span className="inline-flex min-h-11 items-center font-semibold">
                  {step.title}
                </span>
              );
              return (
                <li key={step.position} className="flex gap-3">
                  <span className="inline-flex size-7 flex-none items-center justify-center rounded-full bg-accent text-[13px] font-bold text-white">
                    {step.position}
                  </span>
                  <span className="min-w-0">
                    {title}
                    {(where || step.hours !== null) && (
                      <span className="block text-[13px] break-words text-muted">
                        {[
                          where,
                          step.hours !== null && `About ${hours(step.hours)}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        </>
      )}

      {main && guideShown && (
        <div className="flex flex-col gap-3">
          {!mainTranslation && mainLanguage && (
            <p
              role="note"
              className="rounded-card bg-panel-2 px-3 py-2 text-[13px] text-text-2"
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
            <p className="border-t border-border pt-3 text-[13px] text-muted">
              Guide by {owner} ({main}), under {license}.
              {mainTranslation &&
                " The English translation is by Robotheca, shared under the same license."}
            </p>
          ) : (
            <p className="border-t border-border pt-3 text-[13px] text-muted">
              Guide by {owner} ({main}).{" "}
              {robot.hardwareLicense === "NONE" ||
              robot.softwareLicense === "NONE"
                ? "It has no license, so all rights stay with the creator"
                : `Its license (${license}) doesn't let everyone reuse it`}
              {mainTranslation
                ? ": Robotheca's English translation is here so you can read it and build the robot."
                : "."}{" "}
              To reuse it,{" "}
              <External
                href={`${robot.sourceRepo}/issues/new`}
                className={inlineLink}
              >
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
        <div className="flex flex-col items-start gap-2 text-[15px] text-text-2">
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
            className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
          >
            Read the creator&apos;s guide
          </Link>
          <External
            href={`${robot.sourceRepo}/issues/new`}
            className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
          >
            Ask the creator on GitHub
          </External>
        </div>
      )}

      {!main && steps.length === 0 && (
        <div className="flex flex-col items-start gap-2 text-[14px] text-text-2">
          <p>This repository has no build guide Robotheca can read yet.</p>
          {files.docs && (
            <Link
              href={filesHref(robot.slug, files.docs)}
              className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
            >
              Read the documentation
            </Link>
          )}
        </div>
      )}

      {others.length > 0 && (
        <>
          <h3 className="mt-5 text-[15px] font-bold">More guides</h3>
          <ul className="flex flex-col">
            {others.map((doc) => (
              <li key={doc.path}>
                <Link
                  href={filesHref(robot.slug, doc.path)}
                  className={`flex min-h-11 flex-wrap items-center gap-x-2 ${linkStyle}`}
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
          <External
            href={`${robot.sourceRepo}/issues/new`}
            className={inlineLink}
          >
            Ask the creator on GitHub
          </External>
        </p>
      )}
    </section>
  );
}
