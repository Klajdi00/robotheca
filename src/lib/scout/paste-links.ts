import { parseRepoInput, repoUrl } from "@/lib/import/url";
import { GITHUB_PAGES } from "./github-pages";

// The pure half of the owner's paste box (track B): which pasted links are
// GitHub repositories, and why the others are set aside. No database and
// no request: the browser's form imports it too.

export const PASTE_MAX_LINKS = 50;
export const PASTE_SURVEY_PREFIX = "paste-";

export type SetAsideReason = "x" | "other_site" | "not_a_repository";

export const SET_ASIDE_NOTE: Record<SetAsideReason, string> = {
  x: "An x.com or twitter.com link: never opened. Open it yourself, then paste the GitHub link it points to.",
  other_site:
    "Not GitHub: the scout reads GitHub only. Open it yourself, or paste its GitHub link if it has one.",
  not_a_repository:
    "A GitHub link that is not a repository (a profile, a search, a topic): paste the repository's own link.",
};

export interface PastedLinks {
  /** Repository addresses, https://github.com/owner/name, once each. */
  github: string[];
  setAside: Array<{ link: string; reason: SetAsideReason }>;
  /** Links past the first PASTE_MAX_LINKS, left out. */
  tooMany: number;
}

const X_HOSTS = /^(?:www\.|mobile\.)?(?:x\.com|twitter\.com)$/i;

/** The links in a pasted text (one per line, or among words). */
export function readPastedLinks(text: string): PastedLinks {
  const links = [
    ...new Set(
      (text.match(/https?:\/\/[^\s<>"'()]+/gi) ?? []).map((l) =>
        l.replace(/[.,;:!?]+$/, ""),
      ),
    ),
  ];
  const result: PastedLinks = {
    github: [],
    setAside: [],
    tooMany: Math.max(0, links.length - PASTE_MAX_LINKS),
  };
  for (const link of links.slice(0, PASTE_MAX_LINKS)) {
    let host = "";
    try {
      host = new URL(link).hostname;
    } catch {
      result.setAside.push({ link, reason: "not_a_repository" });
      continue;
    }
    if (X_HOSTS.test(host)) {
      result.setAside.push({ link, reason: "x" });
      continue;
    }
    if (!/^(?:www\.)?github\.com$/i.test(host)) {
      result.setAside.push({ link, reason: "other_site" });
      continue;
    }
    const ref = parseRepoInput(link);
    if (!ref || GITHUB_PAGES.has(ref.owner.toLowerCase())) {
      result.setAside.push({ link, reason: "not_a_repository" });
      continue;
    }
    const url = repoUrl(ref);
    if (!result.github.some((u) => u.toLowerCase() === url.toLowerCase()))
      result.github.push(url);
  }
  return result;
}
