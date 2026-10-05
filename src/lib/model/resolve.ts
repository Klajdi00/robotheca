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
 */
export function resolveMeshRef(
  ref: string,
  urdfPath: string,
  repoFiles: Iterable<string>,
): string | null {
  const files = new Set(repoFiles);
  const urdfDir = urdfPath.split("/").slice(0, -1).join("/");

  if (ref.startsWith("package://")) {
    const rest = ref.slice("package://".length).split("/").slice(1).join("/");
    if (!rest || !isSafeRepoPath(rest)) return null;
    const matches = [...files].filter(
      (p) => p === rest || p.endsWith(`/${rest}`),
    );
    if (matches.length === 0) {
      const name = rest.split("/").pop()!;
      const sibling = urdfDir ? `${urdfDir}/${name}` : name;
      return files.has(sibling) ? sibling : null;
    }
    if (matches.length === 1) return matches[0];
    // Several candidates: the one sharing the longest folder prefix with the URDF.
    const shared = (p: string) => {
      const a = p.split("/");
      const b = urdfDir.split("/");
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
  return path && isSafeRepoPath(path) && files.has(path) ? path : null;
}
