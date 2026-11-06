import { External, inlineLink } from "@/components/robots/page-ui";
import { noticeClass as notice, Spec } from "@/components/robots/robot-section";
import {
  CodeSource,
  LicenseValue,
} from "@/components/software/catalogue/license-panel";
import { cx } from "@/lib/cx";
import {
  shortUrl,
  type SoftwarePageData,
  USE_NAMES,
} from "@/lib/software/public";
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
  const conflicts = codeSource.conflicts;

  return (
    <SideSection id="licenses" title="Licenses">
      <dl>
        <StackedRow term="Code">
          <LicenseValue
            expression={entry.codeLicense}
            perPackage={perPackage}
          />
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
            <LicenseValue expression={entry.weightsLicense} />
            {entry.weightsLicense && weightsSource && (
              <p className="mt-1 text-[13px] leading-snug text-muted">
                Read on{" "}
                <External href={weightsSource} className={inlineLink}>
                  {shortUrl(weightsSource)}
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
        <Spec term="Commercial use">
          <span
            className={cx(
              commercialUse === "YES" && "text-success",
              (commercialUse === "NO" || commercialUse === "UNKNOWN") &&
                "text-warning",
              !commercialUse && "font-normal text-muted",
            )}
          >
            {commercialUse ? USE_NAMES[commercialUse] : "Not read yet"}
          </span>
        </Spec>
      </dl>

      {(commercialNote ||
        closedParts.length > 0 ||
        conflicts.length > 0 ||
        copyleft) && (
        <div className="mt-3 flex flex-col gap-2.5">
          {commercialNote && (
            <p
              role="note"
              className={notice(commercialUse === "YES" ? "plain" : "warning")}
            >
              {commercialNote}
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
