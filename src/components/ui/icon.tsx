import { cx } from "@/lib/cx";

// Inline line icons (24 × 24, stroke 2): no icon font, no requests.
// Decorative: the text beside them says what they mean.

const PATHS = {
  search: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z", "M21 21l-5-5"],
  filters: ["M4 6h16", "M7 12h10", "M10 18h4"],
  grid: ["M4 4h7v7H4z", "M13 4h7v7h-7z", "M4 13h7v7H4z", "M13 13h7v7h-7z"],
  list: ["M9 6h11", "M9 12h11", "M9 18h11", "M4 6h1", "M4 12h1", "M4 18h1"],
  sort: ["M7 4v16", "M3 16l4 4 4-4", "M17 20V4", "M13 8l4-4 4 4"],
  close: ["M6 6l12 12", "M18 6L6 18"],
  arrowRight: ["M5 12h14", "M13 6l6 6-6 6"],
  chevronLeft: ["M15 6l-6 6 6 6"],
  chevronRight: ["M9 6l6 6-6 6"],
  chevronDown: ["M6 9l6 6 6-6"],
  cube: [
    "M12 3l8 4.5v9L12 21l-8-4.5v-9z",
    "M12 12l8-4.5",
    "M12 12v9",
    "M12 12L4 7.5",
  ],
  parts: ["M7 4h10v16H7z", "M10 8h4", "M10 12h4", "M10 16h2"],
  code: ["M8 7l-5 5 5 5", "M16 7l5 5-5 5"],
  wrench: [
    "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
  ],
  people: [
    "M9 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z",
    "M2.5 20a6.5 6.5 0 0 1 13 0",
    "M16 4.5a3.5 3.5 0 0 1 0 7",
    "M18 14a6.5 6.5 0 0 1 3.5 6",
  ],
  chip: [
    "M7 7h10v10H7z",
    "M10 10h4v4h-4z",
    "M9 3v4",
    "M15 3v4",
    "M9 17v4",
    "M15 17v4",
    "M3 9h4",
    "M3 15h4",
    "M17 9h4",
    "M17 15h4",
  ],
  github: [
    "M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21",
  ],
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  className,
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cx("flex-none", className ?? "size-5")}
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
