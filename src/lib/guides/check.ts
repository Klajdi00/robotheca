import { decodeEntities } from "./text";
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

/** A picture whose alt text is a screenshot's automatic name, with its date. */
const AUTO_SCREENSHOT =
  /!\[(?:Screenshot|Screen Shot|Capture d['’]écran|Bildschirmfoto|Schermafbeelding|Captura de pantalla|Istantanea|Zrzut ekranu|スクリーンショット|截屏|屏幕截图)[^\]]*\d{4}-\d{2}-\d{2}[^\]]*\]/gi;

/** Tokens holding a digit (12V, M3x6mm, 1000000, so101_follower), outside page code and addresses. */
export function digitTokens(text: string): Set<string> {
  // HTML codes are their characters ("&#8594;" holds no fact), and bold or
  // underline marks are not part of a number (DigiArm's "**1.**", the JPL
  // rover's "Pi 5:__"; the owner, 2026-11-05).
  const plain = unmarked(decodeEntities(text), "")
    // A screenshot's automatic name in its alt text is not a fact (Open
    // Duck's "Capture d’écran du 2025-04-25 09-55-34", 2026-11-06).
    .replace(AUTO_SCREENSHOT, "![]")
    // A footnote's own label ('<a name="footnote1">1</a>: Modified from…',
    // LeKiwi 2026-11-06) is the same pointer as its mark.
    .replace(/<a\s[^>]*footnote[^>]*>\s*\d+\s*<\/a>/gi, " ")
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
    .replace(/^(\s*(?:#+\s*)?(?:step\s+)?)\d+[.:]\s/gim, "$1")
    // "## Phase 4 - RC transmitter modification", and a step's title that
    // quotes it ("Phase 1, Step 1 - Remove shroud", JetRacer): the same,
    // wherever it stands, on both sides.
    .replace(/\b(step|phase)\s+\d+\b/gi, "$1")
    // The creator's numbering after a heading, in a step's title ("Wrist
    // Motors Housing (Tower) - 1: The tower", DigiArm).
    .replace(/(\s[-–—]\s)\d+[.:]\s/g, "$1");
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

/** Bold and underline marks out ("__Important Note…:__" reads "Important"). */
const unmarked = (text: string, by: string) => text.replace(/\*\*|__/g, by);

/** The strength levels of `text`, each with the first word that showed it. */
export function strengthLevels(text: string): Map<string, string> {
  let rest = contractions(unmarked(decodeEntities(text), " ")).toLowerCase();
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
 * A footnote's mark is a pointer, not a fact, in a table cell too (LeKiwi,
 * 2026-11-06): the creator's "<sup>[1](#footnote1)</sup>" and the steps'
 * "(footnote 1)" both read as nothing.
 */
const withoutFootnoteMarks = (s: string) =>
  s
    .replace(/<sup>\s*\[\^?\d+\]\(#[^)\s]*\)\s*<\/sup>/gi, "")
    .replace(/\[\^\d+\](?:\(#[^)\s]*\))?/g, "")
    .replace(/\s*\((?:see\s+)?footnote\s+\d+\)/gi, "");

/**
 * Text as a reader sees it, for "copied exactly": a Markdown link and the
 * same words with the address after them read alike ("[Leader](url)" and
 * "Leader (url)", SO-ARM-102 2026-10-31), and bold or code marks do not
 * count. Every word and value still has to match.
 */
const asRead = (s: string) =>
  squash(
    withoutFootnoteMarks(decodeEntities(s))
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
        // A table row as one line, as the creator writes it: a cell is never
        // read as a list's numbering ("5. Calibrate & finish", Sesame).
        ...s.tables.flatMap((t) => [
          t.caption,
          ...[t.header, ...t.rows].map((row) => `| ${row.join(" | ")} |`),
        ]),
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
  // Commands and sample output as typed, with the quote marks of a quoted
  // block left out ("> [roboclaw_wrapper-1] …", the JPL rover) and HTML
  // codes read as their characters.
  const flat = squash(decodeEntities(original).replace(/^[ \t]*>[ \t]?/gm, ""));
  const read = asRead(original);
  const exact = [
    ...steps.flatMap((s) => s.commands.map((c) => c.code)),
    ...steps.flatMap((s) => s.expected.map((e) => e.text)),
  ]
    .filter((t) => t.trim() && !flat.includes(squash(decodeEntities(t))))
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

/** Points about style the second check makes: shown, never blocking. */
const STYLE_KINDS: ReadonlySet<GuideDifference["kind"]> = new Set([
  "strength",
  "order",
]);

/**
 * Whether a difference of the second check blocks publishing: one that
 * changes a fact or leaves content out. Points about style (how strong a
 * sentence reads, the order of steps) never block (the owner, 2026-11-05);
 * the page still shows them to the person who reviews.
 */
export function blocksPublishing(d: GuideDifference): boolean {
  // A point a person checked against the source and found wrong does not
  // block either (GuideDifference.checked, the owner, 2026-11-06).
  return d.changesFact && !STYLE_KINDS.has(d.kind) && !d.checked;
}

/**
 * Problems that block publishing: the code check's (a strength word the
 * original does not have among them), and the second check's differences
 * that change a fact or leave content out (blocksPublishing).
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
    differences.filter(blocksPublishing).length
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
