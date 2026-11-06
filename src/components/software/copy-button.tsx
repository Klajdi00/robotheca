"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";

// A copy button for
// something real on a software page (the full commit id today; the
// creator's install command once one is stored). A real <button>, 44px
// tall, with the confirmation read out by an aria-live area (no
// role="status": the page keeps one status area at most, lessons
// 2026-10-31).

type State = "idle" | "copied" | "failed";

export function CopyButton({
  text,
  label,
  hiddenLabel,
  className,
}: {
  /** What goes to the clipboard, exactly as shown or stored. */
  text: string;
  /** The words on the button. */
  label: string;
  /** Read by screen readers after the label ("the full commit id"). */
  hiddenLabel?: string;
  className?: string;
}) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 4000);
  }

  return (
    <span className={cx("inline-flex items-center gap-2", className)}>
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-11 items-center rounded-button border border-border-strong px-3 text-[14px] font-semibold text-text hover:bg-panel-2"
      >
        {label}
        {hiddenLabel && <span className="sr-only"> {hiddenLabel}</span>}
      </button>
      <span aria-live="polite" className="text-[13px] text-muted">
        {state === "copied"
          ? "Copied"
          : state === "failed"
            ? "Not copied: select it by hand"
            : ""}
      </span>
    </span>
  );
}
