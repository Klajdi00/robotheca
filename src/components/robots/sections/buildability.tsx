import Link from "next/link";
import { panel, sourceNote } from "@/components/robots/page-ui";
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
    !facts?.noCost
    ? "text-success"
    : total >= 50
      ? "text-text"
      : "text-warning";
}

// "Buildability" (Phase 9): the score, one bar per part with why it has its
// points, and what would make the robot easier to rebuild. The part with
// the most points to gain is highlighted.

export function Buildability({
  score,
  note,
  facts,
}: {
  score: Score | null;
  /** What the score measures, and when. */
  note: React.ReactNode;
  /** License and status, which can change the label. */
  facts?: LabelFacts;
}) {
  if (!score) return null;
  const worst = weakest(score);
  const closed = score.closedParts;
  return (
    <section
      id="buildability"
      aria-labelledby="buildability-title"
      className={`scroll-mt-4 ${panel}`}
    >
      <h2
        id="buildability-title"
        className="flex items-baseline justify-between gap-3 text-[19px] font-extrabold"
      >
        Buildability
        <span className="text-[24px]">
          {score.total}
          <span className="text-[15px] font-semibold text-muted">/100</span>
        </span>
      </h2>
      <p
        className={`mb-1 text-[15px] font-bold ${labelTone(score.total, facts)}`}
      >
        {scoreLabel(score.total, facts)}
      </p>
      <p className={sourceNote}>
        {note}
        {score.outOf !== undefined && score.outOf < 100 && (
          <>
            {" "}
            Counted out of {score.outOf} points and scaled to 100: the parts
            that don&apos;t apply to this robot are left out.
          </>
        )}{" "}
        <Link
          href="/score"
          className="underline underline-offset-4 hover:no-underline"
        >
          How we score
        </Link>
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        {score.components.map((c) => {
          const highlight = worst?.key === c.key;
          if (c.counted === false) {
            return (
              <li key={c.key} className="text-[14px]">
                <p className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold">{c.label}</span>
                  <span className="text-muted">Not counted</span>
                </p>
                <p className="mt-1 text-[13px] text-text-2">{c.reason}</p>
                {c.hint && (
                  <p className="mt-0.5 text-[13px] text-text-2">{c.hint}</p>
                )}
              </li>
            );
          }
          return (
            <li
              key={c.key}
              className={cx(
                "text-[14px]",
                highlight && "rounded-button border border-warning/60 p-2.5",
              )}
            >
              <p className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{c.label}</span>
                <span className="tabular-nums">
                  {c.points}
                  <span className="text-muted">/{c.max}</span>
                </span>
              </p>
              <div
                aria-hidden="true"
                className="mt-1 h-1.5 overflow-hidden rounded-full bg-border"
              >
                <div
                  className={cx(
                    "h-full rounded-full",
                    c.points === c.max ? "bg-success" : "bg-accent",
                  )}
                  style={{ width: `${(100 * c.points) / c.max}%` }}
                />
              </div>
              <p className="mt-1 text-[13px] text-text-2">{c.reason}</p>
              {c.hint && (
                <p className="mt-0.5 text-[13px] text-warning">
                  {highlight && (
                    <strong className="font-semibold">
                      Most points to gain:{" "}
                    </strong>
                  )}
                  {c.hint}
                </p>
              )}
            </li>
          );
        })}
        {closed.names.length > 0 && (
          <li className="text-[14px]">
            <p className="flex items-baseline justify-between gap-2">
              <span className="font-semibold">Closed parts</span>
              <span className="tabular-nums">{closed.points}</span>
            </p>
            <p className="mt-1 text-[13px] text-text-2">
              Their design is not published: {closed.names.join(", ")}.
            </p>
            {closed.hint && (
              <p className="mt-0.5 text-[13px] text-warning">{closed.hint}</p>
            )}
          </li>
        )}
      </ul>
    </section>
  );
}
