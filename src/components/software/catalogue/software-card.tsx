import Link from "next/link";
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
// Real data only: a fact not read yet says so.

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
    <article className="group relative flex w-full flex-col gap-2.5 rounded-card border border-border-light bg-card-light p-4 text-text-dark hover:border-accent hover:glow-accent has-[a:focus-visible]:glow-accent has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:2px] motion-safe:transition-[border-color,box-shadow] motion-safe:duration-150">
      <ul
        aria-label="Kind and category"
        className="flex flex-wrap gap-1.5 text-[12px] font-semibold"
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
