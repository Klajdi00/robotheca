// "Use it" (layouts step 4, docs/LAYOUTS_PLAN.md): the creator's own
// install commands and loading snippets, each copied word for word from a
// file of their repository at a pinned commit, with its lines. Robotheca
// never writes a command of its own (the lesson of 2026-11-06): a block is
// saved only when findInSource finds its code in that file. Nothing here
// reads the database: pages and tests import it.

export interface UseItSource {
  /** "owner/name" on GitHub. */
  repo: string;
  path: string;
  /** The full commit SHA the file was read at. */
  commit: string;
  /** The first and last line of the code in the file (1-based). */
  lines: [number, number];
}

export interface UseItBlock {
  /** The creator's own heading for it ("From PyPI"). */
  label: string;
  code: string;
  source: UseItSource;
  checkedBy: string;
  checkedAt: string;
}

export const USE_IT_MAX_BLOCKS = 8;
export const USE_IT_MAX_CODE = 4000;
export const USE_IT_MAX_LABEL = 80;

const SHA = /^[0-9a-f]{40}$/;
const REPO_PART = /^[A-Za-z0-9_.-]+$/;

/**
 * A file's address on GitHub at a pinned commit
 * ("https://github.com/o/r/blob/<40 hex>/docs/x.mdx", a "#L10-L12" end
 * allowed); null for a branch or tag (a commit keeps the words fixed).
 */
export function parseSourceUrl(
  url: string,
): { repo: string; commit: string; path: string } | null {
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || parsed.host !== "github.com") return null;
  const [owner, name, blob, commit, ...rest] = parsed.pathname
    .split("/")
    .filter(Boolean);
  if (
    !owner ||
    !name ||
    blob !== "blob" ||
    !commit ||
    !SHA.test(commit) ||
    rest.length === 0 ||
    !REPO_PART.test(owner) ||
    !REPO_PART.test(name) ||
    rest.some((p) => p === ".." || p === ".")
  ) {
    return null;
  }
  return {
    repo: `${owner}/${name}`,
    commit,
    path: rest.map(decodeURIComponent).join("/"),
  };
}

const lineEnds = (text: string) =>
  text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""));

/** Lines without the leading spaces they all share (an indented list). */
function dedent(lines: string[]): string[] {
  const indents = lines
    .filter((l) => l.length > 0)
    .map((l) => /^[ \t]*/.exec(l)![0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut));
}

/**
 * Where the code is in the file, word for word: the 1-based first and last
 * line, or null. Only spaces at line ends, blank lines around the code and
 * an indentation shared by all its lines (a list in the docs) may differ.
 * A one-line command may also be inline code in the creator's sentence
 * ("use `pip install gymnasium`", Gymnasium's README), backticks and all.
 */
export function findInSource(
  code: string,
  text: string,
): [number, number] | null {
  const wanted = lineEnds(code);
  while (wanted.length && !wanted[0]) wanted.shift();
  while (wanted.length && !wanted[wanted.length - 1]) wanted.pop();
  if (wanted.length === 0) return null;
  const want = dedent(wanted).join("\n");
  const lines = lineEnds(text);
  for (let i = 0; i + wanted.length <= lines.length; i++) {
    const window = lines.slice(i, i + wanted.length);
    if (dedent(window).join("\n") === want) return [i + 1, i + wanted.length];
  }
  if (wanted.length === 1 && !want.includes("`")) {
    const inline = `\`${want.trim()}\``;
    const at = lines.findIndex((l) => l.includes(inline));
    if (at >= 0) return [at + 1, at + 1];
  }
  return null;
}

/** The block's lines on GitHub, at its commit. */
export function sourceHref(source: UseItSource): string {
  const [a, b] = source.lines;
  const path = source.path.split("/").map(encodeURIComponent).join("/");
  return `https://github.com/${source.repo}/blob/${source.commit}/${path}#L${a}${b > a ? `-L${b}` : ""}`;
}

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v : null);

/** Stored blocks as the page reads them (anything malformed is left out). */
export function readUseIt(value: unknown): UseItBlock[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((b): UseItBlock[] => {
    if (typeof b !== "object" || b === null) return [];
    const v = b as Record<string, unknown>;
    const s = v.source as Record<string, unknown> | undefined;
    const label = text(v.label);
    const code = text(v.code);
    const lines = s?.lines;
    if (
      !label ||
      !code ||
      !s ||
      typeof s.repo !== "string" ||
      typeof s.path !== "string" ||
      typeof s.commit !== "string" ||
      !SHA.test(s.commit) ||
      !Array.isArray(lines) ||
      lines.length !== 2 ||
      !lines.every((n) => Number.isInteger(n) && n > 0)
    ) {
      return [];
    }
    return [
      {
        label,
        code,
        source: {
          repo: s.repo,
          path: s.path,
          commit: s.commit,
          lines: [lines[0], lines[1]],
        },
        checkedBy: text(v.checkedBy) ?? "",
        checkedAt: text(v.checkedAt) ?? "",
      },
    ];
  });
}
