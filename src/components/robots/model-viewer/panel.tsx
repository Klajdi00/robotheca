"use client";

import { useEffect, useId, useRef, useState } from "react";
import { formatMoney } from "@/lib/money/format";
import {
  formatBytes,
  linkBom,
  meshBom,
  partsNote,
  type ViewerBomLine,
  type ViewerModel,
  viewLabel,
} from "@/lib/model/viewer";
import {
  type GuideStepText,
  partPhrase,
  stepsNaming,
} from "@/lib/guides/part-steps";
import { fileUrl, treeUrl } from "@/lib/robots/links";
import type { ViewerErrorCode } from "./download";
import type { Tool, Viewer, ViewerJoint, ViewerPart } from "./engine";

// The photo, and the 3D model on demand: no 3D code or file is downloaded
// until the visitor clicks "View in 3D" (docs/ARCHITECTURE.md §4).

type State =
  | { status: "idle" }
  | { status: "loading"; loaded: number; total: number }
  | { status: "ready" }
  | { status: "error"; code: ViewerErrorCode };

const ERRORS: Record<ViewerErrorCode, { title: string; text: string }> = {
  webgl: {
    title: "3D is not available in this browser",
    text: "WebGL is turned off or not supported on this device.",
  },
  download: {
    title: "The 3D files could not be downloaded",
    text: "Check your connection and try again.",
  },
  file: {
    title: "The 3D files could not be read",
    text: "Part of the model is in a form the viewer cannot read.",
  },
  "too-large": {
    title: "The 3D files are too large to show here",
    text: "Open them on GitHub instead.",
  },
};

const TOOLS: Array<{ tool: Tool; label: string; icon: React.ReactNode }> = [
  {
    tool: "rotate",
    label: "Rotate",
    icon: (
      <>
        <path d="M21 12a9 9 0 1 1-3-6.7" />
        <path d="M21 4v5h-5" />
      </>
    ),
  },
  {
    tool: "pan",
    label: "Pan",
    icon: (
      <path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />
    ),
  },
  {
    tool: "zoom",
    label: "Zoom",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-5-5M11 8v6M8 11h6" />
      </>
    ),
  },
];

function Icon({
  children,
  size = 19,
}: {
  children: React.ReactNode;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function External({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      rel="noopener noreferrer"
      target="_blank"
      className={className}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

const inlineLink =
  "text-link underline decoration-1 underline-offset-4 hover:text-link-hover";
const railButton =
  "flex min-h-14 min-w-11 flex-1 flex-col items-center sm:w-[62px] sm:flex-none justify-center gap-1 rounded-button text-[11px] text-text-2 hover:bg-selected hover:text-text aria-pressed:bg-selected aria-pressed:text-text disabled:opacity-40 disabled:hover:bg-transparent";
const squareButton =
  "inline-flex size-11 items-center justify-center rounded-button border border-border-strong bg-panel-2 text-text hover:bg-selected";

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

export function ModelPanel({
  model,
  robotName,
  hasPhoto,
  guideSteps,
  actions,
  children,
}: {
  model: ViewerModel;
  robotName: string;
  hasPhoto: boolean;
  /** The published step-by-step guide, searched for each part's name. */
  guideSteps?: GuideStepText[];
  /** More ways to see the robot, beside "View in 3D" (Try it, AR). */
  actions?: React.ReactNode;
  /** The photo (or the no-photo state), shown until the 3D view opens. */
  children: React.ReactNode;
}) {
  const [state, setState] = useState<State>({ status: "idle" });
  const [parts, setParts] = useState<ViewerPart[]>([]);
  const [joints, setJoints] = useState<ViewerJoint[]>([]);
  const [angles, setAngles] = useState<Record<string, number>>({});
  const [failed, setFailed] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [tool, setTool] = useState<Tool>("rotate");
  const [explode, setExplode] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const sectionRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const progressRef = useRef(0);
  const ids = useId();
  const keysId = `${ids}-keys`;
  const partTitleId = `${ids}-part`;

  const preview = model.mode === "preview";
  const sha = model.repo.sourceRef.slice(0, 7);
  const repoLabel = model.repo.sourceRepo.replace("https://", "");
  const originalsHref = model.originalsPath
    ? fileUrl(model.repo, `${model.originalsPath}/`)
    : treeUrl(model.repo);
  const originalsLink = (
    <External href={originalsHref} className={inlineLink}>
      View the original files from GitHub ({formatBytes(model.originalBytes)})
    </External>
  );

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement !== null);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      abortRef.current?.abort();
      viewerRef.current?.dispose();
    };
  }, []);

  const resetUi = () => {
    setParts([]);
    setJoints([]);
    setAngles({});
    setFailed([]);
    setSelected(null);
    setHidden(new Set());
    setTool("rotate");
    setExplode(0);
  };

  const close = () => {
    abortRef.current?.abort();
    viewerRef.current?.dispose();
    viewerRef.current = null;
    if (document.fullscreenElement) void document.exitFullscreen();
    resetUi();
    setState({ status: "idle" });
  };

  const open = async () => {
    abortRef.current?.abort();
    viewerRef.current?.dispose();
    viewerRef.current = null;
    resetUi();
    const abort = new AbortController();
    abortRef.current = abort;
    const total = preview ? (model.previewBytes ?? 0) : model.originalBytes;
    progressRef.current = 0;
    setState({ status: "loading", loaded: 0, total });
    setAnnouncement(
      preview ? "Loading the 3D preview." : "Downloading the original files.",
    );

    try {
      const { createViewer } = await import("./engine");
      // The stage is rendered by now; wait one frame if it is not.
      if (!hostRef.current) await new Promise(requestAnimationFrame);
      const host = hostRef.current;
      if (!host || abort.signal.aborted) return;
      const result = await createViewer(
        host,
        model,
        {
          onProgress(loaded, all) {
            // At most ~100 updates per download.
            if (loaded - progressRef.current < all / 100 && loaded < all)
              return;
            progressRef.current = loaded;
            setState({ status: "loading", loaded, total: all });
          },
          onSelect(key) {
            setSelected(key);
            const part = key && result.parts.find((p) => p.key === key);
            setAnnouncement(part ? `Selected: ${part.label}.` : "");
          },
        },
        abort.signal,
      );
      if (abort.signal.aborted) {
        result.viewer.dispose();
        return;
      }
      viewerRef.current = result.viewer;
      setParts(result.parts);
      setJoints(result.joints);
      setFailed(result.failed);
      setState({ status: "ready" });
      setAnnouncement(
        `3D model ready: ${plural(result.parts.length, "part", "parts")}.`,
      );
    } catch (e) {
      if (abort.signal.aborted) return;
      const code: ViewerErrorCode =
        e instanceof Error &&
        "code" in e &&
        typeof e.code === "string" &&
        e.code in ERRORS
          ? (e.code as ViewerErrorCode)
          : "file";
      setState({ status: "error", code });
    }
  };

  const choose = (key: string | null) => viewerRef.current?.select(key);

  const toggleHidden = (key: string) => {
    const next = new Set(hidden);
    const hide = !next.has(key);
    if (hide) next.add(key);
    else next.delete(key);
    viewerRef.current?.setHidden(key, hide);
    setHidden(next);
  };

  const showAll = () => {
    for (const key of hidden) viewerRef.current?.setHidden(key, false);
    setHidden(new Set());
  };

  const pickTool = (next: Tool) => {
    viewerRef.current?.setTool(next);
    setTool(next);
  };

  const changeExplode = (amount: number) => {
    viewerRef.current?.setExplode(amount);
    setExplode(amount);
  };

  const moveJoint = (name: string, value: number) => {
    viewerRef.current?.setJoint(name, value);
    setAngles((a) => ({ ...a, [name]: value }));
  };

  const reset = () => {
    viewerRef.current?.reset();
    setAngles({});
    setSelected(null);
    setHidden(new Set());
    setTool("rotate");
    setExplode(0);
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void sectionRef.current?.requestFullscreen?.();
  };

  const part = selected ? parts.find((p) => p.key === selected) : undefined;
  const linkLine = part ? linkBom(model, part.key) : null;
  const phrase = part && guideSteps?.length ? partPhrase(part.label) : null;
  const named = phrase && guideSteps ? stepsNaming(guideSteps, phrase) : [];
  const joint = part ? joints.find((j) => j.link === part.key) : undefined;
  const active = state.status !== "idle";
  const ready = state.status === "ready";

  return (
    <div
      ref={sectionRef}
      data-viewer-state={state.status}
      className={
        fullscreen ? "flex h-full flex-col overflow-y-auto bg-panel" : undefined
      }
    >
      {!active && children}

      {active && (
        <div className="relative">
          <div
            className={`relative stage ${
              fullscreen ? "h-[100dvh]" : "h-[clamp(380px,52vw,520px)]"
            }`}
          >
            <div
              ref={hostRef}
              tabIndex={ready ? 0 : -1}
              role="group"
              aria-roledescription="3D view"
              aria-label={`${robotName} in 3D`}
              aria-describedby={ready ? keysId : undefined}
              className="absolute inset-0 outline-offset-[-3px] focus-visible:outline-2 focus-visible:outline-link"
            />

            {state.status === "loading" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-[15px] font-semibold">
                  {preview
                    ? "Loading the 3D preview…"
                    : "Downloading the original files from GitHub…"}
                </p>
                <progress
                  max={state.total || 1}
                  value={state.loaded}
                  aria-label="Download progress"
                  className="h-2 w-64 max-w-full accent-accent"
                />
                <p className="text-[13px] text-muted">
                  {formatBytes(state.loaded)} of {formatBytes(state.total)}
                </p>
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex h-11 items-center rounded-button border border-border-strong px-4 text-[14px] font-semibold hover:bg-selected"
                >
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
                    {ERRORS[state.code].title}
                  </p>
                  <p className="text-text-2">{ERRORS[state.code].text}</p>
                  <p>{originalsLink}</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {state.code !== "webgl" && state.code !== "too-large" && (
                      <button
                        type="button"
                        onClick={open}
                        className="inline-flex h-11 items-center rounded-button bg-accent px-4 font-bold text-white hover:brightness-110"
                      >
                        Try again
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={close}
                      className="inline-flex h-11 items-center rounded-button border border-border-strong px-4 font-semibold hover:bg-selected"
                    >
                      {hasPhoto ? "Back to the photo" : "Close"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {ready && (
              <>
                <div
                  role="toolbar"
                  aria-label="3D tools"
                  aria-orientation="vertical"
                  className="absolute top-3 left-3 hidden flex-col gap-1 rounded-card border border-border bg-panel-2 p-2 sm:flex"
                >
                  <Rail
                    tool={tool}
                    onTool={pickTool}
                    explode={model.kind === "URDF" ? explode : null}
                    onExplode={() => changeExplode(explode > 0 ? 0 : 0.6)}
                    canHide={selected !== null}
                    onHide={() => selected && toggleHidden(selected)}
                    onReset={reset}
                  />
                </div>
                <div className="absolute top-3 right-3 flex gap-2">
                  {typeof document !== "undefined" &&
                    document.fullscreenEnabled && (
                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        aria-pressed={fullscreen}
                        aria-label="Full screen"
                        className={squareButton}
                      >
                        <Icon size={18}>
                          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                        </Icon>
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={close}
                    aria-label={
                      hasPhoto
                        ? "Close the 3D view and show the photo"
                        : "Close the 3D view"
                    }
                    className={squareButton}
                  >
                    <Icon size={18}>
                      <path d="M6 6l12 12M18 6L6 18" />
                    </Icon>
                  </button>
                </div>
                {explode > 0 && (
                  <label className="absolute bottom-3 left-1/2 flex min-h-11 -translate-x-1/2 items-center gap-3 rounded-card border border-border bg-panel-2 px-4 text-[13px] text-text-2">
                    Spread
                    <input
                      type="range"
                      min={5}
                      max={100}
                      value={Math.round(explode * 100)}
                      onChange={(e) =>
                        changeExplode(Number(e.target.value) / 100)
                      }
                      className="w-32 accent-accent"
                    />
                  </label>
                )}
              </>
            )}
          </div>

          {ready && (
            <div
              role="toolbar"
              aria-label="3D tools"
              className="flex gap-1 overflow-x-auto border-t border-border bg-panel-2 p-2 sm:hidden"
            >
              <Rail
                tool={tool}
                onTool={pickTool}
                explode={model.kind === "URDF" ? explode : null}
                onExplode={() => changeExplode(explode > 0 ? 0 : 0.6)}
                canHide={selected !== null}
                onHide={() => selected && toggleHidden(selected)}
                onReset={reset}
              />
            </div>
          )}

          {ready && part && (
            <section
              aria-labelledby={partTitleId}
              className="m-3 flex flex-col gap-2 rounded-card border border-border-strong bg-panel/95 p-4 text-[14px] sm:absolute sm:top-16 sm:right-3 sm:m-0 sm:max-h-[calc(100%-4.75rem)] sm:w-[260px] sm:overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-2">
                <h3
                  id={partTitleId}
                  className="min-w-0 text-[16px] font-bold break-words"
                >
                  {part.label}
                </h3>
                <button
                  type="button"
                  onClick={() => choose(null)}
                  aria-label="Close the part details"
                  className="-mt-2 -mr-2 inline-flex size-11 flex-none items-center justify-center rounded-button text-text-2 hover:bg-selected"
                >
                  <Icon size={16}>
                    <path d="M6 6l12 12M18 6L6 18" />
                  </Icon>
                </button>
              </div>
              {linkLine && <BomLine line={linkLine} />}
              {part.meshes.length > 0 && (
                <>
                  <p className="text-[13px] text-muted">
                    {part.meshes.length === 1 ? "Mesh file" : "Mesh files"} on
                    GitHub
                  </p>
                  <ul className="flex flex-col gap-1">
                    {part.meshes.map((path) => {
                      const line = linkLine ? null : meshBom(model, path);
                      return (
                        <li key={path} className="flex flex-col">
                          <External
                            href={fileUrl(model.repo, path)}
                            className={`inline-flex min-h-11 items-center break-all ${inlineLink}`}
                          >
                            {path.split("/").pop()}
                          </External>
                          {line && <BomLine line={line} />}
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
              {model.hasPartLinks &&
                !linkLine &&
                !part.meshes.some((path) => meshBom(model, path)) && (
                  <p className="text-[13px] text-muted">
                    This part is not linked to the parts list.
                  </p>
                )}
              {joint && (
                <JointSlider
                  joint={joint}
                  value={angles[joint.name] ?? 0}
                  onChange={(v) => moveJoint(joint.name, v)}
                />
              )}
              {phrase && (
                <div className="text-[13px]">
                  <p className="text-muted">
                    {named.length > 0
                      ? `The step-by-step guide names "${phrase}" in:`
                      : `The step-by-step guide never names "${phrase}".`}
                  </p>
                  {named.length > 0 && (
                    <ul className="flex flex-col">
                      {named.slice(0, 4).map((s) => (
                        <li key={s.number}>
                          <a
                            href={`#guide-step-${s.number}`}
                            className={`inline-flex min-h-11 items-center ${inlineLink}`}
                          >
                            Step {s.number}: {s.title}
                          </a>
                        </li>
                      ))}
                      {named.length > 4 && (
                        <li className="text-muted">
                          and{" "}
                          {plural(named.length - 4, "more step", "more steps")}
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={() => toggleHidden(part.key)}
                className="inline-flex min-h-11 items-center justify-center rounded-button border border-border-strong px-4 font-semibold hover:bg-selected"
              >
                Hide this part
              </button>
            </section>
          )}
        </div>
      )}

      {active && model.scope === "parts" && (
        <p
          role="note"
          className="border-t border-border px-4 py-2 text-[14px] leading-snug text-text-2"
        >
          {partsNote(model)}
        </p>
      )}

      {ready && parts.length > 0 && (
        <details
          open={model.scope === "parts"}
          className="border-t border-border px-4 py-1"
        >
          <summary className="flex min-h-11 cursor-pointer items-center text-[14px] font-semibold">
            {model.scope === "parts"
              ? `The parts, not the whole robot (${parts.length})`
              : `Parts in the 3D model (${parts.length})`}
          </summary>
          <ul className="mb-3 grid max-h-[300px] grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-3 overflow-y-auto">
            {parts.map((p) => {
              const isHidden = hidden.has(p.key);
              return (
                <li key={p.key} className="flex min-w-0 items-center gap-1">
                  <button
                    type="button"
                    aria-pressed={selected === p.key}
                    title={p.label}
                    onClick={() => choose(selected === p.key ? null : p.key)}
                    className={`min-h-11 min-w-0 flex-1 rounded-button px-2 py-1 text-left text-[14px] hover:bg-selected aria-pressed:bg-selected aria-pressed:font-semibold ${
                      isHidden ? "text-muted line-through" : "text-text-2"
                    }`}
                  >
                    <span className="block truncate">{p.label}</span>
                    {model.scope === "parts" && (
                      <span className="block text-[12px] font-normal text-muted">
                        {model.partKind === "printed"
                          ? "One printed part, not the whole robot"
                          : "One part from the CAD files, not the whole robot"}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleHidden(p.key)}
                    aria-label={`${isHidden ? "Show" : "Hide"} ${p.label}`}
                    className="inline-flex size-11 flex-none items-center justify-center rounded-button text-muted hover:bg-selected hover:text-text"
                  >
                    <Icon size={17}>
                      {isHidden ? (
                        <>
                          <path d="M3 3l18 18" />
                          <path d="M10.6 6.1A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.6M6.3 7.8A17 17 0 0 0 2.5 12S6 18 12 18a9.6 9.6 0 0 0 4-.9" />
                        </>
                      ) : (
                        <>
                          <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
                          <circle cx="12" cy="12" r="2.5" />
                        </>
                      )}
                    </Icon>
                  </button>
                </li>
              );
            })}
          </ul>
          {hidden.size > 0 && (
            <button
              type="button"
              onClick={showAll}
              className="mb-3 inline-flex min-h-11 items-center rounded-button border border-border-strong px-4 text-[14px] font-semibold hover:bg-selected"
            >
              Show all parts
            </button>
          )}
        </details>
      )}

      {ready && joints.length > 0 && (
        <details className="border-t border-border px-4 py-1">
          <summary className="flex min-h-11 cursor-pointer items-center text-[14px] font-semibold">
            Move the joints ({joints.length})
          </summary>
          <p className="mb-2 text-[13px] text-muted">
            Each joint moves only within the limits written in the robot&apos;s
            URDF{model.urdfPath ? ` (${model.urdfPath.split("/").pop()})` : ""}.
            This shows the model&apos;s range, not how the real robot is driven.
          </p>
          <ul className="mb-3 grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-x-4 gap-y-1">
            {joints.map((j) => (
              <li key={j.name}>
                <JointSlider
                  joint={j}
                  value={angles[j.name] ?? 0}
                  onChange={(v) => moveJoint(j.name, v)}
                />
              </li>
            ))}
          </ul>
          {Object.values(angles).some((v) => v !== 0) && (
            <button
              type="button"
              onClick={() => {
                for (const j of joints) viewerRef.current?.setJoint(j.name, 0);
                setAngles({});
              }}
              className="mb-3 inline-flex min-h-11 items-center rounded-button border border-border-strong px-4 text-[14px] font-semibold hover:bg-selected"
            >
              Back to the URDF&apos;s rest position
            </button>
          )}
        </details>
      )}

      <div className="flex flex-col gap-2 pt-3 text-[13px] text-muted">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {!active && model.mode !== "too-large" && (
            <button
              type="button"
              onClick={open}
              className="inline-flex min-h-11 items-center gap-2 rounded-button border-2 border-text px-4 text-[15px] font-bold text-text hover:bg-panel-2"
            >
              <Icon size={18}>
                <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
                <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
              </Icon>
              {viewLabel(model, preview)}
            </button>
          )}
          {!active && actions}
          <p className="min-w-0 flex-[1_1_280px] leading-relaxed">
            {model.mode === "preview" ? (
              <>
                3D preview converted from {repoLabel} at {sha}, under{" "}
                {model.license}.{" "}
              </>
            ) : model.mode === "originals" ? (
              <>
                3D model loaded from the original files on GitHub at {sha},
                under {model.license}.{" "}
              </>
            ) : (
              <>The 3D files are too large to show here. </>
            )}
            {originalsLink}
          </p>
        </div>
        {ready && (
          <p id={keysId}>
            Drag to turn, scroll or pinch to zoom, click a part for details.
            Keyboard: arrows turn, Shift + arrows pan, + and − zoom.
          </p>
        )}
        {model.missing.length > 0 && (
          <p role="note" className="text-warning">
            {plural(model.missing.length, "mesh file", "mesh files")} named in
            the URDF {model.missing.length === 1 ? "is" : "are"} not in the
            repository, so{" "}
            {model.missing.length === 1 ? "that part is" : "those parts are"}{" "}
            not shown.
          </p>
        )}
        {model.note && (
          <p role="note" className="text-warning">
            {model.note}
          </p>
        )}
        {failed.length > 0 && (
          <p role="note" className="text-warning">
            {plural(failed.length, "file", "files")} could not be downloaded
            from GitHub, so some parts are not shown.
          </p>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

/** A parts-list line, in the part card. */
function BomLine({ line }: { line: ViewerBomLine }) {
  const price = line.unitPrice ?? line.totalPrice;
  return (
    <div className="flex flex-col gap-1 rounded-button bg-panel-2 px-3 pt-2.5 text-[13px] text-text-2">
      <p>
        <span className="text-muted">Parts list, line {line.line}: </span>
        <span className="font-semibold text-text">{line.name}</span>
      </p>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 gap-y-0.5">
        {line.quantity !== null && (
          <>
            <dt className="text-muted">Quantity in the list</dt>
            <dd>
              {line.quantity}
              {line.unit ? ` ${line.unit}` : ""}
            </dd>
          </>
        )}
        {line.currency && price !== null && (
          <>
            <dt className="text-muted">Price</dt>
            <dd>
              {formatMoney(price, line.currency)}
              {line.unitPrice !== null ? " each" : ""}
            </dd>
          </>
        )}
        {line.supplier && (
          <>
            <dt className="text-muted">Supplier</dt>
            <dd>
              {line.supplierUrl ? (
                <External href={line.supplierUrl} className={inlineLink}>
                  {line.supplier}
                </External>
              ) : (
                line.supplier
              )}
            </dd>
          </>
        )}
      </dl>
      {line.addedBy === "robotheca" && (
        <p className="text-[12px] text-muted">
          Linked by Robotheca, not by the creator.
        </p>
      )}
      <a
        href="#bom"
        className={`inline-flex min-h-11 items-center ${inlineLink}`}
      >
        See line {line.line} in the parts list
      </a>
    </div>
  );
}

function Rail({
  tool,
  onTool,
  explode,
  onExplode,
  canHide,
  onHide,
  onReset,
}: {
  tool: Tool;
  onTool: (tool: Tool) => void;
  /** null when the model has no assembly to explode. */
  explode: number | null;
  onExplode: () => void;
  canHide: boolean;
  onHide: () => void;
  onReset: () => void;
}) {
  return (
    <>
      {TOOLS.map((t) => (
        <button
          key={t.tool}
          type="button"
          aria-pressed={tool === t.tool}
          onClick={() => onTool(t.tool)}
          className={railButton}
        >
          <Icon>{t.icon}</Icon>
          {t.label}
        </button>
      ))}
      {explode !== null && (
        <button
          type="button"
          aria-pressed={explode > 0}
          onClick={onExplode}
          className={railButton}
        >
          <Icon>
            <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
            <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
          </Icon>
          Explode
        </button>
      )}
      <button
        type="button"
        disabled={!canHide}
        onClick={onHide}
        className={railButton}
      >
        <Icon>
          <path d="M3 3l18 18" />
          <path d="M10.6 6.1A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.6M6.3 7.8A17 17 0 0 0 2.5 12S6 18 12 18a9.6 9.6 0 0 0 4-.9" />
        </Icon>
        Hide
      </button>
      <button type="button" onClick={onReset} className={railButton}>
        <Icon>
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 4v5h5" />
        </Icon>
        Reset
      </button>
    </>
  );
}

/**
 * One joint: degrees for turning joints, millimetres for sliding ones, over
 * the range the URDF gives (a continuous joint: a full turn).
 */
function JointSlider({
  joint,
  value,
  onChange,
}: {
  joint: ViewerJoint;
  value: number;
  onChange(value: number): void;
}) {
  const sliding = joint.type === "prismatic";
  const scale = sliding ? 1000 : 180 / Math.PI;
  const unit = sliding ? " mm" : "°";
  const show = (v: number) => `${Math.round(v * scale)}${unit}`;
  // Whole degrees (or millimetres), rounded inwards: the slider stays
  // within the limits and its steps fall on 0, the rest position.
  const min = Math.ceil(joint.lower * scale - 1e-6);
  const max = Math.floor(joint.upper * scale + 1e-6);
  return (
    <label className="flex min-h-11 flex-col justify-center gap-1 py-1 text-[14px]">
      <span className="flex justify-between gap-2">
        <span className="min-w-0 truncate font-semibold">{joint.name}</span>
        <span className="text-text-2 tabular-nums">{show(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={Math.round(value * scale)}
        onChange={(e) => onChange(Number(e.target.value) / scale)}
        aria-valuetext={show(value)}
        className="h-6 w-full accent-accent"
      />
      <span className="text-[12px] text-muted">
        {joint.type === "continuous"
          ? "Turns freely (no limit in the URDF)"
          : `From ${min}${unit} to ${max}${unit}, within the URDF's limits`}
      </span>
    </label>
  );
}
