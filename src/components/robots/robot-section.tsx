import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

// A robot page section (the redesign's step 4, docs/design/Robotheca
// SO-101.dc.html): a 2px ink rule under the title, the section's letter
// before it (A, B, C… as in "On this page"), and what sits at its right.

export function RobotSection({
  id,
  letter,
  title,
  aside,
  className,
  children,
}: {
  id: string;
  /** Its letter in "On this page"; the title alone without one. */
  letter?: string;
  title: ReactNode;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cx("min-w-0 scroll-mt-4", className)}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5 border-b-2 border-text pb-2.5">
        <h2
          id={`${id}-title`}
          className="text-[clamp(22px,2vw,26px)] leading-[1.2] font-extrabold tracking-[-0.02em]"
        >
          {letter && (
            <span aria-hidden="true" className="mr-2 text-muted">
              {letter}
            </span>
          )}
          {title}
        </h2>
        {aside && <div className="text-[14px] text-muted">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

/** "See all", "Export CSV": underlined, 44px tall. */
export const sectionLink =
  "inline-flex min-h-11 items-center font-bold text-text underline underline-offset-4 hover:text-link-hover";

/** A sub-heading inside a section. */
export const subHeading = "mt-6 text-[17px] font-bold";

/** A notice under the spec sheet: a warning, or a plain note. */
export function noticeClass(tone: "warning" | "plain"): string {
  return tone === "warning"
    ? "border-l-2 border-warning py-1 pl-3 text-[14px] leading-snug text-warning"
    : "border-l-2 border-border-strong py-1 pl-3 text-[14px] leading-snug text-muted";
}

/**
 * A value this long takes more than one line beside its name in a side
 * column (about 17 characters at 360 px and on desktop): it goes under it.
 */
export const LONG_VALUE = 16;

/** The text of a value, for its length (strings and numbers only). */
function textLength(node: ReactNode): number {
  if (typeof node === "string" || typeof node === "number")
    return String(node).length;
  if (Array.isArray(node)) return node.reduce((n, c) => n + textLength(c), 0);
  return 0;
}

/**
 * One line of a spec sheet: its name, and its value on the right; a value
 * that takes more than one line goes under its name, full width and left
 * aligned (the owner, 2026-11-07: "excluding 3D- / printing filament"
 * broke badly squeezed at the right). `stacked` says so for a value that
 * is not plain text (a value and its note, a bar).
 */
export function Spec({
  term,
  stacked,
  children,
}: {
  term: string;
  stacked?: boolean;
  children: ReactNode;
}) {
  if (stacked ?? textLength(children) > LONG_VALUE) {
    return (
      <div className="border-b border-border py-[9px]">
        <dt className="text-[14px] text-muted">{term}</dt>
        <dd className="mt-0.5 min-w-0 text-[15px] font-semibold [overflow-wrap:anywhere]">
          {children}
        </dd>
      </div>
    );
  }
  return (
    <div className="flex items-baseline gap-4 border-b border-border py-[9px]">
      <dt className="w-[140px] flex-none text-[14px] text-muted">{term}</dt>
      <dd className="min-w-0 flex-1 text-right text-[15px] font-semibold">
        {children}
      </dd>
    </div>
  );
}
