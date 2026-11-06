import Link from "next/link";
import { FavouriteButton } from "@/components/favourites/favourites";
import { StatusDot, type StatusTone } from "@/components/robots/status-dot";
import { cx } from "@/lib/cx";
import { isNew } from "@/lib/whats-new";
import {
  commercialUseShown,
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
} from "@/lib/software/public";

// A software catalogue card (Phase 10, step 8), in the robot card's style
// (docs/DESIGN.md) without a photo: kind and category, name, Robotheca's
// summary (when written), the labels as warning
// chips, then a spec sheet in monospace: the code license (and the
// weights' for AI models), commercial use, difficulty and maintenance.
// Real data only: a fact not read yet is left out (the owner, 2026-11-06),
// and commercial use under a custom or conditional license is "Yes, with
// conditions", not green. The heart (favourites) sits
// in the top corner of cards and rows.

export const STATUS_TONES: Record<MaintenanceStatus, StatusTone> = {
  active: "ok",
  maintained: "ok",
  stale: "warn",
  archived: "warn",
  discontinued: "warn",
};

const USE_TONES = {
  success: "text-success",
  warning: "text-warning",
  plain: "",
} as const;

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
  const showWeights = Boolean(entry.weightsLicense);
  const use = commercialUseShown(entry);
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
          {isNew(entry.publishedAt, new Date()) && (
            <>
              <span className="font-bold text-link">New</span> ·{" "}
            </>
          )}
          {CATEGORY_NAMES[entry.category]}
        </span>
      </div>
      {entry.originalName && (
        <p className="col-start-2 text-[13px] text-muted-dark">
          {entry.originalName}
        </p>
      )}
      {entry.summary && (
        <p className="col-start-2 max-w-[760px] text-[15px] leading-snug text-muted-dark">
          {entry.summary}
        </p>
      )}
      <SoftwareLabelChips labels={entry.labels} className="col-start-2 mt-1" />
      <p className="col-start-2 mt-1 flex flex-wrap gap-x-[18px] gap-y-0.5 text-[13px]">
        {entry.difficulty && (
          <span>
            <span className={fact}>Difficulty </span>
            <span className="font-semibold">
              {DIFFICULTY_NAMES[entry.difficulty]}
            </span>
          </span>
        )}
        {entry.codeLicense && (
          <span>
            <span className={fact}>Code license </span>
            <span className="font-semibold">
              {licenseText(entry.codeLicense, entry.perPackage)}
            </span>
          </span>
        )}
        {showWeights && (
          <span>
            <span className={fact}>Weights </span>
            <span className="font-semibold">
              {licenseText(entry.weightsLicense)}
            </span>
          </span>
        )}
        {use && (
          <span>
            <span className={fact}>Commercial use </span>
            <span className={cx("font-semibold", USE_TONES[use.tone])}>
              {use.label}
            </span>
          </span>
        )}
        {entry.status && (
          <span className="inline-flex items-center gap-1.5">
            <StatusDot tone={STATUS_TONES[entry.status]} />
            <span className="font-semibold">{STATUS_NAMES[entry.status]}</span>
          </span>
        )}
      </p>
    </article>
  );
}

const row = "flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5";
const term = "text-[11px] tracking-wider text-muted-dark uppercase";

export function SoftwareCard({
  entry,
  headingLevel = 3,
}: {
  entry: SoftwareSummary;
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  const showWeights = Boolean(entry.weightsLicense);
  const use = commercialUseShown(entry);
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
        {/* Published in the last 14 days (the owner, 2026-11-06). */}
        {isNew(entry.publishedAt, new Date()) && (
          <li className="py-0.5 font-bold text-link">New</li>
        )}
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
      {entry.summary && (
        <p className="line-clamp-3 text-[13px] leading-snug text-muted-dark">
          {entry.summary}
        </p>
      )}
      <SoftwareLabelChips labels={entry.labels} />
      <dl className="mt-auto flex flex-col gap-1 border-t border-border-light pt-2 font-mono text-[12px]">
        {entry.codeLicense && (
          <div className={row}>
            <dt className={term}>Code license</dt>{" "}
            <dd className="min-w-0 text-right">
              {licenseText(entry.codeLicense, entry.perPackage)}
            </dd>
          </div>
        )}
        {showWeights && (
          <div className={row}>
            <dt className={term}>Weights</dt>{" "}
            <dd className="min-w-0 text-right">
              {licenseText(entry.weightsLicense)}
            </dd>
          </div>
        )}
        {use && (
          <div className={row}>
            <dt className={term}>Commercial use</dt>{" "}
            <dd
              className={cx(
                "min-w-0 text-right font-sans font-semibold",
                USE_TONES[use.tone],
              )}
            >
              {use.label}
            </dd>
          </div>
        )}
        {entry.difficulty && (
          <div className={row}>
            <dt className={term}>Difficulty</dt>{" "}
            <dd className="min-w-0 text-right">
              {DIFFICULTY_NAMES[entry.difficulty]}
            </dd>
          </div>
        )}
        {entry.status && (
          <div className={row}>
            <dt className={term}>Status</dt>{" "}
            <dd className="flex min-w-0 items-center gap-2 font-sans text-[12px] font-semibold">
              <StatusDot tone={STATUS_TONES[entry.status]} />
              {STATUS_NAMES[entry.status]}
            </dd>
          </div>
        )}
      </dl>
    </article>
  );
}
