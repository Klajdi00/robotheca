"use client";

import { useEffect, useId, useRef, useState } from "react";

// A long document (a build guide) shown in part until the visitor asks for
// all of it. Moving the keyboard focus into the hidden part opens it, so a
// focused link is never out of sight. Short documents show no button.

const COLLAPSED_PX = 720;

export function Collapsible({
  children,
  label,
}: {
  children: React.ReactNode;
  /** "Show the whole guide" */
  label: string;
}) {
  const id = useId();
  const inner = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const measure = () => setLong(el.scrollHeight > COLLAPSED_PX + 120);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // A link to a place inside (the 3D viewer's "step 17") opens it first.
  useEffect(() => {
    const onHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target || !inner.current?.contains(target)) return;
      setOpen(true);
      requestAnimationFrame(() => target.scrollIntoView());
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const collapsed = long && !open;
  return (
    <div className="flex flex-col items-start gap-3">
      <div
        id={id}
        onFocus={() => setOpen(true)}
        className={`relative w-full ${collapsed ? "overflow-hidden" : ""}`}
        style={collapsed ? { maxHeight: COLLAPSED_PX } : undefined}
      >
        <div ref={inner}>{children}</div>
        {collapsed && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-bg to-transparent"
          />
        )}
      </div>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="inline-flex min-h-11 items-center rounded-button border-2 border-text px-4 text-[15px] font-bold text-text hover:bg-panel-2"
        >
          {open ? "Show less" : label}
        </button>
      )}
    </div>
  );
}
