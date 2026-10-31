import Link from "next/link";
import { FavouriteButton } from "@/components/favourites/favourites";
import { StatusDot, type StatusTone } from "@/components/robots/status-dot";
import { cx } from "@/lib/cx";
import {
  LABEL_NAMES,
  type MaintenanceStatus,
  type SoftwareLabel,
} from "@/lib/software/facts";
import {
  CATEGORY_NAMES,
  DIFFICULTY_NAMES,
  KIND_NAMES,
} from "@/lib/software/names";
import {
  entryHref,
  licenseText,
  type SoftwareSummary,
  STATUS_NAMES,
  USE_NAMES,
} from "@/lib/software/public";

// A software catalogue card (Phase 10, step 8), in the robot card's style
// (docs/DESIGN.md) without a photo: kind and category, name, Robotheca's
// summary (or a neutral line until it is written), the labels as warning
// chips, then a spec sheet in monospace: the code license (and the
// weights' for AI models), commercial use, difficulty and maintenance.
// Real data only: a fact not read yet says so. The heart (favourites) sits
// in the top corner of cards and rows.

export const STATUS_TONES: Record<MaintenanceStatus, StatusTone> = {
  active: "ok",
  maintained: "ok",
  stale: "warn",
  archived: "warn",
  discontinued: "warn",
};

/** "Licensed per package" informs; every other label warns. */
const isWarning = (label: SoftwareLabel) => label !== "licensed_per_package";

export function SoftwareLabelChips({
  labels,
  className,
}: {
  labels: SoftwareLabel[];
  className?: string;
}) {
  if (labels.length === 0) return null;
  return (
    <ul aria-label="Labels" className={cx("flex flex-wrap gap-1.5", className)}>
      {labels.map((label) => (
        <li
          key={label}
          className={cx(
            "inline-flex items-center rounded-chip px-1.5 py-0.5 text-[12px] font-semibold",
            isWarning(label)
              ? "bg-warning-bg text-warning"
              : "border border-border-light text-text-dark",
          )}
        >
          {LABEL_NAMES[label]}
        </li>
      ))}
    </ul>
  );
}

/**
 * A numbered row of the software and AI model catalogues (the redesign,
 * docs/design/Robotheca Explore.dc.html): the number, the name and its
 * category, Robotheca's summary, the warning labels, then one line of
 * facts: difficulty, the code license (and the weights'), commercial use
 * and maintenance. Real data only: a fact not read yet says so.
 */
export function SoftwareRow({
  entry,
  number,
}: {
  entry: SoftwareSummary;
  /** Its place in the list, from 1. */
  number: number;
}) {
  const showWeights = entry.kind === "AI_MODEL" || entry.weightsLicense;
  const fact = "text-muted-dark";
  return (
    <article className="relative grid grid-cols-[36px_minmax(0,1fr)] gap-x-3 gap-y-[3px] border-b border-border-light py-3.5 pr-12 text-text-dark hover:bg-panel-2 has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:-2px]">
      <FavouriteButton
        kind="software"
        slug={entry.slug}
        name={entry.name}
        className="absolute top-2 right-0"
      />
      <span className="text-[14px] font-bold text-muted-dark">
        {String(number).padStart(2, "0")}
      </span>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
        <h3 className="text-[17px] leading-snug font-bold [overflow-wrap:anywhere]">
          <Link
            href={entryHref(entry.slug)}
            // Software pages are ready copies: Next would fetch every
            // row's page in advance (the owner's capacity fix 3, 2026-10-28).
            prefetch={false}
            data-stretched
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {entry.name}
          </Link>
        </h3>
        <span className="text-[13px] text-muted-dark">
          {CATEGORY_NAMES[entry.category]}
        </span>
      </div>
      {entry.originalName && (
        <p className="col-start-2 text-[13px] text-muted-dark">
          {entry.originalName}
        </p>
      )}
      <p className="col-start-2 max-w-[760px] text-[15px] leading-snug text-muted-dark">
        {entry.summary ?? "Description coming soon"}
      </p>
      <SoftwareLabelChips labels={entry.labels} className="col-start-2 mt-1" />
      <p className="col-start-2 mt-1 flex flex-wrap gap-x-[18px] gap-y-0.5 text-[13px]">
        <span>
          <span className={fact}>Difficulty </span>
          <span className={cx("font-semibold", !entry.difficulty && fact)}>
            {entry.difficulty
              ? DIFFICULTY_NAMES[entry.difficulty]
              : "not rated yet"}
          </span>
        </span>
        <span>
          <span className={fact}>Code license </span>
          <span className={cx("font-semibold", !entry.codeLicense && fact)}>
            {licenseText(entry.codeLicense, entry.perPackage)}
          </span>
        </span>
        {showWeights && (
          <span>
            <span className={fact}>Weights </span>
            <span
              className={cx("font-semibold", !entry.weightsLicense && fact)}
            >
              {licenseText(entry.weightsLicense)}
            </span>
          </span>
        )}
        <span>
          <span className={fact}>Commercial use </span>
          <span
            className={cx(
              "font-semibold",
              entry.commercialUse === "YES" && "text-success",
              (entry.commercialUse === "NO" ||
                entry.commercialUse === "UNKNOWN") &&
                "text-warning",
              !entry.commercialUse && fact,
            )}
          >
            {entry.commercialUse
              ? USE_NAMES[entry.commercialUse]
              : "not read yet"}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          {entry.status && <StatusDot tone={STATUS_TONES[entry.status]} />}
          <span className={cx("font-semibold", !entry.status && fact)}>
            {entry.status ? STATUS_NAMES[entry.status] : "Not checked yet"}
          </span>
        </span>
      </p>
    </article>
  );
}

const row = "flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5";
const term = "text-[11px] tracking-wider text-muted-dark uppercase";
const missing = "text-muted-dark";

export function SoftwareCard({
  entry,
  headingLevel = 3,
}: {
  entry: SoftwareSummary;
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  const showWeights = entry.kind === "AI_MODEL" || entry.weightsLicense;
  return (
    <article className="group relative flex w-full flex-col gap-2.5 border border-t-2 border-border-light border-t-text-dark bg-card-light p-4 text-text-dark hover:border-text-dark has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:2px]">
      <FavouriteButton
        kind="software"
        slug={entry.slug}
        name={entry.name}
        className="absolute top-1 right-1"
      />
      <ul
        aria-label="Kind and category"
        className="flex flex-wrap gap-1.5 pr-9 text-[12px] font-semibold"
      >
        <li className="rounded-chip bg-pill-humanoid-bg px-2 py-0.5 text-pill-humanoid">
          {KIND_NAMES[entry.kind]}
        </li>
        <li className="rounded-chip bg-chip px-2 py-0.5 text-text-2">
          {CATEGORY_NAMES[entry.category]}
        </li>
      </ul>
      <div>
        <Heading className="text-[16px] leading-snug font-bold">
          {/* The whole card is clickable through this link. */}
          <Link
            href={entryHref(entry.slug)}
            // Robot and software pages are ready copies: Next would fetch every
            // card's page in advance (the owner's capacity fix 3, 2026-10-28).
            prefetch={false}
            data-stretched
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {entry.name}
          </Link>
        </Heading>
        {entry.originalName && (
          <p className="text-[13px] text-muted-dark">{entry.originalName}</p>
        )}
      </div>
      <p className="line-clamp-3 text-[13px] leading-snug text-muted-dark">
        {entry.summary ?? "Description coming soon"}
      </p>
      <SoftwareLabelChips labels={entry.labels} />
      <dl className="mt-auto flex flex-col gap-1 border-t border-border-light pt-2 font-mono text-[12px]">
        <div className={row}>
          <dt className={term}>Code license</dt>{" "}
          <dd
            className={cx("min-w-0 text-right", !entry.codeLicense && missing)}
          >
            {licenseText(entry.codeLicense, entry.perPackage)}
          </dd>
        </div>
        {showWeights && (
          <div className={row}>
            <dt className={term}>Weights</dt>{" "}
            <dd
              className={cx(
                "min-w-0 text-right",
                !entry.weightsLicense && missing,
              )}
            >
              {licenseText(entry.weightsLicense)}
            </dd>
          </div>
        )}
        <div className={row}>
          <dt className={term}>Commercial use</dt>{" "}
          <dd
            className={cx(
              "min-w-0 text-right font-sans font-semibold",
              entry.commercialUse === "YES" && "text-success",
              (entry.commercialUse === "NO" ||
                entry.commercialUse === "UNKNOWN") &&
                "text-warning",
              !entry.commercialUse && `font-normal ${missing}`,
            )}
          >
            {entry.commercialUse
              ? USE_NAMES[entry.commercialUse]
              : "Not read yet"}
          </dd>
        </div>
        <div className={row}>
          <dt className={term}>Difficulty</dt>{" "}
          <dd
            className={cx("min-w-0 text-right", !entry.difficulty && missing)}
          >
            {entry.difficulty
              ? DIFFICULTY_NAMES[entry.difficulty]
              : "Not rated yet"}
          </dd>
        </div>
        <div className={row}>
          <dt className={term}>Status</dt>{" "}
          <dd
            className={cx(
              "flex min-w-0 items-center gap-2 font-sans text-[12px] font-semibold",
              !entry.status && `font-normal ${missing}`,
            )}
          >
            {entry.status && <StatusDot tone={STATUS_TONES[entry.status]} />}
            {entry.status ? STATUS_NAMES[entry.status] : "Not checked yet"}
          </dd>
        </div>
      </dl>
    </article>
  );
}
