"use client";

import { useState } from "react";

/**
 * Downloads a file from GitHub at the pinned commit, without leaving the
 * page: the browser fetches it, then saves it under its own name. Nothing
 * passes through Robotheca.
 */
export function DownloadButton({
  url,
  name,
  label = "Download",
}: {
  url: string;
  name: string;
  label?: string;
}) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");

  async function save() {
    setState("busy");
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(String(response.status));
      const blob = await response.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={save}
        disabled={state === "busy"}
        className="inline-flex h-11 items-center gap-2 rounded-button border border-border-strong px-4 font-semibold hover:bg-panel-2 disabled:opacity-60"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 3v12m0 0l-5-5m5 5l5-5M4 21h16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {state === "busy" ? "Downloading…" : label}
      </button>
      {state === "failed" && (
        <span role="alert" className="text-[14px] text-warning">
          The download did not work. Please try again.
        </span>
      )}
    </span>
  );
}
