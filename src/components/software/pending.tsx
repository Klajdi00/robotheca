import type { ReactNode } from "react";

// What a software or AI
// model page will hold but Robotheca does not store yet. Never a figure or
// a command in its place: the words say what will go there and where it
// will come from (no fake numbers, CLAUDE.md).

/** A line of the side facts, not stored yet: its name, "Not built yet", and where it will come from. */
export function PendingRow({
  term,
  status = "Not built yet",
  children,
}: {
  term: string;
  /** The short word on the right ("Not built yet", "Not stored yet"). */
  status?: string;
  /** Where it will come from, in one sentence. */
  children: ReactNode;
}) {
  return (
    // One wrapper only: <dt> and <dd> stay direct children of a <dl>'s div.
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 border-b border-border py-[9px]">
      <dt className="text-[14px] text-muted">{term}</dt>
      <dd className="text-right text-[14px] text-muted">{status}</dd>
      <dd className="col-span-2 mt-0.5 text-[13px] leading-snug text-muted">
        {children}
      </dd>
    </div>
  );
}

/** A section's part not built yet: what will go there, where from, and what to read until then. */
export function PendingBlock({
  what,
  status = "not built yet",
  children,
  action,
}: {
  /** What will go there ("The install command"). */
  what: string;
  /** After the name: "not built yet", "not stored yet". */
  status?: string;
  /** Where it will come from, plainly. */
  children: ReactNode;
  /** A real link to read until then. */
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-border-strong px-4 py-3">
      <p className="text-[15px] font-semibold">
        {what}
        <span className="font-normal text-muted">: {status}</span>
      </p>
      <p className="mt-1 max-w-[70ch] text-[14px] leading-snug text-muted">
        {children}
      </p>
      {action && <div className="mt-1 text-[14px]">{action}</div>}
    </div>
  );
}
