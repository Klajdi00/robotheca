import Papa from "papaparse";
import {
  cellLink,
  cellNumber,
  cellText,
  cellUnit,
  type Currency,
  headerCurrencies,
  headerCurrency,
  valueCurrency,
} from "./cells";

// Reads a bill of materials from a CSV file or from Markdown tables (BOM.md,
// README.md). Input is untrusted: sizes are capped and nothing is executed.
// Prices are kept in the currency they are written in, never converted.

export type BomCategory =
  "MOTORS" | "ELECTRONICS" | "MECHANICAL" | "SENSORS" | "OTHER";

/**
 * What the creator's heading above a table says its parts are for
 * (2026-10-21): "optional" (extras, spares), "tools" (configuration tools,
 * consumables) or "option" (one of several alternatives: "Wiring Option A").
 * None: parts the robot needs. Only needed parts and the cheapest option
 * count in a total.
 */
export type BomGroup = "optional" | "tools" | "option";

export interface BomLine {
  /** 1-based, in reading order; robot.yaml part_links point to it. */
  position: number;
  name: string;
  /** Guessed from the part name; a filter, not a fact. */
  category: BomCategory;
  quantity?: number;
  unit?: string;
  unitPrice?: number;
  totalPrice?: number;
  /** ISO 4217. Set whenever a price is: a price never comes without it. */
  currency?: Currency;
  supplier?: string;
  supplierUrl?: string;
  euSupplierUrl?: string;
  partFile?: string;
  /** The creator's heading above the line's table (Markdown only). */
  section?: string;
  group?: BomGroup;
  /**
   * For an option: the heading above it. Options under one heading are
   * alternatives to each other (JetBot: Camera, Wi-Fi and Wheels are three
   * separate choices).
   */
  choice?: string;
}

export type BomFormat = "csv" | "markdown";

export type BomFailure = "unsupported_format" | "too_large" | "no_parts_table";

export type BomResult =
  | {
      ok: true;
      format: BomFormat;
      lines: BomLine[];
      /** Parts tables found, and which of them (1-based) were read. */
      partsTables: number;
      tablesUsed: number[];
      /** The total the document states in its text, if any. */
      statedTotal?: StatedTotal;
    }
  | { ok: false; reason: BomFailure };

export const MAX_BOM_BYTES = 512 * 1024;
export const MAX_BOM_LINES = 1000;
const MAX_CELL = 1000;

export function bomFormatOf(path: string): BomFormat | undefined {
  if (/\.(csv|tsv)$/i.test(path)) return "csv";
  if (/\.(md|markdown)$/i.test(path)) return "markdown";
  return undefined;
}

type Table = {
  headers: string[];
  rows: string[][];
  section?: string;
  group?: BomGroup;
  choice?: string;
  /** The table's lines in the text (0-based, end excluded). */
  from?: number;
  to?: number;
};

/** A total written in the text: "costs approximately $567", "$40-55 USD". */
export interface StatedTotal {
  min: number;
  max: number;
  currency: Currency;
  /**
   * An upper bound only: "should be under $400" (Open Duck Mini v2),
   * "less than 15,000 RMB" (2026-10-21). Then min is 0 and max the bound.
   */
  under?: true;
}

/** Words right before an amount that make it an upper bound. */
const UNDER =
  /\b(under|below|less than|up to|no more than|at most|max(imum)?)\s*$/i;

// --- Finding tables ---------------------------------------------------------

// GitHub accepts a single dash per cell: "| - | :-: |".
const SEPARATOR =
  /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$|^\s*\|\s*:?-+:?\s*\|\s*$/;

function splitRow(line: string): string[] {
  const cells = line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split(/(?<!\\)\|/);
  return cells.map((c) => c.replace(/\\\|/g, "|").trim().slice(0, MAX_CELL));
}

/** "## Optional Components", or a line in bold alone: "**Electronics**". */
const HEADING =
  /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$|^\s*\*\*([^*|]{2,80})\*\*:?\s*$/;

const OPTIONAL_SECTION =
  /\b(optional|extras?|spares?|spare parts|upgrades?|add-?ons?|nice[- ]to[- ]have|accessor(y|ies))\b|可选|选配|备用/i;
const TOOLS_SECTION = /\b(tools?|tooling|consumables|equipment)\b|工具|耗材/i;
const OPTION_SECTION =
  /\b([Oo]ption|[Vv]ariant|[Aa]lternative|[Cc]hoice|[Bb]uild)\s+([A-Z]|\d{1,2})\b|方案\s*[一二三四A-Z0-9]/;

/** What a heading path says its parts are for; the deepest heading wins. */
function groupOf(headings: string[]): BomGroup | undefined {
  for (const heading of [...headings].reverse()) {
    if (OPTIONAL_SECTION.test(heading)) return "optional";
    if (TOOLS_SECTION.test(heading)) return "tools";
    if (OPTION_SECTION.test(heading)) return "option";
  }
  return undefined;
}

function markdownTables(text: string): Table[] {
  const lines = text.split(/\r?\n/);
  const tables: Table[] = [];
  // The headings above the current line, by level ("##" is level 2).
  let headings: string[] = [];
  for (let i = 0; i + 1 < lines.length; i++) {
    const heading = lines[i].match(HEADING);
    if (heading) {
      const level = heading[1]?.length ?? 6;
      const title = cellText(heading[2] ?? heading[3]).slice(0, 120);
      headings = [...headings.slice(0, level - 1), title];
      continue;
    }
    if (!lines[i].includes("|") || !SEPARATOR.test(lines[i + 1])) continue;
    const headers = splitRow(lines[i]);
    const rows: string[][] = [];
    // A table written without outer pipes may put a plain line between its
    // rows as a heading ("Motors and electronics", Manuel 1.0, 2026-10-30).
    const pipeless = !lines[i].trim().startsWith("|");
    let j = i + 2;
    for (; j < lines.length; j++) {
      if (!lines[j].includes("|")) {
        if (
          pipeless &&
          lines[j].trim() &&
          !HEADING.test(lines[j]) &&
          (lines[j + 1] ?? "").includes("|")
        ) {
          continue;
        }
        break;
      }
      if (!SEPARATOR.test(lines[j])) rows.push(splitRow(lines[j]));
    }
    const named = headings.filter(Boolean);
    const group = groupOf(named);
    tables.push({
      headers,
      rows,
      ...(named.length > 0 && { section: named[named.length - 1] }),
      ...(group && { group }),
      ...(group === "option" && { choice: named[named.length - 2] ?? "" }),
      from: i,
      to: j,
    });
    i = j - 1;
  }
  return tables;
}

/**
 * Parts tables written in HTML inside a Markdown file (LazyBot's README,
 * 2026-10-30): rows and cells, links kept as Markdown so cellLink and
 * cellText read them; images and other tags are dropped by cellText.
 */
const HTML_TABLE = /<table[\s\S]*?<\/table>/gi;

function htmlCell(raw: string): string {
  return raw
    .replace(
      /<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
      (_, href: string, text: string) => `[${text}](${href})`,
    )
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_CELL);
}

function htmlTables(text: string): Table[] {
  const out: Table[] = [];
  for (const m of text.matchAll(HTML_TABLE)) {
    const rows = [...m[0].matchAll(/<tr[\s\S]*?<\/tr>/gi)].map((tr) =>
      [...tr[0].matchAll(/<t([hd])[^>]*>([\s\S]*?)<\/t\1>/gi)].map((c) =>
        htmlCell(c[2]),
      ),
    );
    if (rows.length < 2) continue;
    const from = text.slice(0, m.index).split(/\r?\n/).length - 1;
    out.push({
      headers: rows[0],
      rows: rows.slice(1),
      from,
      to: from + m[0].split(/\r?\n/).length,
    });
  }
  return out;
}

/** A Markdown document's tables, Markdown and HTML, in reading order. */
function documentTables(text: string): Table[] {
  return [...markdownTables(text), ...htmlTables(text)].sort(
    (a, b) => (a.from ?? 0) - (b.from ?? 0),
  );
}

// A total written in prose ("a Microban robot costs approximately $567",
// "Total cost is approximately $40-55 USD", "TOTAL:49713CNY"): a sentence
// with a word about the whole cost, then an amount with its currency.
const TOTAL_WORDS =
  /\b(total|costs?|budget|approximately|approx|roughly|in (hardware|parts|components))\b|合计|总计|总价|成本|预算/i;
// 'for example "$15-$25"' shows how prices are written, not a total (oomwoo,
// 2026-10-21).
const EXAMPLE = /\b(for example|for instance|e\.g\.|such as)|例如|比如/i;
const NUMBER = String.raw`\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:[.,]\d+)?`;
const MONEY = new RegExp(
  String.raw`(US\$|\$|€|£|¥|￥|₹)\s?(${NUMBER})(?:\s?(?:-|–|~|to)\s?(?:US\$|\$|€|£|¥|￥|₹)?\s?(${NUMBER}))?(?:\s?(USD|EUR|GBP|CNY|RMB|JPY|INR))?` +
    String.raw`|(${NUMBER})(?:\s?(?:-|–|~|to)\s?(${NUMBER}))?\s?(USD|EUR|GBP|CNY|RMB|JPY|INR|元|\$|€|£|₹)`,
  "gi",
);
const PER_PIECE = /^\s*(each|per\b|\/\s*(pc|pcs|piece|unit|ea)\b|a piece)/i;

function currencyOf(mark: string, cjk: boolean): Currency | undefined {
  const code = mark.toUpperCase();
  if (code === "RMB" || mark === "元") return "CNY";
  if (["USD", "EUR", "GBP", "CNY", "JPY", "INR"].includes(code))
    return code as Currency;
  if (mark === "€") return "EUR";
  if (mark === "₹") return "INR";
  if (mark === "£") return "GBP";
  if (mark === "$" || code === "US$") return "USD";
  // "¥" alone: yuan in Chinese text, otherwise unknown (yuan or yen).
  if (mark === "¥" || mark === "￥") return cjk ? "CNY" : undefined;
  return undefined;
}

/**
 * The first total the text states outside its tables, as a range (one value:
 * min = max). Amounts followed by "each" or "per …" are prices, not totals.
 */
export function statedTotalIn(
  text: string,
  skip: Array<{ from: number; to: number }> = [],
  /**
   * For a README, where prose names many prices: only a range ("$50-60 in
   * hardware components") or a sentence that says "total".
   */
  strict = false,
): StatedTotal | undefined {
  const lines = text.split(/\r?\n/);
  const cjk = CJK.test(text);
  for (let i = 0; i < lines.length; i++) {
    if (skip.some((s) => i >= s.from && i < s.to)) continue;
    const line = lines[i].replace(/\*\*|__|`/g, "");
    if (!TOTAL_WORDS.test(line) || EXAMPLE.test(line)) continue;
    const saysTotal = /\btotal\b|合计|总计|总价/i.test(line);
    for (const m of line.matchAll(MONEY)) {
      if (PER_PIECE.test(line.slice((m.index ?? 0) + m[0].length))) continue;
      const [low, high, mark] = m[2]
        ? [m[2], m[3], m[4] ?? m[1]]
        : [m[5], m[6], m[7]];
      const currency = currencyOf(mark, cjk);
      const min = cellNumber(low);
      const max = high ? cellNumber(high) : min;
      if (!currency || min === undefined || max === undefined) continue;
      if (min <= 0) continue;
      // "should be under $400": an upper bound, also in a README.
      const under =
        min === max && UNDER.test(line.slice(0, m.index ?? 0).trimEnd());
      if (under) return { min: 0, max, currency, under: true };
      if (strict && min === max && !saysTotal) continue;
      return { min: Math.min(min, max), max: Math.max(min, max), currency };
    }
  }
  return undefined;
}

/** The total a Markdown file states in its prose, its tables left out. */
export function proseTotal(
  text: string,
  strict = false,
): StatedTotal | undefined {
  const spans = documentTables(text).map((t) => ({
    from: t.from ?? 0,
    to: t.to ?? 0,
  }));
  return statedTotalIn(text, spans, strict);
}

function csvTable(text: string): Table[] {
  const parsed = Papa.parse<string[]>(text.replace(/^﻿/, ""), {
    skipEmptyLines: "greedy",
    preview: MAX_BOM_LINES + 1,
  });
  const [headers, ...rows] = parsed.data;
  if (!headers) return [];
  const cut = (cells: string[]) =>
    cells.map((c) => String(c).slice(0, MAX_CELL));
  return [{ headers: cut(headers), rows: rows.map(cut) }];
}

// --- Understanding columns --------------------------------------------------

type Role =
  | "name"
  | "description"
  | "quantity"
  | "unitPrice"
  | "totalPrice"
  | "link"
  | "supplier"
  | "file"
  | "unit"
  | "currency";

/** Chinese, Japanese and Korean characters (CJK unified ideographs). */
const CJK = /[㐀-鿿]/;

/**
 * Chinese column names ("名称", "数量", "单价（元）"…). The unit or currency in
 * brackets or after a slash is not part of the name.
 */
function chineseRoleOf(header: string): Role | undefined {
  const h = cellText(header)
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/[\s:：/／]|人民币|rmb|[¥￥]|(?<!单)元(?![件器])/gi, "");
  if (/^(总价|总金额|金额|合计|小计|总计)$/.test(h)) return "totalPrice";
  if (/^(单价|价格|售价|参考价|参考价格|参考单价)$/.test(h)) return "unitPrice";
  if (/^(数量|个数|用量|件数|数目)$/.test(h)) return "quantity";
  if (/^(链接|购买链接|淘宝链接|商品链接|购买地址|网址|购买渠道)$/.test(h))
    return "link";
  if (/^(供应商|商家|店铺|卖家)$/.test(h)) return "supplier";
  if (
    // "物料名" too (Venus-1, 2026-10-30).
    /^(名称|名字|零件|零件名|零件名称|物料|物料名|物料名称|器件|器件名|器件名称|元件|元器件|部件|部件名|部件名称|材料|材料名|材料名称|品名|商品|商品名称)$/.test(
      h,
    )
  ) {
    return "name";
  }
  if (/^(描述|说明|规格|型号|规格型号|型号规格|备注)$/.test(h))
    return "description";
  if (/^(文件|文件名|模型文件)$/.test(h)) return "file";
  if (/^单位$/.test(h)) return "unit";
  return undefined;
}

/** A header as roleOf compares it: lower case, letters, "#" and "/". */
function normalHeader(header: string): string {
  return cellText(header)
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z#/ ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Headers that may only number the rows: a quantity column with another
 * name wins over them (MARPY's "# | Component | Qty", batch 6, 2026-10-21).
 */
const ROW_NUMBER = /^(#|no|nr|number)$/;

function roleOf(header: string): Role | undefined {
  if (CJK.test(header)) {
    const role = chineseRoleOf(header);
    if (role) return role;
  }
  const h = normalHeader(header);
  if (/^(line )?total( cost| price)?$|^subtotal$|^extended/.test(h))
    return "totalPrice";
  // "price (total)": the line's price, not one piece's (HACK-FLY-32's
  // BOM.md, item 17 decision 6, 2026-10-30).
  if (/^(price|cost)$/.test(h) && /\(\s*total\s*\)/i.test(header))
    return "totalPrice";
  // "Cost per JetBot": what the line costs for one robot, its total
  // ("per unit", "per piece" stay a piece's price, below).
  if (
    /^(cost|price) per (?!(unit|part|item|piece|pc|pcs|each)$)[a-z]+$/.test(h)
  )
    return "totalPrice";
  if (
    /^unit (cost|price)|^((reference|ref|estimated|est|approx|approximate|typical) )?(cost|price)( each| per (unit|part|item|piece)| usd| eur)?$|^(cost|price) [a-z]{2,3}$/.test(
      h,
    ) ||
    // "Price in Germany (Euro)" (AcroMonk, 2026-10-30).
    /^(cost|price) in [a-z ]+$/.test(h)
  ) {
    return "unitPrice";
  }
  // "total # req" and "qty required": the JPL Open Source Rover's 94 parts
  // were missed until 2026-10-21; "qnty" and "qtd" (Portuguese) too.
  if (
    /^(qty|qnty|qtd|quantity|quantidade|cantidad|amount|count|pcs|number|nr|no|#|units needed|needed|required|(total )?(# ?req|# ?required|qty req(uired)?|quantity required|# needed|qty needed)|total qty|qty total)$/.test(
      h,
    ) ||
    // "Quantity Per Arm" (Giraffe), "Minimum needed" (Manuel 1.0), 2026-10-30.
    /^(qty|quantity) per [a-z]+$|^min(imum)? (needed|qty|quantity)$/.test(h)
  )
    return "quantity";
  if (
    /^(buy|link|links|url|purchase|where to buy|reference|shop|store|product link|buy link|purchase link)( [a-z]{2})?$/.test(
      h,
    )
  ) {
    return "link";
  }
  if (/^(supplier|vendor|seller|distributor)$/.test(h)) return "supplier";
  // A currency per line, beside a bare "unit_price" (MABEL's core.csv,
  // USD and CNY lines, 2026-11-05).
  if (/^(currency|curr|ccy)$/.test(h)) return "currency";
  if (
    // "Material" (AcroMonk, 2026-10-30): taken only when no other column names
    // the part (the first name column wins).
    /^(part|part name|parts|name|short name|item|item name|items|component|components|article|product|part description|material)$/.test(
      h,
    )
  ) {
    return "name";
  }
  if (/^desc(ription)?$/.test(h)) return "description";
  if (/^(file|file name|filename|stl|stl file|model file|step file)$/.test(h))
    return "file";
  if (/^units?$/.test(h)) return "unit";
  return undefined;
}

/** A price header that says "per piece": "Unit price", "Price each", "单价". */
const PER_UNIT_HEADER =
  /unit\s*(cost|price)|(cost|price)\s*(each|per\s*(unit|part|item|piece|pc))|^\W*each\W*$|单价/i;

interface Columns {
  /** Columns joined to form the part name. */
  name: number[];
  /**
   * Absent: a table with a part name and the line's own price but no count
   * ("| Component | Price | Notes |", Sawppy's budget, 2026-10-30): each
   * price is that line's, one lot.
   */
  quantity?: number;
  /**
   * The price and shop columns of a role, preferred first: a line takes the
   * first one that has a value (AM-ARM200 gives a China price and Taobao
   * link where its US/EU ones are empty).
   */
  unitPrices: number[];
  /**
   * Price columns whose header does not say "per piece" ("Price", "Est.
   * price", "Cost"): the price of one piece or of the whole line, decided
   * per cell ("each", "for 20") or by the document's stated total.
   */
  genericPrices: number[];
  totalPrices: number[];
  supplier?: number;
  supplierLinks: number[];
  euLink?: number;
  file?: number;
  unit?: number;
  /** The line's currency, for prices whose header and cell name none. */
  currency?: number;
}

/**
 * The columns of a role in order of preference: those naming EUR first,
 * then USD, then any other currency, then the rest, in table order.
 */
function ordered(indexes: number[], headers: string[]): number[] {
  const rank = (i: number) => {
    const named = headerCurrencies(headers[i]);
    if (named.includes("EUR")) return 0;
    if (named.includes("USD")) return 1;
    return named.length > 0 ? 2 : 3;
  };
  return [...indexes].sort((a, b) => rank(a) - rank(b) || a - b);
}

function columnsOf(headers: string[]): Columns | undefined {
  const byRole = new Map<Role, number[]>();
  headers.forEach((header, i) => {
    const role = roleOf(header);
    if (role) byRole.set(role, [...(byRole.get(role) ?? []), i]);
  });
  const quantities = byRole.get("quantity") ?? [];
  const quantity =
    quantities.find((i) => !ROW_NUMBER.test(normalHeader(headers[i]))) ??
    quantities[0];
  const nameColumn = byRole.get("name")?.[0];
  const description = byRole.get("description")?.[0];
  // A parts table needs a part name and a quantity. Without a name column,
  // the unlabelled columns before the quantity plus the description make the
  // name: "M3 | 8 mm | 10 | DIN 912" → "M3 8 mm DIN 912".
  let name: number[] = [];
  if (nameColumn !== undefined) name = [nameColumn];
  else if (description !== undefined && quantity !== undefined) {
    const labelled = new Set([...byRole.values()].flat());
    name = [
      ...headers
        .map((_, i) => i)
        .filter((i) => i < quantity && !labelled.has(i)),
      description,
    ];
  }
  const unitPrices = ordered(byRole.get("unitPrice") ?? [], headers);
  if (name.length === 0) return undefined;
  // No count: only when every price column gives the line's own price, a
  // plain "Price" or a "Total Price" (Just1, 2026-10-30); a "Unit price"
  // without a count says nothing about the line (MiniLoong).
  if (
    quantity === undefined &&
    ((unitPrices.length === 0 && !byRole.has("totalPrice")) ||
      unitPrices.some((i) => PER_UNIT_HEADER.test(headers[i])))
  ) {
    return undefined;
  }

  const links = byRole.get("link") ?? [];
  const euLink = links.find((i) => headerCurrency(headers[i]) === "EUR");
  const otherLinks = links.filter((i) => i !== euLink);
  return {
    name,
    quantity,
    unitPrices,
    genericPrices: unitPrices.filter((i) => !PER_UNIT_HEADER.test(headers[i])),
    totalPrices: ordered(byRole.get("totalPrice") ?? [], headers),
    supplier: byRole.get("supplier")?.[0],
    supplierLinks: ordered(otherLinks, headers),
    euLink,
    file: byRole.get("file")?.[0],
    unit: byRole.get("unit")?.[0],
    currency: byRole.get("currency")?.[0],
  };
}

// --- Rows -------------------------------------------------------------------

const CATEGORY_RULES: Array<[BomCategory, RegExp]> = [
  [
    "ELECTRONICS",
    /\b(board|pcb|driver|controller|cable|wire|wires|connector|power supply|psu|battery|charger|raspberry|jetson|arduino|esp32|esp8266|stm32|usb|switch|regulator|converter|adapter|fuse|relay|resistor|capacitor|led)\b/i,
  ],
  [
    "MOTORS",
    /\b(servo|servos|motor|motors|stepper|actuator|gearmotor|dynamixel|esc)\b/i,
  ],
  [
    "SENSORS",
    /\b(sensor|camera|lidar|imu|encoder|depth|ultrasonic|tof|microphone|gyro)\b/i,
  ],
  [
    "MECHANICAL",
    /\b(screw|screws|bolt|nut|nuts|bearing|washer|spacer|standoff|profile|extrusion|shaft|belt|pulley|gear|gearbox|clamp|spring|filament|printed|plate|bracket|wheel|magnet|tube|rod|insert|m\d+)\b/i,
  ],
];

/** The same categories in Chinese (no word boundaries in Chinese text). */
const CHINESE_CATEGORY_RULES: Array<[BomCategory, RegExp]> = [
  [
    "ELECTRONICS",
    /主板|主控|控制板|控制器|核心板|扩展板|驱动板|驱动器|开发板|电路板|线材|电线|杜邦线|排线|数据线|连接器|接插件|插头|电源|电池|充电|开关|稳压|降压|升压|继电器|电阻|电容|单片机/,
  ],
  ["MOTORS", /舵机|电机|马达|步进|减速电机|执行器/],
  ["SENSORS", /传感器|摄像头|相机|激光雷达|雷达|陀螺仪|编码器|超声波|麦克风/],
  [
    "MECHANICAL",
    /螺丝|螺钉|螺母|螺栓|轴承|垫片|铜柱|隔离柱|型材|轴|皮带|同步带|同步轮|齿轮|弹簧|耗材|打印件|板材|支架|轮|磁铁|管|杆/,
  ],
];

function categoryOf(name: string): BomCategory {
  const rules = CJK.test(name)
    ? [...CHINESE_CATEGORY_RULES, ...CATEGORY_RULES]
    : CATEGORY_RULES;
  return rules.find(([, re]) => re.test(name))?.[0] ?? "OTHER";
}

const TOTAL_ROW = /^(grand )?(total|sum|subtotal)\b|^(合计|总计|小计|总价)/i;

// What a price cell says about itself (Microban, 2026-10-21): "$23.90 each"
// is the price of one piece, "~$2.50 for 20" the price of a pack, "~$3
// (depends on quantity)" the price of the whole line.
const PER_PIECE_CELL =
  /\beach\b|\bea\b|\/\s*(pc|pcs|piece|unit|ea)\b|\bper\s+(piece|unit|item|pc|part)\b|\bapiece\b|\/\s*个|每个/i;
const WHOLE_LINE_CELL =
  /depends on (the )?quantit|\b(in )?total\b|\bfor (all|the lot|everything)\b|\bper (lot|line)\b/i;
const PACK_CELL =
  /\bfor\s+(\d{1,5})\b|\b(?:pack|bag|set|box|lot|kit|roll)\s+of\s+(\d{1,5})\b|\((\d{1,5})\s*(?:pcs|pieces|pc)\)|\/\s*(\d{1,5})\s*(?:pcs|pieces|pc)\b/i;

function packSize(cell: string): number | undefined {
  const m = cell.match(PACK_CELL);
  const n = Number(m?.slice(1).find(Boolean));
  return Number.isInteger(n) && n >= 2 ? n : undefined;
}

/** A line as read, before the document's stated total settles its prices. */
type ReadLine = Omit<BomLine, "position"> & {
  /** A "Price" cell on a line of several pieces: per piece or per line? */
  ambiguous?: true;
};

const cents = (n: number) => Math.round(n * 100) / 100;

/**
 * Links on a part's name that lead to its documentation, not to a shop:
 * the repository, docs and wiki sites, spec pages, chats and videos (the
 * dry run of 2026-10-30: Intel's spec page, PX4's docs, a Telegram post).
 */
const NOT_A_SHOP =
  /^https?:\/\/(([^/]*\.)?(github|githubusercontent|wikipedia|youtube|readthedocs)\.(com|org|io)|(docs|wiki|ark|developer|developers)\.[^/]+|t\.me|youtu\.be)(\/|$)|\/(docs?|wiki|datasheets?)\/|\.pdf($|[?#])/i;

function linesOf(table: Table, columns: Columns): ReadLine[] {
  const at = (row: string[], i?: number) =>
    i === undefined ? "" : (row[i] ?? "");
  const out: ReadLine[] = [];

  for (const row of table.rows) {
    const name = columns.name
      .map((i) => cellText(at(row, i)))
      .filter((part) => part && part !== "—" && part !== "-")
      .join(" ");
    if (!name || TOTAL_ROW.test(name)) continue;
    // A heading inside the table: a bold name and nothing else on the row
    // ("**(For flight controller)**", HACK-FLY-32, 2026-10-30).
    if (
      /^\s*(\*\*|__)[\s\S]*(\*\*|__)\s*$/.test(at(row, columns.name[0])) &&
      row.every((cell, i) => columns.name.includes(i) || !cellText(cell))
    ) {
      continue;
    }

    const line: ReadLine = {
      name,
      category: categoryOf(name),
    };
    const quantityCell = at(row, columns.quantity);
    const quantity = cellNumber(quantityCell);
    if (quantity !== undefined) line.quantity = quantity;
    const unit =
      cellUnit(quantityCell) ?? (cellText(at(row, columns.unit)) || undefined);
    if (unit) line.unit = unit;

    // A price with its currency, from the first column of the role that has
    // one; every price carries its currency, and when the file does not say
    // which (a bare number, or "¥" for yuan or yen) the price is left out.
    // A currency column names it for the line ("USD", "CNY").
    const lineCurrency =
      columns.currency === undefined
        ? undefined
        : valueCurrency(at(row, columns.currency));
    const priceIn = (
      indexes: number[],
      currency?: Currency,
    ): { value: number; currency: Currency; index: number } | undefined => {
      for (const index of indexes) {
        const cell = at(row, index);
        const value = cellNumber(cell);
        if (value === undefined) continue;
        const named = headerCurrency(table.headers[index]);
        const written = valueCurrency(cell);
        // "539.00 $" under "Price in Germany (Euro)" (AcroMonk, 2026-10-30):
        // the column and the cell disagree, so the price is left out.
        if (named && written && named !== written) continue;
        // The same when the line's currency column says another one.
        const stated = named ?? written;
        if (stated && lineCurrency && stated !== lineCurrency) continue;
        const found =
          stated ??
          lineCurrency ??
          // "¥12" in a table with Chinese column names: yuan.
          (/[¥￥]/.test(cell) && CJK.test(table.headers.join(""))
            ? "CNY"
            : undefined);
        if (!found || (currency && found !== currency)) continue;
        return { value, currency: found, index };
      }
      return undefined;
    };
    const unitPrice = priceIn(columns.unitPrices);
    // The line total in the same currency as the unit price.
    const totalPrice = priceIn(columns.totalPrices, unitPrice?.currency);
    if (totalPrice) line.totalPrice = totalPrice.value;
    if (unitPrice && columns.quantity === undefined) {
      // No count: the price is the line's own, one lot (decision 5).
      line.totalPrice ??= unitPrice.value;
    } else if (unitPrice) {
      const cell = cellText(at(row, unitPrice.index));
      const pack = packSize(cell);
      if (totalPrice || PER_PIECE_CELL.test(cell)) {
        line.unitPrice = unitPrice.value;
      } else if (pack) {
        // Whole packs: 4 shims from packs of 20 cost one pack.
        line.totalPrice = cents(
          unitPrice.value * Math.ceil((quantity ?? 1) / pack),
        );
      } else if (WHOLE_LINE_CELL.test(cell)) {
        line.totalPrice = unitPrice.value;
      } else {
        line.unitPrice = unitPrice.value;
        if (
          (quantity ?? 1) > 1 &&
          columns.genericPrices.includes(unitPrice.index)
        ) {
          line.ambiguous = true;
        }
      }
    }
    const currency = unitPrice?.currency ?? totalPrice?.currency;
    if (currency) line.currency = currency;

    const supplierCell = at(row, columns.supplier);
    // No link column: use the first link elsewhere in the row (e.g. "Notes").
    // Otherwise the first link column with a link on this line.
    const linkCell =
      columns.supplierLinks.length === 0 && columns.euLink === undefined
        ? (row.find((cell, i) => !columns.name.includes(i) && cellLink(cell)) ??
          "")
        : (columns.supplierLinks
            .map((i) => at(row, i))
            .find((cell) => cellLink(cell)) ?? "");
    // Else a link on the part's name, when it leads to a shop rather than to
    // the repository ("[Micro metal gear motor](https://www.pololu.com/…)",
    // DigiArm, 2026-10-30).
    const nameLink = cellLink(at(row, columns.name[0]));
    const supplierUrl =
      cellLink(linkCell) ??
      cellLink(supplierCell) ??
      (nameLink && !NOT_A_SHOP.test(nameLink) ? nameLink : undefined);
    if (supplierUrl) line.supplierUrl = supplierUrl;
    const euSupplierUrl = cellLink(at(row, columns.euLink));
    if (euSupplierUrl) line.euSupplierUrl = euSupplierUrl;
    const supplier = cellText(supplierCell) || cellText(linkCell);
    if (supplier && supplier.length <= 60 && !/^https?:/i.test(supplier)) {
      line.supplier = supplier;
    }
    const file = cellText(at(row, columns.file));
    if (file) line.partFile = file;
    if (table.section) line.section = table.section;
    if (table.group) line.group = table.group;
    if (table.choice !== undefined) line.choice = table.choice;

    out.push(line);
  }

  // A table without a count is a parts list only when it prices its lines:
  // at least three, and every line it keeps (2026-10-30).
  if (columns.quantity === undefined) {
    const priced = out.filter((l) => l.totalPrice !== undefined);
    return priced.length >= 3 ? priced : [];
  }

  // Quantities the prices contradict (Roboto Origin's row numbers, 2026-10-21):
  // when, on most lines with a unit price and a line total, the quantity
  // does not make them agree but the total is a whole number of unit prices,
  // that number is the quantity.
  const checkable = out.filter(
    (l) =>
      l.quantity !== undefined && !!l.unitPrice && l.totalPrice !== undefined,
  );
  const contradicted = checkable.filter((l) => {
    const pieces = l.totalPrice! / l.unitPrice!;
    return (
      Math.abs(l.quantity! * l.unitPrice! - l.totalPrice!) >
        Math.max(0.01, l.totalPrice! * 0.005) &&
      Math.round(pieces) >= 1 &&
      Math.abs(pieces - Math.round(pieces)) < 0.01
    );
  });
  if (contradicted.length >= 2 && contradicted.length * 2 >= checkable.length) {
    for (const l of contradicted) {
      l.quantity = Math.round(l.totalPrice! / l.unitPrice!);
    }
  }
  return out;
}

/**
 * Settles the ambiguous "Price" cells with the document's stated total: per
 * piece or per line, whichever makes the parts the robot needs add up
 * closer to it (MARPY's "Est. Price", 2026-10-21). Without a stated total
 * they stay per piece, as before.
 */
function settlePrices(lines: ReadLine[], stated: StatedTotal): void {
  if (!lines.some((l) => l.ambiguous)) return;
  const needed = lines.filter(
    (l) =>
      !l.group &&
      l.currency === stated.currency &&
      (l.unitPrice !== undefined || l.totalPrice !== undefined),
  );
  if (!needed.some((l) => l.ambiguous)) return;
  const sum = (perLine: boolean) =>
    needed.reduce(
      (n, l) =>
        n +
        (l.totalPrice ??
          (perLine && l.ambiguous
            ? l.unitPrice!
            : l.unitPrice! * (l.quantity ?? 1))),
      0,
    );
  const off = (x: number) =>
    x >= stated.min && x <= stated.max
      ? 0
      : Math.abs(Math.log(x / (x < stated.min ? stated.min : stated.max)));
  if (off(sum(true)) >= off(sum(false))) return;
  for (const l of lines) {
    if (!l.ambiguous) continue;
    l.totalPrice = l.unitPrice;
    delete l.unitPrice;
  }
}

export interface BomOptions {
  /**
   * Parts tables to read, 1-based among the tables that look like parts
   * lists. Default: all of them, except alternatives (see parseBom).
   */
  tables?: number[];
}

/** A part's name for comparing tables: no notes in brackets, case, spaces or punctuation. */
function sameName(name: string): string {
  return name
    .normalize("NFKC")
    .replace(/\([^)]*\)|\[[^\]]*\]/g, "")
    .toLowerCase()
    .replace(/[\s\p{P}]/gu, "");
}

/** Whether most lines have a price. */
function priced(lines: Omit<BomLine, "position">[]): boolean {
  const withPrice = lines.filter(
    (l) => l.unitPrice !== undefined || l.totalPrice !== undefined,
  );
  return withPrice.length * 2 > lines.length;
}

/**
 * Read a BOM. Several parts tables in one file are read as sections of one
 * list, except a table whose parts mostly repeat the earlier ones: that is
 * usually an alternative kit ("one arm" after "two arms", a 5V version after
 * a 12V one) and is skipped, or the same list again with prices (a cost
 * table after a parts table), which then replaces the unpriced table before
 * it. Names are compared without notes in brackets ("Arduino UNO (兼容板)"
 * repeats "Arduino UNO"). When that guess is wrong (two different arms
 * sharing parts), pass `tables` explicitly.
 */
/**
 * A parts list written as bullets, each with its unit price and count:
 * "* SC09舵机 单价47元，7个，[shop](https://…)" (the hand exoskeleton,
 * 2026-10-30). Read only when the document has no parts table; a bullet
 * without a count ("一次10米长") is one lot (decision 5).
 */
const BULLET_PRICE =
  /^\s*[*-]\s+(.+?)\s*单价\s*(\d+(?:\.\d+)?)\s*元(?:[，,]\s*(\d+)\s*(?:个|只|件|套|根|片|块))?/;

function bulletLines(text: string): ReadLine[] {
  const out: ReadLine[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const m = raw.match(BULLET_PRICE);
    if (!m) continue;
    const name = cellText(m[1]).replace(/[，,:：]+$/, "");
    if (!name) continue;
    const line: ReadLine = {
      name,
      category: categoryOf(name),
      unitPrice: Number(m[2]),
      currency: "CNY",
    };
    if (m[3]) line.quantity = Number(m[3]);
    const link = cellLink(raw);
    if (link) line.supplierUrl = link;
    out.push(line);
  }
  return out.length >= 3 ? out : [];
}

export function parseBom(
  text: string,
  format: BomFormat,
  options: BomOptions = {},
): BomResult {
  if (text.length > MAX_BOM_BYTES) return { ok: false, reason: "too_large" };

  const tables = format === "csv" ? csvTable(text) : documentTables(text);
  const lines: ReadLine[] = [];
  const seen = new Set<string>();
  const used: number[] = [];
  let partsTables = 0;
  // The last table read: where its lines start.
  let last: { start: number; lines: ReadLine[] } | null = null;

  for (const table of tables) {
    const columns = columnsOf(table.headers);
    if (!columns) continue;
    const tableLines = linesOf(table, columns);
    if (tableLines.length === 0) continue;
    const index = ++partsTables;

    if (options.tables) {
      if (!options.tables.includes(index)) continue;
    } else {
      const repeated = tableLines.filter((l) => seen.has(sameName(l.name)));
      if (lines.length > 0 && repeated.length * 2 >= tableLines.length) {
        if (last && !priced(last.lines) && priced(tableLines)) {
          lines.splice(last.start, last.lines.length, ...tableLines);
          used[used.length - 1] = index;
          last = { start: last.start, lines: tableLines };
          for (const line of tableLines) seen.add(sameName(line.name));
        }
        continue;
      }
    }

    used.push(index);
    last = { start: lines.length, lines: tableLines };
    for (const line of tableLines) {
      seen.add(sameName(line.name));
      lines.push(line);
    }
  }

  if (lines.length === 0 && format === "markdown" && !options.tables) {
    const bullets = bulletLines(text);
    if (bullets.length > 0) {
      partsTables = 1;
      used.push(1);
      lines.push(...bullets);
    }
  }
  if (lines.length === 0) return { ok: false, reason: "no_parts_table" };
  const statedTotal =
    format === "markdown"
      ? statedTotalIn(
          text,
          tables.map((t) => ({ from: t.from ?? 0, to: t.to ?? 0 })),
        )
      : undefined;
  if (statedTotal) settlePrices(lines, statedTotal);
  return {
    ok: true,
    format,
    partsTables,
    tablesUsed: used,
    ...(statedTotal && { statedTotal }),
    lines: lines.slice(0, MAX_BOM_LINES).map((l, i) => {
      const { ambiguous: _, ...line } = l;
      return { position: i + 1, ...line };
    }),
  };
}

/** Text from raw bytes: UTF-8 by default, UTF-16 when the file says so. */
export function decodeBomBytes(bytes: Uint8Array): string {
  const [a, b] = bytes;
  const encoding =
    a === 0xff && b === 0xfe
      ? "utf-16le"
      : a === 0xfe && b === 0xff
        ? "utf-16be"
        : "utf-8";
  return new TextDecoder(encoding).decode(bytes).replace(/^﻿/, "");
}
