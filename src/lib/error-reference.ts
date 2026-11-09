// The reference an error page shows (track C, 2026-11-09): Next.js's digest
// of a server error, which its log line carries too, so the owner can find
// a reported error in the server's logs. Only a short run of letters and
// digits: never the error's message or anything a visitor typed. Pure: the
// browser imports it.

/** The error's digest when it is a plain short identifier, else null. */
export function errorReference(error: unknown): string | null {
  if (typeof error !== "object" || error === null) return null;
  const digest = (error as { digest?: unknown }).digest;
  if (typeof digest !== "string") return null;
  return /^[A-Za-z0-9_-]{1,40}$/.test(digest) ? digest : null;
}
