import Link from "next/link";
import { cx } from "@/lib/cx";
import type { RobotSummary } from "@/lib/robots/explore";
import { buildLabel, LABEL_NAMES, LEVEL_LABELS } from "@/lib/robots/explore";
import { CategoryPill } from "./category-pill";
import { PriceLines } from "./price";
import { NoPhoto, RobotImage } from "./robot-photo";
import { StatusDot, statusTone } from "./status-dot";

// Robot card (docs/DESIGN.md): image area with the category pill, name,
// two-line summary, labels, and a spec sheet in monospace (level,
// buildability with its label, cost). Real data only; no ratings.

/** Editorial labels and "No license", in words (with a status dot). */
export function robotLabels(robot: RobotSummary): string[] {
  return [
    ...robot.labels.filter((l) => LABEL_NAMES[l]).map((l) => LABEL_NAMES[l]),
    ...(robot.noLicense ? ["No license"] : []),
    ...(robot.filesOn ? [`Files on ${robot.filesOn}`] : []),
  ];
}

export function LabelChips({
  labels,
  className,
}: {
  labels: string[];
  className?: string;
}) {
  if (labels.length === 0) return null;
  return (
    <ul aria-label="Labels" className={cx("flex flex-wrap gap-1.5", className)}>
      {labels.map((label) => (
        <li
          key={label}
          className="inline-flex items-center gap-1.5 rounded-chip border border-border-light bg-card-light px-1.5 py-0.5 text-[12px] font-semibold text-text-dark"
        >
          <StatusDot tone={statusTone(label)} />
          {label}
        </li>
      ))}
    </ul>
  );
}

const row = "flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1";
const term = "text-[11px] tracking-wider text-muted-dark uppercase";

export function RobotCard({
  robot,
  rateDate,
  headingLevel = 3,
  eager = false,
}: {
  robot: RobotSummary;
  rateDate: string | null;
  headingLevel?: 2 | 3;
  /** The first cards on screen: their photo loads first (LCP). */
  eager?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  const label = buildLabel(robot);
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-card border border-border-light bg-card-light text-text-dark hover:border-accent hover:glow-accent has-[a:focus-visible]:glow-accent has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:2px] motion-safe:transition-[border-color,box-shadow] motion-safe:duration-150">
      <div className="relative h-32 flex-none bg-image-bg">
        {robot.image ? (
          <RobotImage
            src={robot.image.src}
            alt=""
            sizes="(max-width: 640px) 50vw, 240px"
            eager={eager}
            video={robot.image.video}
          />
        ) : (
          <NoPhoto
            className="absolute inset-0"
            message={
              robot.filesOn
                ? `Photo on ${robot.filesOn}`
                : robot.photoWithheld
                  ? "Photo on GitHub"
                  : undefined
            }
          />
        )}
        <CategoryPill
          category={robot.category}
          className="absolute bottom-2 left-2"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Heading className="text-[16px] leading-snug font-bold">
          {/* The whole card is clickable through this link. */}
          <Link
            data-stretched
            href={`/robots/${robot.slug}`}
            // Robot and software pages are ready copies: Next would fetch every
            // card's page in advance (the owner's capacity fix 3, 2026-10-28).
            prefetch={false}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {robot.name}
          </Link>
        </Heading>
        <p className="line-clamp-2 text-[13px] leading-snug text-muted-dark">
          {robot.summary}
        </p>
        <LabelChips labels={robotLabels(robot)} />
        {/* One row per fact, each as wide as the card needs it. */}
        <dl className="mt-auto flex flex-col gap-1 border-t border-border-light pt-2 font-mono text-[12px]">
          <div className={row}>
            <dt className={term}>Level</dt>{" "}
            <dd className="min-w-0 text-right">
              {LEVEL_LABELS[robot.difficulty]}
            </dd>
          </div>
          {robot.buildability !== null && (
            <div className={row}>
              <dt className={term}>Buildability</dt>{" "}
              <dd className="text-right">
                {robot.buildability}
                <span className="text-muted-dark">/100</span>
              </dd>
              {label && (
                <dd className="flex basis-full items-center gap-2 font-sans text-[12px] font-semibold">
                  <StatusDot tone={statusTone(label)} />
                  {label}
                </dd>
              )}
            </div>
          )}
          <div className={row}>
            <dt className={term}>Cost</dt>{" "}
            <dd className="min-w-0 text-right">
              {robot.cost ? (
                <PriceLines
                  amount={robot.cost.amount}
                  currency={robot.cost.currency}
                  eur={robot.costEur}
                  from={robot.cost.partial}
                  min={robot.cost.min}
                  under={robot.cost.under}
                  rateDate={rateDate}
                />
              ) : (
                <span className="text-muted-dark">Not stated</span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
