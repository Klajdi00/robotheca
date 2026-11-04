import type { Root, RootContent } from "mdast";

// Creators lay out READMEs with HTML: <p align="center"> around a logo and
// badges, <div align="center"> around a title. HTML is never rendered on
// Robotheca (markdown.tsx), and a Markdown reader takes a whole HTML block,
// the pictures in it included, as HTML: they were dropped, and the
// creator's centring lost (the owner, 2026-11-04: "respect the creator's
// alignment"). Before reading, the layout tags become Markdown: a centred
// container becomes two markers that remarkCenter turns into a centred box,
// a link becomes a Markdown link (checked like every link), a line break a
// line break. Code blocks and code spans are left as they are.

export const CENTER_START = "⁣robotheca-center-start⁣";
export const CENTER_END = "⁣robotheca-center-end⁣";

const CONTAINER = /<(\/?)(p|div|section|center|h[1-6])\b([^>]*)>/gi;
const CENTRED = /\balign\s*=\s*["']?(?:center|middle)["']?/i;
const LINK =
  /<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a\s*>/gi;
const BREAK = /<br\s*\/?>/gi;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const CODE_SPAN = /(`+)[\s\S]*?[^`]\1(?!`)/g;

/**
 * The layout tags of one stretch of prose, as GitHub's reading of them
 * goes: a closing tag closes up to its own opening tag; a <p> ends at a
 * blank line or at the next <p> even without </p> (Coconuts opens five and
 * closes none: without this, all of its README after them was centred);
 * what is still open ends with the stretch.
 */
function containers(prose: string): string {
  const stack: Array<{ tag: string; centre: boolean }> = [];
  const closeTop = () =>
    stack.pop()?.centre ? `\n\n${CENTER_END}\n\n` : "\n\n";
  const lines = prose.split("\n").map((line) => {
    const ended =
      line.trim() === "" && stack.at(-1)?.tag === "p" ? closeTop() : "";
    return (
      ended +
      line.replace(
        CONTAINER,
        (_, close: string, name: string, attrs: string) => {
          const tag = name.toLowerCase();
          if (close) {
            const at = stack.map((s) => s.tag).lastIndexOf(tag);
            if (at < 0) return "\n\n";
            let out = "";
            while (stack.length > at) out += closeTop();
            return out;
          }
          let out = tag === "p" && stack.at(-1)?.tag === "p" ? closeTop() : "";
          const centre = tag === "center" || CENTRED.test(attrs);
          stack.push({ tag, centre });
          out += centre ? `\n\n${CENTER_START}\n\n` : "\n\n";
          const level = /^h[1-6]$/.test(tag) ? Number(tag[1]) : 0;
          return level ? `${out}${"#".repeat(level)} ` : out;
        },
      )
    );
  });
  let tail = "";
  while (stack.length > 0) tail += closeTop();
  return lines.join("\n") + tail;
}

/** One stretch of prose (no code in it: outsideCode). */
function layout(prose: string): string {
  const linked = prose
    .replace(LINK, (_, href: string, inner: string) => {
      const text = inner.replace(/\s+/g, " ").trim();
      return text
        ? `[${text}](${href.replace(/[()\s]/g, encodeURIComponent)})`
        : "";
    })
    .replace(BREAK, "\n");
  return (
    containers(linked)
      // A heading whose text was on a later line (SO-101: "<h2>\n <p>Build
      // Your Own SO-101 Robot!</p>\n</h2>").
      .replace(/^(#{1,6}) *\n(?:[ \t]*\n)*[ \t]*(?=\S)/gm, "$1 ")
      // Lines that were inside HTML are often indented: four spaces would make
      // a picture or a link a code block.
      .replace(/^[ \t]+(?=!?\[)/gm, "")
  );
}

/** The README with its layout HTML as Markdown (see above). */
export function htmlLayoutToMarkdown(text: string): string {
  return outsideCode(text, layout);
}

/**
 * `change` applied to the prose only: fenced code blocks and code spans
 * stay exactly as the creator wrote them (an HTML example in a code block
 * is shown, never converted).
 */
export function outsideCode(
  text: string,
  change: (prose: string) => string,
): string {
  const out: string[] = [];
  let prose: string[] = [];
  let fence: string | null = null;
  const flush = () => {
    if (prose.length > 0) {
      const spans: string[] = [];
      const hidden = prose.join("\n").replace(CODE_SPAN, (span) => {
        spans.push(span);
        return `⁣code${spans.length - 1}⁣`;
      });
      out.push(
        change(hidden).replace(
          /⁣code(\d+)⁣/g,
          (_, i: string) => spans[Number(i)],
        ),
      );
    }
    prose = [];
  };
  for (const line of text.split("\n")) {
    const open = line.match(FENCE)?.[1];
    if (fence) {
      out.push(line);
      const trimmed = line.trim();
      if (
        trimmed.length >= fence.length &&
        trimmed === fence[0].repeat(trimmed.length)
      ) {
        fence = null;
      }
    } else if (open) {
      flush();
      fence = open;
      out.push(line);
    } else {
      prose.push(line);
    }
  }
  flush();
  return out.join("\n");
}

const isMarker = (node: RootContent, marker: string) =>
  node.type === "paragraph" &&
  node.children.length === 1 &&
  node.children[0].type === "text" &&
  node.children[0].value.trim() === marker;

/** Markers left where no box can be made (inside a list): removed. */
function dropMarkers(nodes: RootContent[]): RootContent[] {
  return nodes
    .filter((n) => !isMarker(n, CENTER_START) && !isMarker(n, CENTER_END))
    .map((n) =>
      "children" in n && Array.isArray(n.children)
        ? ({
            ...n,
            children: dropMarkers(n.children as RootContent[]),
          } as RootContent)
        : n,
    );
}

/** A remark plugin: what lies between the markers in a centred box. */
export function remarkCenter() {
  return (tree: Root) => {
    const out: RootContent[] = [];
    let box: RootContent[] | null = null;
    let depth = 0;
    const close = () => {
      if (box && box.length > 0) {
        out.push({
          type: "centred",
          data: { hName: "div", hProperties: { className: ["md-center"] } },
          children: box,
        } as unknown as RootContent);
      }
      box = null;
    };
    for (const node of tree.children) {
      if (isMarker(node, CENTER_START)) {
        if (depth++ === 0) box = [];
      } else if (isMarker(node, CENTER_END)) {
        if (depth > 0 && --depth === 0) close();
      } else {
        (box ?? out).push(node);
      }
    }
    close();
    tree.children = dropMarkers(out);
  };
}
