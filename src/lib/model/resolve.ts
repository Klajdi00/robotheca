import { isSafeRepoPath } from "@/lib/robot-yaml";

// Turn a mesh reference from a URDF into a file path in the repository.
// Only files that exist in the repository tree at the pinned commit are
// accepted: no URLs, no absolute paths, nothing outside the repository.

function normalize(path: string): string | null {
  const out: string[] = [];
  for (const part of path.split("/")) {
    if (part === "..") {
      if (out.length === 0) return null; // would leave the repository
      out.pop();
    } else if (part && part !== ".") out.push(part);
  }
  return out.join("/");
}

/**
 * `relative/path.stl` is relative to the URDF's folder.
 * `package://pkg/meshes/x.stl` is matched by its path after the package name:
 * the one file in the repository ending with it (closest to the URDF if
 * several do). When no file does, a file of the same name next to the URDF
 * (exporters such as onshape-to-robot put the meshes there while naming
 * another package folder). Returns null when the file cannot be found
 * unambiguously.
 *
 * A reference that names no file exactly may differ from one in letter case
 * only: exported on Windows or macOS, where "x.STL" opens "x.stl", while
 * GitHub tells them apart (Poppy Humanoid, 2026-11-04). Then the one file
 * that matches when case is ignored.
 */
export function resolveMeshRef(
  ref: string,
  urdfPath: string,
  repoFiles: Iterable<string>,
): string | null {
  const files = [...new Set(repoFiles)];
  return (
    resolveIn(ref, urdfPath, files, (s) => s) ??
    resolveIn(ref, urdfPath, files, (s) => s.toLowerCase())
  );
}

function resolveIn(
  ref: string,
  urdfPath: string,
  files: string[],
  key: (s: string) => string,
): string | null {
  const byKey = new Map<string, string[]>();
  for (const file of files) {
    const k = key(file);
    byKey.set(k, [...(byKey.get(k) ?? []), file]);
  }
  /** The one file at this path. */
  const at = (path: string) => {
    const found = byKey.get(key(path));
    return found?.length === 1 ? found[0] : null;
  };
  const urdfDir = urdfPath.split("/").slice(0, -1).join("/");

  if (ref.startsWith("package://")) {
    const rest = ref.slice("package://".length).split("/").slice(1).join("/");
    if (!rest || !isSafeRepoPath(rest)) return null;
    const tail = key(rest);
    const matches = files.filter((p) => {
      const k = key(p);
      return k === tail || k.endsWith(`/${tail}`);
    });
    if (matches.length === 0) {
      const name = rest.split("/").pop()!;
      return at(urdfDir ? `${urdfDir}/${name}` : name);
    }
    if (matches.length === 1) return matches[0];
    // Several candidates: the one sharing the longest folder prefix with the URDF.
    const shared = (p: string) => {
      const a = key(p).split("/");
      const b = key(urdfDir).split("/");
      let n = 0;
      while (n < a.length && n < b.length && a[n] === b[n]) n++;
      return n;
    };
    const best = Math.max(...matches.map(shared));
    const top = matches.filter((m) => shared(m) === best);
    return top.length === 1 ? top[0] : null;
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(ref) || ref.startsWith("/")) return null; // URLs, file://, absolute
  const path = normalize(urdfDir ? `${urdfDir}/${ref}` : ref);
  return path && isSafeRepoPath(path) ? at(path) : null;
}
