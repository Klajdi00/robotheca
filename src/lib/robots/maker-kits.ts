// Kits sold by a robot's own makers (the owner, 2026-11-06: Asimov 1),
// checked by hand on the maker's page after its robots.txt and terms, that
// one page read once. A link and the day it was read, never a price unless
// its currency and the maker's OK are known (Menlo's page says "$20,000"
// with no currency, and its terms keep its content for personal use).
// Matched by repository, never by slug (lessons.md). Shown only when the
// robot's licenses allow commercial use (CLAUDE.md: no "buy a kit" for a
// non-commercial license; an unknown one is not shown either).
//
// A price only in the owner's words, with its currency (the owner,
// 2026-11-10: Asimov 1's line, shown beside the parts cost, never instead
// of it, and a button to the maker's order page with no code, its clicks
// counted with the shops', links/known-hosts.ts).

export interface MakerKit {
  repo: string;
  /** "a DIY kit", as the maker calls it. */
  what: string;
  seller: string;
  /** The maker's own order page. */
  url: string;
  /** YYYY-MM-DD, the day the page was read. */
  readOn: string;
  /** The owner's line, when they gave one: its linked words and the rest. */
  line?: { linked: string; rest: string };
  /** The button to the order page, in the owner's words. */
  button?: string;
}

export const MAKER_KITS: MakerKit[] = [
  {
    repo: "https://github.com/menloresearch/asimov-1",
    what: "a DIY kit",
    seller: "Menlo Research",
    url: "https://menlo.ai/order",
    readOn: "2026-11-10",
    line: {
      linked: "DIY kit from Menlo Research",
      rest: ": USD 20,000, with shipping, tariffs and customs included for some countries",
    },
    button: "Order the kit from Menlo Research",
  },
];

/** The makers' kit for a robot, only when its licenses allow selling it. */
export function makerKit(
  sourceRepo: string,
  commercialUse: string,
): MakerKit | null {
  if (commercialUse !== "YES") return null;
  const repo = sourceRepo.replace(/\/+$/, "").toLowerCase();
  return MAKER_KITS.find((k) => k.repo.toLowerCase() === repo) ?? null;
}
