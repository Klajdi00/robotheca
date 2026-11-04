import type { CodeCheck, GuideDifference, GuideStep } from "./types";

// The code layer of the second check (docs/GUIDES_PLAN.md, the owner's
// additions of 2026-10-31): every number, size, ID and port of the original
// section is in the steps and nothing else; commands, sample output and
// table cells are copied exactly; pictures and videos neither lost nor
// added; and no word makes an instruction stronger or weaker than the
// creator wrote ("No screws are needed" never becomes "Do not use screws").
// Its findings are never overruled by the model's.

const LINK = /https?:\/\/[^\s"')>\]]+/g;
const MEDIA = /\.(mp4|webm|mov|png|jpe?g|gif|webp|svg)(?:[?#].*)?$/i;

/** Tokens holding a digit (12V, M3x6mm, 1000000, so101_follower), outside page code and addresses. */
export function digitTokens(text: string): Set<string> {
  const plain = text
    .replace(/<\/?[a-zA-Z][^>]*>/g, " ")
    .replace(LINK, " ")
    // A footnote marker ("[7](#myfootnote7)", Koch 2026-10-31) is not a
    // fact; another link to a place in the page keeps its words only.
    .replace(/\[\^?\d+\]\(#[^)\s]*\)/g, " ")
    .replace(/\]\(#[^)\s]*\)/g, "]")
    // The same marker written out in the steps ("(footnote 7)", "see
    // footnote 14: myfootnote14", Koch 2026-11-04): a pointer, not a fact.
    .replace(/#?\b[a-z_]*footnote[_-]?\d+\b/gi, " ")
    .replace(/\bfootnote\s+\d+\b/gi, " ")
    // A list's or a heading's own numbering ("6. Set for supports…",
    // "### 1. Find the USB ports", "### Step 1: Choose a Printer") is not
    // a fact: the guide numbers its own steps.
    .replace(/^(\s*(?:#+\s*)?(?:step\s+)?)\d+[.:]\s/gim, "$1");
  return new Set(
    (plain.match(/[A-Za-z0-9_./:+-]*\d[A-Za-z0-9_./:+-]*/g) ?? [])
      .map((t) => t.replace(/^[.:+-]+|[.:+-]+$/g, ""))
      .filter(Boolean),
  );
}

/**
 * Words that set how strong an instruction is, by level: words of one
 * level are the same strength ("required", "needed"). A level the steps
 * use and the original does not is flagged; the model's check looks at
 * the rest. Longest first, so "must not" is not also "must".
 */
export const STRENGTH_LEVELS: ReadonlyArray<readonly [string, string]> = [
  // "You don't need to" is not a prohibition: read before "do not".
  ["do not need to", "not required"],
  ["does not need to", "not required"],
  ["do not have to", "not required"],
  ["does not have to", "not required"],
  ["no need to", "not required"],
  ["must not", "forbidden"],
  ["do not", "forbidden"],
  ["never", "forbidden"],
  ["should not", "advised against"],
  ["avoid", "advised against"],
  ["not required", "not required"],
  ["not needed", "not required"],
  ["not necessary", "not required"],
  ["must", "required"],
  ["need to", "required"],
  ["needs to", "required"],
  ["have to", "required"],
  ["has to", "required"],
  ["required", "required"],
  ["needed", "required"],
  ["necessary", "required"],
  ["always", "always"],
  ["should", "recommended"],
  ["recommended", "recommended"],
  ["optionally", "optional"],
  ["optional", "optional"],
  ["important", "important"],
];

const contractions = (text: string) =>
  text
    .replace(/\bdon['’]t\b/gi, "do not")
    .replace(/\bdoesn['’]t\b/gi, "does not")
    .replace(/\bshouldn['’]t\b/gi, "should not")
    .replace(/\bmustn['’]t\b/gi, "must not")
    .replace(/\bisn['’]t (required|needed)\b/gi, "not $1")
    .replace(/\baren['’]t (required|needed)\b/gi, "not $1");

/** The strength levels of `text`, each with the first word that showed it. */
export function strengthLevels(text: string): Map<string, string> {
  let rest = contractions(text).toLowerCase();
  const found = new Map<string, string>();
  for (const [word, level] of STRENGTH_LEVELS) {
    const re = new RegExp(`\\b${word.replace(/ /g, "\\s+")}\\b`, "g");
    if (re.test(rest)) {
      if (!found.has(level)) found.set(level, word);
      rest = rest.replace(re, " ");
    }
  }
  return found;
}

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * Text as a reader sees it, for "copied exactly": a Markdown link and the
 * same words with the address after them read alike ("[Leader](url)" and
 * "Leader (url)", SO-ARM-102 2026-10-31), and bold or code marks do not
 * count. Every word and value still has to match.
 */
const asRead = (s: string) =>
  squash(
    s
      .replace(/\[([^\]]*)\]\(([^)\s]*)\)/g, "$1 $2")
      .replace(/\((https?:\/\/[^)\s]+)\)/g, "$1")
      .replace(/\*\*|__|`/g, ""),
  );

/** Everything a builder reads in the steps, as one text. */
export function stepsText(steps: GuideStep[]): string {
  return steps
    .map((s) =>
      [
        s.title,
        s.time,
        ...s.needs,
        ...s.actions,
        ...s.commands.map((c) => c.code),
        ...s.expected.map((e) => e.text),
        ...s.tables.flatMap((t) => [t.caption, ...t.header, ...t.rows.flat()]),
        ...s.warnings,
        ...(s.captions ?? []),
      ].join("\n"),
    )
    .join("\n");
}

export function codeCheck(original: string, steps: GuideStep[]): CodeCheck {
  const text = stepsText(steps);
  const src = digitTokens(original);
  const out = digitTokens(text);
  const flat = squash(original);
  const read = asRead(original);
  const exact = [
    ...steps.flatMap((s) => s.commands.map((c) => c.code)),
    ...steps.flatMap((s) => s.expected.map((e) => e.text)),
  ]
    .filter((t) => t.trim() && !flat.includes(squash(t)))
    .concat(
      // Table cells as read: the words and values, not the link syntax.
      steps
        .flatMap((s) =>
          s.tables.flatMap((t) => [...t.header, ...t.rows.flat()]),
        )
        .filter((t) => t.trim() && !read.includes(asRead(t))),
    );
  const links = new Set(original.match(LINK) ?? []);
  const media = steps.flatMap((s) => s.media);
  const originalStrength = strengthLevels(original);
  return {
    added: [...out].filter((t) => !src.has(t)),
    missing: [...src].filter((t) => !out.has(t)),
    notExact: [...new Set(exact)],
    badMedia: media.filter((m) => !links.has(m) && !original.includes(m)),
    lostMedia: [...links].filter((u) => MEDIA.test(u) && !media.includes(u)),
    strength: [...strengthLevels(text)]
      .filter(([level]) => !originalStrength.has(level))
      .map(([level, word]) => `"${word}" (${level})`),
  };
}

/**
 * The second check's list without its confirmations: an entry whose
 * original and adapted words are the same is not a difference (the model
 * sometimes lists one to say "unchanged").
 */
export function realDifferences(
  differences: GuideDifference[],
): GuideDifference[] {
  return differences.filter(
    (d) => !d.original.trim() || squash(d.original) !== squash(d.adapted),
  );
}

/**
 * Problems that block publishing: the code check's (a strength word the
 * original does not have among them), and differences the second check
 * says change a fact or how strong an instruction is (it must mark every
 * strength change so).
 */
export function blockingCount(
  code: CodeCheck,
  differences: GuideDifference[],
): number {
  return (
    code.added.length +
    code.missing.length +
    code.notExact.length +
    code.badMedia.length +
    code.lostMedia.length +
    code.strength.length +
    differences.filter((d) => d.changesFact).length
  );
}

/** What the writer is told to fix in its next round, in plain words. */
export function findings(
  code: CodeCheck,
  differences: GuideDifference[],
): string[] {
  return [
    ...code.added.map(
      (t) =>
        `"${t}" is not in the section: remove it, or copy the section's exact value. Never add a count or number.`,
    ),
    ...code.missing.map(
      (t) => `"${t}" from the section is missing: include it exactly.`,
    ),
    ...code.notExact.map(
      (t) =>
        `Not copied exactly from the section (labels go in "label", never in "code"): ${t}`,
    ),
    ...code.badMedia.map(
      (m) => `This media address is not in the section: ${m}`,
    ),
    ...code.lostMedia.map(
      (m) => `This media address from the section is missing: ${m}`,
    ),
    ...code.strength.map(
      (w) =>
        `The steps say ${w} where the section does not: keep the creator's own wording, never stronger or weaker.`,
    ),
    ...differences
      .filter((d) => d.changesFact)
      .map((d) => `Difference to fix: ${d.note} (original: "${d.original}")`),
  ];
}
