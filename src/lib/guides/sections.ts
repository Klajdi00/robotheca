import path from "node:path";

// Step-by-step guides (docs/GUIDES_PLAN.md): the original sections a guide
// is written from. A section runs from its heading line to the next one
// named in the spec. Relative links become full links at the pinned commit
// (when the file is in the repository), so the steps can keep them as
// written. The parts table of a "partsTable" section is left out: the
// robot page shows it as "What to buy" (the first example garbled prices).

export const PARTS_TABLE_NOTE =
  '[A parts table is here: on the robot page it is the parts list, "What to buy".]';

export interface SectionText {
  heading: string;
  /** 1-based, both included. */
  firstLine: number;
  lastLine: number;
  text: string;
  unresolvedLinks: string[];
}

export class SectionError extends Error {}

const startsWith = (line: string, heading: string) =>
  line.trimEnd() === heading.trimEnd() ||
  line.startsWith(`${heading.trimEnd()} `);

/** A relative link of `file` in `repo` at `sha`, or null when no such file. */
export function resolveLink(
  target: string,
  { repo, sha, file }: { repo: string; sha: string; file: string },
  paths: ReadonlySet<string>,
  image = false,
): string | null {
  const [written, anchor = ""] = target.split("#", 2);
  if (!written) return null;
  // "3d%20print/x.png" names the folder "3d print" (SO-ARM-102, 2026-10-31).
  let bare = written;
  try {
    bare = decodeURIComponent(written);
  } catch {
    // A stray "%": read as written.
  }
  const joined = path.posix.normalize(
    path.posix.join(path.posix.dirname(file), bare),
  );
  if (joined.startsWith("..")) return null;
  const found = [joined, `${joined}.md`, `${joined}.mdx`].find((p) =>
    paths.has(p),
  );
  const hash = anchor ? `#${anchor}` : "";
  // A path with spaces ("docs/Print Wheel.md") stays one address.
  const encoded = (p: string) => p.split("/").map(encodeURIComponent).join("/");
  if (!found) {
    // A folder: the tree lists files only.
    const folder = joined.replace(/\/$/, "");
    if (!image && [...paths].some((p) => p.startsWith(`${folder}/`)))
      return `https://github.com/${repo}/tree/${sha}/${encoded(folder)}${hash}`;
    return null;
  }
  return image
    ? `https://raw.githubusercontent.com/${repo}/${sha}/${encoded(found)}`
    : `https://github.com/${repo}/blob/${sha}/${encoded(found)}${hash}`;
}

const RELATIVE = (t: string) => !/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(t);

/** Every relative link and picture of `text` made full; the ones not found are listed. */
export function resolveLinks(
  text: string,
  where: { repo: string; sha: string; file: string },
  paths: ReadonlySet<string>,
): { text: string; unresolved: string[] } {
  const unresolved: string[] = [];
  const swap = (target: string, image: boolean) => {
    if (!RELATIVE(target)) return target;
    const full = resolveLink(target, where, paths, image);
    if (!full) unresolved.push(target);
    return full ?? target;
  };
  const out = text
    // ![alt](target) and [text](target)
    .replace(
      /(!?)\[([^\]]*)\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g,
      (_m, bang: string, label: string, target: string, title: string) =>
        `${bang}[${label}](${swap(target, bang === "!")}${title})`,
    )
    // src="…" and href="…" of HTML in Markdown
    .replace(
      /\b(src|href)=(["'])([^"']+)\2/g,
      (_m, attr: string, q: string, target: string) =>
        `${attr}=${q}${swap(target, attr === "src")}${q}`,
    );
  return { text: out, unresolved: [...new Set(unresolved)] };
}

/** The section of `lines` from the heading `from` to `to` (not included). */
export function cutSection(
  lines: string[],
  from: string,
  to: string | null,
  partsTable = false,
): Omit<SectionText, "unresolvedLinks"> {
  const start = lines.findIndex((l) => startsWith(l, from));
  if (start < 0) throw new SectionError(`Heading not found: ${from}`);
  let end = to
    ? lines.findIndex((l, i) => i > start && startsWith(l, to))
    : lines.length;
  if (end < 0) throw new SectionError(`Heading not found: ${to}`);
  while (end > start + 1 && lines[end - 1].trim() === "") end--;
  const isTable = (l: string) => partsTable && l.trimStart().startsWith("|");
  const kept: string[] = [];
  for (const line of lines.slice(start, end)) {
    if (!isTable(line)) kept.push(line);
    else if (kept.at(-1) !== PARTS_TABLE_NOTE) kept.push(PARTS_TABLE_NOTE);
  }
  return {
    heading: lines[start].replace(/^#+\s*/, "").trim(),
    firstLine: start + 1,
    lastLine: end,
    text: kept.join("\n"),
  };
}
