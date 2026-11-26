import { fromFolder, inFolder } from "./folder";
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
  /^((hardware|hw|software|sw|firmware|code|docs?|documentation|cad|mechanical|electronics|pcb)[-_.])?(LICEN[CS]E|COPYING)([-_.][A-Za-z0-9._-]*)?(\.(md|txt|rst))?$/i;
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

/**
 * The Markdown files that make the build guide. For a robot in a folder
 * of its repository (several robots in one, folder.ts): its folder is
 * read as its root, so its own README comes first, the repository's when
 * it has none; its documents are its folder's, then the ones its own file
 * names outside it. Null: the whole repository.
 */
export function guideFiles(
  tree: TreeEntry[],
  folder: string | null,
): GuideFiles {
  if (!folder) return pickGuide(tree);
  const inside = pickGuide(
    tree
      .filter(([path]) => inFolder(path, folder))
      .map(([path, size]): TreeEntry => [fromFolder(path, folder), size]),
  );
  const back = (path: string | null) => (path === null ? null : folder + path);
  const outside = pickGuide(tree.filter(([path]) => !inFolder(path, folder)));
  const own = inside.readme !== null || inside.englishReadme !== null;
  return {
    readme: own ? back(inside.readme) : outside.readme,
    englishReadme: own ? back(inside.englishReadme) : outside.englishReadme,
    docs: [...inside.docs.map((p) => folder + p), ...outside.docs].slice(
      0,
      MAX_GUIDE_DOCS,
    ),
  };
}

/**
 * Whether a guide document is the robot's main one (its README): at the
 * top of its folder when it has one there, else at the repository's root.
 */
export function mainGuide<T extends { path: string }>(
  documents: T[],
  folder: string | null,
): T | undefined {
  const top = (path: string) => !path.includes("/");
  return (
    (folder
      ? documents.find(
          (d) => inFolder(d.path, folder) && top(fromFolder(d.path, folder)),
        )
      : undefined) ?? documents.find((d) => top(d.path))
  );
}

function pickGuide(tree: TreeEntry[]): GuideFiles {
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

/**
 * A Markdown text cut into code and the rest: fenced code blocks (to the end
 * when a block is not closed) and code spans. Markdown shows no link inside
 * code.
 */
function splitCode(markdown: string): Array<{ code: boolean; text: string }> {
  const parts: Array<{ code: boolean; text: string }> = [];
  let prose = "";
  const flushProse = () => {
    let last = 0;
    for (const m of prose.matchAll(/(?<!`)(`+)(?!`)[^\n]*?[^`\n]\1(?!`)/g)) {
      if (m.index > last)
        parts.push({ code: false, text: prose.slice(last, m.index) });
      parts.push({ code: true, text: m[0] });
      last = m.index + m[0].length;
    }
    if (last < prose.length)
      parts.push({ code: false, text: prose.slice(last) });
    prose = "";
  };
  let fence: string | null = null;
  let block = "";
  for (const line of markdown.split(/(?<=\n)/)) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      block += line;
      if (
        marker &&
        marker[0] === fence[0] &&
        marker.length >= fence.length &&
        /^\s*(`+|~+)\s*$/.test(line)
      ) {
        parts.push({ code: true, text: block });
        fence = null;
        block = "";
      }
      continue;
    }
    if (marker) {
      flushProse();
      fence = marker;
      block = line;
      continue;
    }
    prose += line;
  }
  flushProse();
  if (block) parts.push({ code: true, text: block });
  return parts;
}

/** Web addresses as Markdown links them: only their ASCII characters count. */
const WEB_ADDRESS = /(?:\bhttps?:\/\/|\bwww\.)[!#$%&*+,\-./0-9:;=?@A-Z_a-z~]*/g;

/**
 * The address a run found by WEB_ADDRESS links to: without the punctuation
 * that ends a sentence; null when its host is not plain ASCII (the run
 * then stops right after "https://").
 */
function webAddress(run: string): string | null {
  const address = run.replace(/[.,:;!?*_~]+$/, "");
  return /^(?:https?:\/\/|www\.)[A-Za-z0-9-]/.test(address) ? address : null;
}

/** The same target written two ways (percent-encoded or not) compares equal. */
function sameTarget(target: string): string {
  try {
    return decodeURI(target);
  } catch {
    return target;
  }
}

/**
 * Every link, image and HTML src/href target in a Markdown text, and every
 * web address Markdown turns into a link; code is left out (never a link).
 */
export function linkTargets(markdown: string): Set<string> {
  const prose = splitCode(markdown)
    .filter((p) => !p.code)
    .map((p) => p.text)
    .join(" ");
  const targets = new Set<string>();
  const add = (target: string) => targets.add(sameTarget(target));
  for (const m of prose.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g))
    add(m[1]);
  for (const m of prose.matchAll(/^\s*\[[^\]]+\]:\s*<?(\S+?)>?(\s|$)/gm))
    add(m[1]);
  for (const m of prose.matchAll(
    /\b(?:src|href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>`]+))/gi,
  ))
    add(m[1] ?? m[2] ?? m[3]);
  for (const m of prose.matchAll(WEB_ADDRESS)) {
    // A host in other characters: the whole run, so that any change shows.
    add(webAddress(m[0]) ?? /^\S*/.exec(prose.slice(m.index))![0]);
  }
  return targets;
}

const placeholder = (i: number) => `⟦${i}⟧`;
const PLACEHOLDER = /⟦\d+⟧/;

/**
 * A guide's section ready for the model: what a translation must keep
 * exactly (code, HTML tags, link and image targets, web addresses) replaced
 * by placeholders ⟦0⟧, ⟦1⟧…, so the model cannot change it. The model's
 * answer goes back through restoreMarkdown.
 */
export function protectMarkdown(markdown: string): {
  text: string;
  parts: string[];
} {
  const parts: string[] = [];
  const keep = (kept: string) => {
    parts.push(kept);
    return placeholder(parts.length - 1);
  };
  let text = "";
  for (const part of splitCode(markdown)) {
    if (part.code) {
      // The line break after a code block stays visible to the model.
      const end = part.text.endsWith("\n") ? "\n" : "";
      text += keep(part.text.slice(0, part.text.length - end.length)) + end;
      continue;
    }
    text += part.text
      // Text that looks like a placeholder already.
      .replace(/⟦\d+⟧/g, keep)
      // HTML tags, and <https://…> links.
      .replace(/<\/?[A-Za-z][^<>\n]*>/g, keep)
      // Link and image targets (a <…> target is protected already).
      .replace(/(\]\()([^)\n]*)(\))/g, (_, open, target: string, close) =>
        target && !PLACEHOLDER.test(target)
          ? open + keep(target) + close
          : open + target + close,
      )
      // Reference definitions: [name]: target "title".
      .replace(
        /^(\s*\[[^\]\n]+\]:[ \t]*)(\S[^\n]*)$/gm,
        (_, start, target: string) =>
          start + (PLACEHOLDER.test(target) ? target : keep(target)),
      )
      .replace(WEB_ADDRESS, (run) => {
        const address = webAddress(run);
        return address ? keep(address) + run.slice(address.length) : run;
      });
  }
  // Numbered in reading order; placeholders side by side become one (the
  // model tends to merge them into "⟦0⟦1⟧").
  const ordered: string[] = [];
  text = text.replace(/(?:⟦\d+⟧)+/g, (run) => {
    ordered.push(
      run
        .slice(1, -1)
        .split("⟧⟦")
        .map((n) => parts[Number(n)])
        .join(""),
    );
    return placeholder(ordered.length - 1);
  });
  return { text, parts: ordered };
}

/**
 * The model's answer with the protected parts back in place; null when a
 * placeholder is missing, repeated or unknown.
 */
export function restoreMarkdown(text: string, parts: string[]): string | null {
  const seen = new Set<number>();
  let faithful = true;
  const restored = text.replace(/⟦(\d+)⟧/g, (found, n: string) => {
    const i = Number(n);
    if (i >= parts.length || seen.has(i)) {
      faithful = false;
      return found;
    }
    seen.add(i);
    return parts[i];
  });
  return faithful && seen.size === parts.length ? restored : null;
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
