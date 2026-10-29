import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * A home section's title on the 2px ink rule that opens it (the design's
 * "a 2 px ink rule opens a section"), with what sits at its right: a count,
 * a "See all" link.
 */
export function SectionHead({
  id,
  title,
  aside,
  size = "large",
}: {
  id: string;
  title: string;
  aside?: ReactNode;
  size?: "large" | "small";
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5 border-b-2 border-text-dark pb-2.5">
      <h2
        id={id}
        className={cx(
          "leading-[1.2] font-extrabold tracking-[-0.02em]",
          size === "large"
            ? "text-[clamp(22px,2vw,26px)]"
            : "text-[clamp(20px,1.8vw,24px)]",
        )}
      >
        {title}
      </h2>
      {aside && <div className="text-[14px] text-muted-dark">{aside}</div>}
    </div>
  );
}

/** "See all", "All 474 robots": underlined, 44px tall. */
export const asideLink =
  "inline-flex min-h-11 items-center font-bold text-text-dark underline underline-offset-4 hover:text-link-hover";
