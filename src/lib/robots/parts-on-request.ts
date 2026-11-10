// Parts lists that the maker sends on request and does not publish (the
// owner, 2026-11-08: Asimov 1, whose full list Menlo Research sends by
// email). A robot page says so, with a link to the maker's own page, where
// it would say "Not listed". Robotheca never signs up to get such a list,
// and shows nothing from it until the maker agrees in writing. Matched by
// repository, never by slug (lessons.md). Shown only while the robot has
// no parts list: Menlo agreed in writing on 2026-11-10 (Emre sent the
// sheet for Asimov 1's page), and its list is credited by bom-sources.ts.

export interface PartsOnRequest {
  repo: string;
  /** The line shown, in the owner's words. */
  text: string;
  /** The maker's page that offers it. */
  url: string;
}

export const PARTS_ON_REQUEST: PartsOnRequest[] = [
  {
    repo: "https://github.com/menloresearch/asimov-1",
    text: "Full parts list with suppliers: available from Menlo Research by email",
    url: "https://docs.menlo.ai/asimov/1/overview",
  },
];

export function partsOnRequest(sourceRepo: string): PartsOnRequest | null {
  const repo = sourceRepo.replace(/\/+$/, "").toLowerCase();
  return PARTS_ON_REQUEST.find((p) => p.repo.toLowerCase() === repo) ?? null;
}
