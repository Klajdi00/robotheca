"use client";

import { useEffect, useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";

// Light or dark (the redesign, the owner, 2026-10-28): a first visit
// follows the device's setting (the owner, 2026-11-06), and the visitor's
// choice here wins from then on. The choice stays in this browser only
// (localStorage), and src/app/layout.tsx applies it before the page paints.

export const THEME_KEY = "robotheca-theme";

type Theme = "light" | "dark";

/** The theme to show: the stored choice, or the device's setting. */
export function wantedTheme(stored: string | null, deviceDark: boolean): Theme {
  if (stored === "dark" || stored === "light") return stored;
  return deviceDark ? "dark" : "light";
}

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
    const root = document.documentElement;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch {
      // Storage blocked: the device's setting decides.
    }
    const deviceDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    if (wantedTheme(stored, deviceDark) === "dark" && !root.dataset.theme) {
      root.dataset.theme = "dark";
      for (const listener of listeners) listener();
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
