// Links to a robot's files on GitHub, always at the pinned commit, so what a
// visitor opens is what Robotheca checked.

export interface PinnedRepo {
  /** https://github.com/owner/repo */
  sourceRepo: string;
  /** Commit SHA */
  sourceRef: string;
}

const encodePath = (path: string) =>
  path
    .replace(/^\.\//, "")
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");

/** A file (blob) or folder (tree) at the pinned commit. */
export function fileUrl(repo: PinnedRepo, path: string): string {
  const folder = path.endsWith("/") || !/\.[A-Za-z0-9]{1,8}$/.test(path);
  return `${repo.sourceRepo}/${folder ? "tree" : "blob"}/${repo.sourceRef}/${encodePath(path)}`;
}

/** The repository browsed at the pinned commit. */
export const treeUrl = (repo: PinnedRepo) =>
  `${repo.sourceRepo}/tree/${repo.sourceRef}`;

/** Raw file contents at the pinned commit (images). */
export function rawUrl(repo: PinnedRepo, path: string): string | null {
  const match = repo.sourceRepo.match(
    /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/,
  );
  if (!match) return null;
  return `https://raw.githubusercontent.com/${match[1]}/${match[2]}/${repo.sourceRef}/${encodePath(path)}`;
}

export const archiveUrl = (repo: PinnedRepo) =>
  `${repo.sourceRepo}/archive/${repo.sourceRef}.zip`;

export const forkUrl = (repo: PinnedRepo) => `${repo.sourceRepo}/fork`;

export const issuesUrl = (repo: PinnedRepo) => `${repo.sourceRepo}/issues`;

export const pullsUrl = (repo: PinnedRepo) => `${repo.sourceRepo}/pulls`;

/** SPDX page for a single license id; null for expressions and custom refs. */
export function spdxUrl(expression: string): string | null {
  return /^[A-Za-z0-9.+-]+$/.test(expression) &&
    !expression.startsWith("LicenseRef-")
    ? `https://spdx.org/licenses/${expression.replace(/\+$/, "")}.html`
    : null;
}
