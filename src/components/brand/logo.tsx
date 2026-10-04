import Link from "next/link";
import { siteName } from "@/lib/site";

// Placeholder mark from the mockups; the final logo is an open question.
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="5"
        width="28"
        height="22"
        rx="7"
        className="stroke-accent"
        strokeWidth="3"
      />
      <circle cx="11.5" cy="16" r="3" className="fill-accent" />
      <circle cx="20.5" cy="16" r="3" className="fill-accent" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 items-center gap-2.5 text-[22px] font-extrabold text-text"
    >
      <LogoMark />
      {siteName}
    </Link>
  );
}
