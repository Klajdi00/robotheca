// Parts lists Robotheca took from a maker's own document outside the
// repository (the owner, 2026-11-10: Asimov 1, from Menlo Research's bill
// of materials on Google Sheets, which the owner downloaded; nothing read
// by a script). The "What to buy" section credits it and links it, as it
// names a repository's BOM file otherwise. Matched by repository, never by
// slug (lessons.md).

export interface BomSource {
  repo: string;
  /** The link's words, naming the maker. */
  text: string;
  url: string;
  /** YYYY-MM-DD, the day the owner took the list. */
  readOn: string;
}

export const BOM_SOURCES: BomSource[] = [
  {
    repo: "https://github.com/menloresearch/asimov-1",
    text: "Menlo Research's bill of materials",
    url: "https://docs.google.com/spreadsheets/d/1jjg_APakSDXTwAB9CK5qweG_mqn4gfzw/edit?gid=111726467#gid=111726467",
    readOn: "2026-11-10",
  },
];

/** The maker's document a robot's parts list was taken from, if any. */
export function bomSource(sourceRepo: string): BomSource | null {
  const repo = sourceRepo.replace(/\/+$/, "").toLowerCase();
  return BOM_SOURCES.find((s) => s.repo.toLowerCase() === repo) ?? null;
}
