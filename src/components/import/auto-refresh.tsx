"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Re-renders the page while the worker is busy (reading the repository,
 * publishing); the server decides what to show next. First after a few
 * seconds, then less and less often, and not while the tab is hidden (the
 * owner's capacity fix, 2026-10-28: every refresh renders the whole page
 * on the server, and 30 people waiting at 2 s used up the web process).
 */
export function AutoRefresh({
  firstMs = 3000,
  maxMs = 15_000,
}: {
  firstMs?: number;
  maxMs?: number;
}) {
  const router = useRouter();
  useEffect(() => {
    let delay = firstMs;
    let timer = 0;
    const tick = () => {
      if (document.visibilityState === "visible") router.refresh();
      delay = Math.min(maxMs, Math.round(delay * 1.5));
      timer = window.setTimeout(tick, delay);
    };
    timer = window.setTimeout(tick, delay);
    // Back to the tab: look at once, then slowly again.
    const back = () => {
      if (document.visibilityState !== "visible") return;
      window.clearTimeout(timer);
      delay = firstMs;
      router.refresh();
      timer = window.setTimeout(tick, delay);
    };
    document.addEventListener("visibilitychange", back);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", back);
    };
  }, [router, firstMs, maxMs]);
  return null;
}
