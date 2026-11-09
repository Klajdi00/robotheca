// The "Page not found" page's search box starts with the words of the
// address that was not found (/robots/open-arm-v2 → "open arm v2"), so a
// mistyped or old link is one click from what it was looking for. Pure:
// the browser imports it.

/** At most this many characters go into the box. */
const MAX = 60;

/**
 * The last part of an address, as words: dashes, underscores, plus signs
 * and dots become spaces, a file extension is dropped. Empty when nothing
 * in it reads as words (an id, a number, a hash).
 */
export function wordsFromPath(path: string): string {
  const last = path.split(/[?#]/)[0].split("/").filter(Boolean).pop() ?? "";
  let text: string;
  try {
    text = decodeURIComponent(last);
  } catch {
    text = last;
  }
  const words = text
    .replace(/\.[a-z0-9]{1,5}$/i, "")
    .replace(/[-_+.]+/g, " ")
    .replace(/[^\p{L}\p{N} ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  // No letters (a number), or one long token mixing letters and digits
  // (an id or a hash): nothing worth searching for.
  if (!/\p{L}/u.test(words)) return "";
  if (!words.includes(" ") && words.length >= 16 && /\d/.test(words)) {
    return "";
  }
  if (words.length <= MAX) return words;
  const cut = words.slice(0, MAX);
  const space = cut.lastIndexOf(" ");
  return space > 0 ? cut.slice(0, space) : cut;
}
