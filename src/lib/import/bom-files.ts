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
    // The owner's request of 2026-11-05 (MABEL, launched that day).
    repo: "https://github.com/robotmabel/open_mabel",
    path: "hardware/bom/data/core.csv",
    why: "hardware/bom/README.md at 448a2af: “data/core.csv — Source of truth — the fixed lines shared by every build (incl. filament)”",
  },
];

/** The parts list named for this repository, if any. */
export function bomFileFor(owner: string, name: string): string | undefined {
  const url = `https://github.com/${owner}/${name}`.toLowerCase();
  return BOM_FILES.find((b) => b.repo.toLowerCase() === url)?.path;
}
