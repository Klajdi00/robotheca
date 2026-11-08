"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  type Control,
  displayName,
  formatControl,
} from "@/lib/simulate/control";
import type { SimulationPlan } from "@/lib/simulate/plan";
import { formatBytes } from "@/lib/model/viewer";
import { loadingNote } from "@/lib/simulate/wait";
import type { ViewerErrorCode } from "../robots/model-viewer/download";
import type { Loaded, Simulation } from "./engine";

// "Try it in the browser": the start button, the simulation, its sliders
// and switches. Nothing is downloaded until the visitor starts it. Made
// easier on 2026-10-11 (the owner found it hard to use): the robot stays in
// sight beside the sliders, joints have readable names, the part a slider
// moves lights up, and a demo moves the robot until the visitor takes over.

/** One full swing of the demo, in seconds. */
const DEMO_PERIOD = 4;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type State =
  | { status: "idle" }
  | {
      status: "loading";
      stage: "download" | "compile";
      loaded: number;
      total: number;
    }
  | { status: "ready"; loaded: Loaded }
  | { status: "error"; code: ViewerErrorCode; detail: string };

const ERRORS: Record<ViewerErrorCode, string> = {
  webgl:
    "3D is not available in this browser: WebGL is turned off or not supported.",
  download:
    "The files couldn't be downloaded from GitHub. Check your connection and try again.",
  file: "MuJoCo couldn't read this robot's files.",
  "too-large": "This robot's files are too large to run here.",
};

const button =
  "inline-flex min-h-11 items-center rounded-button border border-border-strong px-4 text-[14px] font-semibold hover:bg-selected";

export function Simulator({
  plan,
  legged = false,
}: {
  plan: SimulationPlan;
  /** A humanoid, quadruped or hexapod: say walking isn't simulated. */
  legged?: boolean;
}) {
  const [state, setState] = useState<State>({ status: "idle" });
  const [values, setValues] = useState<number[]>([]);
  const [gravity, setGravity] = useState(true);
  const [contacts, setContacts] = useState(false);
  const [running, setRunning] = useState(true);
  const [demo, setDemo] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<Simulation | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const progressRef = useRef(0);
  const helpId = useId();

  useEffect(
    () => () => {
      abortRef.current?.abort();
      simRef.current?.dispose();
    },
    [],
  );

  const start = async () => {
    abortRef.current?.abort();
    simRef.current?.dispose();
    simRef.current = null;
    const abort = new AbortController();
    abortRef.current = abort;
    progressRef.current = 0;
    setGravity(true);
    setContacts(false);
    setRunning(true);
    setState({
      status: "loading",
      stage: "download",
      loaded: 0,
      total: plan.urdf.bytes,
    });
    try {
      const { createSimulation } = await import("./engine");
      if (!hostRef.current) await new Promise(requestAnimationFrame);
      const host = hostRef.current;
      if (!host || abort.signal.aborted) return;
      const loaded = await createSimulation(
        host,
        plan,
        {
          onProgress(n, total) {
            if (n - progressRef.current < total / 100 && n < total) return;
            progressRef.current = n;
            setState((s) =>
              s.status === "loading" ? { ...s, loaded: n, total } : s,
            );
          },
          onStage(stage) {
            progressRef.current = 0;
            setState((s) => (s.status === "loading" ? { ...s, stage } : s));
          },
        },
        abort.signal,
      );
      if (abort.signal.aborted) {
        loaded.simulation.dispose();
        return;
      }
      simRef.current = loaded.simulation;
      setValues(loaded.controls.map((c) => c.value));
      setState({ status: "ready", loaded });
      // The robot moves at once, unless the visitor asked for less motion.
      setDemo(loaded.controls.length > 0 && !prefersReducedMotion());
    } catch (e) {
      if (abort.signal.aborted) return;
      const code =
        e instanceof Error &&
        "code" in e &&
        typeof e.code === "string" &&
        e.code in ERRORS
          ? (e.code as ViewerErrorCode)
          : "file";
      setState({
        status: "error",
        code,
        detail: e instanceof Error && code === "file" ? e.message : "",
      });
    }
  };

  const stop = () => {
    setDemo(false);
    abortRef.current?.abort();
    simRef.current?.dispose();
    simRef.current = null;
    setState({ status: "idle" });
  };

  const setValue = (i: number, value: number) => {
    setDemo(false);
    simRef.current?.setTarget(i, value);
    setValues((v) => v.map((x, j) => (j === i ? value : x)));
  };

  const reset = () => {
    setDemo(false);
    simRef.current?.reset();
    if (state.status === "ready") {
      setValues(state.loaded.controls.map((c) => c.value));
    }
  };

  const active = state.status !== "idle";
  const ready = state.status === "ready" ? state.loaded : null;

  // The demo: each joint swings gently around its start, out of step with
  // the others, within its limits. The sliders follow ten times a second.
  useEffect(() => {
    if (!demo || !ready) return;
    const controls = ready.controls;
    const t0 = performance.now();
    let frame = 0;
    let shown = 0;
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const next = controls.map((c, i) => {
        const span = c.max - c.min;
        const centre = Math.min(
          c.max - span * 0.3,
          Math.max(c.min + span * 0.3, c.value),
        );
        const v =
          centre +
          span * 0.28 * Math.sin((2 * Math.PI * t) / DEMO_PERIOD + i * 0.9);
        return Math.min(c.max, Math.max(c.min, v));
      });
      next.forEach((v, i) => simRef.current?.setTarget(i, v));
      if (now - shown > 100) {
        shown = now;
        setValues(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [demo, ready]);
  const sha = plan.repo.sourceRef.slice(0, 7);

  return (
    <div data-simulator-state={state.status}>
      {/* The robot stays in sight while the sliders are used: above them on
          a phone, beside them on a wide screen. */}
      <div
        className={
          ready
            ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)] lg:items-start lg:gap-5"
            : undefined
        }
      >
        <div className="sticky top-0 z-10 overflow-hidden rounded-panel border border-border stage lg:top-4">
          <div
            // Before it starts, the box grows with its text (a phone's
            // 300 px cut it, 2026-11-08); running, the stage keeps its size.
            className={
              !active
                ? "relative flex min-h-[clamp(300px,56vw,560px)] items-center justify-center"
                : `relative h-[clamp(300px,56vw,560px)] max-h-[45dvh] ${
                    ready
                      ? "lg:h-[min(640px,calc(100dvh-6rem))] lg:max-h-none"
                      : "lg:max-h-none"
                  }`
            }
          >
            <div
              ref={hostRef}
              role="group"
              aria-roledescription="simulation"
              aria-label={`${plan.name}, simulated`}
              aria-describedby={ready ? helpId : undefined}
              tabIndex={ready ? 0 : -1}
              className="absolute inset-0 outline-offset-[-3px] focus-visible:outline-2 focus-visible:outline-link"
            />
            {ready && (
              <p
                id={helpId}
                className="pointer-events-none absolute bottom-2 left-2 rounded-chip bg-bg/80 px-2.5 py-1 text-[12px] text-text-2"
              >
                <span className="lg:hidden">Drag to turn · pinch to zoom</span>
                <span className="hidden lg:inline">
                  Drag to turn · scroll to zoom · keyboard: arrows, Shift +
                  arrows, + and −
                </span>
              </p>
            )}
            {!active && (
              <div className="relative flex w-full flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="max-w-[46ch] text-[16px] text-text-2">
                  Watch the robot move, then move each joint yourself within its
                  real limits: the part it moves lights up. MuJoCo runs in your
                  browser: nothing runs on Robotheca&apos;s servers, and no code
                  from the repository runs.
                </p>
                {/* The size and the wait before anything loads (the owner,
                    2026-11-04). */}
                <p className="max-w-[46ch] text-[16px] font-semibold">
                  {plan.mjcf
                    ? loadingNote(plan.limit, true)
                    : loadingNote(plan.urdf.bytes)}
                </p>
                <button
                  type="button"
                  onClick={start}
                  className="inline-flex min-h-11 items-center rounded-button bg-accent px-5 text-[16px] font-bold text-white hover:brightness-110"
                >
                  Start the simulation
                </button>
                <p className="text-[13px] text-muted">
                  {plan.mjcf
                    ? `Downloads the creator's MuJoCo files from GitHub (at most ${formatBytes(plan.limit)}; the URDF's are ${formatBytes(plan.urdf.bytes)}), once: your browser keeps them for next time.`
                    : `Downloads ${formatBytes(plan.urdf.bytes)} from GitHub, once: your browser keeps them for next time.`}
                </p>
              </div>
            )}
            {state.status === "loading" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-[15px] font-semibold">
                  {state.stage === "download"
                    ? "Downloading the robot's files from GitHub…"
                    : "MuJoCo is building the model…"}
                </p>
                {state.stage === "download" && (
                  <>
                    <progress
                      max={state.total || 1}
                      value={state.loaded}
                      aria-label="Download progress"
                      className="h-2 w-64 max-w-full accent-accent"
                    />
                    <p className="text-[13px] text-muted">
                      {formatBytes(state.loaded)} of {formatBytes(state.total)}
                    </p>
                  </>
                )}
                <button type="button" onClick={stop} className={button}>
                  Cancel
                </button>
              </div>
            )}
            {state.status === "error" && (
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <div
                  role="alert"
                  className="flex max-w-md flex-col gap-2 rounded-card border border-border-strong bg-panel-2 p-5 text-[14px]"
                >
                  <p className="text-[16px] font-bold">
                    The simulation couldn&apos;t start
                  </p>
                  <p className="text-text-2">{ERRORS[state.code]}</p>
                  {state.detail && (
                    <p className="text-[13px] break-words text-muted">
                      {state.detail}
                    </p>
                  )}
                  <div className="mt-1 flex flex-wrap gap-2">
                    {state.code !== "webgl" && state.code !== "too-large" && (
                      <button
                        type="button"
                        onClick={start}
                        className="inline-flex min-h-11 items-center rounded-button bg-accent px-4 font-bold text-white hover:brightness-110"
                      >
                        Try again
                      </button>
                    )}
                    <button type="button" onClick={stop} className={button}>
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {ready && (
          <div className="mt-5 flex flex-col gap-4 lg:sticky lg:top-4 lg:mt-0 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:pr-1">
            <div className="flex flex-col gap-3">
              <fieldset className="flex flex-col rounded-card border border-border bg-panel p-4">
                <legend className="float-left mb-1 w-full text-[16px] font-bold">
                  Simulation
                </legend>
                <label className="clear-left flex min-h-11 items-center gap-3 text-[15px]">
                  <input
                    type="checkbox"
                    checked={gravity}
                    onChange={(e) => {
                      setGravity(e.target.checked);
                      simRef.current?.setGravity(e.target.checked);
                    }}
                    className="size-5 accent-accent"
                  />
                  Gravity
                </label>
                <label className="flex min-h-11 items-center gap-3 text-[15px]">
                  <input
                    type="checkbox"
                    checked={contacts}
                    onChange={(e) => {
                      setContacts(e.target.checked);
                      simRef.current?.setContacts(e.target.checked);
                    }}
                    className="size-5 accent-accent"
                  />
                  Show where parts touch
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ready.controls.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDemo(!demo)}
                      aria-pressed={demo}
                      className={button}
                    >
                      {demo ? "Stop the demo" : "Play the demo"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setRunning(!running);
                      simRef.current?.setRunning(!running);
                    }}
                    aria-pressed={!running}
                    className={button}
                  >
                    {running ? "Pause" : "Resume"}
                  </button>
                  <button type="button" onClick={reset} className={button}>
                    Reset the pose
                  </button>
                  <button type="button" onClick={stop} className={button}>
                    Close
                  </button>
                </div>
              </fieldset>
            </div>

            <fieldset className="min-w-0 flex-1 rounded-card border border-border bg-panel p-4">
              <legend className="float-left mb-1 w-full text-[16px] font-bold">
                {ready.mode === "motors" ? "The creator's motors" : "Joints"}
              </legend>
              {ready.controls.length === 0 ? (
                <p className="clear-left text-[14px] text-text-2">
                  This model has no joint that moves within limits.
                </p>
              ) : (
                <ul className="clear-left grid gap-x-6 sm:grid-cols-2 lg:grid-cols-1">
                  {ready.controls.map((c, i) => (
                    <li key={`${c.label}-${c.index}`}>
                      <Slider
                        control={c}
                        value={values[i] ?? c.value}
                        onChange={(v) => setValue(i, v)}
                        onHighlight={(on) =>
                          simRef.current?.highlight(on ? c.joint : -1)
                        }
                      />
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2 text-[13px] text-muted">
        {ready ? (
          <p>
            {ready.source.kind === "mjcf" ? (
              <>
                Model: the creator&apos;s MuJoCo scene ({ready.source.path}) at{" "}
                {sha}
                {ready.mode === "motors"
                  ? ", driven by its own motors."
                  : ", with a position controller Robotheca adds to each joint."}
              </>
            ) : (
              <>
                Model: the URDF ({ready.source.path}) at {sha}. Each joint is
                held by a position controller Robotheca adds; the robot&apos;s
                base is fixed.
              </>
            )}{" "}
            Simulated by MuJoCo (Google DeepMind,{" "}
            <a
              href="/licenses/mujoco-LICENSE.txt"
              className="text-link underline-offset-4 hover:underline"
            >
              Apache-2.0
            </a>
            ).
          </p>
        ) : (
          <p className="[overflow-wrap:anywhere]">
            Files come from GitHub at commit {sha}
            {plan.mjcf
              ? `: the creator's MuJoCo scene (${plan.mjcf.path}) when it loads, else the URDF.`
              : `: the URDF (${plan.urdf.path}) and its meshes.`}
            {legged && (
              <>
                {" "}
                Walking and balancing need the creators&apos; own controllers
                and are not simulated here.
              </>
            )}
          </p>
        )}
        {ready?.source.fallback && (
          <p role="note" className="text-warning">
            The creator&apos;s MuJoCo scene couldn&apos;t be used (
            {ready.source.fallback}), so the URDF runs instead.
          </p>
        )}
      </div>
    </div>
  );
}

function Slider({
  control,
  value,
  onChange,
  onHighlight,
}: {
  control: Control;
  value: number;
  onChange: (value: number) => void;
  /** The part this slider moves lights up while it is pointed at or used. */
  onHighlight: (on: boolean) => void;
}) {
  const id = useId();
  const step = (control.max - control.min) / 200;
  return (
    <div
      className="flex flex-col rounded-[8px] px-1 hover:bg-selected"
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      onFocus={() => onHighlight(true)}
      onBlur={() => onHighlight(false)}
    >
      <label
        htmlFor={id}
        title={control.label}
        className="flex items-baseline justify-between gap-2 pt-1 text-[14px]"
      >
        <span className="min-w-0 truncate font-semibold">
          {displayName(control.label)}
        </span>
        <span className="flex-none text-muted tabular-nums">
          {formatControl(control, value)}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={control.min}
        max={control.max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={formatControl(control, value)}
        aria-describedby={`${id}-range`}
        className="h-11 w-full accent-accent"
      />
      <span id={`${id}-range`} className="sr-only">
        From {formatControl(control, control.min)} to{" "}
        {formatControl(control, control.max)}
      </span>
    </div>
  );
}
