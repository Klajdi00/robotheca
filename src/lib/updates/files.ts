// The weekly look's comparisons (track B; ROBOTHECA_YAML_PLAN.md c): two
// file lists of a repository, as path → size (the stored repoTree at the
// pinned commit, and the tree at the newest commit). Pure: the job and the
// tests use it. Nothing is downloaded to compare: sizes from the tree only.

export type FileList = ReadonlyMap<string, number>;

/** A stored repoTree ([path, size] pairs) as a file list. */
export function fileList(value: unknown): Map<string, number> {
  const out = new Map<string, number>();
  if (!Array.isArray(value)) return out;
  for (const entry of value)
    if (
      Array.isArray(entry) &&
      typeof entry[0] === "string" &&
      typeof entry[1] === "number"
    )
      out.set(entry[0], entry[1]);
  return out;
}

export interface FileChanges {
  added: string[];
  removed: string[];
  /** Same path, another size. */
  resized: string[];
}

export function compareFiles(before: FileList, after: FileList): FileChanges {
  const added: string[] = [];
  const removed: string[] = [];
  const resized: string[] = [];
  for (const [path, size] of after) {
    const old = before.get(path);
    if (old === undefined) added.push(path);
    else if (old !== size) resized.push(path);
  }
  for (const path of before.keys()) if (!after.has(path)) removed.push(path);
  return {
    added: added.sort(),
    removed: removed.sort(),
    resized: resized.sort(),
  };
}

export const changedCount = (c: FileChanges) =>
  c.added.length + c.removed.length + c.resized.length;

/** LICENSE, COPYING, HARDWARE-LICENSE.txt… and REUSE's LICENSES/ folder. */
const LICENCE_FILE =
  /(^|\/)((hardware|hw|software|sw|firmware|code|docs?|documentation|cad|mechanical|electronics|pcb)[-_.])?(LICEN[CS]E|COPYING)([-_.][A-Za-z0-9._-]*)?(\.(md|txt|rst))?$|^LICENSES\/[^/]+$/i;

/** A picture named after the licence is not a licence text. */
const NOT_TEXT = /\.(png|jpe?g|gif|svg|webp|pdf)$/i;

export const isLicenceFile = (path: string) =>
  LICENCE_FILE.test(path) && !NOT_TEXT.test(path);

/** The licence files among the changes: a licence change waits for a person. */
export function licenceChanges(c: FileChanges): string[] {
  return [...c.added, ...c.removed, ...c.resized].filter(isLicenceFile).sort();
}

/** A short list for the admin page: "3 files changed (bom.csv, …)". */
export function describeChanges(c: FileChanges, max = 3): string {
  const all = [...c.resized, ...c.added, ...c.removed];
  const n = all.length;
  const shown = all.slice(0, max).join(", ");
  return `${n} ${n === 1 ? "file" : "files"} changed (${shown}${n > max ? ", …" : ""})`;
}
