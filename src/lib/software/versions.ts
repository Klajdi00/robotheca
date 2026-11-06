// Which version of the repository each part of a software page was read
// at (the owner, 2026-11-06: LeRobot's page showed three commits, for the
// summary, the facts and README, and "Use it", with nothing saying why).
// One line groups the parts read at the same commit, in the page's order,
// each group with the day it was last read when Robotheca stores one.
// Pure: no database.

export interface ReadPart {
  /** "the summary", "the facts", "the README", "the install commands". */
  what: string;
  commit: string | null;
  at: Date | null;
}

export interface ReadGroup {
  /** The parts, joined: "the facts and the README". */
  what: string;
  commit: string;
  /** The latest day one of them was read, when known. */
  at: Date | null;
}

const joinWords = (words: string[]) =>
  words.length <= 1
    ? (words[0] ?? "")
    : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;

/**
 * The parts grouped by commit, first seen first; null when they were all
 * read at one commit (or fewer than two are shown): nothing to explain.
 */
export function readVersions(parts: ReadPart[]): ReadGroup[] | null {
  const groups = new Map<string, { what: string[]; at: Date | null }>();
  for (const part of parts) {
    if (!part.commit) continue;
    const group = groups.get(part.commit) ?? { what: [], at: null };
    // Several install blocks at one commit are named once.
    if (!group.what.includes(part.what)) group.what.push(part.what);
    if (part.at && (!group.at || part.at > group.at)) group.at = part.at;
    groups.set(part.commit, group);
  }
  if (groups.size < 2) return null;
  return [...groups].map(([commit, g]) => ({
    what: joinWords(g.what),
    commit,
    at: g.at,
  }));
}
