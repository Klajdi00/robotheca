import Link from "next/link";
import { FavouriteButton } from "@/components/favourites/favourites";
import { cx } from "@/lib/cx";
import { formatCostAmount } from "@/lib/money/format";
import { Approx } from "./currency";
import type { RobotSummary } from "@/lib/robots/explore";
import { isNew } from "@/lib/whats-new";
import {
  BUILD_BANDS,
  buildLabel,
  CATEGORY_LABELS,
  LABEL_NAMES,
  LEVEL_LABELS,
} from "@/lib/robots/explore";
import { NoPhoto, RobotImage } from "./robot-photo";
import { StatusDot, statusTone } from "./status-dot";

// The robot card: the redesign's catalogue card (docs/design/Catalogue
// Card.dc.html, 2026-10-28). A 2px ink top, a 4:3 photo on the grey plate,
// the "Ready to build" stamp only when it is, what the license allows, the
// name, type and level, then two ruled lines: the score as a thin bar with
// its number, and the cost with its "≈ €" value. Names wrap, never truncate.
// Real data only; no ratings. The heart (favourites) sits in the photo's
// corner.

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

/**
 * What the license allows, in a few words: "Open source · free files"
 * only when both licenses let anyone reuse the work (never for a robot
 * without a license or under a non-commercial one).
 */
export function licenseLine(robot: RobotSummary): string {
  // A robot hosted outside GitHub (docs/HOSTED_ELSEWHERE.md) says where.
  if (robot.filesOn) return `Files on ${robot.filesOn}`;
  if (robot.noLicense) return "No license yet";
  if (robot.openSource) return "Open source · free files";
  if (robot.commercialUse === "NO") return "Non-commercial license";
  return "Free files, check the license";
}

/**
 * "≈ €X" (or "≈ up to €X") in the visitor's currency (currency.tsx, the
 * owner's choice 4C of 2026-11-08): nothing when that is the price's own.
 */
export function approxEur(
  robot: RobotSummary,
  rateDate: string | null,
  variant: "short" | "paren" = "short",
) {
  const cost = robot.cost;
  if (!cost || robot.costEur === null || !rateDate) return null;
  const upTo = cost.under || (cost.min !== undefined && cost.min < cost.amount);
  return (
    <Approx
      eur={robot.costEur}
      from={cost.currency}
      rateDate={rateDate}
      upTo={upTo}
      variant={variant}
    />
  );
}

/** The score as a thin bar (cards and tables); its number is beside it. */
export function ScoreBar({
  score,
  className,
}: {
  score: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx("relative block h-1 bg-border-light", className)}
    >
      <span
        className="absolute inset-y-0 left-0 bg-accent"
        style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
      />
    </span>
  );
}

export function RobotCard({
  robot,
  rateDate,
  headingLevel = 3,
  eager = false,
  partLine,
}: {
  robot: RobotSummary;
  rateDate: string | null;
  headingLevel?: 2 | 3;
  /** The first cards on screen: their photo loads first (LCP). */
  eager?: boolean;
  /** A parts search's matching line (partHitText): why it is listed. */
  partLine?: string;
}) {
  const Heading = `h${headingLevel}` as const;
  const ready = buildLabel(robot) === BUILD_BANDS.ready;
  const approx = approxEur(robot, rateDate);
  return (
    <article className="group relative flex w-full flex-col border border-t-2 border-border-light border-t-text-dark bg-card-light text-text-dark hover:border-text-dark has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:2px]">
      <div className="relative aspect-[4/3] flex-none overflow-hidden bg-image-bg">
        {robot.image ? (
          <RobotImage
            src={robot.image.src}
            alt=""
            sizes="(max-width: 640px) 50vw, 260px"
            eager={eager}
            video={robot.image.video}
            render={robot.image.render}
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
        <FavouriteButton
          kind="robot"
          slug={robot.slug}
          name={robot.name}
          className="absolute right-0.5 bottom-0.5"
        />
      </div>
      {ready && (
        <span className="absolute top-2 right-1.5 -rotate-[5deg] border-[1.5px] border-link-light bg-card-light px-1.5 pt-1 pb-[3px] text-[11px] leading-none font-extrabold tracking-[0.08em] whitespace-nowrap text-link-light uppercase [font-stretch:87%]">
          Ready to build
        </span>
      )}
      <div className="flex flex-1 flex-col px-3 pt-2.5 pb-2">
        <p className="text-[12px] font-semibold text-muted-dark">
          {/* Added in the last 14 days (the owner, 2026-11-06). */}
          {isNew(robot.createdAt, new Date()) && (
            <>
              <span className="font-bold text-link">New</span> ·{" "}
            </>
          )}
          {licenseLine(robot)}
        </p>
        <Heading className="mt-1 text-[16px] leading-tight font-bold [overflow-wrap:anywhere]">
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
        <p className="mt-0.5 text-[13px] leading-snug text-muted-dark">
          {CATEGORY_LABELS[robot.category]} · {LEVEL_LABELS[robot.difficulty]}
        </p>
        {partLine && (
          <p className="mt-1.5 border-l-2 border-link-light pl-2 text-[13px] leading-snug [overflow-wrap:anywhere]">
            <span className="block text-[12px] text-muted-dark">
              In its parts list
            </span>
            {partLine}
          </p>
        )}
        <dl className="mt-auto pt-2.5">
          <div className="flex items-center gap-2 border-t border-index py-[7px]">
            <dt className="flex-none text-[12px] text-muted-dark">Score</dt>
            {robot.buildability !== null ? (
              <>
                <dd className="flex-1">
                  <ScoreBar score={robot.buildability} />
                </dd>
                <dd className="text-[13px] font-bold">
                  <span className="sr-only">Buildability </span>
                  {robot.buildability}
                  <span className="sr-only"> out of 100</span>
                </dd>
              </>
            ) : (
              <dd className="ml-auto text-[13px] text-muted-dark">
                Not measured yet
              </dd>
            )}
          </div>
          <div className="flex items-baseline justify-between gap-2 border-t border-index pt-[7px]">
            <dt className="text-[12px] text-muted-dark">Cost</dt>
            <dd className="text-right">
              {robot.cost ? (
                <>
                  <span className="block text-[14px] font-bold">
                    {robot.cost.partial && "from "}
                    {formatCostAmount(
                      robot.cost.amount,
                      robot.cost.currency,
                      robot.cost.min,
                      robot.cost.under,
                    )}
                  </span>
                  <span className="block min-h-[17px] text-[12px] leading-[17px] text-muted-dark">
                    {approx}
                  </span>
                  {robot.cost.leavesOut && (
                    <span className="block text-[12px] leading-[17px] font-semibold">
                      {robot.cost.leavesOut}
                    </span>
                  )}
                </>
              ) : (
                <span className="block min-h-[38px] text-[13px] text-muted-dark">
                  Not stated
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
