"use client";

import { useEffect } from "react";

// Counts a visitor's click on a link to another site (src/lib/links/
// clicks.ts; the owner, 2026-11-06): only the address it leaves for goes
// to /api/out, as a beacon that never delays the visit. No cookie, no
// storage, nothing about the visitor. Renders nothing.

function send(href: string) {
  try {
    const body = new Blob([JSON.stringify({ href })], {
      type: "application/json",
    });
    navigator.sendBeacon("/api/out", body);
  } catch {
    // Counting never gets in the way of the link.
  }
}

/** A browser that asks not to be tracked sends nothing (as the visit count). */
function optedOut(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.globalPrivacyControl === true || nav.doNotTrack === "1";
}

export function OutboundClicks() {
  useEffect(() => {
    if (optedOut()) return;
    const onClick = (event: MouseEvent) => {
      // A left click, or a middle click (a new tab).
      if (event.type === "click" && event.button !== 0) return;
      if (event.type === "auxclick" && event.button !== 1) return;
      const target = event.target as Element | null;
      const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;
      let url: URL;
      try {
        url = new URL(link.href, window.location.href);
      } catch {
        return;
      }
      if (url.protocol !== "https:" && url.protocol !== "http:") return;
      if (url.origin === window.location.origin) return;
      send(url.href);
    };
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("auxclick", onClick, { capture: true });
    // Listening from here (the browser tests wait for it).
    document.documentElement.dataset.outboundClicks = "on";
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("auxclick", onClick, { capture: true });
    };
  }, []);
  return null;
}
