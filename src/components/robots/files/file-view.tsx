"use client";

import { useEffect, useState } from "react";
import { ModelPanel } from "@/components/robots/model-viewer/panel";
import {
  languageName,
  TranslationNote,
} from "@/components/robots/translation-note";
import type { TranslatedSection } from "@/lib/describe/translate";
import type { ViewerModel } from "@/lib/model/viewer";
import {
  codeLanguage,
  type FileKind,
  MAX_IMAGE_BYTES,
  MAX_MESH_BYTES,
  MAX_TEXT_BYTES,
} from "@/lib/robots/repo-files";
import { fetchRepoBytes } from "@/lib/github/lfs";
import type { TranslationCredit } from "@/lib/robots/translation-credit";
import { DownloadButton } from "./download-button";
import { GitHubImg } from "./github-img";
import { KicadView, MAX_KICAD_BYTES } from "./kicad-view";
import { RepoMarkdown } from "./markdown";
import { TranslatedDocument } from "./translated-document";

// One file of a robot's repository, shown on Robotheca. Read from GitHub at
// the pinned commit in the visitor's browser; never stored, never run.

export interface FileViewProps {
  path: string;
  size: number;
  kind: FileKind;
  /** https://raw.githubusercontent.com/owner/repo/sha */
  rawBase: string;
  filesBase: string;
  repo: { sourceRepo: string; sourceRef: string; filesOn?: string | null };
  license: string;
  /**
   * Whether Robotheca may re-encode the robot's pictures (the 3D preview
   * rule); otherwise they load straight from GitHub.
   */
  mediaAllowed: boolean;
  /** Levels added to a Markdown file's headings (see RepoMarkdown). */
  headingOffset?: number;
  /** False: no download button (the robot page's guide). */
  download?: boolean;
  /** The file in English, by Robotheca (Markdown guides, Phase 7). */
  translation?: {
    fromLanguage: string;
    text: string;
    sections: TranslatedSection[] | null;
    credit: TranslationCredit;
  } | null;
}

const encodePath = (p: string) =>
  p.split("/").map(encodeURIComponent).join("/");

/** UTF-8, else GB 18030 (many Chinese projects save their code that way). */
function decode(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    try {
      return new TextDecoder("gb18030").decode(bytes);
    } catch {
      return new TextDecoder("utf-8").decode(bytes);
    }
  }
}

function useText(url: string, enabled: boolean) {
  const [state, setState] = useState<
    { status: "loading" } | { status: "ok"; text: string } | { status: "error" }
  >({ status: "loading" });
  useEffect(() => {
    if (!enabled) return;
    const abort = new AbortController();
    fetchRepoBytes(url, abort.signal)
      .then((bytes) => setState({ status: "ok", text: decode(bytes) }))
      .catch((e: unknown) => {
        if ((e as Error).name !== "AbortError") setState({ status: "error" });
      });
    return () => abort.abort();
  }, [url, enabled]);
  return state;
}

function CodeView({ text, path }: { text: string; path: string }) {
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    if (text.length > 300_000) return; // plain text: highlighting would be slow
    let cancelled = false;
    import("highlight.js/lib/common").then(({ default: hljs }) => {
      if (cancelled) return;
      const language = codeLanguage(path);
      // Highlight.js escapes the text: its output is safe to insert.
      const result =
        language && hljs.getLanguage(language)
          ? hljs.highlight(text, { language, ignoreIllegals: true })
          : hljs.highlightAuto(text);
      setHtml(result.value);
    });
    return () => {
      cancelled = true;
    };
  }, [text, path]);
  const lines = text.split("\n").length;
  return (
    <div className="overflow-auto rounded-card border border-border bg-panel">
      <pre className="flex min-w-max p-0 font-mono text-[13px] leading-[1.6]">
        <code
          aria-hidden="true"
          className="sticky left-0 border-r border-border bg-panel px-3 py-3 text-right text-muted select-none"
        >
          {Array.from({ length: lines }, (_, i) => `${i + 1}\n`).join("")}
        </code>
        {html !== null ? (
          <code
            className="hljs px-4 py-3"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <code className="px-4 py-3">{text}</code>
        )}
      </pre>
    </div>
  );
}

const Notice = ({ children }: { children: React.ReactNode }) => (
  <p className="rounded-card border border-dashed border-border-strong p-5 text-[15px] text-text-2">
    {children}
  </p>
);

export function FileView(props: FileViewProps) {
  const { path, size, kind, rawBase, filesBase } = props;
  const url = `${rawBase}/${encodePath(path)}`;
  const name = path.split("/").pop() ?? path;
  const textual =
    (kind === "markdown" || kind === "code") && size <= MAX_TEXT_BYTES;
  const translation = kind === "markdown" ? props.translation : null;
  const [original, setOriginal] = useState(false);
  // The original is read from GitHub only when asked for.
  const text = useText(url, textual && (!translation || original));

  const download =
    props.download === false ? null : <DownloadButton url={url} name={name} />;
  const headingOffset = props.headingOffset ?? 0;

  if (translation) {
    const language = languageName(translation.fromLanguage);
    const choice = (pressed: boolean) =>
      `inline-flex min-h-11 items-center rounded-button border px-3 text-[14px] font-semibold ${
        pressed
          ? "border-accent bg-accent text-white"
          : "border-border-strong text-text-2 hover:text-text"
      }`;
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Language" className="flex gap-2">
            <button
              type="button"
              aria-pressed={!original}
              onClick={() => setOriginal(false)}
              className={choice(!original)}
            >
              English (translated)
            </button>
            <button
              type="button"
              aria-pressed={original}
              onClick={() => setOriginal(true)}
              className={choice(original)}
            >
              Original ({language})
            </button>
          </div>
          {download}
        </div>
        {!original ? (
          <>
            <TranslationNote
              fromLanguage={translation.fromLanguage}
              credit={translation.credit}
            />
            <TranslatedDocument
              sections={translation.sections}
              text={translation.text}
              context={{
                path,
                rawBase,
                filesBase,
                direct: !props.mediaAllowed,
                outside: props.repo.filesOn,
              }}
              headingOffset={headingOffset}
              originalUrl={translation.credit.originalUrl}
            />
          </>
        ) : text.status === "ok" ? (
          <RepoMarkdown
            text={text.text}
            context={{
              path,
              rawBase,
              filesBase,
              direct: !props.mediaAllowed,
              outside: props.repo.filesOn,
            }}
            headingOffset={headingOffset}
          />
        ) : (
          <p role="status" className="text-[15px] text-text-2">
            {text.status === "loading"
              ? `Loading ${name}…`
              : "This file could not be read from GitHub."}
          </p>
        )}
      </div>
    );
  }

  if (textual) {
    if (text.status === "loading")
      return (
        <p role="status" className="text-[15px] text-text-2">
          Loading {name}…
        </p>
      );
    if (text.status === "error")
      return (
        <div className="flex flex-col items-start gap-3">
          <Notice>This file could not be read from GitHub.</Notice>
          {download}
        </div>
      );
    return (
      <div className="flex flex-col gap-4">
        <div>{download}</div>
        {kind === "markdown" ? (
          <RepoMarkdown
            text={text.text}
            context={{
              path,
              rawBase,
              filesBase,
              direct: !props.mediaAllowed,
              outside: props.repo.filesOn,
            }}
            headingOffset={headingOffset}
          />
        ) : (
          <CodeView text={text.text} path={path} />
        )}
      </div>
    );
  }

  if (kind === "image" && size <= MAX_IMAGE_BYTES) {
    return (
      <div className="flex flex-col items-start gap-4">
        {download}
        <GitHubImg
          src={url}
          alt={name}
          direct={!props.mediaAllowed}
          className="max-h-[70vh] max-w-full rounded-card border border-border bg-panel"
        />
      </div>
    );
  }

  if (kind === "mesh" && /\.stl$/i.test(path) && size <= MAX_MESH_BYTES) {
    const model: ViewerModel = {
      kind: "PARTS",
      // The one file the visitor opened: neither the robot nor its parts list.
      scope: "file",
      partFiles: 1,
      partKind: "printed",
      mode: "originals",
      previewUrl: null,
      previewBytes: null,
      files: [{ path, size }],
      urdfPath: null,
      originalBytes: size,
      originalsPath: path.split("/").slice(0, -1).join("/"),
      missing: [],
      note: null,
      repo: props.repo,
      license: props.license,
      partBom: {},
      hasPartLinks: false,
    };
    return (
      <div className="flex flex-col items-start gap-4">
        {download}
        <div className="w-full">
          <ModelPanel model={model} robotName={name} hasPhoto={false}>
            <Notice>Open the 3D view to turn this part around.</Notice>
          </ModelPanel>
        </div>
      </div>
    );
  }

  if (kind === "kicad" && size <= MAX_KICAD_BYTES) {
    return (
      <div className="flex flex-col items-start gap-4">
        <div className="flex flex-wrap items-center gap-2">{download}</div>
        <KicadView url={url} path={path} size={size} />
      </div>
    );
  }

  const why: Partial<Record<FileKind, string>> = {
    pdf: "PDF document.",
    step: "STEP CAD file: open it in FreeCAD, Fusion or any CAD program. The robot page shows its 3D model.",
    kicad: "This KiCad file is too large to draw here: open it in KiCad.",
  };
  return (
    <div className="flex flex-col items-start gap-3">
      <Notice>
        {why[kind] ??
          (textual || kind === "markdown" || kind === "code"
            ? "This file is too large to show here."
            : "This file cannot be shown here.")}{" "}
        You can download it.
      </Notice>
      {download}
    </div>
  );
}
