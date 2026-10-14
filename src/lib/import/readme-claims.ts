// What a README says about itself (2026-10-15, for the batch's checks): its
// title, and the licenses its license lines name. README text is untrusted
// data: this only picks out names, so a person can compare them with the
// license files. A robot's license always comes from its license files,
// never from the README (lessons.md).

export interface ReadmeClaims {
  /** The first heading, as plain text (at most 200 characters). */
  title: string | null;
  /**
   * Licenses the README's license lines name, as short ids with the version
   * when it is stated: "MIT", "GPL-3.0", "CERN-OHL-S", "CC-BY-SA-4.0".
   */
  licenses: string[];
}

const MAX_TITLE = 200;
const MAX_LICENSE_LINES = 60;
const MAX_SECTION_LINES = 15;
const MAX_NAMES = 10;

/** Words that make a line, or a heading, about licenses. */
const LICENSE_WORDS =
  /licen[cs]|lizenz|licença|licenza|许可|授权|協議|协议|ライセンス|라이선스/i;
/** Lines about someone else's work: a library, a project it comes from. */
const NOT_OURS =
  /third[- ]?party|librar(?:y|ies)|dependenc|submodule|based on|derived from|fork(?:ed)? (?:of|from)|originally/i;
/** The documentation's own license: not the robot's hardware or software. */
const DOCS_ONLY =
  /\b(?:docs?|documentation|manuals?|guides?|wiki|tutorials?)\b/i;
const ROBOT_PARTS =
  /\b(?:hardware|software|code|firmware|project|repository|repo|designs?|robots?|cad|mechanical|electronics)\b/i;

const FENCE = /^\s{0,3}(```|~~~)/;
const ATX = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/;
const SETEXT = /^\s{0,3}(=+|-+)\s*$/;

/** A heading's words: no images, tags, link addresses or emphasis. */
function plain(text: string, withAlt = false): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, withAlt ? " $1 " : " ")
    .replace(/<img\b[^>]*?\balt\s*=\s*["']([^"']*)["'][^>]*>/gi, (_, alt) =>
      withAlt ? ` ${alt} ` : " ",
    )
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/(\*\*|__|\*|`)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const title = (text: string) =>
  (plain(text) || plain(text, true)).slice(0, MAX_TITLE) || null;

/** The README's lines outside code blocks, with comments taken out. */
function proseLines(text: string): string[] {
  const lines = text
    .replace(/<!--[\s\S]*?(-->|$)/g, "")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  const out: string[] = [];
  let fence: string | null = null;
  for (const line of lines) {
    const mark = line.match(FENCE)?.[1];
    if (mark) {
      fence = fence === null ? mark : fence === mark ? null : fence;
      continue;
    }
    if (fence === null) out.push(line);
  }
  return out;
}

/** The heading a line starts, if it does (`next` for underlined headings). */
function headingAt(lines: string[], i: number): string | null {
  const atx = lines[i].match(ATX);
  if (atx) return atx[1];
  const next = lines[i + 1];
  if (
    next !== undefined &&
    SETEXT.test(next) &&
    lines[i].trim() &&
    !/^\s*([-*+]|\d+\.)\s/.test(lines[i])
  ) {
    return lines[i].trim();
  }
  const h = lines[i].match(/<h[1-3]\b[^>]*>/i);
  if (h) {
    // An HTML heading may run over a few lines (a logo, then the name).
    const html = lines.slice(i, i + 10).join(" ");
    const end = html.search(/<\/h[1-3]>/i);
    return end >= 0 ? html.slice(html.search(/<h[1-3]\b/i), end) : null;
  }
  return null;
}

export function readmeClaims(text: string): ReadmeClaims {
  const lines = proseLines(text);
  let first: string | null = null;
  const named: string[] = [];
  let section = false;
  let sectionLines = 0;
  let scanned = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const heading = headingAt(lines, i);
    if (heading !== null) {
      if (first === null) first = title(heading);
      section = LICENSE_WORDS.test(plain(heading));
      sectionLines = 0;
    } else if (section && line.trim() && !SETEXT.test(line)) {
      sectionLines++;
    }
    const inSection = section && sectionLines <= MAX_SECTION_LINES;
    if (!inSection && !LICENSE_WORDS.test(line)) continue;
    if (++scanned > MAX_LICENSE_LINES) break;
    if (NOT_OURS.test(line)) continue;
    if (DOCS_ONLY.test(line) && !ROBOT_PARTS.test(line)) continue;
    for (const name of licensesNamed(line)) {
      if (!named.includes(name)) named.push(name);
    }
  }
  return { title: first, licenses: mostPrecise(named).slice(0, MAX_NAMES) };
}

const sep = "[\\s_-]*";
const ver = (n: string | undefined, fallback: string) =>
  n ? `${fallback}-${n.includes(".") ? n : `${n}.0`}` : fallback;

/**
 * The licenses a line of text names. Exact names only (never a guess from
 * other words); "MIT" and "ISC" in capitals, so German "mit" is not one.
 */
export function licensesNamed(line: string): string[] {
  const found: string[] = [];
  const add = (name: string) => {
    if (!found.includes(name)) found.push(name);
  };
  const all = (re: RegExp, f: (m: RegExpMatchArray) => string | null) => {
    for (const m of line.matchAll(re)) {
      const name = f(m);
      if (name) add(name);
    }
  };

  // Open hardware licenses.
  all(
    new RegExp(
      `cern${sep}ohl(?:${sep}([swp])(?![a-z]))?(?:${sep}v?(\\d(?:\\.\\d)?))?`,
      "gi",
    ),
    (m) => {
      const variant = m[1]?.toUpperCase();
      const v = m[2] === "2" ? "2.0" : m[2];
      if (variant)
        return v?.startsWith("2")
          ? `CERN-OHL-${variant}-2.0`
          : `CERN-OHL-${variant}`;
      return v ? `CERN-OHL-${v}` : "CERN-OHL";
    },
  );
  all(/cern open hardware licen[cs]e.{0,80}/gi, (m) => {
    const t = m[0].toLowerCase();
    const variant = /strongly/.test(t)
      ? "S"
      : /weakly/.test(t)
        ? "W"
        : /permissive/.test(t)
          ? "P"
          : null;
    const v = t.match(/v(?:ersion)?\.?\s*(\d(?:\.\d)?)/)?.[1];
    if (variant) return `CERN-OHL-${variant}-2.0`;
    return v === "1.2" || v === "1.1" ? `CERN-OHL-${v}` : "CERN-OHL";
  });
  if (/\btapr\b/i.test(line)) add("TAPR-OHL");
  if (/\bsolderpad\b/i.test(line)) add("SHL");

  // Creative Commons.
  if (/\bcc[\s_-]?(?:0|zero)\b|publicdomain\/zero/i.test(line)) add("CC0-1.0");
  all(
    /\bcc[\s_-]*by((?:[\s_-]+(?:nc|sa|nd)\b)*)(?:[\s_-]*v?(\d)\.(\d))?/gi,
    (m) => cc(m[1], m[2]),
  );
  all(
    /creativecommons\.org\/licenses\/(by(?:-nc)?(?:-sa|-nd)?)\/(\d)\.\d/gi,
    (m) => cc(m[1].slice(2), m[2]),
  );
  if (/creative\s+commons/i.test(line) && /attribution/i.test(line)) {
    const flags = [
      /non-?commercial/i.test(line) && "nc",
      /share-?\s?alike/i.test(line) && "sa",
      /no-?\s?deriv/i.test(line) && "nd",
    ]
      .filter(Boolean)
      .join("-");
    add(cc(flags, line.match(/\b([1-4])\.0\b/)?.[1]));
  }

  // GNU licenses: "lgpl" and "agpl" are not "gpl" (no letter before it).
  all(
    /(?<![a-z])agpl[\s_-]*v?(\d)?|affero general public licen[cs]e(?:[\s,]*(?:v|version)?\.?\s*(\d))?/gi,
    (m) => ver(m[1] ?? m[2], "AGPL"),
  );
  all(
    /(?<![a-z])lgpl[\s_-]*v?(\d(?:\.\d)?)?|(?:lesser|library) general public licen[cs]e(?:[\s,]*(?:v|version)?\.?\s*(\d(?:\.\d)?))?/gi,
    (m) => ver(m[1] ?? m[2], "LGPL"),
  );
  all(
    /(?<![a-z])gpl[\s_-]*v?(\d)?|(?<!(?:lesser|library|affero)\s+)(?:gnu\s+)?general public licen[cs]e(?:[\s,]*(?:v|version)?\.?\s*(\d))?/gi,
    (m) => ver(m[1] ?? m[2], "GPL"),
  );

  // Permissive licenses.
  all(
    /\bapache(?:[\s_-]+(?:software\s+)?licen[cs]e)?(?:[\s_,-]*(?:v|version)?\.?\s*(\d)(?:\.\d)?)?/gi,
    (m) => ver(m[1], "Apache"),
  );
  if (/\bMIT[\s_-]*0\b/.test(line)) add("MIT-0");
  if (/\bMIT\b(?![\s_-]*0\b)/.test(line) || /\bmit\s+licen[cs]e/i.test(line))
    add("MIT");
  all(
    /\bbsd[\s_-]*(\d)[\s_-]*clause|\b(\d)[\s_-]*clause[\s_-]*bsd/gi,
    (m) => `BSD-${m[1] ?? m[2]}-Clause`,
  );
  if (/\b(?:new|modified|revised)\s+bsd\b/i.test(line)) add("BSD-3-Clause");
  if (/\b(?:simplified|freebsd)\s+bsd\b|\bfreebsd\s+licen[cs]e/i.test(line))
    add("BSD-2-Clause");
  if (
    /\bbsd\b(?![\s_-]*\d)/i.test(line) &&
    !found.some((f) => f.startsWith("BSD-"))
  )
    add("BSD");
  all(
    /\bmpl[\s_-]*v?(\d)?(?:\.\d)?\b|mozilla public licen[cs]e(?:[\s,]*(?:v|version)?\.?\s*(\d))?/gi,
    (m) => ver(m[1] ?? m[2], "MPL"),
  );
  all(
    /\bepl[\s_-]*v?(\d)?(?:\.\d)?\b|eclipse public licen[cs]e(?:[\s,-]*(?:v|version)?\.?\s*(\d))?/gi,
    (m) => ver(m[1] ?? m[2], "EPL"),
  );
  if (/\bISC\b/.test(line)) add("ISC");
  if (/\bunlicen[cs]e\b/i.test(line)) add("Unlicense");
  if (/\bwtfpl\b/i.test(line)) add("WTFPL");
  if (/\bzlib\s+licen[cs]e/i.test(line)) add("Zlib");
  if (/boost\s+software\s+licen[cs]e/i.test(line)) add("BSL-1.0");
  return mostPrecise(found);
}

function cc(flags: string, version: string | undefined): string {
  const parts = flags
    .toUpperCase()
    .split(/[\s_-]+/)
    .filter((f) => ["NC", "SA", "ND"].includes(f));
  const order = ["NC", "SA", "ND"].filter((f) => parts.includes(f));
  return ["CC-BY", ...order, ...(version ? [`${version}.0`] : [])].join("-");
}

/** "Apache" is dropped when the same line also says "Apache-2.0". */
function mostPrecise(names: string[]): string[] {
  return names.filter((name) => {
    const a = nameParts(name);
    return !(
      a.version === null &&
      names.some((other) => {
        const b = nameParts(other);
        return (
          other !== name && b.version !== null && sameFamily(a.family, b.family)
        );
      })
    );
  });
}

interface NameParts {
  family: string;
  version: string | null;
}

/** "GPL-3.0-only" → GPL, 3; "CERN-OHL-S-2.0" → CERN-OHL-S, 2; "MIT" → MIT. */
function nameParts(id: string): NameParts {
  const base = id
    .trim()
    .replace(/\+$/, "")
    .replace(/-(only|or-later)$/i, "");
  const m = base.match(/^(.+?)-(\d+(?:\.\d+)*)$/);
  return m
    ? { family: m[1].toUpperCase(), version: m[2].replace(/(\.0)+$/, "") }
    : { family: base.toUpperCase(), version: null };
}

/** Names that leave a part out: "CERN-OHL" (any variant), "BSD" (any clauses). */
const ANY_OF: Record<string, RegExp> = {
  "CERN-OHL": /^CERN-OHL(-[SWP])?$/,
  BSD: /^BSD-\d-CLAUSE$/,
};

const sameFamily = (named: string, file: string) =>
  named === file || (ANY_OF[named]?.test(file) ?? false);

/** Whether a name from the README is this license (a version left out matches any). */
export function namesLicense(named: string, spdxId: string): boolean {
  const a = nameParts(named);
  const b = nameParts(spdxId);
  return (
    sameFamily(a.family, b.family) &&
    (a.version === null || b.version === null || a.version === b.version)
  );
}

/** The license ids in an SPDX expression ("MIT OR Apache-2.0" → both). */
export function expressionIds(expression: string): string[] {
  return expression
    .split(/\s+(?:AND|OR|WITH)\s+|[()]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Names the README gives that are none of the licenses in the files. */
export function readmeConflicts(named: string[], files: string[]): string[] {
  const ids = files.flatMap(expressionIds);
  return named.filter((n) => !ids.some((id) => namesLicense(n, id)));
}
