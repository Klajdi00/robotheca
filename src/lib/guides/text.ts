// The creator's text as a reader sees it, shared by the guide check and the
// guide page (the owner, 2026-11-05: show the creator's "↔" and emphasis,
// and never block a guide on how a character was typed). HTML codes such as
// "&harr;" or "&#8594;" are the characters they stand for.

const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  harr: "↔",
  rarr: "→",
  larr: "←",
  uarr: "↑",
  darr: "↓",
  hArr: "⇔",
  rArr: "⇒",
  lArr: "⇐",
  deg: "°",
  plusmn: "±",
  times: "×",
  divide: "÷",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  micro: "µ",
  ohm: "Ω",
  Omega: "Ω",
  copy: "©",
  reg: "®",
  trade: "™",
  middot: "·",
  bull: "•",
  le: "≤",
  ge: "≥",
  ne: "≠",
  asymp: "≈",
  infin: "∞",
  sup2: "²",
  sup3: "³",
  frac12: "½",
  frac14: "¼",
  frac34: "¾",
  laquo: "«",
  raquo: "»",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

const ENTITY = /&(#x[0-9a-f]{1,6}|#[0-9]{1,7}|[a-z][a-z0-9]{1,8});/gi;

/** "4pin &harr; Dupont" → "4pin ↔ Dupont"; an unknown name stays as written. */
export function decodeEntities(text: string): string {
  return text.replace(ENTITY, (all, name: string) => {
    if (name[0] === "#") {
      const code =
        name[1] === "x" || name[1] === "X"
          ? parseInt(name.slice(2), 16)
          : parseInt(name.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : all;
    }
    return NAMED[name] ?? all;
  });
}
