"use client";

import { useState } from "react";
import { resolveRepoUrl } from "@/lib/github/lfs";

// A KiCad schematic or circuit board drawn in the browser with KiCanvas
// (MIT, vendored in public/vendor/kicanvas, docs/THIRD_PARTY.md). The script
// loads only when the visitor asks; the file comes from GitHub at the pinned
// commit, like every file of the project files.

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "kicanvas-embed": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & { src?: string; controls?: string };
    }
  }
}

/** Files above this are offered as downloads only. */
export const MAX_KICAD_BYTES = 10 * 1024 * 1024;

let loading: Promise<void> | null = null;

function loadKiCanvas(): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = "/vendor/kicanvas/kicanvas.js";
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      reject(new Error("KiCanvas did not load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

export function KicadView({
  url,
  path,
  size,
}: {
  url: string;
  path: string;
  size: number;
}) {
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">(
    "idle",
  );
  // The address KiCanvas reads (the LFS one for files kept in Git LFS).
  const [src, setSrc] = useState(url);
  const board = /\.kicad_pcb$/i.test(path);
  const what = board ? "circuit board" : "schematic";
  const name = path.split("/").pop() ?? path;

  if (state === "ready") {
    return (
      <figure className="flex w-full flex-col gap-2">
        <div
          role="img"
          aria-label={`The ${what} ${name}, drawn from the KiCad file`}
          className="h-[70vh] min-h-[320px] w-full overflow-hidden rounded-card border border-border bg-panel"
        >
          <kicanvas-embed
            src={src}
            controls="none"
            style={{ display: "block", width: "100%", height: "100%" }}
          />
        </div>
        <figcaption className="text-[13px] text-muted">
          Drag to move, scroll or pinch to zoom. Drawn by KiCanvas; open the
          file in KiCad for the full design.
        </figcaption>
      </figure>
    );
  }
  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        disabled={state === "loading"}
        onClick={() => {
          setState("loading");
          Promise.all([loadKiCanvas(), resolveRepoUrl(url, size)]).then(
            ([, resolved]) => {
              setSrc(resolved);
              setState("ready");
            },
            () => setState("error"),
          );
        }}
        className="inline-flex min-h-11 items-center rounded-button bg-accent px-4 text-[14px] font-semibold text-white hover:opacity-90 disabled:opacity-60"
      >
        {state === "loading" ? "Opening…" : `View the ${what}`}
      </button>
      {state === "error" && (
        <p role="alert" className="text-[14px] text-warning">
          The {what} viewer could not be loaded. You can download the file.
        </p>
      )}
    </div>
  );
}
