import Link from "next/link";
import { External, inlineLink } from "@/components/robots/page-ui";
import { RobotSection } from "@/components/robots/robot-section";
import { StatusDot } from "@/components/robots/status-dot";
import { STATUS_TONES } from "@/components/software/catalogue/software-card";
import { CopyButton } from "@/components/software/copy-button";
import { commercialUseShown } from "@/lib/software/facts";
import {
  formatDate,
  type RobotLink,
  type SoftwarePageData,
  STATUS_NAMES,
} from "@/lib/software/public";

// "At a glance" (track C, the owner's OK of 2026-11-09, from the Search
// Console review a1): first on a software or AI model page, Robotheca's own
// words before the creator's: what it is, the robots on Robotheca that use
// it, its licences and commercial use, the install command, and how
// maintained it is. Every value is the page's own data (getSoftwarePage);
// a row without one says where to look, never a guess.

/** Robots named before "and N more". */
const NAMED = 4;

const rowClass =
  "grid gap-x-6 gap-y-1 border-b border-border py-3 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]";
const termClass = "text-[14px] font-semibold text-muted";
const valueClass = "min-w-0 text-[15px] leading-normal text-text-2";

export function AtAGlance({
  data,
  letter,
  robots,
  licences,
  readmeLink,
}: {
  data: SoftwarePageData;
  letter: string;
  /** The robots shown in "Works with", in its order. */
  robots: RobotLink[];
  /** The licences as the header's tags say them ("Apache-2.0 (code)"). */
  licences: string[];
  /** The creator's own page, for a row Robotheca has nothing for. */
  readmeLink: React.ReactNode;
}) {
  const { entry, about, status } = data;
  const ai = entry.kind === "AI_MODEL";
  const use = commercialUseShown({
    ...entry,
    commercialUse: data.commercialUse,
  });
  const install = data.useIt.find((b) => b.show !== "link");
  const firstLine = install?.code.split("\n").find((l) => l.trim()) ?? null;
  const named = robots.slice(0, NAMED);
  const more = robots.length - named.length;

  return (
    <RobotSection id="overview" letter={letter} title="At a glance">
      <dl className="mt-3 border-t border-border">
        <div className={rowClass}>
          <dt className={termClass}>What it is</dt>
          <dd className={valueClass}>
            {about && about.points.length > 0 ? (
              <>
                <ul className="flex list-disc flex-col gap-1 pl-5">
                  {about.points.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ul>
                <p className="mt-1.5 text-[13px] text-muted">
                  Robotheca&apos;s summary of the project&apos;s documents, not
                  the creator&apos;s words.
                </p>
              </>
            ) : (
              <>In its creator&apos;s words: {readmeLink}</>
            )}
          </dd>
        </div>

        <div className={rowClass}>
          <dt className={termClass}>Robots on Robotheca</dt>
          <dd className={valueClass}>
            {robots.length === 0 ? (
              `No robot on Robotheca uses ${ai ? "this model" : "it"} yet.`
            ) : (
              <>
                Used by{" "}
                {named.map((r, i) => (
                  <span key={r.slug}>
                    {i > 0 &&
                      (i === named.length - 1 && more === 0 ? " and " : ", ")}
                    <Link href={`/robots/${r.slug}`} className={inlineLink}>
                      {r.name}
                    </Link>
                  </span>
                ))}
                {more > 0 && (
                  <>
                    {" "}
                    and{" "}
                    <a href="#works-with" className={inlineLink}>
                      {more} more
                    </a>
                  </>
                )}
                .
              </>
            )}
          </dd>
        </div>

        <div className={rowClass}>
          <dt className={termClass}>Licence</dt>
          <dd className={valueClass}>
            {licences.join("; ")}.{" "}
            {use && (
              <>
                Commercial use:{" "}
                <span
                  className={
                    use.tone === "success"
                      ? "font-semibold text-success"
                      : use.tone === "warning"
                        ? "font-semibold text-warning"
                        : "font-semibold"
                  }
                >
                  {use.label}
                </span>
                .{" "}
              </>
            )}
            <a href="#licenses" className={inlineLink}>
              Where it was read
            </a>
          </dd>
        </div>

        <div className={rowClass}>
          <dt className={termClass}>{ai ? "Load it" : "Install"}</dt>
          <dd className={valueClass}>
            {install && firstLine ? (
              <>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <code className="rounded-sm bg-panel-2 px-1.5 py-0.5 font-mono text-[13px] [overflow-wrap:anywhere] text-text">
                    {firstLine}
                  </code>
                  <CopyButton
                    text={firstLine}
                    label="Copy"
                    hiddenLabel="the command"
                  />
                </span>
                <a
                  href="#use"
                  className={`inline-flex min-h-11 items-center ${inlineLink}`}
                >
                  {install.code.trim() === firstLine.trim()
                    ? "Where it comes from"
                    : "Every step"}
                </a>
              </>
            ) : (
              <>
                In the creator&apos;s words:{" "}
                {about?.howToStart ? (
                  <External href={about.howToStart.url} className={inlineLink}>
                    {about.howToStart.label}
                  </External>
                ) : (
                  readmeLink
                )}
              </>
            )}
          </dd>
        </div>

        {(status || entry.lastCommitAt) && (
          <div className={rowClass}>
            <dt className={termClass}>Maintenance</dt>
            <dd className={valueClass}>
              {status && (
                <span className="inline-flex items-center gap-2 font-semibold text-text">
                  <StatusDot tone={STATUS_TONES[status]} />
                  {STATUS_NAMES[status]}
                </span>
              )}
              {entry.lastCommitAt && (
                <>
                  {status ? ", " : ""}
                  last commit on {formatDate(entry.lastCommitAt)}
                </>
              )}
              .
            </dd>
          </div>
        )}
      </dl>
    </RobotSection>
  );
}
