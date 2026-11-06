import { classifyLicense } from "@/lib/licenses";

// The creator's README on a software or AI model page (layouts step 5; the
// owner's decision of 2026-11-04): copied as written only when the code's
// licence allows copying and commercial use (MIT, Apache-2.0, BSD, the GPL
// family, CC BY, CC BY-SA and the like), with the licence, the creator, a
// link to the original and the commit; never for repositories without a
// licence, under a non-commercial or a no-derivatives licence, or a custom
// one (those get a link only). Robotheca's own summary stays first. The
// lawyer's question is in docs/LAWYER_REVIEW.md. Nothing here reads the
// database.

/** At most this much of a README is kept (larger ones get a link only). */
export const MAX_README_CHARS = 200_000;

export interface StoredReadme {
  path: string;
  /** The full commit SHA it was read at. */
  commit: string;
  text: string;
  readAt: string;
}

/**
 * Whether the README may be copied: the code's licence, as Robotheca read
 * it from the licence files, allows commercial use and modified copies.
 */
export function readmeAllowed(codeLicense: string | null | undefined): boolean {
  const c = classifyLicense(codeLicense);
  return c.commercialUse === "YES" && c.reason === "allowed";
}

/** A stored README as the page reads it, or null. */
export function readStoredReadme(value: unknown): StoredReadme | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (
    typeof v.path !== "string" ||
    typeof v.commit !== "string" ||
    !/^[0-9a-f]{40}$/.test(v.commit) ||
    typeof v.text !== "string" ||
    !v.text.trim()
  ) {
    return null;
  }
  return {
    path: v.path,
    commit: v.commit,
    text: v.text,
    readAt: typeof v.readAt === "string" ? v.readAt : "",
  };
}
