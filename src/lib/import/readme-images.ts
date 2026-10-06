import { isPhotoPath } from "@/lib/robots/photos";
import { resolveRepoPath } from "@/lib/robots/repo-files";
import { MAX_IMAGE_BYTES, MIN_IMAGE_BYTES } from "./classify";

// The robot's photo (Phase 7 trial: ElectronBot's "photo" was a texture from
// a Unity package): the pictures its README shows come first, in README
// order. Only pictures in the repository count; sizes rule out icons.

const MARKDOWN_IMAGE = /!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const HTML_IMAGE = /<img\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi;

/** The repository path an image address points to, or null. */
function repoPath(
  target: string,
  readmePath: string,
  repo: { owner: string; name: string },
): string | null {
  let url: URL | null = null;
  try {
    url = new URL(target);
  } catch {
    return resolveRepoPath(readmePath, target);
  }
  const owner = repo.owner.toLowerCase();
  const name = repo.name.toLowerCase();
  const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  // raw.githubusercontent.com/owner/repo/ref/path
  if (
    url.hostname === "raw.githubusercontent.com" &&
    parts[0]?.toLowerCase() === owner &&
    parts[1]?.toLowerCase() === name
  ) {
    return parts.slice(3).join("/") || null;
  }
  // github.com/owner/repo/blob|raw/ref/path
  if (
    url.hostname === "github.com" &&
    parts[0]?.toLowerCase() === owner &&
    parts[1]?.toLowerCase() === name &&
    (parts[2] === "blob" || parts[2] === "raw")
  ) {
    return parts.slice(4).join("/") || null;
  }
  return null;
}

/** Pictures of the repository that the README shows, in order. */
export function readmeImages(
  readme: string,
  readmePath: string,
  tree: Map<string, number>,
  repo: { owner: string; name: string },
): string[] {
  const targets = [
    ...[...readme.matchAll(MARKDOWN_IMAGE)].map(
      (m) => [m.index, m[1]] as const,
    ),
    ...[...readme.matchAll(HTML_IMAGE)].map((m) => [m.index, m[1]] as const),
  ].sort(([a], [b]) => a - b);
  const found: string[] = [];
  for (const [, target] of targets) {
    const path = repoPath(target.trim(), readmePath, repo);
    if (!path || found.includes(path) || !isPhotoPath(path)) continue;
    const size = tree.get(path);
    if (size === undefined || size < MIN_IMAGE_BYTES || size > MAX_IMAGE_BYTES)
      continue;
    found.push(path);
  }
  return found;
}
