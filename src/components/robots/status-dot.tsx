import { cx } from "@/lib/cx";

// Status dots (docs/DESIGN.md, 2026-10-11): a small "LED" beside a label.
// Never the only sign: the label beside it always says the same in words.

export type StatusTone = "ok" | "warn" | "info" | "off";

const TONES: Record<StatusTone, string> = {
  ok: "bg-pill-quadruped shadow-[0_0_0_3px_var(--color-pill-quadruped-bg)]",
  warn: "bg-pill-arm shadow-[0_0_0_3px_var(--color-pill-arm-bg)]",
  info: "bg-accent shadow-[0_0_0_3px_var(--color-pill-humanoid-bg)]",
  off: "bg-muted-dark/60 shadow-[0_0_0_3px_var(--color-band)]",
};

/** The tone of a buildability label (scoreLabel) or an editorial label. */
export function statusTone(label: string): StatusTone {
  if (label === "Ready to build") return "ok";
  if (label === "Incomplete documentation" || label === "Part or module")
    return "off";
  if (
    label === "Competition robot" ||
    label === "Works with AI" ||
    label.startsWith("Files on ")
  )
    return "info";
  return "warn";
}

export function StatusDot({
  tone,
  className,
}: {
  tone: StatusTone;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "inline-block size-1.5 flex-none rounded-full",
        TONES[tone],
        className,
      )}
    />
  );
}
