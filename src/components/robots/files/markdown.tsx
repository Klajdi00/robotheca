"use client";

import Link from "next/link";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { resolveRepoPath } from "@/lib/robots/repo-files";
import { GitHubImg } from "./github-img";
import { htmlLayoutToMarkdown, outsideCode, remarkCenter } from "./html-layout";

// A Markdown document from a robot's repository (README, guides), shown on
// Robotheca. Raw HTML in it is not rendered (react-markdown leaves it out),
// so nothing in a repository can run on our pages. Relative links open the
// file in the project browser; relative images come from GitHub at the
// pinned commit; images from other sites are not loaded (the visitor's
// address would go to them): they become links.

export interface MarkdownContext {
  /** The document's path in the repository. */
  path: string;
  /** https://raw.githubusercontent.com/owner/repo/sha */
  rawBase: string;
  /** /robots/<slug>/files */
  filesBase: string;
  /** Pictures straight from GitHub (the license keeps them there). */
  direct?: boolean;
  /**
   * Where every link leaving Robotheca goes instead (a Thingiverse design's
   * page, the owner, 2026-11-05).
   */
  outside?: string | null;
  /**
   * filesBase is the repository on GitHub at the commit (a software
   * entry's README, layouts step 5): links to its files open there, in a
   * new tab, like every other link leaving Robotheca.
   */
  filesOnGitHub?: boolean;
}

const encodePath = (p: string) =>
  p.split("/").map(encodeURIComponent).join("/");

type Level = 1 | 2 | 3 | 4 | 5 | 6;

export function RepoMarkdown({
  text,
  context,
  headingOffset = 0,
}: {
  text: string;
  context: MarkdownContext;
  /** Levels added to the document's headings, to sit under the page's own. */
  headingOffset?: number;
}) {
  const h = (level: Level, children: React.ReactNode) => (
    <MdHeading level={level} offset={headingOffset}>
      {children}
    </MdHeading>
  );
  return (
    <div className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkCenter]}
        skipHtml
        urlTransform={defaultUrlTransform}
        components={{
          h1: ({ children }) => h(1, children),
          h2: ({ children }) => h(2, children),
          h3: ({ children }) => h(3, children),
          h4: ({ children }) => h(4, children),
          h5: ({ children }) => h(5, children),
          h6: ({ children }) => h(6, children),
          a({ href = "", children }) {
            if (href.startsWith("#")) return <a href={href}>{children}</a>;
            // A video attached in GitHub's editor, written as its bare
            // address (GitHub plays it there; nothing plays here).
            if (
              /^https:\/\/github\.com\/user-attachments\/assets\//.test(href) &&
              textOf(children).trim() === href
            )
              return <VideoLink href={context.outside ?? href} />;
            const inside = resolveRepoPath(context.path, href);
            if (inside !== null && !context.filesOnGitHub) {
              return (
                <Link
                  href={`${context.filesBase}/${encodePath(inside)}`}
                  rel="nofollow"
                >
                  {children}
                </Link>
              );
            }
            const target =
              inside !== null
                ? `${context.filesBase}/${encodePath(inside)}`
                : href;
            // A link written as its full address shows only its site.
            const short = shortLinkText(textOf(children));
            return (
              <a
                href={context.outside ?? target}
                target="_blank"
                rel="noopener noreferrer nofollow"
                {...(short && { title: href })}
              >
                {short ? (
                  <>
                    <span aria-hidden="true">{short}</span>
                    <span className="sr-only">{href}</span>
                  </>
                ) : (
                  children
                )}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            );
          },
          // Tables scroll sideways on a phone instead of squeezing their
          // columns to one letter (the owner, 2026-10-23); the box can be
          // scrolled with the keyboard.
          table({ children }) {
            return (
              <div
                className="md-table"
                role="group"
                aria-label="Table, scrolls sideways"
                tabIndex={0}
              >
                <table>{children}</table>
              </div>
            );
          },
          img({ src = "", alt = "" }) {
            const source = typeof src === "string" ? src : "";
            // A video cannot play here: a link to GitHub, which plays it.
            if (alt === VIDEO_MARK || VIDEO_FILE.test(source.split("?")[0])) {
              const href = videoOnGitHub(source, context);
              return href ? <VideoLink href={context.outside ?? href} /> : null;
            }
            const inside = resolveRepoPath(context.path, source);
            // A picture without alt text still says what it is.
            const named = (path: string) =>
              alt.trim() || `Picture: ${path.split("/").pop() ?? path}`;
            if (inside !== null && !/\.svg$/i.test(inside)) {
              return (
                <GitHubImg
                  src={`${context.rawBase}/${encodePath(inside)}`}
                  alt={named(inside)}
                  direct={context.direct}
                />
              );
            }
            const fromGitHub = githubImage(source);
            if (fromGitHub)
              return (
                <GitHubImg
                  src={fromGitHub}
                  alt={named(fromGitHub)}
                  direct={context.direct}
                />
              );
            // Star counts and other badges say nothing about the robot.
            if (isBadge(source, alt)) return null;
            return source ? (
              <a
                href={context.outside ?? source}
                target="_blank"
                rel="noopener noreferrer nofollow"
              >
                {alt ? `Image: ${alt}` : "Image"}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null;
          },
        }}
      >
        {htmlLayoutToMarkdown(htmlImagesToMarkdown(text))}
      </ReactMarkdown>
    </div>
  );
}

/** A heading of the document, moved under the page's own headings. */
function MdHeading({
  level,
  offset,
  children,
}: {
  level: Level;
  offset: number;
  children: React.ReactNode;
}) {
  const Tag = `h${Math.min(level + offset, 6)}` as "h1";
  return <Tag className={`md-h${level}`}>{children}</Tag>;
}

/** The plain text of a link's children. */
function textOf(children: React.ReactNode): string {
  if (typeof children === "string" || typeof children === "number")
    return String(children);
  if (Array.isArray(children)) return children.map(textOf).join("");
  return "";
}

/**
 * A link whose text is a full web address shows its site instead
 * ("amazon.fr"), or "link" when the address cannot be read; null when the
 * text is not an address (the creator's words stay).
 */
export function shortLinkText(text: string): string | null {
  const t = text.trim();
  if (!/^(https?:\/\/|www\.)\S+$/i.test(t)) return null;
  try {
    const host = new URL(/^www\./i.test(t) ? `https://${t}` : t).hostname;
    return host.replace(/^www\./i, "") || "link";
  } catch {
    return "link";
  }
}

const BADGE_HOSTS =
  /(^|\.)(shields\.io|badgen\.net|badge\.fury\.io|hits\.dwyl\.com|komarev\.com|visitor-badge\.[a-z.]+|starchart\.cc|api\.star-history\.com|github-readme-stats[a-z0-9-]*\.vercel\.app)$/i;

/** A badge (stars, license, views…) from a badge service. */
export function isBadge(url: string, alt: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  return (
    BADGE_HOSTS.test(parsed.hostname) ||
    // GitHub Actions status ("…/workflows/build.yml/badge.svg").
    /\/badge\.svg$/i.test(parsed.pathname) ||
    /\bbadge\b|\bstar[- ]?history\b/i.test(alt)
  );
}

/**
 * READMEs often place pictures with HTML (`<img src="docs/a.png" width=500>`).
 * HTML is never rendered here, so those become Markdown images first; the
 * rest of the HTML is dropped (skipHtml). Not inside code: an HTML example
 * there is shown as written (2026-11-04).
 */
export function htmlImagesToMarkdown(text: string): string {
  const image = (alt: string, src: string) =>
    `![${alt.replace(/[[\]]/g, "")}](${src.replace(/[()\s]/g, encodeURIComponent)})`;
  return outsideCode(text, (prose) =>
    prose
      // A <video> (raw HTML, never rendered here) becomes a marked image:
      // its own source, or its first <source>'s (the owner, 2026-11-06).
      .replace(/<video\b[^>]*>(?:[\s\S]*?<\/video>)?/gi, (tag) => {
        const src = tag.match(/\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
        return src ? `\n\n${image(VIDEO_MARK, src)}\n\n` : "";
      })
      .replace(/<img\b[^>]*>/gi, (tag) => {
        const src = tag.match(/\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
        if (!src) return "";
        const alt = tag.match(/\salt\s*=\s*["']([^"']*)["']/i)?.[1] ?? "";
        return image(alt, src);
      }),
  );
}

/** The alt text marking a README's video (htmlImagesToMarkdown). */
const VIDEO_MARK = "robotheca-video";
const VIDEO_FILE = /\.(mp4|m4v|mov|webm|ogv)$/i;

/** A video kept on GitHub: GitHub's own page for it, which plays it. */
export function videoOnGitHub(
  source: string,
  context: Pick<MarkdownContext, "path" | "rawBase">,
): string | null {
  const inside = resolveRepoPath(context.path, source);
  if (inside !== null) {
    const repo = context.rawBase.match(
      /^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)$/,
    );
    return repo
      ? `https://github.com/${repo[1]}/${repo[2]}/blob/${repo[3]}/${encodePath(inside)}`
      : null;
  }
  try {
    const u = new URL(source);
    if (u.protocol !== "https:") return null;
    const raw =
      u.hostname === "raw.githubusercontent.com" &&
      u.pathname.match(/^\/([^/]+)\/([^/]+)\/(.+)$/);
    if (raw) return `https://github.com/${raw[1]}/${raw[2]}/blob/${raw[3]}`;
    return u.href;
  } catch {
    return null;
  }
}

/** A README's video: a link to where it plays, never an empty player. */
function VideoLink({ href }: { href: string }) {
  let host = "GitHub";
  try {
    const h = new URL(href).hostname;
    if (h !== "github.com" && !h.endsWith(".githubusercontent.com"))
      host = h.replace(/^www\./, "");
  } catch {}
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="inline-flex min-h-11 items-center font-semibold"
    >
      Watch this video on {host}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/**
 * An image hosted by GitHub (like the 3D files, read from GitHub in the
 * visitor's browser): its direct address, or null. SVG is never shown.
 */
export function githubImage(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || /\.svg$/i.test(u.pathname)) return null;
  if (/(^|\.)githubusercontent\.com$/i.test(u.hostname)) return u.href;
  // Pictures attached in GitHub's editor.
  if (
    u.hostname === "github.com" &&
    u.pathname.startsWith("/user-attachments/")
  )
    return u.href;
  // github.com/owner/repo/blob/ref/path?raw=true, github.com/owner/repo/raw/ref/path
  const m = u.pathname.match(/^\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/);
  if (u.hostname === "github.com" && m) {
    return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`;
  }
  return null;
}
