"use client";

import { useEffect, useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";

// Light or dark (the redesign, the owner, 2026-10-28): light by default,
// dark when the visitor chooses it here. The choice stays in this browser
// only (localStorage), and src/app/layout.tsx applies it before the page
// paints.

export const THEME_KEY = "robotheca-theme";

type Theme = "light" | "dark";

const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function ThemeToggle({ className }: { className?: string }) {
  // Unknown on the server: every visitor gets the same page.
  const theme = useSyncExternalStore(subscribe, currentTheme, () => null);
  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = theme === null ? "Switch the theme" : `Switch to ${next} theme`;

  // A page the browser builds by itself (Next's error shell, e.g. a
  // missing robot's 404) never ran the head script: apply the choice here.
  useEffect(() => {
    try {
      const root = document.documentElement;
      if (localStorage.getItem(THEME_KEY) === "dark" && !root.dataset.theme) {
        root.dataset.theme = "dark";
        for (const listener of listeners) listener();
      }
    } catch {
      // Storage blocked: the light theme stays.
    }
  }, []);

  function toggle() {
    const root = document.documentElement;
    if (next === "dark") root.dataset.theme = "dark";
    else delete root.dataset.theme;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked: the choice lasts until the page is left.
    }
    for (const listener of listeners) listener();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-button border-2 border-text text-text hover:bg-panel-2",
        className,
      )}
    >
      <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
        <circle
          cx="10"
          cy="10"
          r="7.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M10 2.5a7.5 7.5 0 0 1 0 15z" fill="currentColor" />
      </svg>
    </button>
  );
}
