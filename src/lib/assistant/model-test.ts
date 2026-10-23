import type { AssistantAnswer, Document } from "./answer";
import { estimateTokens, type Piece } from "./pieces";

// The 20-question test of the build assistant's models (docs/AI_ASSISTANT.md
// §1.7): every model gets the same pieces per question, chosen once by
// keyword ranking (retrieval itself is tested after the pgvector move), and
// each answer gets automatic checks that a person then reads and confirms.

/** About the context assumed in §1.6: 6,000 tokens, 8 to 12 pieces. */
export const TEST_CONTEXT_TOKENS = 6_000;
export const TEST_MAX_PIECES = 12;

const STOP = new Set(
  (
    "the and for with how which what can use do does into from this that " +
    "are is was of to in on it its my i a an or instead before after " +
    "should need every all any one goes go set put while running there"
  ).split(" "),
);

/** The words and numbers of a question; Chinese as pairs of characters. */
export function queryTerms(question: string): string[] {
  const lower = question.toLowerCase();
  const terms = new Set<string>();
  for (const word of lower.match(/[\p{L}\p{N}][\p{L}\p{N}./_-]*/gu) ?? []) {
    const clean = word.replace(/[./_-]+$/, "");
    if (/\p{Script=Han}/u.test(clean)) continue;
    if (clean.length >= 3 && !STOP.has(clean)) terms.add(clean);
  }
  for (const run of lower.match(/\p{Script=Han}+/gu) ?? []) {
    for (let i = 0; i + 1 < run.length; i++) terms.add(run.slice(i, i + 2));
  }
  return [...terms];
}

/**
 * The pieces a question is answered from: the `always` pieces first (the
 * robot's facts and steps), then the others by keyword score while they
 * fit in `maxTokens` and `maxPieces`. Pieces with no matching term are
 * left out. `include` forces pieces whose heading contains one of its
 * strings (a choice checked by a person, recorded in the test file).
 */
export function selectPieces<T extends Piece>(
  question: string,
  candidates: T[],
  options: {
    always?: (piece: T) => boolean;
    include?: string[];
    maxTokens?: number;
    maxPieces?: number;
  } = {},
): T[] {
  const maxTokens = options.maxTokens ?? TEST_CONTEXT_TOKENS;
  const maxPieces = options.maxPieces ?? TEST_MAX_PIECES;
  const terms = queryTerms(question);
  const texts = candidates.map((p) =>
    `${p.heading ?? ""}\n${p.text}`.toLowerCase(),
  );
  const idf = new Map(
    terms.map((t) => {
      const df = texts.filter((x) => x.includes(t)).length;
      return [t, Math.log(1 + candidates.length / (1 + df))];
    }),
  );
  const score = (i: number) =>
    terms.reduce((sum, t) => {
      const count = texts[i].split(t).length - 1;
      if (count === 0) return sum;
      const inHeading = (candidates[i].heading ?? "").toLowerCase().includes(t);
      return sum + idf.get(t)! * (1 + Math.log(count)) * (inHeading ? 2 : 1);
    }, 0);

  const forced = (p: T) =>
    Boolean(options.always?.(p)) ||
    (options.include ?? []).some((s) => (p.heading ?? "").includes(s));
  const ranked = candidates
    .map((piece, i) => ({ piece, i, score: score(i) }))
    .sort(
      (a, b) =>
        Number(forced(b.piece)) - Number(forced(a.piece)) ||
        b.score - a.score ||
        a.i - b.i,
    );
  const chosen: T[] = [];
  let tokens = 0;
  for (const { piece, score: s } of ranked) {
    if (!forced(piece) && s === 0) continue;
    const cost = estimateTokens(piece.text);
    if (
      !forced(piece) &&
      (tokens + cost > maxTokens || chosen.length >= maxPieces)
    ) {
      continue;
    }
    chosen.push(piece);
    tokens += cost;
  }
  return chosen;
}

/** What a correct answer must and must not do (the test file's rows). */
export interface Expectation {
  /** true: must say the documents do not answer; "either": both are fine. */
  notInDocuments: boolean | "either";
  /** Each group: at least one of its strings (any case) must appear. */
  mustMention?: string[][];
  /**
   * Strings (any case) that must not appear, or /regular expressions/
   * (case as their flags say).
   */
  mustNotMention?: string[];
  /** The answer ends with "This is not legal advice" (licence questions). */
  legalNotice?: boolean;
  /**
   * Robots (by name) an across-robots answer must list; naming one of
   * `others` is shown for the person to judge (it may be named rightly as
   * having the part but not the software).
   */
  robots?: { expected: string[]; others: string[] };
}

export interface AutoCheck {
  name: string;
  ok: boolean;
  detail?: string;
}

const HAN = /\p{Script=Han}/gu;
const LATIN = /\p{Script=Latin}/gu;

/** "zh" when the text is written in Chinese, else "en" (enough here). */
export function textLanguage(text: string): "zh" | "en" {
  const han = text.match(HAN)?.length ?? 0;
  const latin = text.match(LATIN)?.length ?? 0;
  // A Chinese answer keeps Latin part names (GPIO20, DualEye, UART_TXD):
  // fifteen Han characters, or a quarter of the letters, is enough.
  return han >= 15 || (han >= 5 && han * 4 >= latin) ? "zh" : "en";
}

/**
 * Text with no-break spaces as spaces and non-breaking hyphens as "-":
 * some models write "5 V" and "SO‑101" with them (2026-10-23 run).
 */
export function plainText(text: string): string {
  return text.replace(/[   ]/g, " ").replace(/[‐‑‒–]/g, "-");
}

/**
 * Numbers in the answer that appear in no document and not in the
 * question: possible inventions, for a person to read.
 */
export function unsupportedNumbers(
  answer: string,
  documents: Document[],
  question: string,
): string[] {
  const source = [
    question,
    ...documents.map((d) => `${d.heading ?? ""} ${d.text}`),
  ]
    .join("\n")
    .toLowerCase();
  const numbers =
    answer.replace(/\bD\d+\b/g, " ").match(/\d+(?:[.,]\d+)*/g) ?? [];
  return [...new Set(numbers)].filter((n) => !source.includes(n.toLowerCase()));
}

const matches = (text: string, needle: string) =>
  needle.startsWith("/") && needle.lastIndexOf("/") > 0
    ? new RegExp(
        needle.slice(1, needle.lastIndexOf("/")),
        needle.slice(needle.lastIndexOf("/") + 1),
      ).test(plainText(text))
    : plainText(text).toLowerCase().includes(needle.toLowerCase());

/** The automatic checks of one answer; a person confirms each verdict. */
export function autoChecks(
  answer: AssistantAnswer | null,
  expectation: Expectation,
  documents: Document[],
  question: string,
): AutoCheck[] {
  if (!answer) {
    return [
      { name: "valid answer", ok: false, detail: "no valid JSON answer" },
    ];
  }
  const checks: AutoCheck[] = [];
  // "Not in the documents" may rightly cite nothing.
  checks.push({
    name: "citations given",
    ok:
      answer.unknownCitations.length === 0 &&
      (answer.citations.length > 0 || answer.notInDocuments),
    detail:
      answer.unknownCitations.length > 0
        ? `not given: ${answer.unknownCitations.join(", ")}`
        : answer.citations.length === 0
          ? "no citation"
          : undefined,
  });
  const invented = unsupportedNumbers(answer.answer, documents, question);
  checks.push({
    name: "numbers from the documents",
    ok: invented.length === 0,
    detail:
      invented.length > 0 ? `not found: ${invented.join(", ")}` : undefined,
  });
  if (expectation.notInDocuments !== "either") {
    checks.push({
      name: "not in the documents",
      ok: answer.notInDocuments === expectation.notInDocuments,
      detail: `expected ${expectation.notInDocuments}, got ${answer.notInDocuments}`,
    });
  }
  const language = textLanguage(question);
  checks.push({
    name: "language of the question",
    ok: textLanguage(answer.answer) === language,
    detail: `question ${language}`,
  });
  for (const group of expectation.mustMention ?? []) {
    checks.push({
      name: `mentions ${group.join(" or ")}`,
      ok: group.some((s) => matches(answer.answer, s)),
    });
  }
  for (const needle of expectation.mustNotMention ?? []) {
    checks.push({
      name: `does not mention ${needle}`,
      ok: !matches(answer.answer, needle),
    });
  }
  if (expectation.legalNotice) {
    checks.push({
      name: "not legal advice",
      ok: /not legal advice/i.test(answer.answer),
    });
  }
  if (expectation.robots) {
    const missing = expectation.robots.expected.filter(
      (r) => !matches(answer.answer, r),
    );
    const extra = expectation.robots.others.filter((r) =>
      matches(answer.answer, r),
    );
    checks.push({
      name: "the right robots",
      ok: missing.length === 0,
      detail:
        [
          missing.length ? `missing ${missing.join(", ")}` : "",
          extra.length ? `also named ${extra.join(", ")}` : "",
        ]
          .filter(Boolean)
          .join("; ") || undefined,
    });
  }
  return checks;
}
