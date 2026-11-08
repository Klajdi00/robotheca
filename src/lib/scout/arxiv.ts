import { XMLParser } from "fast-xml-parser";
import { BOT_USER_AGENT } from "@/lib/bot";
import { GitHubError, type GitHubReader } from "@/lib/github/types";
import { assertNoDtd } from "@/lib/xml/no-dtd";
import { type Find, type FileKind, PUSHED_WITHIN_DAYS } from "./github";

// The scout's arXiv source (docs/SCOUT_PLAN.md; on /bot since 2026-11-08):
// one request a day to arXiv's official API (export.arxiv.org) for the
// newest cs.RO papers, well inside its terms (one request every 3 seconds,
// one connection; metadata under CC0, each paper linked to its abstract
// page). A paper counts only when it links a GitHub repository whose files
// hold hardware (a URDF, parts to print, CAD or a board), checked through
// the GitHub API's file list: papers with code only are left out.
// export.arxiv.org's robots.txt is read, on its own, before the first run.

export const ARXIV_MAX_RESULTS = 200;
/** At most this many linked repositories have their files listed a day. */
export const ARXIV_MAX_REPOS = 30;

export const ARXIV_QUERY = `https://export.arxiv.org/api/query?search_query=cat:cs.RO&sortBy=submittedDate&sortOrder=descending&start=0&max_results=${ARXIV_MAX_RESULTS}`;

export type ArxivFetch = (url: string) => Promise<string>;

/** The real request, as RobothecaBot, refused above 20 MB. */
export const arxivFetch: ArxivFetch = async (url) => {
  const response = await fetch(url, {
    headers: { "User-Agent": BOT_USER_AGENT },
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new Error(`arXiv answered ${response.status}`);
  const text = await response.text();
  if (text.length > 20 * 1024 * 1024)
    throw new Error("arXiv's answer is too large");
  return text;
};

export interface ArxivPaper {
  /** The abstract page, https://arxiv.org/abs/<id>. */
  url: string;
  title: string;
  published: string;
  /** "owner/name" of each GitHub repository the paper links. */
  repos: string[];
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  processEntities: false,
  htmlEntities: false,
  parseTagValue: false,
  isArray: (name) => ["entry", "link"].includes(name),
});

/** Not repositories: GitHub's own pages. */
const NOT_OWNERS = new Set([
  "orgs",
  "topics",
  "features",
  "sponsors",
  "marketplace",
  "about",
  "settings",
  "login",
]);
const GITHUB_LINK =
  /https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})/g;

/** The GitHub repositories a text links, "owner/name", once each. */
export function githubRepos(text: string): string[] {
  const out = new Map<string, string>();
  for (const m of text.replaceAll("&amp;", "&").matchAll(GITHUB_LINK)) {
    const owner = m[1];
    const name = m[2].replace(/\.git$/i, "").replace(/[.]+$/, "");
    if (!name || NOT_OWNERS.has(owner.toLowerCase())) continue;
    const full = `${owner}/${name}`;
    out.set(full.toLowerCase(), out.get(full.toLowerCase()) ?? full);
  }
  return [...out.values()];
}

const str = (v: unknown): string =>
  typeof v === "string"
    ? v
    : v && typeof v === "object" && "#text" in v
      ? String((v as { "#text": unknown })["#text"])
      : "";

/** The papers of an arXiv Atom answer (entities are never expanded). */
export function parseArxivFeed(xml: string): ArxivPaper[] {
  assertNoDtd(xml);
  const feed = parser.parse(xml)?.feed;
  const entries: unknown[] = Array.isArray(feed?.entry) ? feed.entry : [];
  return entries.flatMap((e): ArxivPaper[] => {
    const entry = e as Record<string, unknown>;
    const id = str(entry.id).trim();
    const abs = /^https?:\/\/arxiv\.org\/abs\/([^\s]+)$/.exec(id);
    if (!abs) return [];
    const links = (Array.isArray(entry.link) ? entry.link : [])
      .map((l) => (l as { href?: string }).href ?? "")
      .join(" ");
    const text = [str(entry.summary), str(entry["arxiv:comment"]), links].join(
      " ",
    );
    return [
      {
        url: `https://arxiv.org/abs/${abs[1]}`,
        title: str(entry.title).replace(/\s+/g, " ").trim().slice(0, 300),
        published: str(entry.published).trim(),
        repos: githubRepos(text),
      },
    ];
  });
}

/** Files that show a repository holds hardware, by kind. */
const HARDWARE: Array<[RegExp, FileKind]> = [
  [/\.urdf$/i, "urdf"],
  [/\.(stl|3mf)$/i, "print"],
  [/\.(step|stp|f3d|sldprt|sldasm|fcstd|iges|igs)$/i, "cad"],
  [/\.(kicad_pcb|brd)$/i, "board"],
];
const MAX_FILES_KEPT = 5;

/** A repository's hardware files at its default branch (none: not hardware). */
export async function hardwareFiles(
  reader: GitHubReader,
  fullName: string,
): Promise<Array<{ path: string; kind: FileKind }>> {
  const [owner, name] = fullName.split("/");
  const repo = await reader.repo(owner, name);
  const sha = await reader.commit(
    repo.owner.login,
    repo.name,
    repo.defaultBranch,
  );
  const tree = await reader.tree(repo.owner.login, repo.name, sha);
  const out: Array<{ path: string; kind: FileKind }> = [];
  for (const path of tree.keys()) {
    const kind = HARDWARE.find(([re]) => re.test(path))?.[1];
    if (kind) out.push({ path, kind });
  }
  // A URDF first, then CAD, boards, then printable parts.
  const order: FileKind[] = ["urdf", "cad", "board", "print"];
  return out
    .sort(
      (a, b) =>
        order.indexOf(a.kind) - order.indexOf(b.kind) ||
        a.path.localeCompare(b.path),
    )
    .slice(0, MAX_FILES_KEPT);
}

export interface ArxivReport {
  finds: Find[];
  failed: string[];
  /** Recent papers read, and those linking a repository. */
  papers: number;
  withRepo: number;
}

/** One arXiv request, then each linked repository's file list. */
export async function searchArxiv(
  fetchFeed: ArxivFetch,
  reader: GitHubReader,
  now: Date,
): Promise<ArxivReport> {
  let papers: ArxivPaper[];
  try {
    papers = parseArxivFeed(await fetchFeed(ARXIV_QUERY));
  } catch (e) {
    return {
      finds: [],
      failed: [
        `arXiv: ${e instanceof Error ? e.message : String(e)}`.slice(0, 200),
      ],
      papers: 0,
      withRepo: 0,
    };
  }
  const since = now.getTime() - PUSHED_WITHIN_DAYS * 86_400_000;
  const recent = papers.filter((p) => Date.parse(p.published) >= since);
  const linked = recent.filter((p) => p.repos.length > 0);
  const byRepo = new Map<string, { fullName: string; papers: ArxivPaper[] }>();
  for (const p of linked)
    for (const r of p.repos) {
      const key = r.toLowerCase();
      const entry = byRepo.get(key) ?? { fullName: r, papers: [] };
      entry.papers.push(p);
      byRepo.set(key, entry);
    }
  const finds: Find[] = [];
  const failed: string[] = [];
  for (const { fullName, papers: from } of [...byRepo.values()].slice(
    0,
    ARXIV_MAX_REPOS,
  )) {
    let files: Array<{ path: string; kind: FileKind }>;
    try {
      files = await hardwareFiles(reader, fullName);
    } catch (e) {
      // A dead or private link is common in papers: left out quietly.
      if (e instanceof GitHubError && e.code === "not_found") continue;
      if (e instanceof GitHubError) {
        failed.push(`files of ${fullName}`);
        continue;
      }
      throw e;
    }
    if (files.length === 0) continue;
    finds.push({
      url: `https://github.com/${fullName}`,
      fullName,
      description: from[0].title ? `Paper: ${from[0].title}` : null,
      stars: null,
      topics: [],
      files,
      via: from.map((p) => `arxiv:${p.url.split("/abs/")[1]}`),
      papers: from.map((p) => p.url),
      fork: false,
      archived: false,
    });
  }
  return { finds, failed, papers: recent.length, withRepo: linked.length };
}
