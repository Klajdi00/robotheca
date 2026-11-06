import type { ReactNode } from "react";

// The side column (item 21, docs/LAYOUTS_PLAN.md) of a
// software or AI model page, in the "assembly manual" style (docs/
// DESIGN.md, Principles): a title on a 2px ink rule, then rows on 1px
// hairlines, never a box. Short values use the robot page's Spec rows;
// long ones (licenses with where they were read, the hardware a project
// states) use the stacked row below.

export function SideSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="min-w-0">
      <h2
        id={`${id}-title`}
        className="border-b-2 border-text pb-2 text-[19px] leading-[1.2] font-extrabold tracking-[-0.02em]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

/** A row whose value is too long for the right-hand column: its name above, the value below. */
export function StackedRow({
  term,
  children,
}: {
  term: string;
  children: ReactNode;
}) {
  return (
    <div className="border-b border-border py-[9px]">
      <dt className="text-[14px] text-muted">{term}</dt>
      <dd className="mt-0.5 min-w-0 text-[15px] leading-snug [overflow-wrap:anywhere]">
        {children}
      </dd>
    </div>
  );
}
