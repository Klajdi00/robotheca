// The words of a question, for keyword search (src/lib/assistant/search.ts)
// and the model test's choice of pieces (src/lib/assistant/model-test.ts).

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
