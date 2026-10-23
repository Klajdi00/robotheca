// A build step's title as shown on a robot page (2026-10-23). The import
// used to cut the AI's titles at 80 characters, often mid-sentence or
// mid-word ("…deploy the PPO policy from", "hardware/wiring.m"): 67 titles
// on 40 robots. A title is never cut mid-sentence any more: a long one is
// shortened at a natural break, or at a word with "…".

export const MAX_STEP_TITLE = 80;

/** Where a title can end: before a clause or a detail. */
const BREAKS =
  /,\s|;\s|\s[—–-]\s|\s\(|\s(?:then|and then|with|using|via|as described|as shown|following|according to|so that|before|after|while|including)\s/gi;

/** Words a title never ends on. */
const DANGLING =
  /\s+(?:a|an|the|and|or|to|of|from|with|in|on|for|by|at|as|into|onto|via|then|its|their|your)$/i;

export function stepTitle(text: string, max = MAX_STEP_TITLE): string {
  const title = text.replace(/\s+/g, " ").trim();
  if (title.length <= max) return title;
  // The last natural break that keeps a useful title.
  let end = -1;
  for (const m of title.matchAll(BREAKS)) {
    const at = m.index ?? 0;
    if (at > max) break;
    if (at >= 25) end = at;
  }
  if (end > 0) return title.slice(0, end).replace(/[\s,;:]+$/, "");
  // Otherwise whole words, without a dangling one, and "…".
  let cut = title.slice(0, max - 1);
  cut = cut.slice(0, Math.max(cut.lastIndexOf(" "), 1));
  while (DANGLING.test(cut)) cut = cut.replace(DANGLING, "");
  return `${cut.replace(/[\s,;:]+$/, "")}…`;
}
