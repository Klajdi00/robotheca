"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";

export function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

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
