import { GitHubError } from "@/lib/github/types";
import {
  CODE_SEARCH_SPACING_MS,
  type FoundFile,
  type FoundRepo,
  type GitHubSearch,
  SEARCH_SPACING_MS,
} from "./search";

// The scout's GitHub source (docs/SCOUT_PLAN.md): new repositories with
// robot topics pushed in the last days, and files that make a robot
// buildable or simulable wherever they are: URDF files, MuJoCo scenes and
// robotheca.yaml files (docs/ROBOTHECA_YAML_PLAN.md c). The queries and
// the ranking are pure; the searches are spaced to stay inside GitHub's
// limits (30 searches a minute, 10 for code).

/** Topics a robot's repository carries (GitHub topic names). */
export const ROBOT_TOPICS = [
  "robot",
  "robot-arm",
  "robotic-arm",
  "humanoid-robot",
  "quadruped-robot",
  "hexapod",
  "biped-robot",
  "mobile-robot",
  "robot-hand",
] as const;

/** How far back a repository's last push may be. */
export const PUSHED_WITHIN_DAYS = 3;

/** Files that make a find a robot: by code search, or in a paper's repository. */
export type FileKind =
  | "robotheca_yaml"
  | "urdf"
  | "mjcf"
  | "cad"
  | "board"
  | "print"
  /** A parts list (BOM) file. */
  | "parts";

/** Code searches and the kind of file each finds. */
export const CODE_QUERIES: ReadonlyArray<{ q: string; kind: FileKind }> = [
  { q: "filename:robotheca.yaml", kind: "robotheca_yaml" },
  { q: "robot extension:urdf", kind: "urdf" },
  { q: "mujoco worldbody extension:xml", kind: "mjcf" },
];

const day = (d: Date) => d.toISOString().slice(0, 10);

/** Repository searches: one per topic, pushed in the last days. */
export function repositoryQueries(now: Date): string[] {
  const since = new Date(now.getTime() - PUSHED_WITHIN_DAYS * 86_400_000);
  return ROBOT_TOPICS.map(
    (t) => `topic:${t} pushed:>=${day(since)} fork:false archived:false`,
  );
}

/** One repository the scout found, with every reason it was found. */
export interface Find {
  /** https://github.com/owner/name */
  url: string;
  fullName: string;
  description: string | null;
  stars: number | null;
  topics: string[];
  /** The files found by code search, by kind. */
  files: Array<{ path: string; kind: FileKind }>;
  /** The searches that found it ("topic:robot", "urdf", "arxiv:2611.01234"). */
  via: string[];
  /** The arXiv papers that link it (their abstract pages). */
  papers?: string[];
  /** Its licence line, once its repository was read (hardware.ts). */
  licence?: string;
  /** "ask_creator": no licence file, never listed as possibly buildable. */
  group?: "buildable" | "ask_creator";
  /** What a person reads first about it (kept despite its name). */
  note?: string;
  fork: boolean;
  archived: boolean;
}

const repoUrl = (fullName: string) => `https://github.com/${fullName}`;

/** Finds merged by repository (letter case aside), forks and archives out. */
export function mergeFinds(
  repos: Array<{ query: string; items: FoundRepo[] }>,
  files: Array<{ kind: FileKind; items: FoundFile[] }>,
): Find[] {
  const byRepo = new Map<string, Find>();
  const get = (fullName: string) => {
    const key = fullName.toLowerCase();
    let f = byRepo.get(key);
    if (!f) {
      f = {
        url: repoUrl(fullName),
        fullName,
        description: null,
        stars: null,
        topics: [],
        files: [],
        via: [],
        fork: false,
        archived: false,
      };
      byRepo.set(key, f);
    }
    return f;
  };
  for (const { query, items } of repos) {
    const topic = /^topic:(\S+)/.exec(query)?.[1];
    for (const r of items) {
      const f = get(r.fullName);
      f.description = r.description;
      f.stars = r.stars;
      f.topics = r.topics;
      f.fork = r.fork;
      f.archived = r.archived;
      const via = topic ? `topic:${topic}` : query;
      if (!f.via.includes(via)) f.via.push(via);
    }
  }
  for (const { kind, items } of files) {
    for (const file of items) {
      const f = get(file.fullName);
      if (!f.files.some((x) => x.path === file.path))
        f.files.push({ path: file.path, kind });
      if (!f.via.includes(kind)) f.via.push(kind);
    }
  }
  return [...byRepo.values()].filter((f) => !f.fork && !f.archived);
}

const weight = (f: Find) =>
  f.files.some((x) => x.kind === "robotheca_yaml")
    ? 0
    : f.files.length > 0
      ? 1
      : 2;

/**
 * The order candidates go to the queue in: a robotheca.yaml first (the
 * creator described it for Robotheca), then a URDF or MuJoCo scene, then
 * topics alone; more stars first within each.
 */
export function rankFinds(finds: Find[]): Find[] {
  return [...finds].sort(
    (a, b) =>
      weight(a) - weight(b) ||
      (b.stars ?? -1) - (a.stars ?? -1) ||
      a.fullName.localeCompare(b.fullName),
  );
}

/** Two sources' finds as one list, merged by repository and ranked. */
export function combineFinds(...lists: Find[][]): Find[] {
  const byRepo = new Map<string, Find>();
  for (const f of lists.flat()) {
    const key = f.fullName.toLowerCase();
    const seen = byRepo.get(key);
    if (!seen) {
      byRepo.set(key, { ...f, files: [...f.files], via: [...f.via] });
      continue;
    }
    seen.description ??= f.description;
    seen.stars ??= f.stars;
    for (const file of f.files)
      if (!seen.files.some((x) => x.path === file.path)) seen.files.push(file);
    for (const v of f.via) if (!seen.via.includes(v)) seen.via.push(v);
    if (f.papers)
      seen.papers = [...new Set([...(seen.papers ?? []), ...f.papers])];
  }
  return rankFinds([...byRepo.values()]);
}

export interface SearchReport {
  finds: Find[];
  /** Searches that failed (a limit reached, GitHub down), by query. */
  failed: string[];
}

/** Runs every search, spaced, and merges what they found. */
export async function searchGitHub(
  search: GitHubSearch,
  now: Date,
  wait: (ms: number) => Promise<void> = (ms) =>
    new Promise((r) => setTimeout(r, ms)),
): Promise<SearchReport> {
  const failed: string[] = [];
  const repos: Array<{ query: string; items: FoundRepo[] }> = [];
  const files: Array<{ kind: FileKind; items: FoundFile[] }> = [];
  let first = true;
  for (const q of repositoryQueries(now)) {
    if (!first) await wait(SEARCH_SPACING_MS);
    first = false;
    try {
      repos.push({ query: q, items: await search.repositories(q) });
    } catch (e) {
      if (!(e instanceof GitHubError)) throw e;
      failed.push(q);
    }
  }
  for (const { q, kind } of CODE_QUERIES) {
    await wait(CODE_SEARCH_SPACING_MS);
    try {
      files.push({ kind, items: await search.code(q) });
    } catch (e) {
      if (!(e instanceof GitHubError)) throw e;
      failed.push(q);
    }
  }
  return { finds: rankFinds(mergeFinds(repos, files)), failed };
}
