"use client";

import { useEffect, useId, useRef, useState } from "react";
import { type Control, formatControl } from "@/lib/simulate/control";
import type { SimulationPlan } from "@/lib/simulate/plan";
import { formatBytes } from "@/lib/model/viewer";
import type { ViewerErrorCode } from "../robots/model-viewer/download";
import type { Loaded, Simulation } from "./engine";

// "Try it in the browser": the start button, the simulation, its sliders
// and switches. Nothing is downloaded until the visitor starts it.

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

export function Simulator({ plan }: { plan: SimulationPlan }) {
  const [state, setState] = useState<State>({ status: "idle" });
  const [values, setValues] = useState<number[]>([]);
  const [gravity, setGravity] = useState(true);
  const [contacts, setContacts] = useState(false);
  const [running, setRunning] = useState(true);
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
    abortRef.current?.abort();
    simRef.current?.dispose();
    simRef.current = null;
    setState({ status: "idle" });
  };

  const setValue = (i: number, value: number) => {
    simRef.current?.setTarget(i, value);
    setValues((v) => v.map((x, j) => (j === i ? value : x)));
  };

  const reset = () => {
    simRef.current?.reset();
    if (state.status === "ready") {
      setValues(state.loaded.controls.map((c) => c.value));
    }
  };

  const active = state.status !== "idle";
  const ready = state.status === "ready" ? state.loaded : null;
  const sha = plan.repo.sourceRef.slice(0, 7);

  return (
    <div data-simulator-state={state.status}>
      {/* On a phone the view stays in sight while the sliders below scroll. */}
      <div className="sticky top-0 z-10 overflow-hidden rounded-panel border border-border bg-[radial-gradient(ellipse_at_50%_40%,#16263D_0%,#0B1424_70%)] lg:static">
        <div className="relative h-[clamp(300px,56vw,560px)] max-h-[45dvh] lg:max-h-none">
          <div
            ref={hostRef}
            role="group"
            aria-roledescription="simulation"
            aria-label={`${plan.name}, simulated`}
            aria-describedby={ready ? helpId : undefined}
            tabIndex={ready ? 0 : -1}
            className="absolute inset-0 outline-offset-[-3px] focus-visible:outline-2 focus-visible:outline-link"
          />
          {!active && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
              <p className="max-w-[46ch] text-[16px] text-text-2">
                Move each joint within its real limits, switch gravity off and
                on, and watch where parts touch. MuJoCo runs in your browser:
                nothing runs on Robotheca&apos;s servers, and no code from the
                repository runs.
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
                  ? `Downloads the creator's MuJoCo files from GitHub (at most ${formatBytes(plan.limit)}; the URDF's are ${formatBytes(plan.urdf.bytes)}).`
                  : `Downloads ${formatBytes(plan.urdf.bytes)} from GitHub.`}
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
        <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-start">
          <div className="flex flex-col gap-3 lg:w-72 lg:flex-none">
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
                  Reset
                </button>
                <button type="button" onClick={stop} className={button}>
                  Stop
                </button>
              </div>
            </fieldset>
            <p id={helpId} className="text-[13px] text-muted">
              Drag to turn, scroll or pinch to zoom. Keyboard: arrows turn,
              Shift + arrows pan, + and − zoom.
            </p>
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
              <ul className="clear-left grid gap-x-6 gap-y-1 sm:grid-cols-2">
                {ready.controls.map((c, i) => (
                  <li key={`${c.label}-${c.index}`}>
                    <Slider
                      control={c}
                      value={values[i] ?? c.value}
                      onChange={(v) => setValue(i, v)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </fieldset>
        </div>
      )}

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
          <p>
            Files come from GitHub at commit {sha}
            {plan.mjcf
              ? `: the creator's MuJoCo scene (${plan.mjcf.path}) when it loads, else the URDF.`
              : `: the URDF (${plan.urdf.path}) and its meshes.`}{" "}
            Walking and balancing need the creators&apos; own controllers and
            are not simulated here.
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
}: {
  control: Control;
  value: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const step = (control.max - control.min) / 200;
  return (
    <div className="flex flex-col py-1">
      <label
        htmlFor={id}
        className="flex items-baseline justify-between gap-2 text-[14px]"
      >
        <span className="min-w-0 truncate font-semibold">{control.label}</span>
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
        className="h-11 w-full accent-accent"
      />
      <span className="flex justify-between text-[12px] text-muted tabular-nums">
        <span>{formatControl(control, control.min)}</span>
        <span>{formatControl(control, control.max)}</span>
      </span>
    </div>
  );
}
