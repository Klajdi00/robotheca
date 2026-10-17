import Link from "next/link";
import { cx } from "@/lib/cx";
import { KIND_EXPLAINERS, START_HREF } from "@/lib/learn/kinds";

// Explore's three tabs, like Hugging Face's Models | Datasets | Spaces (the
// owner, 2026-10-16): Robots, Software and AI models, each a real link with
// its real number of published entries, the current one underlined in the
// accent colour (docs/DESIGN.md, Tabs). The addresses stay /explore,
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
      {/* One line for beginners on each tab (the owner, 2026-10-17). */}
      <p className="mt-1 max-w-[75ch] text-[15px] leading-relaxed text-text-2">
        <span aria-hidden="true" className="mr-1.5">
          {k.emoji}
        </span>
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
      <nav aria-label="Explore" className="mt-3">
        <ul className="flex gap-1 overflow-x-auto border-b border-border">
          {TABS.map((tab) => {
            const selected = tab === current;
            return (
              <li key={tab} className="flex-none">
                <Link
                  href={EXPLORE_TABS[tab].href}
                  aria-current={selected ? "page" : undefined}
                  className={cx(
                    "-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-[15px] font-bold",
                    selected
                      ? "border-accent text-text"
                      : "border-transparent text-text-2 hover:border-border-strong hover:text-text",
                  )}
                >
                  {EXPLORE_TABS[tab].title}
                  <span className="font-mono text-[12px] font-normal text-muted">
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
    </>
  );
}
