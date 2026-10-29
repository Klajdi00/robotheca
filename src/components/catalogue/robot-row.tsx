import Link from "next/link";
import { SectionHead } from "@/components/home/section-head";
import { CATEGORY_LABELS } from "@/lib/robots/explore";
import type { HomeItem, HomeList } from "@/lib/robots/home-rows";
import { entryHref } from "@/lib/software/public";

// A home list (the redesign's step 3: "Trending this week" and "New this
// week" as numbered lists): robots and software in turn, each line its
// number, name, kind and summary, the whole line a link.

const KIND_NAMES = { SOFTWARE: "Software", AI_MODEL: "AI model" } as const;

function line(item: HomeItem) {
  return item.kind === "robot"
    ? {
        key: `robot:${item.robot.slug}`,
        href: `/robots/${item.robot.slug}`,
        name: item.robot.name,
        kind: CATEGORY_LABELS[item.robot.category],
        summary: item.robot.summary,
      }
    : {
        key: `software:${item.entry.slug}`,
        href: entryHref(item.entry.slug),
        name: item.entry.name,
        kind: KIND_NAMES[item.entry.kind],
        summary: item.entry.summary,
      };
}

export function HomeListBlock({ list }: { list: HomeList }) {
  const titleId = `home-${list.id}`;
  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <SectionHead id={titleId} title={list.title} size="small" />
      <ol>
        {list.items.map((item, i) => {
          const l = line(item);
          return (
            <li key={l.key} className="border-b border-border-light">
              <Link
                href={l.href}
                // Robot and software pages are ready copies (capacity fix 3).
                prefetch={false}
                className="group grid grid-cols-[32px_minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 py-[11px]"
              >
                <span
                  aria-hidden="true"
                  className="text-[14px] font-bold text-muted-dark"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[16px] font-bold [overflow-wrap:anywhere] group-hover:text-link-hover">
                  {l.name}
                </span>
                <span className="text-[13px] text-muted-dark">{l.kind}</span>
                {l.summary && (
                  <span className="col-start-2 col-end-4 line-clamp-2 text-[14px] leading-[1.45] text-muted-dark">
                    {l.summary}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-[12px] leading-normal text-muted-dark">
        {list.note}
      </p>
    </section>
  );
}
