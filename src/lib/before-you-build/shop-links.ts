// "Parts still sold" on the "Before you build" card (track A, B12; the
// owner's yes of 2026-11-08: "N of M shop links answered, last checked
// on …", never "in stock"). From the parts list's shop links
// (BomItem.supplierUrl) and the weekly link check (LinkCheck), which asks
// only the sites a person allowed (src/lib/links/sites.ts). Pure.

export interface LinkCheckRow {
  url: string;
  /** ok | broken | no_answer | not_checked (src/lib/links/check.ts). */
  lastResult: string | null;
  lastCheckedAt: Date | null;
}

export interface ShopLinks {
  /** Distinct shop links in the parts list. */
  total: number;
  /** Of those checked, the links that answered at the last check. */
  answered: number;
  /** Links the check answered for, or not: those it could ask. */
  checked: number;
  /** Links the check never asks (its site is not allowed) or not yet. */
  notChecked: number;
  /** The newest check among them, or null. */
  checkedAt: Date | null;
}

/** Null when the parts list has no shop link at all. */
export function shopLinksSummary(
  urls: Array<string | null>,
  checks: LinkCheckRow[],
): ShopLinks | null {
  const links = [
    ...new Set(urls.filter((u): u is string => !!u && /^https?:\/\//.test(u))),
  ];
  if (links.length === 0) return null;
  const byUrl = new Map(checks.map((c) => [c.url, c]));
  let answered = 0;
  let checked = 0;
  let checkedAt: Date | null = null;
  for (const url of links) {
    const row = byUrl.get(url);
    if (
      !row?.lastCheckedAt ||
      !row.lastResult ||
      row.lastResult === "not_checked"
    ) {
      continue;
    }
    checked++;
    if (row.lastResult === "ok") answered++;
    if (!checkedAt || row.lastCheckedAt > checkedAt)
      checkedAt = row.lastCheckedAt;
  }
  return {
    total: links.length,
    answered,
    checked,
    notChecked: links.length - checked,
    checkedAt,
  };
}
