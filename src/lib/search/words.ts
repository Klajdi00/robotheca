// How a search's words match an entry (the missions, 2026-10-21: "robot
// dog", "classroom", "SO-100" and "beginner" found nothing). Every word must
// be found, in any order; a word also matches the words people use for the
// same thing (a robot dog is a quadruped); a model name matches with or
// without its dashes and spaces (SO-100 = SO100 = so 100); and words every
// entry would match ("robot", "open source") are not needed.

/** Lower case, accents off: "Électronique" → "electronique". */
export function fold(text: string): string {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Letters and digits only: "SO-ARM 100" → "soarm100". */
const compact = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** Words people use for the same thing; each list matches any of its words. */
const SAME = [
  ["dog", "quadruped", "four-legged", "four legged"],
  ["humanoid", "biped", "bipedal"],
  ["arm", "manipulator", "robotic arm"],
  ["rover", "wheeled", "car"],
  ["drone", "quadcopter", "uav"],
  [
    "classroom",
    "class",
    "school",
    "teacher",
    "teaching",
    "student",
    "education",
    "educational",
    "workshop",
    "kids",
    "children",
    "course",
  ],
  ["beginner", "starter", "first build", "easy"],
  ["cheap", "low-cost", "low cost", "affordable", "inexpensive", "budget"],
  ["printed", "printable", "3d-printed", "printer"],
];

const ALTERNATIVES = new Map<string, string[]>();
for (const group of SAME) {
  for (const word of group) ALTERNATIVES.set(word, group);
}

/** Words that every entry would match: not needed in the results. */
const ANY = new Set([
  "robot",
  "robots",
  "open",
  "source",
  "opensource",
  "a",
  "an",
  "the",
  "for",
  "with",
  "and",
]);

/** The query's words, folded, without the words every entry matches. */
export function queryWords(query: string): string[] {
  const words = fold(query)
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter(Boolean);
  const kept = words.filter((w) => !ANY.has(w));
  // "robot" alone still searches for robots.
  return kept.length > 0 ? kept : words;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A plural or singular form of a word for the same thing. */
const singular = (word: string) => word.replace(/(e?s)$/, "");

/**
 * Whether a word for the same thing is in the text: whole, plural allowed
 * ("car" finds "cars", never "carbon").
 */
function foundWhole(folded: string, word: string): boolean {
  return new RegExp(
    `(?<![\\p{L}\\p{N}])${escape(word)}(?:s|es)?(?![\\p{L}\\p{N}])`,
    "u",
  ).test(folded);
}

/**
 * Whether every word of the query is in the text (name, summary, type,
 * level…): as typed, anywhere ("kiwi" finds LeKiwi); through a word for the
 * same thing, whole; or, for a word with digits (a model name), without
 * dashes and spaces.
 */
export function matchesWords(text: string, words: string[]): boolean {
  const folded = fold(text);
  const tight = compact(folded);
  return words.every((word) => {
    if (folded.includes(word)) return true;
    if (/\d/.test(word) && compact(word).length >= 3) {
      if (tight.includes(compact(word))) return true;
    }
    const group =
      ALTERNATIVES.get(word) ?? ALTERNATIVES.get(singular(word)) ?? [];
    return group
      .filter((alt) => alt !== word)
      .some((alt) => foundWhole(folded, alt));
  });
}
