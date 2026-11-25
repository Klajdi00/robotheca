import { listKey } from "@/lib/robots/folder";

// Parts lists that detection cannot find by their file name, each read in
// the creator's own words at the pinned commit. Matched by repository,
// never by slug (lessons.md); the parts list's own path still has to be
// in the repository's tree.

interface BomFile {
  repo: string;
  path: string;
  why: string;
}

export const BOM_FILES: BomFile[] = [
  {
    // The owner's request of 2026-11-04 (MABEL, launched that day).
    repo: "https://github.com/robotmabel/open_mabel",
    path: "hardware/bom/data/core.csv",
    why: "hardware/bom/README.md at 448a2af: “data/core.csv — Source of truth — the fixed lines shared by every build (incl. filament)”",
  },
];

/**
 * Files named like a parts list that are not the robot's, checked by hand
 * (the owner's re-read of Asimov 1, 2026-11-06: its only BOM.csv is the
 * stool accessory's; the robot's full list is sent by Menlo Research by
 * email). Never read as the robot's parts list.
 */
export const NOT_BOM_FILES: BomFile[] = [
  {
    repo: "https://github.com/menloresearch/asimov-1",
    path: "mechanical/accessories/stool/BOM.csv",
    why: "mechanical/accessories/stool/README.md at 43aa368: “CAD, parts inventory, and fabrication information for the Asimov 1 support stool”",
  },
];

// A robot in a folder of its repository (several robots in one, track A)
// only takes a line written for it: "https://github.com/a/b#hardware/arm".
const repoUrlOf = (owner: string, name: string, folder: string | null) =>
  listKey({
    sourceRepo: `https://github.com/${owner}/${name}`,
    folder,
  }).toLowerCase();

/** The parts list named for this robot (its repository, its folder), if any. */
export function bomFileFor(
  owner: string,
  name: string,
  folder: string | null = null,
): string | undefined {
  const url = repoUrlOf(owner, name, folder);
  return BOM_FILES.find((b) => b.repo.toLowerCase() === url)?.path;
}

/** The files of this robot's repository that are never its parts list. */
export function notBomFilesFor(
  owner: string,
  name: string,
  folder: string | null = null,
): Set<string> {
  const url = repoUrlOf(owner, name, folder);
  return new Set(
    NOT_BOM_FILES.filter((b) => b.repo.toLowerCase() === url).map(
      (b) => b.path,
    ),
  );
}
