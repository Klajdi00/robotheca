import { External, inlineLink } from "@/components/robots/page-ui";
import { noticeClass as notice, Spec } from "@/components/robots/robot-section";
import {
  CodeSource,
  LicenseValue,
} from "@/components/software/catalogue/license-panel";
import { cx } from "@/lib/cx";
import { commercialUseShown } from "@/lib/software/facts";
import { licenseAnswer } from "@/lib/software/license-answers";
import { shortUrl, type SoftwarePageData } from "@/lib/software/public";
import { SideSection, StackedRow } from "./page-side";

// An entry's licenses (item 21) in
// the side column, the same facts and notes as the current panel
// (catalogue/license-panel.tsx), ruled instead of boxed: code, weights and
// assets, each with where it was read; commercial use; then, right under
// them as on robot pages (docs/DESIGN.md), the commercial-use note, the
// closed parts, the README's conflicting licenses and the copyleft note.
// Nothing here sells or links to a shop.

export function SoftwareLicenses({ data }: { data: SoftwarePageData }) {
  const {
    entry,
    codeSource,
    perPackage,
    commercialUse,
    commercialNote,
    closedParts,
    copyleft,
    weightsSource,
  } = data;
  const showWeights = entry.kind === "AI_MODEL" || entry.weightsLicense;
  // The makers' own answer, when their files still disagree (2026-11-11).
  const answer = entry.weightsLicense ? licenseAnswer(weightsSource) : null;
  const conflicts = codeSource.conflicts;
  const use = commercialUseShown({ ...entry, commercialUse });
  // "Yes, with conditions": the conditions in a line under it, the
  // editor's note when there is one (the owner, 2026-11-06).
  const conditions =
    use?.label === "Yes, with conditions"
      ? (commercialNote ??
        "Under the license's own terms: read them before any commercial use.")
      : null;
  const note = conditions ? null : commercialNote;

  return (
    <SideSection id="licenses" title="Licenses">
      <dl>
        <StackedRow term="Code">
          {entry.codeLicense === null ? (
            // Not read yet: the creator's own files, never "not read yet".
            <External href={entry.sourceUrl} className={inlineLink}>
              The license files in the repository
            </External>
          ) : (
            <LicenseValue
              expression={entry.codeLicense}
              perPackage={perPackage}
            />
          )}
          {perPackage && (
            <p className="mt-1 text-[13px] leading-snug text-muted">
              No license at the repository&apos;s root: each package carries its
              own. Read the license of each package you use.
            </p>
          )}
          <CodeSource source={codeSource} codeLicense={entry.codeLicense} />
        </StackedRow>
        {showWeights && (
          <StackedRow term="Weights">
            {entry.weightsLicense === null ? (
              <External
                href={weightsSource ?? entry.sourceUrl}
                className={inlineLink}
              >
                On the model&apos;s own page
              </External>
            ) : (
              <LicenseValue expression={entry.weightsLicense} />
            )}
            {entry.weightsLicense && weightsSource && (
              <p className="mt-1 text-[13px] leading-snug text-muted">
                Read on{" "}
                <External href={weightsSource} className={inlineLink}>
                  {shortUrl(weightsSource)}
                </External>
                .
              </p>
            )}
            {answer && (
              <p className="mt-1 text-[13px] leading-snug text-muted">
                Confirmed by {answer.by} on GitHub on {answer.on}:{" "}
                <External href={answer.url} className={inlineLink}>
                  their answer
                </External>
                .
              </p>
            )}
          </StackedRow>
        )}
        {entry.assetsLicense && (
          <StackedRow term="Assets">
            <LicenseValue expression={entry.assetsLicense} />
          </StackedRow>
        )}
        {/* Shown once read: no "not read yet" for visitors (the owner,
            2026-11-06; /admin lists what is missing). */}
        {use && (
          <Spec term="Commercial use" stacked={Boolean(conditions)}>
            <span
              className={cx(
                use.tone === "success" && "text-success",
                use.tone === "warning" && "text-warning",
              )}
            >
              {use.label}
            </span>
            {conditions && (
              <span className="block text-[13px] leading-snug font-normal text-text-2">
                {conditions}
              </span>
            )}
          </Spec>
        )}
      </dl>

      {(note || closedParts.length > 0 || conflicts.length > 0 || copyleft) && (
        <div className="mt-3 flex flex-col gap-2.5">
          {note && (
            <p
              role="note"
              className={notice(commercialUse === "YES" ? "plain" : "warning")}
            >
              {note}
            </p>
          )}
          {closedParts.length > 0 && (
            <div
              role="note"
              aria-labelledby="closed-parts-title"
              className={notice("warning")}
            >
              <p id="closed-parts-title" className="font-bold">
                {closedParts.length === 1
                  ? "One part it needs is closed"
                  : "Parts it needs are closed"}
              </p>
              <ul className="mt-1 flex flex-col gap-1">
                {closedParts.map((part) => (
                  <li key={part.name}>
                    <span className="font-semibold">Needs {part.name}</span>
                    {part.note && <>: {part.note}</>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {conflicts.length > 0 && (
            <p role="note" className={notice("warning")}>
              The README
              {codeSource.readme && (
                <>
                  {" "}
                  (
                  {codeSource.readme.href ? (
                    <External
                      href={codeSource.readme.href}
                      className="font-mono underline underline-offset-4"
                    >
                      {codeSource.readme.path}
                    </External>
                  ) : (
                    <span className="font-mono">{codeSource.readme.path}</span>
                  )}
                  )
                </>
              )}{" "}
              also names {conflicts.join(", ")}, which the license files do not.
            </p>
          )}
          {copyleft && (
            <p role="note" className={notice("plain")}>
              Copyleft: {copyleft}
            </p>
          )}
        </div>
      )}
    </SideSection>
  );
}
