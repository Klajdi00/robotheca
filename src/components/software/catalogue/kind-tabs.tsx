import Link from "next/link";
import type { SoftwareKind } from "@/generated/prisma/client";
import { cx } from "@/lib/cx";
import { KIND_PATHS, KIND_TITLES } from "@/lib/software/public";

// The catalogue's two tabs, "Software" and "AI models" (the owner,
// 2026-10-16): real links, the current one underlined in the accent colour
// (docs/DESIGN.md, Tabs), each with its real number of published entries.

const KINDS = Object.keys(KIND_PATHS) as SoftwareKind[];

export function KindTabs({
  current,
  counts,
}: {
  current: SoftwareKind;
  counts: Record<SoftwareKind, number>;
}) {
  return (
    <nav aria-label="Catalogue" className="mt-3">
      <ul className="flex gap-1 border-b border-border">
        {KINDS.map((kind) => {
          const selected = kind === current;
          return (
            <li key={kind}>
              <Link
                href={KIND_PATHS[kind]}
                aria-current={selected ? "page" : undefined}
                className={cx(
                  "-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-[15px] font-bold",
                  selected
                    ? "border-accent text-text"
                    : "border-transparent text-text-2 hover:border-border-strong hover:text-text",
                )}
              >
                {KIND_TITLES[kind]}
                <span className="font-mono text-[12px] font-normal text-muted">
                  {counts[kind]}
                  <span className="sr-only">
                    {counts[kind] === 1 ? " entry" : " entries"}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
