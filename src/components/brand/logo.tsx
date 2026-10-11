import Link from "next/link";
import { siteName } from "@/lib/site";

// The logo (chosen by the owner on 2026-10-11, "Arm R"): the letter R drawn
// as a robot arm, with a base, two joints and a tool. The same drawing is
// the browser-tab icon (src/app/icon.svg).
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M14 40V12h12a7.5 7.5 0 0 1 0 15H14M23 27l10.5 13"
        className="stroke-text"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="7"
        y="39"
        width="15"
        height="4.5"
        rx="2.25"
        className="fill-accent"
      />
      <circle
        cx="14"
        cy="12"
        r="3.8"
        className="fill-bg stroke-accent"
        strokeWidth="3"
      />
      <circle
        cx="23"
        cy="27"
        r="3.8"
        className="fill-bg stroke-accent"
        strokeWidth="3"
      />
      <circle cx="34.5" cy="41" r="2.8" className="fill-accent" />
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
