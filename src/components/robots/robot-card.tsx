import Link from "next/link";
import { cx } from "@/lib/cx";
import type { RobotSummary } from "@/lib/robots/explore";
import { buildLabel, LABEL_NAMES, LEVEL_LABELS } from "@/lib/robots/explore";
import { CategoryPill } from "./category-pill";
import { Price } from "./price";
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
          className="inline-flex items-center gap-1.5 rounded-chip border border-border-light bg-white px-1.5 py-0.5 text-[12px] font-semibold text-text-dark"
        >
          <StatusDot tone={statusTone(label)} />
          {label}
        </li>
      ))}
    </ul>
  );
}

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
          />
        ) : (
          <NoPhoto className="absolute inset-0" />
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
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {robot.name}
          </Link>
        </Heading>
        <p className="line-clamp-2 text-[13px] leading-snug text-muted-dark">
          {robot.summary}
        </p>
        <LabelChips labels={robotLabels(robot)} />
        <dl className="mt-auto grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 border-t border-border-light pt-2 font-mono text-[12px]">
          <dt className="text-[11px] tracking-wider text-muted-dark uppercase">
            Level
          </dt>{" "}
          <dd className="text-right">{LEVEL_LABELS[robot.difficulty]}</dd>
          {robot.buildability !== null && (
            <>
              <dt className="text-[11px] tracking-wider text-muted-dark uppercase">
                Buildability
              </dt>{" "}
              <dd className="text-right">
                {robot.buildability}
                <span className="text-muted-dark">/100</span>
              </dd>
              {label && (
                <dd className="col-span-2 flex items-center gap-2 font-sans text-[12px] font-semibold">
                  <StatusDot tone={statusTone(label)} />
                  {label}
                </dd>
              )}
            </>
          )}
          <dt className="text-[11px] tracking-wider text-muted-dark uppercase">
            Cost
          </dt>{" "}
          <dd className="text-right">
            {robot.cost ? (
              <Price
                amount={robot.cost.amount}
                currency={robot.cost.currency}
                eur={robot.costEur}
                rateDate={rateDate}
                tone="light"
                className="justify-end"
              />
            ) : (
              <span className="text-muted-dark">Not stated</span>
            )}
          </dd>
        </dl>
      </div>
    </article>
  );
}
