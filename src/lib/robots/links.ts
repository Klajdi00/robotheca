// Links to a robot's files on GitHub, always at the pinned commit, so what a
// visitor opens is what Robotheca checked. A design published on
// Thingiverse (thingiverse.ts, the pilot) sends every file link and
// download to its Thingiverse page instead; its images still load from
// GitHub (rawUrl).

import { thingiverseDesign, thingUrl } from "./thingiverse";

export interface PinnedRepo {
  /** https://github.com/owner/repo */
  sourceRepo: string;
  /** Commit SHA */
  sourceRef: string;
  /**
   * Where every file link goes instead (a Thingiverse design's page), set
   * on the server for what the browser builds (the 3D viewer's panel).
   */
  filesOn?: string | null;
}

const encodePath = (path: string) =>
  path
    .replace(/^\.\//, "")
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");

/** Where a Thingiverse design's file links and downloads go, if it is one. */
function onThingiverse(repo: PinnedRepo): string | null {
  if (repo.filesOn) return repo.filesOn;
  const design = thingiverseDesign(repo.sourceRepo);
  return design ? thingUrl(design) : null;
}

/** For data sent to the browser: where its file links must go, if not GitHub. */
export function filesOn(sourceRepo: string): string | null {
  const design = thingiverseDesign(sourceRepo);
  return design ? thingUrl(design) : null;
}

/** A file (blob) or folder (tree) at the pinned commit. */
export function fileUrl(repo: PinnedRepo, path: string): string {
  const partner = onThingiverse(repo);
  if (partner) return partner;
  const folder = path.endsWith("/") || !/\.[A-Za-z0-9]{1,8}$/.test(path);
  return `${repo.sourceRepo}/${folder ? "tree" : "blob"}/${repo.sourceRef}/${encodePath(path)}`;
}

/** The repository browsed at the pinned commit. */
export const treeUrl = (repo: PinnedRepo) =>
  onThingiverse(repo) ?? `${repo.sourceRepo}/tree/${repo.sourceRef}`;

/** Raw file contents at the pinned commit (images). */
export function rawUrl(repo: PinnedRepo, path: string): string | null {
  const match = repo.sourceRepo.match(
    /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/,
  );
  if (!match) return null;
  return `https://raw.githubusercontent.com/${match[1]}/${match[2]}/${repo.sourceRef}/${encodePath(path)}`;
}

export const archiveUrl = (repo: PinnedRepo) =>
  onThingiverse(repo) ?? `${repo.sourceRepo}/archive/${repo.sourceRef}.zip`;

export const forkUrl = (repo: PinnedRepo) =>
  onThingiverse(repo) ?? `${repo.sourceRepo}/fork`;

export const issuesUrl = (repo: PinnedRepo) =>
  onThingiverse(repo) ?? `${repo.sourceRepo}/issues`;

export const pullsUrl = (repo: PinnedRepo) =>
  onThingiverse(repo) ?? `${repo.sourceRepo}/pulls`;

/** Where to ask the creator: a new issue, or a Thingiverse design's page. */
export const newIssueUrl = (repo: PinnedRepo) =>
  onThingiverse(repo) ?? `${repo.sourceRepo}/issues/new`;

/** SPDX page for a single license id; null for expressions and custom refs. */
export function spdxUrl(expression: string): string | null {
  return /^[A-Za-z0-9.+-]+$/.test(expression) &&
    !expression.startsWith("LicenseRef-")
    ? `https://spdx.org/licenses/${expression.replace(/\+$/, "")}.html`
    : null;
}
