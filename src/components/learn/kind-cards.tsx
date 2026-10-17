import Link from "next/link";
import { EXPLORE_TABS } from "@/components/catalogue/explore-tabs";
import { Icon } from "@/components/ui/icon";
import { KIND_EXPLAINERS, KIND_ORDER, START_HREF } from "@/lib/learn/kinds";

// The home page's three cards under the search (the owner, 2026-10-17):
// the body, the tools and the brain, each a link to its Explore tab (the
// counts are in the hero's figures below), then "New here? Start here".

export function KindCards() {
  return (
    <div className="flex max-w-[880px] flex-col gap-2">
      <ul className="grid gap-2 sm:grid-cols-3">
        {KIND_ORDER.map((tab) => {
          const k = KIND_EXPLAINERS[tab];
          return (
            <li key={tab} className="flex">
              <Link
                href={EXPLORE_TABS[tab].href}
                className="flex w-full flex-col gap-1 rounded-card border border-border bg-bg/95 p-3.5 hover:border-accent hover:glow-accent motion-safe:transition-[border-color,box-shadow]"
              >
                <span className="text-[16px] font-bold text-text">
                  <span aria-hidden="true" className="mr-1.5">
                    {k.emoji}
                  </span>
                  {k.title}
                </span>
                <span className="font-mono text-[11px] tracking-[0.12em] text-link uppercase">
                  {k.role}
                </span>
                <span className="text-[13px] leading-snug text-text-2">
                  {k.line}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link
        href={START_HREF}
        className="inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-semibold text-link underline-offset-4 hover:underline"
      >
        New here? Start here: what&apos;s the difference?
        <Icon name="arrowRight" className="size-4" />
      </Link>
    </div>
  );
}
