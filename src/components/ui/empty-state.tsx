import Link from "next/link";
import { cx } from "@/lib/cx";

type EmptyStateProps = {
  message: string;
  /** Leave out until the page it points to exists: no links to the 404. */
  action?: { href: string; label: string };
  tone?: "dark" | "light";
};

/** Dashed box with one sentence and one action (docs/DESIGN.md). */
export function EmptyState({
  message,
  action,
  tone = "dark",
}: EmptyStateProps) {
  const light = tone === "light";

  return (
    <div
      className={cx(
        "flex flex-col items-start gap-4 rounded-card border border-dashed p-6",
        light
          ? "border-muted-dark/40 text-muted-dark"
          : "border-border-strong text-text-2",
      )}
    >
      <p className="text-[15px] leading-relaxed">{message}</p>
      {action && (
        <Link
          href={action.href}
          className={cx(
            "inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline",
            light ? "text-link-light" : "text-link hover:text-link-hover",
          )}
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
