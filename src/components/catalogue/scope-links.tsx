import Link from "next/link";
import { cx } from "@/lib/cx";
import type { ScopeLink } from "@/lib/robots/collections";

/** Links to robot lists, each with its real count. */
export function ScopeLinks({
  links,
  label,
  tone = "light",
  scroll = false,
  className,
}: {
  links: ScopeLink[];
  label: string;
  tone?: "light" | "dark";
  /** Phones: one line that scrolls sideways instead of several lines. */
  scroll?: boolean;
  className?: string;
}) {
  if (links.length === 0) return null;
  const dark = tone === "dark";
  return (
    <ul
      aria-label={label}
      className={cx(
        "flex gap-2",
        scroll
          ? "-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0 max-sm:[&>li]:flex-none"
          : "flex-wrap",
        className,
      )}
    >
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className={cx(
              "inline-flex min-h-11 items-center gap-2 rounded-button border px-3.5 text-[14px] font-semibold motion-safe:transition-[border-color,box-shadow] motion-safe:duration-150",
              dark
                ? "border-border-strong bg-panel/80 text-text hover:border-link hover:glow-accent"
                : "border-border-light bg-card-light text-text-dark hover:border-accent hover:glow-accent",
            )}
          >
            {link.label}
            <span
              className={cx(
                "font-mono text-[12px] font-normal",
                dark ? "text-muted" : "text-muted-dark",
              )}
            >
              {link.count}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
