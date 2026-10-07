"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { formatSize } from "@/lib/model/ar";
import { type ArSupport, arSupport, requestArSession } from "./ar-support";

// "View in your room": shown only on phones that can do it (Quick Look on
// iPhone and iPad, WebXR in Chrome on Android). The 3D code and the preview
// load after the tap.

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ar"; placed: boolean }
  | { status: "error"; message: string };

export function ArButton({
  previewUrl,
  metresPerUnit,
  robotName,
}: {
  previewUrl: string;
  metresPerUnit: number;
  robotName: string;
}) {
  const [support, setSupport] = useState<ArSupport | null>(null);
  const [state, setState] = useState<State>({ status: "idle" });
  const [size, setSize] = useState<[number, number, number] | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let live = true;
    void arSupport().then((s) => {
      if (live) setSupport(s);
    });
    return () => {
      live = false;
      endRef.current?.();
    };
  }, []);

  if (support === null || support === "none") return null;

  const fail = (e: unknown) => {
    const name = e instanceof Error ? e.name : "";
    setState({
      status: "error",
      message:
        name === "NotAllowedError"
          ? "AR wasn't allowed. Allow the camera for this site and try again."
          : "AR couldn't start on this phone.",
    });
  };

  const quickLook = async () => {
    setState({ status: "loading" });
    try {
      const abort = new AbortController();
      const { loadArModel, openQuickLook } = await import("./ar");
      const loaded = await loadArModel(previewUrl, metresPerUnit, abort.signal);
      setSize(loaded.size);
      await openQuickLook(loaded.model, robotName);
      setState({ status: "idle" });
    } catch (e) {
      fail(e);
    }
  };

  const webXr = async () => {
    // The overlay must be on screen before the session starts.
    flushSync(() => setState({ status: "ar", placed: false }));
    let session: XRSession;
    try {
      session = await requestArSession(overlayRef.current!);
    } catch (e) {
      fail(e);
      return;
    }
    try {
      const { loadArModel, startWebXr } = await import("./ar");
      const loaded = await loadArModel(
        previewUrl,
        metresPerUnit,
        new AbortController().signal,
      );
      setSize(loaded.size);
      endRef.current = await startWebXr(
        session,
        loaded.model,
        () => setState({ status: "ar", placed: true }),
        () => {
          endRef.current = null;
          setState({ status: "idle" });
        },
      );
    } catch (e) {
      void session.end().catch(() => {});
      fail(e);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={support === "quicklook" ? quickLook : webXr}
        disabled={state.status === "loading" || state.status === "ar"}
        className="inline-flex min-h-11 items-center gap-2 rounded-button border border-border-strong px-4 text-[15px] font-semibold text-text hover:bg-selected disabled:opacity-60"
      >
        {state.status === "loading" ? "Preparing…" : "View in your room"}
      </button>
      <span role="status" className="text-[13px] text-muted">
        {state.status === "error"
          ? state.message
          : size
            ? `Real size: ${formatSize(size)} (width × depth × height).`
            : ""}
      </span>
      <div
        ref={overlayRef}
        hidden={state.status !== "ar"}
        className="fixed inset-x-0 bottom-0 z-50 flex flex-col gap-3 bg-[#0B1424]/80 p-4 text-[15px] text-white"
      >
        <p>
          {!size
            ? "Loading the robot…"
            : state.status === "ar" && state.placed
              ? "Tap elsewhere to move the robot."
              : "Point your phone at the floor or a table, then tap where the robot should stand."}
        </p>
        {size && <p className="text-[13px]">Real size: {formatSize(size)}</p>}
        <button
          type="button"
          onClick={() => endRef.current?.()}
          className="inline-flex min-h-11 items-center self-start rounded-button border border-white/60 px-4 font-semibold"
        >
          Close
        </button>
      </div>
    </>
  );
}
