import type { TreeEntry } from "./repo-files";

// The build guide in English (Phase 7): which Markdown files of a repository
// make its guide, which language they are written in, and how a translation
// is cut into pieces and checked. The files are untrusted data.

/** A guide file larger than this is left out (it is not a guide). */
export const MAX_GUIDE_FILE_BYTES = 200 * 1024;
/** Guide files besides the README. */
export const MAX_GUIDE_DOCS = 6;
/** Characters of original text translated per robot, at most. */
export const MAX_TRANSLATED_CHARS = 60_000;
/** One request to the model: about 4,000 tokens of Chinese. */
export const MAX_CHUNK_CHARS = 5_000;

const MARKDOWN = /\.(md|markdown)$/i;
const README = /^readme([._-][a-z]{2}([._-][a-z]{2,4})?)?\.(md|markdown)$/i;
/** "README_EN.md", "README.en.md", "enREADME.md", "EN_README.md". */
const ENGLISH_README =
  /^(readme[._-](en|eng|english)([._-][a-z]{2})?|en[._-]?readme)\.(md|markdown)$/i;
/** Words in a guide's file name (or its folder's, for a README). */
const GUIDE_NAME =
  /assembl|build[-_ ]?(guide|instruction)|building|guide|tutorial|instruction|getting[-_ ]?started|wiring|install|manual|print|组装|装配|教程|说明|安装|接线|使用|手册|入门|指南|制作|打印/i;
const NOT_A_GUIDE =
  /(^|\/)(node_modules|vendor|third[-_]?party|3rdparty|external|deps|lib|libs|libraries|\.github)\//i;
const LICENSE_FILE =
  /^(LICEN[CS]E|COPYING)([-_.][A-Za-z0-9._-]*)?(\.(md|txt|rst))?$/i;
const INDEX_NAME =
  /^(readme|index)([._-][a-z]{2}([._-][a-z]{2,4})?)?\.(md|markdown)$/i;

/**
 * Folders three or more levels down with a license file of their own: other
 * projects kept in the repository (a build system, a library), not the
 * robot's guide. Higher up, a licensed folder is one of the robot's own
 * modules ("modules/firmware/").
 */
function otherProjects(tree: TreeEntry[]): string[] {
  return tree
    .map(([path]) => path.split("/"))
    .filter((parts) => parts.length > 3 && LICENSE_FILE.test(parts.at(-1)!))
    .map((parts) => `${parts.slice(0, -1).join("/")}/`);
}

/**
 * How a Markdown file serves the guide: 0 a document named like a guide
 * ("assembly.md", "组装教程.md", "wiring/README.md"), 1 the README of one of
 * the robot's own parts ("firmware/README.md", up to three folders deep),
 * null otherwise.
 */
function guideTier(path: string): 0 | 1 | null {
  const parts = path.split("/");
  const name = parts.at(-1)!;
  if (INDEX_NAME.test(name)) {
    if (GUIDE_NAME.test(parts.at(-2) ?? "")) return 0;
    return parts.length <= 3 ? 1 : null;
  }
  return GUIDE_NAME.test(name.replace(MARKDOWN, "")) ? 0 : null;
}

const ENGLISH_INDEX =
  /^(readme|index)[._-](en|eng|english)([._-][a-z]{2})?.(md|markdown)$/i;

/** One README per folder: the English one, else the plain one. */
function oneReadmePerFolder(paths: string[]): string[] {
  const byFolder = new Map<string, string[]>();
  for (const path of paths) {
    const name = path.split("/").at(-1)!;
    if (!INDEX_NAME.test(name)) continue;
    const folder = path.slice(0, path.length - name.length);
    byFolder.set(folder, [...(byFolder.get(folder) ?? []), path]);
  }
  const keep = new Set(
    paths.filter((p) => !INDEX_NAME.test(p.split("/").at(-1)!)),
  );
  for (const group of byFolder.values()) {
    const name = (p: string) => p.split("/").at(-1)!;
    keep.add(
      group.find((p) => ENGLISH_INDEX.test(name(p))) ??
        group.find((p) => /^(readme|index).(md|markdown)$/i.test(name(p))) ??
        group[0],
    );
  }
  return paths.filter((p) => keep.has(p));
}

export interface GuideFiles {
  /** The root README, as GitHub shows it on the repository's page. */
  readme: string | null;
  /** An English README beside it ("README_EN.md"), when there is one. */
  englishReadme: string | null;
  /**
   * Build, assembly and wiring documents, then the READMEs of the robot's
   * parts (firmware, software), shortest paths first.
   */
  docs: string[];
}

/** The Markdown files that make the build guide. */
export function guideFiles(tree: TreeEntry[]): GuideFiles {
  const markdown = tree.filter(
    ([path, size]) =>
      MARKDOWN.test(path) && size > 0 && size <= MAX_GUIDE_FILE_BYTES,
  );
  const root = markdown
    .map(([path]) => path)
    .filter(
      (path) =>
        !path.includes("/") && (README.test(path) || ENGLISH_README.test(path)),
    );
  // GitHub's choice: README.md first, then the other spellings.
  const readme =
    root.find((p) => /^readme\.md$/i.test(p)) ??
    root.find((p) => /^readme\.markdown$/i.test(p)) ??
    root.find((p) => !ENGLISH_README.test(p)) ??
    null;
  const englishReadme = root.find((p) => ENGLISH_README.test(p)) ?? null;

  const others = otherProjects(tree);
  const candidates = markdown
    .map(([path]) => path)
    .filter(
      (path) =>
        // At the root, guides by name ("Assembly.md"); READMEs are above.
        (path.includes("/") || !INDEX_NAME.test(path)) &&
        !root.includes(path) &&
        !NOT_A_GUIDE.test(path) &&
        !others.some((folder) => path.startsWith(folder)) &&
        guideTier(path) !== null,
    );
  const docs = oneReadmePerFolder(candidates)
    .sort(
      (a, b) =>
        guideTier(a)! - guideTier(b)! ||
        a.split("/").length - b.split("/").length ||
        a.localeCompare(b, "en"),
    )
    .slice(0, MAX_GUIDE_DOCS);
  return { readme, englishReadme, docs };
}

export type SourceLanguage = "zh" | "ja" | "ko";

export const LANGUAGE_NAMES: Record<SourceLanguage, string> = {
  zh: "Chinese",
  ja: "Japanese",
  ko: "Korean",
};

/** Text that is not written in English: its language; null for English. */
export function guideLanguage(text: string): SourceLanguage | null {
  const prose = text
    .replace(/```[\s\S]*?(```|$)/g, " ")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/https?:\/\/\S+/g, " ");
  const han = prose.match(/\p{Script=Han}/gu)?.length ?? 0;
  const kana =
    prose.match(/[\p{Script=Hiragana}\p{Script=Katakana}]/gu)?.length ?? 0;
  const hangul = prose.match(/\p{Script=Hangul}/gu)?.length ?? 0;
  // A Latin word is worth about as much as one CJK character.
  const latinWords = prose.match(/\p{Script=Latin}{2,}/gu)?.length ?? 0;
  const cjk = han + kana + hangul;
  if (cjk < 20 || cjk < latinWords * 0.25) return null;
  if (hangul > (han + kana) / 2) return "ko";
  if (kana > cjk * 0.05) return "ja";
  return "zh";
}

/** What GitHub shows of a Markdown file: HTML comments are hidden there. */
export const visibleMarkdown = (text: string) =>
  text.replace(/<!--[\s\S]*?(-->|$)/g, "");

/**
 * The text cut into sections for translation: one per heading (each is
 * translated and checked on its own, so one refused answer leaves only its
 * section in the original); a section longer than `max` characters is cut
 * further at blank lines, never inside a code block (unless one block alone
 * is too long: then between its lines). Joined with "\n", the sections give
 * the text back, except where a single line was longer than `max`.
 */
export function splitMarkdown(text: string, max = MAX_CHUNK_CHARS): string[] {
  // Blocks: runs of lines, a fenced code block being one block.
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Array<{ text: string; heading: boolean }> = [];
  let fence: string | null = null;
  let current: string[] = [];
  const flush = () => {
    if (current.length) {
      blocks.push({
        text: current.join("\n"),
        heading: /^#{1,6}\s/.test(current[0]),
      });
    }
    current = [];
  };
  for (const line of lines) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      current.push(line);
      if (marker && marker[0] === fence[0] && marker.length >= fence.length) {
        fence = null;
      }
      continue;
    }
    if (marker) {
      fence = marker;
      current.push(line);
      continue;
    }
    if (/^#{1,6}\s/.test(line)) {
      flush();
      current.push(line);
    } else if (line.trim() === "") {
      current.push(line);
      flush();
    } else {
      current.push(line);
    }
  }
  flush();

  const pieces: string[] = [];
  let piece: string | null = null;
  for (const block of blocks.flatMap((b) => cutBlock(b, max))) {
    if (piece === null) {
      piece = block.text;
      continue;
    }
    const joined: string = `${piece}\n${block.text}`;
    // Every heading starts a new section.
    if (joined.length > max || block.heading) {
      pieces.push(piece);
      piece = block.text;
    } else {
      piece = joined;
    }
  }
  pieces.push(piece ?? "");
  return pieces;
}

/** A block longer than `max`, cut between lines (a longer line, anywhere). */
function cutBlock(
  block: { text: string; heading: boolean },
  max: number,
): Array<{ text: string; heading: boolean }> {
  if (block.text.length <= max) return [block];
  const parts: string[] = [];
  let part: string | null = null;
  for (const line of block.text.split("\n")) {
    for (let i = 0; i < Math.max(line.length, 1); i += max) {
      const bit = line.slice(i, i + max);
      if (part !== null && part.length + 1 + bit.length <= max) {
        part = `${part}\n${bit}`;
      } else {
        if (part !== null) parts.push(part);
        part = bit;
      }
    }
  }
  if (part !== null) parts.push(part);
  return parts.map((text, i) => ({ text, heading: i === 0 && block.heading }));
}

/** Every link, image and HTML src/href target in a Markdown text. */
export function linkTargets(markdown: string): Set<string> {
  const targets = new Set<string>();
  for (const m of markdown.matchAll(
    /\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g,
  ))
    targets.add(m[1]);
  for (const m of markdown.matchAll(/^\s*\[[^\]]+\]:\s*<?(\S+?)>?(\s|$)/gm))
    targets.add(m[1]);
  for (const m of markdown.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi))
    targets.add(m[1]);
  for (const m of markdown.matchAll(/<(https?:\/\/[^>\s]+)>/g))
    targets.add(m[1]);
  for (const m of markdown.matchAll(/(?<![("'<=])\bhttps?:\/\/[^\s)<>"'\]]+/g))
    targets.add(m[0]);
  return targets;
}

export type TranslationProblem = "empty" | "too_long" | "new_links";

/**
 * Whether a translated piece can be shown: not empty, not much longer than
 * the original, and pointing nowhere the original does not (a translation
 * never adds links: the text is untrusted, and so is the model's answer).
 */
export function checkTranslation(
  original: string,
  translated: string,
): TranslationProblem | null {
  if (!translated.trim()) return original.trim() ? "empty" : null;
  if (translated.length > original.length * 4 + 200) return "too_long";
  const allowed = linkTargets(original);
  for (const target of linkTargets(translated)) {
    if (!allowed.has(target)) return "new_links";
  }
  return null;
}

/** A text file's bytes as text: UTF-8, else GB18030 (common in China). */
export function decodeRepoText(bytes: Uint8Array): string {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    try {
      text = new TextDecoder("gb18030", { fatal: true }).decode(bytes);
    } catch {
      text = new TextDecoder("utf-8").decode(bytes);
    }
  }
  return text.replace(/^﻿/, "");
}
