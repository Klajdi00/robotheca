"use client";

import Link from "next/link";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { resolveRepoPath } from "@/lib/robots/repo-files";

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
}

const encodePath = (p: string) =>
  p.split("/").map(encodeURIComponent).join("/");

export function RepoMarkdown({
  text,
  context,
}: {
  text: string;
  context: MarkdownContext;
}) {
  return (
    <div className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={defaultUrlTransform}
        components={{
          a({ href = "", children }) {
            if (href.startsWith("#")) return <a href={href}>{children}</a>;
            const inside = resolveRepoPath(context.path, href);
            if (inside !== null) {
              return (
                <Link href={`${context.filesBase}/${encodePath(inside)}`}>
                  {children}
                </Link>
              );
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer nofollow">
                {children}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            );
          },
          img({ src = "", alt = "" }) {
            const source = typeof src === "string" ? src : "";
            const inside = resolveRepoPath(context.path, source);
            if (inside !== null && !/\.svg$/i.test(inside)) {
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`${context.rawBase}/${encodePath(inside)}`}
                  alt={alt}
                  loading="lazy"
                />
              );
            }
            const fromGitHub = githubImage(source);
            if (fromGitHub) {
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fromGitHub} alt={alt} loading="lazy" />
              );
            }
            return source ? (
              <a
                href={source}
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
        {htmlImagesToMarkdown(text)}
      </ReactMarkdown>
    </div>
  );
}

/**
 * READMEs often place pictures with HTML (`<img src="docs/a.png" width=500>`).
 * HTML is never rendered here, so those become Markdown images first; the
 * rest of the HTML is dropped (skipHtml).
 */
export function htmlImagesToMarkdown(text: string): string {
  return text.replace(/<img\b[^>]*>/gi, (tag) => {
    const src = tag.match(/\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
    if (!src) return "";
    const alt = tag.match(/\salt\s*=\s*["']([^"']*)["']/i)?.[1] ?? "";
    return `![${alt.replace(/[[\]]/g, "")}](${src.replace(/[()\s]/g, encodeURIComponent)})`;
  });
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
