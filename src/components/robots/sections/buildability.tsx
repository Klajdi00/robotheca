import Link from "next/link";
import { RobotSection, sectionLink } from "@/components/robots/robot-section";
import { cx } from "@/lib/cx";
import {
  type Buildability as Score,
  scoreLabel,
  weakest,
  type LabelFacts,
} from "@/lib/score/buildability";

/** The label's colour: green when ready, amber when documentation is missing. */
export function labelTone(total: number, facts?: LabelFacts): string {
  return total >= 80 &&
    !facts?.noLicense &&
    !facts?.unfinished &&
    !facts?.noCost &&
    !facts?.noBuildPhoto
    ? "text-success"
    : total >= 50
      ? "text-text"
      : "text-warning";
}

/**
 * The score as one bar per counted part, each as wide as its points (the
 * redesign's "buildability as a 7-part bar").
 */
export function ScoreSegments({
  score,
  className,
}: {
  score: Score;
  className?: string;
}) {
  const counted = score.components.filter((c) => c.counted !== false);
  return (
    <span aria-hidden="true" className={cx("flex gap-[3px]", className)}>
      {counted.map((c) => (
        <span
          key={c.key}
          className="relative block bg-border"
          style={{ flex: `${c.max} 1 0` }}
        >
          <span
            className="absolute inset-y-0 left-0 bg-accent"
            style={{ width: `${(100 * c.points) / c.max}%` }}
          />
        </span>
      ))}
    </span>
  );
}

const rowClass =
  "grid grid-cols-[28px_minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 border-b border-border py-[11px]";

// "Why it scores N" (Phase 9, the redesign's section B): the score, one
// line per part with why it has its points and what would raise them; the
// part with the most points to gain says so.

export function Buildability({
  score,
  note,
  facts,
  letter,
}: {
  score: Score | null;
  /** What the score measures, and when. */
  note: React.ReactNode;
  /** License and status, which can change the label. */
  facts?: LabelFacts;
  letter?: string;
}) {
  if (!score) return null;
  const worst = weakest(score);
  const closed = score.closedParts;
  const counted = score.components.filter((c) => c.counted !== false);
  const short = counted.filter((c) => c.points < c.max);
  const full = counted.filter((c) => c.points >= c.max);
  const notCounted = score.components.filter((c) => c.counted === false);
  const rest = [...full, ...notCounted];
  const row = (c: (typeof score.components)[number], highlight: boolean) => {
    const n = counted.indexOf(c) + 1;
    return (
      <li key={c.key} className={rowClass}>
        <span className="text-[14px] font-extrabold text-muted">
          {c.counted === false ? "–" : n}
        </span>
        <span>
          <span className="block text-[15px] font-bold">{c.label}</span>
          <span className="mt-px block text-[14px] leading-[1.45] text-muted">
            {c.reason}
          </span>
          {c.hint && (
            <span
              className={cx(
                "mt-0.5 block text-[14px] leading-[1.45]",
                c.counted === false ? "text-muted" : "text-warning",
              )}
            >
              {highlight && (
                <strong className="font-semibold">Most points to gain: </strong>
              )}
              {c.hint}
            </span>
          )}
        </span>
        <span className="text-[15px] font-bold whitespace-nowrap">
          {c.counted === false ? (
            <span className="font-medium text-muted">Not counted</span>
          ) : (
            <>
              {c.points}
              <span className="font-medium text-muted">/{c.max}</span>
            </>
          )}
        </span>
      </li>
    );
  };
  return (
    <RobotSection
      id="buildability"
      letter={letter}
      title={`Why it scores ${score.total}`}
      aside={
        <>
          It measures the published files, not the robot ·{" "}
          <Link href="/score" className={sectionLink}>
            How we score
          </Link>
        </>
      }
    >
      <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <p className="text-[clamp(36px,3.4vw,48px)] leading-none font-extrabold [font-stretch:62%]">
          {score.total}
          <span className="text-[18px] font-semibold text-muted [font-stretch:100%]">
            /100
          </span>
        </p>
        <p className={`text-[16px] font-bold ${labelTone(score.total, facts)}`}>
          {scoreLabel(score.total, facts)}
        </p>
      </div>
      <div className="mt-3 max-w-[820px]">
        <ScoreSegments score={score} className="h-1.5" />
        <div aria-hidden="true" className="mt-1.5 flex gap-[3px]">
          {counted.map((c, i) => (
            <span
              key={c.key}
              className="min-w-0 text-[12px] font-bold text-muted"
              style={{ flex: `${c.max} 1 0` }}
            >
              {i + 1}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 max-w-[820px] text-[14px] leading-normal text-muted">
        {note}
        {score.outOf !== undefined && score.outOf < 100 && (
          <>
            {" "}
            Counted out of {score.outOf} points and scaled to 100: the parts
            that don&apos;t apply to this robot are left out.
          </>
        )}
      </p>
      {/* What is specific to this robot first: the parts that cost it
          points, with what would raise them; the parts at full points and
          those not counted folded into one line that names them (the
          owner, 2026-11-09, from the Search Console review). */}
      {(short.length > 0 || closed.names.length > 0) && (
        <ol className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,520px),1fr))] gap-x-12 border-t border-border">
          {short.map((c) => row(c, worst?.key === c.key))}
          {closed.names.length > 0 && (
            <li className={rowClass}>
              <span className="text-[14px] font-extrabold text-muted">–</span>
              <span>
                <span className="block text-[15px] font-bold">
                  Closed parts
                </span>
                <span className="mt-px block text-[14px] leading-[1.45] text-muted">
                  Their design is not published: {closed.names.join(", ")}.
                </span>
                {closed.hint && (
                  <span className="mt-0.5 block text-[14px] leading-[1.45] text-warning">
                    {closed.hint}
                  </span>
                )}
              </span>
              <span className="text-[15px] font-bold whitespace-nowrap">
                {closed.points}
              </span>
            </li>
          )}
        </ol>
      )}
      {rest.length > 0 && (
        <details className="mt-3 max-w-[820px] text-[14px]">
          <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-link hover:text-link-hover">
            {full.length > 0
              ? `Full points: ${full.map((c) => c.label).join(", ")}`
              : "Not counted"}
            {full.length > 0 &&
              notCounted.length > 0 &&
              `; not counted: ${notCounted.map((c) => c.label).join(", ")}`}
          </summary>
          <ol className="border-t border-border">
            {rest.map((c) => row(c, false))}
          </ol>
        </details>
      )}
    </RobotSection>
  );
}
