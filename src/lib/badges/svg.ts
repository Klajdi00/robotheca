// README badges for creators (docs/RELIABILITY_PLAN.md, step A3, the
// owner's go of 2026-10-23): "Listed on Robotheca" and the live
// buildability label and score, each linking back to the robot's page.
// Flat badges, 20px high, in the site's black theme; text in Verdana (the
// font READMEs can rely on: an SVG image cannot load web fonts there), its
// width estimated from Verdana's metrics at 11px.

const HEIGHT = 20;
const FONT = "Verdana,Geneva,DejaVu Sans,sans-serif";
const PAD = 6;
const ICON = 14;

/** Verdana's advance widths at 11px for printable ASCII (approximate). */
const WIDTHS: Record<string, number> = {
  " ": 3.87,
  "!": 4.33,
  "(": 4.54,
  ")": 4.54,
  ",": 3.87,
  "-": 4.33,
  ".": 3.87,
  "/": 4.9,
  ":": 4.33,
  "·": 3.87,
  "–": 6.12,
  "0": 7,
  "1": 7,
  "2": 7,
  "3": 7,
  "4": 7,
  "5": 7,
  "6": 7,
  "7": 7,
  "8": 7,
  "9": 7,
  A: 7.51,
  B: 7.53,
  C: 7.68,
  D: 8.47,
  E: 6.95,
  F: 6.32,
  G: 8.53,
  H: 8.26,
  I: 4.6,
  J: 5,
  K: 7.62,
  L: 6.12,
  M: 9.27,
  N: 8.23,
  O: 8.65,
  P: 6.64,
  Q: 8.65,
  R: 7.65,
  S: 7.52,
  T: 6.78,
  U: 8.05,
  V: 7.52,
  W: 10.87,
  X: 7.53,
  Y: 6.77,
  Z: 7.53,
  a: 6.61,
  b: 6.85,
  c: 5.73,
  d: 6.85,
  e: 6.55,
  f: 3.87,
  g: 6.85,
  h: 6.96,
  i: 3.02,
  j: 3.79,
  k: 6.51,
  l: 3.02,
  m: 10.71,
  n: 6.96,
  o: 6.67,
  p: 6.85,
  q: 6.85,
  r: 4.69,
  s: 5.73,
  t: 4.33,
  u: 6.96,
  v: 6.51,
  w: 8.98,
  x: 6.51,
  y: 6.51,
  z: 5.77,
};

/** The text's width in pixels at 11px Verdana, rounded up. */
export function textWidth(text: string): number {
  let width = 0;
  for (const ch of text) width += WIDTHS[ch] ?? 7;
  return Math.ceil(width);
}

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** The site's colors (docs/DESIGN.md): background, then text. */
export const BADGE_COLORS = {
  label: ["#1F1F23", "#F5F5F6"],
  accent: ["#1F6FEB", "#FFFFFF"],
  ready: ["#0D2A1A", "#8EE3AE"],
  effort: ["#33200B", "#F7BD84"],
  incomplete: ["#24242A", "#D4D4D8"],
} as const;

type Colors = readonly [string, string];

/** The logo ("Arm R", src/app/icon.svg) without its tile, 14px. */
function logo(x: number): string {
  return `<svg x="${x}" y="3" width="${ICON}" height="${ICON}" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M14 40V12h12a7.5 7.5 0 0 1 0 15H14M23 27l10.5 13" stroke="#F5F5F6" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="39" width="15" height="4.5" rx="2.25" fill="#1F6FEB"/><circle cx="14" cy="12" r="3.8" fill="#1F1F23" stroke="#1F6FEB" stroke-width="3"/><circle cx="23" cy="27" r="3.8" fill="#1F1F23" stroke="#1F6FEB" stroke-width="3"/><circle cx="34.5" cy="41" r="2.8" fill="#1F6FEB"/></svg>`;
}

/** A two-part badge: the logo and a label on the left, a message on the right. */
export function badge(
  label: string,
  message: string,
  colors: { label: Colors; message: Colors },
): string {
  const left = PAD + ICON + 4 + textWidth(label) + PAD;
  const right = PAD + textWidth(message) + PAD;
  const width = left + right;
  const title = `${label}: ${message}`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" viewBox="0 0 ${width} ${HEIGHT}" role="img" aria-label="${escapeXml(title)}">`,
    `<title>${escapeXml(title)}</title>`,
    `<clipPath id="r"><rect width="${width}" height="${HEIGHT}" rx="3"/></clipPath>`,
    `<g clip-path="url(#r)">`,
    `<rect width="${left}" height="${HEIGHT}" fill="${colors.label[0]}"/>`,
    `<rect x="${left}" width="${right}" height="${HEIGHT}" fill="${colors.message[0]}"/>`,
    `</g>`,
    logo(PAD),
    `<g font-family="${FONT}" font-size="11">`,
    `<text x="${PAD + ICON + 4}" y="14" fill="${colors.label[1]}">${escapeXml(label)}</text>`,
    `<text x="${left + PAD}" y="14" fill="${colors.message[1]}">${escapeXml(message)}</text>`,
    `</g>`,
    `</svg>`,
  ].join("");
}

/** "Listed on Robotheca". */
export function listedBadge(): string {
  return badge("Listed on", "Robotheca", {
    label: BADGE_COLORS.label,
    message: BADGE_COLORS.accent,
  });
}

/** The colors of a score label, as the site's status dots (DESIGN.md). */
export function labelColors(label: string): Colors {
  if (label === "Ready to build") return BADGE_COLORS.ready;
  if (label === "Incomplete documentation") return BADGE_COLORS.incomplete;
  return BADGE_COLORS.effort;
}

/** "Robotheca | Ready to build 92/100", or "not scored yet". */
export function scoreBadge(
  score: { total: number; label: string } | null,
): string {
  if (!score) {
    return badge("Robotheca", "not scored yet", {
      label: BADGE_COLORS.label,
      message: BADGE_COLORS.incomplete,
    });
  }
  return badge("Robotheca", `${score.label} ${score.total}/100`, {
    label: BADGE_COLORS.label,
    message: labelColors(score.label),
  });
}

/** For a robot that is not (or no longer) public: a neutral badge. */
export function missingBadge(): string {
  return badge("Robotheca", "not listed", {
    label: BADGE_COLORS.label,
    message: BADGE_COLORS.incomplete,
  });
}
