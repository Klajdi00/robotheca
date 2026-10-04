// Tolerant SPDX license expression parser (SPDX spec, annex D).
// Accepts any capitalisation of ids and operators, deprecated ids, `+`,
// LicenseRef-*/DocumentRef-*, and returns null on any syntax error.
// License data: spdx-data.json, a pinned copy of the official SPDX list
// (refresh with `npm run spdx:update -- vX.Y.Z`).

import data from "./spdx-data.json";

export type SpdxNode =
  | {
      type: "license";
      /** As written in the source. */
      written: string;
      /** Canonical SPDX id, modernised (GPL-3.0 → GPL-3.0-only); null if unrecognised. */
      id: string | null;
      /** Custom LicenseRef-* / DocumentRef-*:LicenseRef-* reference. */
      ref: boolean;
      deprecated: boolean;
      /** Exception after WITH: canonical id, or null if unrecognised. */
      exception?: { written: string; id: string | null };
    }
  | { type: "and" | "or"; children: SpdxNode[] };

/** Longest expression we try to read; real ones are far shorter. */
export const MAX_EXPRESSION_LENGTH = 500;

/** Version of the SPDX license list in use. */
export const SPDX_LIST_VERSION = data.version;

export interface ListedLicense {
  id: string;
  osiApproved: boolean;
  fsfLibre: boolean;
  deprecated: boolean;
}

const licenses = new Map<string, ListedLicense>(
  Object.entries(data.licenses as Record<string, string>).map(([id, flags]) => [
    id.toLowerCase(),
    {
      id,
      osiApproved: flags.includes("o"),
      fsfLibre: flags.includes("f"),
      deprecated: flags.includes("d"),
    },
  ]),
);

const exceptions = new Map(
  Object.keys(data.exceptions).map((id) => [id.toLowerCase(), id]),
);

/** The SPDX list entry for an id (any capitalisation, without `+`). */
export function lookupLicense(id: string): ListedLicense | undefined {
  return licenses.get(id.toLowerCase());
}

export function lookupException(written: string): string | null {
  return exceptions.get(written.toLowerCase()) ?? null;
}

const LICENSE_REF =
  /^(?:DocumentRef-[A-Za-z0-9.-]+:)?LicenseRef-[A-Za-z0-9.-]+$/i;

// Deprecated GNU ids → current form (SPDX 3.0 renamed them).
const GNU_ONLY = new Set([
  "GPL-1.0",
  "GPL-2.0",
  "GPL-3.0",
  "LGPL-2.0",
  "LGPL-2.1",
  "LGPL-3.0",
  "AGPL-1.0",
  "AGPL-3.0",
]);

const GNU_WITH_EXCEPTION: Record<string, [string, string]> = {
  "GPL-2.0-with-GCC-exception": ["GPL-2.0-only", "GCC-exception-2.0"],
  "GPL-2.0-with-autoconf-exception": ["GPL-2.0-only", "Autoconf-exception-2.0"],
  "GPL-2.0-with-bison-exception": ["GPL-2.0-only", "Bison-exception-2.2"],
  "GPL-2.0-with-classpath-exception": [
    "GPL-2.0-only",
    "Classpath-exception-2.0",
  ],
  "GPL-2.0-with-font-exception": ["GPL-2.0-only", "Font-exception-2.0"],
  "GPL-3.0-with-GCC-exception": ["GPL-3.0-only", "GCC-exception-3.1"],
  "GPL-3.0-with-autoconf-exception": ["GPL-3.0-only", "Autoconf-exception-3.0"],
};

/** Resolve one license id (may end with `+`). */
function license(written: string): Extract<SpdxNode, { type: "license" }> {
  if (LICENSE_REF.test(written)) {
    const id = written
      .replace(/^documentref-/i, "DocumentRef-")
      .replace(/licenseref-/i, "LicenseRef-");
    return { type: "license", written, id, ref: true, deprecated: false };
  }

  const lower = written.toLowerCase();
  const orLater = lower.endsWith("+");
  const base = orLater ? lower.slice(0, -1) : lower;

  const listed = licenses.get(base);
  if (listed && !listed.deprecated) {
    return {
      type: "license",
      written,
      id: orLater ? `${listed.id}+` : listed.id,
      ref: false,
      deprecated: false,
    };
  }

  if (listed) {
    const oldId = listed.id;
    let id = orLater ? `${oldId}+` : oldId;
    let exception: { written: string; id: string | null } | undefined;
    if (GNU_ONLY.has(oldId)) id = `${oldId}-${orLater ? "or-later" : "only"}`;
    const withException = GNU_WITH_EXCEPTION[oldId];
    if (withException && !orLater) {
      id = withException[0];
      exception = { written: withException[1], id: withException[1] };
    }
    return {
      type: "license",
      written,
      id,
      ref: false,
      deprecated: true,
      exception,
    };
  }

  return { type: "license", written, id: null, ref: false, deprecated: false };
}

const TOKEN = /\(|\)|[^\s()]+/g;

/**
 * Parse an SPDX expression. Precedence: WITH > AND > OR.
 * Returns null when the expression is empty, too long or malformed.
 */
export function parseSpdx(expression: string): SpdxNode | null {
  if (expression.length > MAX_EXPRESSION_LENGTH) return null;
  const tokens = expression.match(TOKEN) ?? [];
  if (tokens.length === 0) return null;

  let pos = 0;
  const peek = () => tokens[pos];
  const isOp = (token: string | undefined, op: string) =>
    token !== undefined && token.toUpperCase() === op;
  const isWord = (token: string | undefined): token is string =>
    token !== undefined &&
    token !== "(" &&
    token !== ")" &&
    !["AND", "OR", "WITH"].includes(token.toUpperCase());

  function parseOr(): SpdxNode | null {
    const children = [parseAnd()];
    while (isOp(peek(), "OR")) {
      pos++;
      children.push(parseAnd());
    }
    if (children.some((child) => child === null)) return null;
    return children.length === 1
      ? children[0]
      : { type: "or", children: children as SpdxNode[] };
  }

  function parseAnd(): SpdxNode | null {
    const children = [parseTerm()];
    while (isOp(peek(), "AND")) {
      pos++;
      children.push(parseTerm());
    }
    if (children.some((child) => child === null)) return null;
    return children.length === 1
      ? children[0]
      : { type: "and", children: children as SpdxNode[] };
  }

  function parseTerm(): SpdxNode | null {
    const token = peek();
    if (token === "(") {
      pos++;
      const inner = parseOr();
      if (peek() !== ")") return null;
      pos++;
      return inner;
    }
    if (!isWord(token)) return null;
    pos++;
    const node = license(token);
    if (isOp(peek(), "WITH")) {
      pos++;
      const exception = peek();
      // A deprecated "GPL-2.0-with-…-exception" id already carries one.
      if (!isWord(exception) || node.ref || node.exception) return null;
      pos++;
      node.exception = { written: exception, id: lookupException(exception) };
    }
    return node;
  }

  const tree = parseOr();
  return tree && pos === tokens.length ? tree : null;
}

/** Canonical text for a parsed expression, with only the parentheses needed. */
export function formatSpdx(node: SpdxNode, parent?: "and" | "or"): string {
  if (node.type === "license") {
    const id = node.id ?? node.written;
    const exception = node.exception
      ? ` WITH ${node.exception.id ?? node.exception.written}`
      : "";
    return id + exception;
  }
  const text = node.children
    .map((child) => formatSpdx(child, node.type))
    .join(node.type === "and" ? " AND " : " OR ");
  return parent === "and" && node.type === "or" ? `(${text})` : text;
}
