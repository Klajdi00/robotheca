// Parts lists Robotheca took from a maker's own document outside the
// repository, with the maker's written agreement (the owner, 2026-11-10:
// Asimov 1, from Menlo Research's bill of materials on Google Sheets; Emre
// Can Kartal of Menlo sent the sheet himself for this page on 10 November,
// and the owner's reply tells him exactly what the page shows; nothing
// read by a script). The "What to buy" section credits it, as it names a
// repository's BOM file otherwise, and links it only to an address the
// maker publishes itself (the owner, 2026-11-11: never the one sent by
// email). Matched by repository, never by slug (lessons.md).

export interface BomSource {
  repo: string;
  /** The credit's words, naming the maker. */
  text: string;
  /**
   * The document's address, only when the maker publishes it itself.
   * Menlo Research sends its bill of materials by email after a form
   * (docs.menlo.ai/llms-full.txt, read 2026-11-11), so Asimov 1's has none.
   */
  url?: string;
  /** YYYY-MM-DD, the day the owner took the list. */
  readOn: string;
  /**
   * The cost line when the list has no prices, in the owner's words,
   * shown in place of the usual "Not stated by the creator…".
   */
  noCost?: string;
}

export const BOM_SOURCES: BomSource[] = [
  {
    repo: "https://github.com/menloresearch/asimov-1",
    text: "Menlo Research's bill of materials",
    readOn: "2026-11-10",
    noCost: "Not stated: Menlo Research's parts list gives no prices",
  },
];

/** The maker's document a robot's parts list was taken from, if any. */
export function bomSource(sourceRepo: string): BomSource | null {
  const repo = sourceRepo.replace(/\/+$/, "").toLowerCase();
  return BOM_SOURCES.find((s) => s.repo.toLowerCase() === repo) ?? null;
}
