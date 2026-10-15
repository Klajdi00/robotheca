// Executable files in a repository (docs/SECURITY.md §1.1): programs,
// scripts and firmware images, found from the file tree alone (names and git
// modes; nothing is downloaded or run). Source code (.py, .js, .c…) is not
// counted, nor are data files that git happens to mark executable.

export type ExecutableKind = "program" | "script" | "firmware" | "marked";

const KINDS: Array<[ExecutableKind, RegExp]> = [
  [
    "program",
    /\.(exe|msi|msix|appx|dll|scr|com|dmg|pkg|deb|rpm|apk|appimage|jar)$/i,
  ],
  ["script", /\.(bat|cmd|ps1|psm1|vbs|vbe|wsf|hta|sh|bash|command)$/i],
  ["firmware", /\.(bin|hex|uf2|elf|img|dfu)$/i],
];

export const MAX_LISTED = 20;

export interface ExecutableFiles {
  count: number;
  byKind: Partial<Record<ExecutableKind, number>>;
  /** The first MAX_LISTED, programs first, then scripts, firmware and marked files, each in path order. */
  paths: string[];
}

/** The file tree at a commit: path → size, plus the paths git marks executable. */
export type RepoTree = Map<string, number> & {
  executable?: ReadonlySet<string>;
};

/** A RepoTree from git tree entries (mode 100755 = executable). */
export function repoTree(
  entries: Array<{ path: string; size: number; mode?: string }>,
): RepoTree {
  const tree: RepoTree = new Map(entries.map((e) => [e.path, e.size]));
  tree.executable = new Set(
    entries.filter((e) => e.mode === "100755").map((e) => e.path),
  );
  return tree;
}

function kindOf(
  path: string,
  markedExecutable: boolean,
): ExecutableKind | null {
  const name = path.split("/").pop()!;
  for (const [kind, re] of KINDS) if (re.test(name)) return kind;
  // A file without an extension counts only when git marks it executable.
  return markedExecutable && !name.includes(".") ? "marked" : null;
}

export function findExecutables(tree: RepoTree): ExecutableFiles | null {
  const found: Array<[string, ExecutableKind]> = [];
  for (const path of tree.keys()) {
    const kind = kindOf(path, tree.executable?.has(path) ?? false);
    if (kind) found.push([path, kind]);
  }
  if (found.length === 0) return null;
  // Programs first: past the first MAX_LISTED, the riskiest files stay named.
  const order: ExecutableKind[] = ["program", "script", "firmware", "marked"];
  found.sort(
    ([a, ka], [b, kb]) =>
      order.indexOf(ka) - order.indexOf(kb) || a.localeCompare(b),
  );
  const byKind: ExecutableFiles["byKind"] = {};
  for (const [, kind] of found) byKind[kind] = (byKind[kind] ?? 0) + 1;
  return {
    count: found.length,
    byKind,
    paths: found.slice(0, MAX_LISTED).map(([path]) => path),
  };
}
