"use client";

import { useSearchParams } from "next/navigation";
import { useSitePath } from "@/components/layout/use-site-path";
import { useEffect, useState } from "react";

// Instant feedback when a link is followed or a search is sent (2026-10-11:
// clicks felt unanswered while the next page rendered). A thin bar runs
// along the top until the new address shows. Pages still render in full on
// the server, so their HTTP status (404) and redirects stay exact, which
// streaming with loading.tsx would lose.
//
// The owner's report of 2026-11-06: back on the page a click had left, the
// bar ran again to 96% and the page stayed dimmed for 10 seconds (the home
// page's blue band looked disabled). The click's starting address was never
// forgotten, so returning to it counted as the same navigation. Now a
// navigation ends as soon as the address changes, Back and Forward never
// start one, and the page is never dimmed: the bar alone says it is loading.

/** Where a click or a form leads, if it is a new page of this site. */
function internalTarget(url: URL): boolean {
  if (url.origin !== window.location.origin) return false;
  const here = window.location;
  return url.pathname !== here.pathname || url.search !== here.search;
}

/** The address on screen, written the same way from either source. */
const addressKey = (pathname: string, search: string) =>
  `${pathname}?${new URLSearchParams(search).toString()}`;

export function NavigationProgress() {
  const here = addressKey(useSitePath(), useSearchParams().toString());
  // The address the navigation started from: it runs until the address
  // changes (the new page is on screen) or the safety delay ends.
  const [startedOn, setStartedOn] = useState<string | null>(null);
  // The new page is on screen: the navigation is over, and forgotten, so
  // coming back to its starting address (Back) is not the same navigation.
  if (startedOn !== null && startedOn !== here) setStartedOn(null);
  const active = startedOn === here;

  useEffect(() => {
    const start = () =>
      setStartedOn(
        addressKey(window.location.pathname, window.location.search),
      );
    function onClick(event: MouseEvent) {
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;
      if (internalTarget(new URL(link.href))) start();
    }
    function onSubmit(event: SubmitEvent) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (form.method.toLowerCase() !== "get") return;
      const url = new URL(form.action || window.location.href);
      const fields = new FormData(form);
      url.search = new URLSearchParams(
        [...fields].map(([k, v]) => [k, String(v)]),
      ).toString();
      if (internalTarget(url)) start();
    }
    // Back and Forward are the browser's own: never ours to show. A page
    // the browser restores from its cache (pageshow) starts clean too.
    const stop = () => setStartedOn(null);
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) stop();
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    window.addEventListener("popstate", stop);
    window.addEventListener("pageshow", onPageShow);
    // Clicks are answered from now on (the browser tests wait for it).
    document.documentElement.dataset.navigationReady = "";
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("popstate", stop);
      window.removeEventListener("pageshow", onPageShow);
      delete document.documentElement.dataset.navigationReady;
    };
  }, []);

  // Never left running: a navigation that fails or stays on the page.
  useEffect(() => {
    if (!active) return;
    document.documentElement.dataset.navigating = "";
    const stop = setTimeout(() => setStartedOn(null), 10_000);
    return () => {
      clearTimeout(stop);
      delete document.documentElement.dataset.navigating;
    };
  }, [active]);

  return active ? (
    <div
      aria-hidden="true"
      className="navigation-progress fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden"
    >
      <div className="h-full bg-accent shadow-[0_0_10px_var(--color-accent)]" />
    </div>
  ) : null;
}
