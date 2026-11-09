// Search inside parts lists (item 22.19, the owner, 2026-11-04 and
// 2026-11-09): which robots use a part, by its name or model ("STS3215",
// "ESP32", "Dynamixel XL330"). Every word must be in one line of a robot's
// parts list. A word with digits (a model) matches without dashes and spaces
// (XL-330 = XL330) and inside a longer model (ESP32 finds ESP32-S3); a word
// of letters matches the start of a word, so "arm" never finds "harmonic"
// and "servo" finds "servos". Pure: tested, and shared with the loader.

import { fold, queryWords } from "@/lib/search/words";

/** A search shorter than this (letters and digits) is not run. */
export const MIN_PART_SEARCH = 2;

/** Letters and digits only: "XL330-M077" → "xl330m077". */
const compact = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The words of a part search, folded; empty when it is too short. */
export function partWords(text: string): string[] {
  if (compact(fold(text)).length < MIN_PART_SEARCH) return [];
  return queryWords(text).filter((w) => compact(w).length > 0);
}

/** Whether one parts-list line holds every word. */
export function lineMatches(line: string, words: string[]): boolean {
  if (words.length === 0) return false;
  const folded = fold(line);
  const tight = compact(folded);
  return words.every((word) => {
    if (/\d/.test(word)) return tight.includes(compact(word));
    return new RegExp(`(?<![\\p{L}\\p{N}])${escape(word)}`, "u").test(folded);
  });
}

/**
 * The word a database can look for first, before every line is checked
 * here: a model if there is one (the most selective), else the longest
 * word; as the database compares it (a model compacted, a word as typed).
 * Null: nothing to look for.
 */
export function prefilterWord(
  words: string[],
): { text: string; compact: boolean } | null {
  const model = (w: string) => (/\d/.test(w) ? 1 : 0);
  const longest = [...words].sort(
    (a, b) => model(b) - model(a) || compact(b).length - compact(a).length,
  )[0];
  if (!longest) return null;
  return /\d/.test(longest)
    ? { text: compact(longest), compact: true }
    : { text: longest, compact: false };
}

export interface PartLine {
  name: string;
  quantity: number | null;
}

/** What a robot's card shows of its parts list for a search. */
export interface PartHit {
  /** The first matching line, as the creator wrote it. */
  line: string;
  quantity: number | null;
  /** Other matching lines in the same list. */
  more: number;
}

/** A robot's hit for a search, or null when no line matches. */
export function partHit(lines: PartLine[], words: string[]): PartHit | null {
  const found = lines.filter((l) => lineMatches(l.name, words));
  if (found.length === 0) return null;
  return {
    line: found[0].name,
    quantity: found[0].quantity,
    more: found.length - 1,
  };
}

/** "STS3215 servo ×9", "+ 2 more lines". */
export function partHitText(hit: PartHit): string {
  const quantity =
    hit.quantity !== null && hit.quantity !== 1
      ? ` ×${Number.isInteger(hit.quantity) ? hit.quantity : hit.quantity.toFixed(1)}`
      : "";
  const more =
    hit.more > 0
      ? `, and ${hit.more} more ${hit.more === 1 ? "line" : "lines"}`
      : "";
  return `${hit.line}${quantity}${more}`;
}
