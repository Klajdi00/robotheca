import Link from "next/link";
import { cx } from "@/lib/cx";
import { KIND_EXPLAINERS, START_HREF } from "@/lib/learn/kinds";

// Explore's three tabs, like Hugging Face's Models | Datasets | Spaces (the
// owner, 2026-10-16): Robots, Software and AI models, each a real link with
// its real number of published entries, the current one underlined in the
// redesign's 3px ink underline over a 2px rule. The addresses stay /explore,
// /software and /ai-models.

export type ExploreTab = "ROBOTS" | "SOFTWARE" | "AI_MODEL";

export const EXPLORE_TABS: Record<ExploreTab, { href: string; title: string }> =
  {
    ROBOTS: { href: "/explore", title: "Robots" },
    SOFTWARE: { href: "/software", title: "Software" },
    AI_MODEL: { href: "/ai-models", title: "AI models" },
  };

const TABS = Object.keys(EXPLORE_TABS) as ExploreTab[];

export function ExploreTabs({
  current,
  counts,
}: {
  current: ExploreTab;
  counts: Record<ExploreTab, number>;
}) {
  const k = KIND_EXPLAINERS[current];
  return (
    <>
      <nav aria-label="Explore" className="mt-4">
        <ul className="flex gap-x-7 overflow-x-auto border-b-2 border-text">
          {TABS.map((tab) => {
            const selected = tab === current;
            return (
              <li key={tab} className="flex-none">
                <Link
                  href={EXPLORE_TABS[tab].href}
                  aria-current={selected ? "page" : undefined}
                  className={cx(
                    "-mb-[2px] inline-flex min-h-11 items-baseline gap-[7px] border-b-[3px] pt-2.5 pb-[9px] text-[16px] font-bold whitespace-nowrap",
                    selected
                      ? "border-text text-text"
                      : "border-transparent text-muted hover:text-text",
                  )}
                >
                  {EXPLORE_TABS[tab].title}
                  <span className="text-[13px] font-medium text-muted">
                    {counts[tab]}
                    <span className="sr-only">
                      {counts[tab] === 1 ? " entry" : " entries"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {/* One line for beginners on each tab (the owner, 2026-10-17). */}
      <p className="mt-3 max-w-[75ch] text-[14px] leading-relaxed text-muted">
        <strong className="font-semibold text-text">
          {k.title}, {k.role.toLowerCase()}:
        </strong>{" "}
        {k.line.charAt(0).toLowerCase() + k.line.slice(1)}{" "}
        <Link
          href={START_HREF}
          className="whitespace-nowrap text-link underline underline-offset-4 hover:no-underline"
        >
          What&apos;s the difference?
        </Link>
      </p>
    </>
  );
}
