// Model numbers in parts-list lines: what "What can I build with my parts?"
// (Phase 8) matches on. A model number is a token with letters and at least
// two digits (STS3215, XL330-M077-T, ESP32-S3, PCA9685, MG995), or a
// well-known board named in words (Raspberry Pi 5, Arduino Uno). Lines
// without one are generic (screws, cables, printed parts) and are never
// matched: guessing would tell someone they can build a robot they can't.

export interface ModelNumber {
  /** As shown: "STS3215", "ESP32-C3", "Raspberry Pi 5". */
  label: string;
  /** For comparison: upper case, without spaces, hyphens, dots or underscores. */
  key: string;
}

/** The comparison key of a model number as someone types or picks it. */
export function partKey(label: string): string {
  return label
    .normalize("NFKC")
    .toUpperCase()
    .replace(/[\s\-_.]/g, "");
}

// Boards whose model is written in words. Only exact models: "Raspberry Pi"
// alone names no model, so it stays generic.
const BOARDS: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
  [
    /(?:raspberry\s*pi|树莓派)\s*(zero\s*2\s*w|pico\s*2\s*w|pico\s*2|pico\s*w|pico|cm[345]|[345](?=\s|b|$|[^\d.])|zero\s*w|zero)/i,
    (m) => `Raspberry Pi ${tidy(m[1])}`,
  ],
  [
    /arduino\s*(uno|mega\s*2560|mega|nano\s*every|nano\s*33\s*ble|nano\s*esp32|nano|micro|leonardo|due|pro\s*mini)\b/i,
    (m) => `Arduino ${tidy(m[1])}`,
  ],
  [
    /jetson\s*(orin\s*nano|orin\s*nx|agx\s*orin|xavier\s*nx|nano)\b/i,
    (m) => `Jetson ${tidy(m[1])}`,
  ],
  [/teensy\s*(4\.1|4\.0|3\.2)/i, (m) => `Teensy ${m[1]}`],
];

// A line about something for a board ("Raspberry Pi 5 power supply",
// "树莓派电源") is not the board.
const ACCESSORY =
  /\b(power\s*supply|psu|charger|case|enclosure|cooler|heat\s*sink|heatsink|fan|cable|adapter|shield|hat|mount|holder|bracket|stand)\b|电源|外壳|散热|风扇|数据线|连接线|排线|杜邦线|支架|充电/i;

/** "zero 2 w" → "Zero 2 W", "mega  2560" → "Mega 2560", "cm4" → "CM4". */
function tidy(words: string): string {
  return words
    .trim()
    .split(/\s+/)
    .map((w) =>
      /^(cm\d|w|nx|agx|ble|esp32)$/i.test(w)
        ? w.toUpperCase()
        : w[0].toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join(" ");
}

const UNIT =
  "(?:v|mv|kv|a|ma|mah|ah|wh|w|kw|mm|cm|m|km|in|inch|ft|g|kg|nm|kgcm|n|hz|khz|mhz|ghz|gb|mb|kb|tb|k|p|pcs|pc|x|s|ms|rpm|deg|t|mp|db|lm|ohm|r|uf|nf|pf|uh|mh|awg|l|ml)";
// "12v", "7.4V", "5V2A", "15Ah", "1080p", "40pcs": values with their units.
const VALUES = new RegExp(`^(?:[\\d.]+${UNIT})+$`, "i");

// Names of buses, standards and connectors, not parts.
const STANDARDS = new Set([
  "I2C",
  "I2S",
  "RS485",
  "RS232",
  "RJ45",
  "RJ11",
  "USB20",
  "USB30",
  "USB31",
  "USB2",
  "USB3",
  "IP65",
  "IP67",
  "IP68",
  "WIFI6",
  "BLE50",
  "BLE52",
  "LTE4G",
  "CAN20",
  "CANFD20",
  "HDMI20",
  "M2NVME",
]);

// Words in tokens that are not model numbers: "3-in-1", "12-gauge", "2-Pin",
// "10u" (a capacitor, 10 µF).
const WORDS = new Set([
  "in",
  "gauge",
  "pin",
  "pins",
  "way",
  "pk",
  "pack",
  "set",
  "ch",
  "u",
  "p",
]);

// A line about something for a part ("XL330 Frame and Idler Wheel set",
// "WS2812B 数据电平转换器", "SOARM101打印件") is not the part.
const FOR_A_PART =
  /\b(frame|idler|horn|bracket|mount|holder|case|enclosure|extension|adapter|converter|printed)\b|打印件|转换器|延长线|支架|外壳/i;

function isModelToken(token: string): boolean {
  if (token.length < 3 || token.length > 48) return false;
  if (!/[a-z]/i.test(token)) return false;
  if ((token.match(/\d/g) ?? []).length < 2) return false;
  if (VALUES.test(token)) return false;
  if (
    (token.match(/[a-z]+/gi) ?? []).every((w) => WORDS.has(w.toLowerCase()))
  ) {
    return false;
  }
  // "3x40", "140*140": sizes.
  if (/^[\d.]+x[\d.]+/i.test(token)) return false;
  // One letter and digits: designators (R10, U12), screws (M3), variants (C001).
  if (/^[a-z][\d.]+$/i.test(token)) return false;
  // Screws and bolts: M2.5x6, M3x8, M5-0.8, M8-d10-45-10, M4-12.
  if (/^m\d+(\.\d+)?([-x×*]|$)/i.test(token)) return false;
  // Cables by length: wire03-40cm.
  if (/^(wire|cable)\d/i.test(token) || /-[\d.]+(mm|cm|m)$/i.test(token)) {
    return false;
  }
  // Pin headers and 2.54 mm connectors: HDR-M-2.54_1x4, XH2.54-4AW.
  if (/^hdr-/i.test(token) || token.includes("2.54")) return false;
  // Battery packs: 2S2P, 3S1P.
  if (/^\d+s\d*p?$/i.test(token)) return false;
  // Hex values: I2C addresses (0x2D).
  if (/^0x[0-9a-f]+$/i.test(token)) return false;
  // Supply ratings: DC5V, AC220V.
  if (/^(dc|ac)[\d.]+/i.test(token)) return false;
  // SMD packages: LED-0805_B, R0603.
  if (/^(led|res|cap|r|c)[-_]?(0201|0402|0603|0805|1206)/i.test(token)) {
    return false;
  }
  // JST connector series: PH2.0, ZH1.5.
  if (/^(ph|xh|zh|sh|gh|eh)\d\.\d/i.test(token)) return false;
  return !STANDARDS.has(partKey(token));
}

/** Text outside brackets: "(C001)", "(4GB)" and "（兼容板）" are variants or notes. */
function outsideBrackets(text: string): string {
  let depth = 0;
  let out = "";
  for (const ch of text) {
    if (ch === "(" || ch === "[") {
      depth++;
      out += " ";
    } else if (ch === ")" || ch === "]") {
      if (depth > 0) depth--;
      out += " ";
    } else if (depth === 0) out += ch;
  }
  return out;
}

/** Shown as written when the writer mixed cases ("DualEye"), else upper case. */
function shown(token: string): string {
  return /[a-z]/.test(token) && /[A-Z]/.test(token)
    ? token
    : token.toUpperCase();
}

/** Every model number a line names, in order: a board first, then tokens. */
function candidates(name: string): ModelNumber[] {
  const text = outsideBrackets(name.normalize("NFKC"));
  const found: ModelNumber[] = [];
  if (!ACCESSORY.test(text)) {
    for (const [pattern, label] of BOARDS) {
      const m = text.match(pattern);
      if (m) {
        const board = label(m);
        found.push({ label: board, key: partKey(board) });
        break;
      }
    }
  }
  // Tokens: letters, digits and the joiners inside model numbers. Chinese
  // text, spaces, commas and slashes separate them ("MG995/MG996R": the
  // first alternative comes first).
  if (FOR_A_PART.test(text)) return found;
  const tokens: string[] = [];
  for (const raw of text.split(/[^A-Za-z0-9\-_.+]+/)) {
    const token = raw
      .replace(/^[-_.+]+|[-_.+]+$/g, "")
      // LCSC's catalogue number after the part: SS8050_C541705.
      .replace(/[-_]C\d{5,}$/i, "");
    if (isModelToken(token)) tokens.push(token);
  }
  // "XT30 to XT60 adapter": a line joining two parts is neither of them.
  if (
    tokens.length >= 2 &&
    new RegExp(
      `${escape(tokens[0])}\\s*(?:to|转|->|→)\\s*${escape(tokens[1])}`,
      "i",
    ).test(text)
  ) {
    return found;
  }
  for (const token of tokens) {
    found.push({ label: shown(token), key: partKey(token) });
  }
  return found;
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The model number a parts-list line names, or null for a generic line. */
export function lineModelNumber(name: string): ModelNumber | null {
  return candidates(name)[0] ?? null;
}

// A project's own drawing numbers (ATOM-01-005, ATOM-01-012…): parts made
// for that robot, not something anyone owns. Recognised when at least five
// lines of one list share the prefix; the line's next model number counts
// instead ("ATOM-01-033 超核HI13" → HI13).
const DRAWING_NUMBER = /^([A-Z]+-\d{2,}-)\d{2,}$/i;
const DRAWING_LINES = 5;

/** The model number of every line of one parts list (null: generic). */
export function listModelNumbers(names: string[]): Array<ModelNumber | null> {
  const all = names.map(candidates);
  const lines = new Map<string, number>();
  for (const found of all) {
    const prefixes = new Set(
      found.flatMap(
        (m) => m.label.match(DRAWING_NUMBER)?.[1].toUpperCase() ?? [],
      ),
    );
    for (const p of prefixes) lines.set(p, (lines.get(p) ?? 0) + 1);
  }
  const drawing = (m: ModelNumber) => {
    const prefix = m.label.match(DRAWING_NUMBER)?.[1].toUpperCase();
    return prefix !== undefined && (lines.get(prefix) ?? 0) >= DRAWING_LINES;
  };
  return all.map((found) => found.find((m) => !drawing(m)) ?? null);
}
