"use client";

import Link from "next/link";
import { useSitePath } from "@/components/layout/use-site-path";
import { cx } from "@/lib/cx";

export function NavLink({
  href,
  label,
  also = [],
}: {
  href: string;
  label: string;
  /** Other addresses where this item is the current one (Explore's tabs). */
  also?: string[];
}) {
  const active = isCurrent(useSitePath(), href, also);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "inline-flex min-h-11 items-center text-[15px] font-semibold whitespace-nowrap",
        active
          ? "text-text underline decoration-2 underline-offset-8"
          : "text-muted hover:text-text",
      )}
    >
      {label}
    </Link>
  );
}

/** Whether a menu item is the current page (shared with the phone menu). */
export function isCurrent(pathname: string, href: string, also: string[]) {
  return [href, ...also].some(
    (h) => pathname === h || pathname.startsWith(`${h}/`),
  );
}
