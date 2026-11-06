"use client";

import { useEffect, useRef, useState } from "react";

// The robot page's section bar (item 21, the owner's layout of
// 2026-11-04, from the prototype of layouts-1104), kept in view while the
// page scrolls. Every entry is a link
// to a section of the same page, so visitors without JavaScript and search
// engines keep the whole page. On phones one "Jump to" button opens the
// list (no sideways scroll at 360 px); from 640 px the links sit in a row.

export interface BarItem {
  id: string;
  label: string;
  /** For the row from 640 px, when the label is long. */
  short?: string;
}

export function SectionBar({
  items,
  className = "",
}: {
  items: BarItem[];
  className?: string;
}) {
  const [current, setCurrent] = useState<string | null>(null);
  const menu = useRef<HTMLDetailsElement>(null);

  // The section in view is marked in the bar (aria-current).
  useEffect(() => {
    const sections = items
      .map((i) => document.getElementById(i.id))
      .filter((s): s is HTMLElement => s !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (seen[0]) setCurrent(seen[0].target.id);
      },
      { rootMargin: "-64px 0px -60% 0px" },
    );
    for (const s of sections) observer.observe(s);
    return () => observer.disconnect();
  }, [items]);

  const close = () => menu.current?.removeAttribute("open");
  const label = items.find((i) => i.id === current)?.label;

  return (
    <nav
      aria-label="Sections of this page"
      className={`sticky top-0 z-30 border-y border-y-border bg-bg ${className}`}
    >
      <div className="mx-auto w-full max-w-page px-[clamp(20px,4vw,56px)]">
        {/* Phones: one button, the list under it. */}
        <details ref={menu} className="group sm:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-bold">
            <span>
              Jump to
              {label && (
                <span className="font-normal text-muted">: {label}</span>
              )}
            </span>
            <span
              aria-hidden="true"
              className="text-muted group-open:rotate-180"
            >
              ▾
            </span>
          </summary>
          <ul className="border-t border-border pb-1">
            {items.map((i) => (
              <li key={i.id} className="border-b border-border last:border-b-0">
                <a
                  href={`#${i.id}`}
                  onClick={close}
                  aria-current={current === i.id ? "location" : undefined}
                  className="flex min-h-11 items-center text-[15px] font-semibold aria-[current]:text-link"
                >
                  {i.label}
                </a>
              </li>
            ))}
          </ul>
        </details>
        {/* From 640 px: the links in a row. */}
        <ul className="hidden flex-wrap items-center gap-x-5 sm:flex">
          {items.map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={current === i.id ? "location" : undefined}
                className="inline-flex min-h-11 items-center border-b-2 border-transparent text-[14px] font-semibold whitespace-nowrap hover:text-link-hover aria-[current]:border-text"
              >
                <span className="lg:hidden">{i.short ?? i.label}</span>
                <span className="hidden lg:inline">{i.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
