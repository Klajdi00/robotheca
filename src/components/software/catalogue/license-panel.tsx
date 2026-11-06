import {
  External,
  inlineLink,
  linkStyle,
  panel,
} from "@/components/robots/page-ui";
import { cx } from "@/lib/cx";
import {
  type CodeLicenseSource,
  formatDate,
  licenseParts,
  shortUrl,
  type SoftwarePageData,
  USE_NAMES,
} from "@/lib/software/public";

// An entry's licenses (Phase 10, step 8; docs/AI_ASSISTANT.md §3.7): code,
// weights and assets, each with where it was read; then commercial use with
// the editor's note or the rule's reason, the closed parts named, and the
// copyleft note, right under the licenses as on robot pages (docs/
// DESIGN.md). Nothing here sells or links to a shop.

const note = "rounded-card px-3 py-2 text-[13px] leading-snug";

/** A license expression, each listed license linked to its SPDX page. */
export function LicenseValue({
  expression,
  perPackage = false,
}: {
  expression: string | null;
  perPackage?: boolean;
}) {
  if (expression === null) {
    return <span className="text-muted">Not read yet</span>;
  }
  if (expression.toUpperCase() === "NONE") {
    return (
      <span className="font-semibold">
        {perPackage ? "Licensed per package" : "No license"}
      </span>
    );
  }
  const parts = licenseParts(expression);
  const custom = parts.some((p) => p.custom);
  // A dual or triple license the project's files offer (the owner,
  // 2026-11-05: "either licence, your choice"); not when AND is in it.
  const choice = /\sOR\s/i.test(expression) && !/\sAND\s/i.test(expression);
  return (
    <span className="inline-flex flex-col">
      <span className="font-semibold">
        {parts.map((p, i) =>
          p.href ? (
            <External
              key={i}
              href={p.href}
              className={`inline-flex min-h-11 items-center ${linkStyle}`}
            >
              {p.text}
            </External>
          ) : (
            <span key={i}>{p.text}</span>
          ),
        )}
      </span>
      {choice && (
        <span className="text-[12px] text-muted">
          Either license, your choice
        </span>
      )}
      {custom && (
        <span className="text-[12px] text-muted">
          Terms of their own, not a standard license
        </span>
      )}
    </span>
  );
}

/** Where the code license was read, from licenseSources and the review. */
export function CodeSource({
  source,
  codeLicense,
}: {
  source: CodeLicenseSource;
  codeLicense: string | null;
}) {
  const sentences: React.ReactNode[] = [];
  const commit = source.commit && (
    <>
      commit{" "}
      {source.commitHref ? (
        <External
          href={source.commitHref}
          className={`font-mono ${inlineLink}`}
        >
          {source.commit.slice(0, 7)}
        </External>
      ) : (
        <span className="font-mono">{source.commit.slice(0, 7)}</span>
      )}
    </>
  );
  const when = source.readAt && <>, on {formatDate(source.readAt)}</>;

  if (source.files.length > 0) {
    sentences.push(
      <>
        Read by Robotheca from{" "}
        {source.files.map((f, i) => (
          <span key={f.path}>
            {i > 0 && (i === source.files.length - 1 ? " and " : ", ")}
            {f.href ? (
              <External href={f.href} className={`font-mono ${inlineLink}`}>
                {f.path}
              </External>
            ) : (
              <span className="font-mono">{f.path}</span>
            )}
            {f.license && ` (${f.license})`}
          </span>
        ))}
        {commit && <> at {commit}</>}
        {when}.
      </>,
    );
  } else if (codeLicense?.toUpperCase() === "NONE" && source.commit) {
    sentences.push(
      <>
        No license file at the repository&apos;s root at {commit}
        {when}.
      </>,
    );
  }

  // A person settled the license when the files could not, or set another.
  const fromFiles = [
    ...new Set(source.files.flatMap((f) => (f.license ? [f.license] : []))),
  ];
  const differs =
    codeLicense !== null &&
    codeLicense.toUpperCase() !== "NONE" &&
    !(fromFiles.length === 1 && fromFiles[0] === codeLicense);
  if (source.reviewedAt && (source.problem || differs)) {
    const why =
      source.problem === "several_licenses"
        ? "The files name several licenses: "
        : source.problem === "not_recognised"
          ? "A license text Robotheca's reader does not know: "
          : "";
    sentences.push(
      <>
        {why}
        {why ? "a" : "A"} person at Robotheca set it on{" "}
        {formatDate(source.reviewedAt)}.
      </>,
    );
  }
  if (source.checkedByHandAt) {
    sentences.push(
      <>Checked by hand on {formatDate(source.checkedByHandAt)}.</>,
    );
  }
  if (sentences.length === 0) return null;
  return (
    <p className="mt-1 text-[13px] leading-snug text-muted">
      {sentences.map((s, i) => (
        <span key={i}>
          {i > 0 && " "}
          {s}
        </span>
      ))}
    </p>
  );
}

export function LicensePanel({ data }: { data: SoftwarePageData }) {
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
    <section aria-labelledby="licenses-title" className={panel}>
      <h2 id="licenses-title" className="text-[19px] font-extrabold">
        Licenses
      </h2>
      <dl className="mt-3 flex flex-col gap-3 text-[14px]">
        <div>
          <dt className="text-muted">Code</dt>
          <dd className="mt-0.5">
            <LicenseValue
              expression={entry.codeLicense}
              perPackage={perPackage}
            />
            {perPackage && (
              <p className="mt-1 text-[13px] leading-snug text-muted">
                No license at the repository&apos;s root: each package carries
                its own. Read the license of each package you use.
              </p>
            )}
            <CodeSource source={codeSource} codeLicense={entry.codeLicense} />
          </dd>
        </div>
        {showWeights && (
          <div>
            <dt className="text-muted">Weights</dt>
            <dd className="mt-0.5">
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
            </dd>
          </div>
        )}
        {entry.assetsLicense && (
          <div>
            <dt className="text-muted">Assets</dt>
            <dd className="mt-0.5">
              <LicenseValue expression={entry.assetsLicense} />
            </dd>
          </div>
        )}
        <div>
          <dt className="text-muted">Commercial use</dt>
          <dd
            className={cx(
              "mt-0.5 font-semibold",
              commercialUse === "YES" && "text-success",
              (commercialUse === "NO" || commercialUse === "UNKNOWN") &&
                "text-warning",
              !commercialUse && "font-normal text-muted",
            )}
          >
            {commercialUse ? USE_NAMES[commercialUse] : "Not read yet"}
          </dd>
        </div>
      </dl>

      <div className="mt-3 flex flex-col gap-2">
        {commercialNote && (
          <p
            role="note"
            className={cx(
              note,
              commercialUse === "YES"
                ? "bg-panel-2 text-text-2"
                : "bg-warning-bg text-warning",
            )}
          >
            {commercialNote}
          </p>
        )}
        {closedParts.length > 0 && (
          <div
            role="note"
            aria-labelledby="closed-parts-title"
            className={`${note} bg-warning-bg text-warning`}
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
          <p role="note" className={`${note} bg-warning-bg text-warning`}>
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
          <p role="note" className={`${note} bg-panel-2 text-text-2`}>
            Copyleft: {copyleft}
          </p>
        )}
      </div>
    </section>
  );
}
