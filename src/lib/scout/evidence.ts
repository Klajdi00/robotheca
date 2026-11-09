import type { GitHubReader } from "@/lib/github/types";
import type { FileKind } from "./github";

// What a found repository holds that a builder needs (the lead's trial run
// of 2026-11-08: of 20 finds ranked by search alone, 19 were coursework,
// libraries, plugins or datasets). Its file list at the default branch,
// read through the GitHub API (no file is downloaded): parts to print, CAD,
// a circuit board or a parts list count as hardware evidence; a URDF or a
// MuJoCo scene alone does not. Its stars come with it, so a tier is no
// longer ordered by name.

/** Files that show a repository holds hardware, by kind. */
const HARDWARE: Array<[RegExp, FileKind]> = [
  [/\.urdf$/i, "urdf"],
  [/\.(stl|3mf)$/i, "print"],
  [/\.(step|stp|f3d|sldprt|sldasm|fcstd|iges|igs)$/i, "cad"],
  [/\.(kicad_pcb|brd)$/i, "board"],
  [
    /(^|\/)[^/]*(bom|bill[_ -]?of[_ -]?materials?|parts[_ -]?list)[^/]*\.(csv|tsv|md|xlsx?|ods|pdf)$/i,
    "parts",
  ],
];
/** The kinds that make a repository buildable. */
export const BUILD_KINDS: ReadonlySet<FileKind> = new Set([
  "print",
  "cad",
  "board",
  "parts",
]);
const MAX_FILES_KEPT = 5;

export interface Evidence {
  stars: number | null;
  description: string | null;
  fork: boolean;
  archived: boolean;
  /** Up to 5 hardware files: a URDF, CAD and boards first, then the rest. */
  files: Array<{ path: string; kind: FileKind }>;
  /** The distinct build kinds found (print, cad, board, parts). */
  kinds: FileKind[];
}

/** A repository's details and hardware files at its default branch. */
export async function readEvidence(
  reader: GitHubReader,
  fullName: string,
): Promise<Evidence> {
  const [owner, name] = fullName.split("/");
  const repo = await reader.repo(owner, name);
  const sha = await reader.commit(
    repo.owner.login,
    repo.name,
    repo.defaultBranch,
  );
  const tree = await reader.tree(repo.owner.login, repo.name, sha);
  const found: Array<{ path: string; kind: FileKind }> = [];
  for (const path of tree.keys()) {
    const kind = HARDWARE.find(([re]) => re.test(path))?.[1];
    if (kind) found.push({ path, kind });
  }
  const order: FileKind[] = ["urdf", "cad", "board", "parts", "print"];
  found.sort(
    (a, b) =>
      order.indexOf(a.kind) - order.indexOf(b.kind) ||
      a.path.localeCompare(b.path),
  );
  // One file of each kind first, so a repository of 300 STL files still
  // shows its parts list.
  const files: Array<{ path: string; kind: FileKind }> = [];
  for (const kind of order) {
    const first = found.find((f) => f.kind === kind);
    if (first) files.push(first);
  }
  for (const f of found)
    if (files.length < MAX_FILES_KEPT && !files.includes(f)) files.push(f);
  return {
    stars: repo.stars,
    description: repo.description,
    fork: repo.fork,
    archived: repo.archived,
    files: files.slice(0, MAX_FILES_KEPT),
    kinds: order.filter(
      (k) => BUILD_KINDS.has(k) && found.some((f) => f.kind === k),
    ),
  };
}
