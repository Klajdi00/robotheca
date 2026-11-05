// A step's note in the creator's own words (the owner, 2026-11-04: the JPL
// rover's "Tip" passages read "Note: Tip: …"): a line that starts with the
// creator's label (Tip, Note, Warning, Caution) is shown under that label,
// as written; any other line under "Note".

const LABEL = /^(tip|note|warning|caution)\s*:\s*/i;

export function noteLabel(line: string): { label: string; text: string } {
  const m = line.match(LABEL);
  if (!m) return { label: "Note", text: line };
  return { label: m[1], text: line.slice(m[0].length) };
}
