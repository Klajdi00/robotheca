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

type Table = { headers: string[]; rows: string[][] };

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

function markdownTables(text: string): Table[] {
  const lines = text.split(/\r?\n/);
  const tables: Table[] = [];
  for (let i = 0; i + 1 < lines.length; i++) {
    if (!lines[i].includes("|") || !SEPARATOR.test(lines[i + 1])) continue;
    const headers = splitRow(lines[i]);
    const rows: string[][] = [];
    let j = i + 2;
    for (; j < lines.length && lines[j].includes("|"); j++) {
      if (!SEPARATOR.test(lines[j])) rows.push(splitRow(lines[j]));
    }
    tables.push({ headers, rows });
    i = j - 1;
  }
  return tables;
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
  | "unit";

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
    /^(名称|名字|零件|零件名称|物料|物料名称|器件|器件名称|元件|元器件|部件|部件名称|材料|材料名称|品名|商品|商品名称)$/.test(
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
  if (
    /^unit (cost|price)|^((reference|ref|estimated|est|approx|approximate|typical) )?(cost|price)( each| per (unit|part|item|piece)| usd| eur)?$|^(cost|price) [a-z]{2,3}$/.test(
      h,
    )
  ) {
    return "unitPrice";
  }
  // "total # req" and "qty required": the JPL Open Source Rover's 94 parts
  // were missed until 2026-10-21; "qnty" and "qtd" (Portuguese) too.
  if (
    /^(qty|qnty|qtd|quantity|quantidade|cantidad|amount|count|pcs|number|nr|no|#|units needed|needed|required|(total )?(# ?req|# ?required|qty req(uired)?|quantity required|# needed|qty needed)|total qty|qty total)$/.test(
      h,
    )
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
  if (
    /^(part|part name|parts|name|short name|item|item name|items|component|components|article|product|part description)$/.test(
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

interface Columns {
  /** Columns joined to form the part name. */
  name: number[];
  quantity: number;
  /**
   * The price and shop columns of a role, preferred first: a line takes the
   * first one that has a value (AM-ARM200 gives a China price and Taobao
   * link where its US/EU ones are empty).
   */
  unitPrices: number[];
  totalPrices: number[];
  supplier?: number;
  supplierLinks: number[];
  euLink?: number;
  file?: number;
  unit?: number;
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
  if (name.length === 0 || quantity === undefined) return undefined;

  const links = byRole.get("link") ?? [];
  const euLink = links.find((i) => headerCurrency(headers[i]) === "EUR");
  const otherLinks = links.filter((i) => i !== euLink);
  return {
    name,
    quantity,
    unitPrices: ordered(byRole.get("unitPrice") ?? [], headers),
    totalPrices: ordered(byRole.get("totalPrice") ?? [], headers),
    supplier: byRole.get("supplier")?.[0],
    supplierLinks: ordered(otherLinks, headers),
    euLink,
    file: byRole.get("file")?.[0],
    unit: byRole.get("unit")?.[0],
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

function linesOf(table: Table, columns: Columns): Omit<BomLine, "position">[] {
  const at = (row: string[], i?: number) =>
    i === undefined ? "" : (row[i] ?? "");
  const out: Omit<BomLine, "position">[] = [];

  for (const row of table.rows) {
    const name = columns.name
      .map((i) => cellText(at(row, i)))
      .filter((part) => part && part !== "—" && part !== "-")
      .join(" ");
    if (!name || TOTAL_ROW.test(name)) continue;

    const line: Omit<BomLine, "position"> = {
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
    const priceIn = (
      indexes: number[],
      currency?: Currency,
    ): { value: number; currency: Currency } | undefined => {
      for (const index of indexes) {
        const cell = at(row, index);
        const value = cellNumber(cell);
        if (value === undefined) continue;
        const found =
          headerCurrency(table.headers[index]) ??
          valueCurrency(cell) ??
          // "¥12" in a table with Chinese column names: yuan.
          (/[¥￥]/.test(cell) && CJK.test(table.headers.join(""))
            ? "CNY"
            : undefined);
        if (!found || (currency && found !== currency)) continue;
        return { value, currency: found };
      }
      return undefined;
    };
    const unitPrice = priceIn(columns.unitPrices);
    // The line total in the same currency as the unit price.
    const totalPrice = priceIn(columns.totalPrices, unitPrice?.currency);
    if (unitPrice) line.unitPrice = unitPrice.value;
    if (totalPrice) line.totalPrice = totalPrice.value;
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
    const supplierUrl = cellLink(linkCell) ?? cellLink(supplierCell);
    if (supplierUrl) line.supplierUrl = supplierUrl;
    const euSupplierUrl = cellLink(at(row, columns.euLink));
    if (euSupplierUrl) line.euSupplierUrl = euSupplierUrl;
    const supplier = cellText(supplierCell) || cellText(linkCell);
    if (supplier && supplier.length <= 60 && !/^https?:/i.test(supplier)) {
      line.supplier = supplier;
    }
    const file = cellText(at(row, columns.file));
    if (file) line.partFile = file;

    out.push(line);
  }
  return out;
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
export function parseBom(
  text: string,
  format: BomFormat,
  options: BomOptions = {},
): BomResult {
  if (text.length > MAX_BOM_BYTES) return { ok: false, reason: "too_large" };

  const tables = format === "csv" ? csvTable(text) : markdownTables(text);
  const lines: Omit<BomLine, "position">[] = [];
  const seen = new Set<string>();
  const used: number[] = [];
  let partsTables = 0;
  // The last table read: where its lines start.
  let last: { start: number; lines: Omit<BomLine, "position">[] } | null = null;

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

  if (lines.length === 0) return { ok: false, reason: "no_parts_table" };
  return {
    ok: true,
    format,
    partsTables,
    tablesUsed: used,
    lines: lines
      .slice(0, MAX_BOM_LINES)
      .map((l, i) => ({ position: i + 1, ...l })),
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
