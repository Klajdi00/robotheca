"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
  const active = [href, ...also].some(
    (h) => pathname === h || pathname.startsWith(`${h}/`),
  );

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "inline-flex min-h-11 items-center border-b-2 text-[15px]",
        active
          ? "border-accent font-bold text-link"
          : "border-transparent font-medium text-text-2 hover:text-text",
      )}
    >
      {label}
    </Link>
  );
}
