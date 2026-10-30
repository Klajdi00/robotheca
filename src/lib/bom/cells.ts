// Cleaning single BOM cells: Markdown/HTML to text, numbers, links, currency.

/** Plain text from a Markdown or CSV cell. */
export function cellText(raw: string): string {
  return raw
    .replace(/<sup>[\s\S]*?<\/sup>/gi, "") // footnote markers
    .replace(/<[^>]*>/g, "") // other HTML (images, breaks)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // Markdown images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // [text](url) → text
    .replace(/\*\*|__|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** First http(s) link in a cell: Markdown link target or bare URL. */
export function cellLink(raw: string): string | undefined {
  const candidates = [
    ...raw.matchAll(/\]\((https?:\/\/[^)\s]+)\)/gi),
    ...raw.matchAll(/(?<![(\w])(https?:\/\/[^\s)<>|\]]+)/gi),
  ].map((m) => m[1]);
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate);
      if (url.protocol === "https:" || url.protocol === "http:")
        return url.href;
    } catch {
      // not a URL
    }
  }
  return undefined;
}

/** INR since 2026-10-30 (Giraffe's "₹1,949.99", item 17 decision 6). */
export type Currency = "EUR" | "USD" | "GBP" | "CNY" | "JPY" | "INR";

/**
 * Every currency a column header names: "Unit Cost (EU)" one, "Unit Cost
 * (US/EU)" two.
 */
export function headerCurrencies(header: string): Currency[] {
  const h = header.toUpperCase();
  const found: Currency[] = [];
  if (/\bEUR?\b|\bEUROS?\b|€/.test(h)) found.push("EUR");
  if (/\bUSD?\b|\$/.test(h)) found.push("USD");
  if (/\bGBP\b|\bUK\b|£/.test(h)) found.push("GBP");
  if (
    /\bRMB\b|\bCNY\b|\bCN\b|人民币|(?<!单)元(?![件器])/.test(h) ||
    // "¥" means yuan or yen; in a Chinese header it is yuan.
    (/[¥￥]/.test(h) && /[㐀-鿿]/.test(h))
  ) {
    found.push("CNY");
  }
  if (/\bJPY\b|\bJP\b/.test(h)) found.push("JPY");
  if (/\bINR\b|₹/.test(h)) found.push("INR");
  return found;
}

/**
 * The currency a column header names, when it names exactly one: "Unit
 * Cost (US/EU)" decides nothing, and "$15.97" in it is USD (AM-ARM200's
 * prices showed as euros until 2026-10-21).
 */
export function headerCurrency(header: string): Currency | undefined {
  const found = headerCurrencies(header);
  return found.length === 1 ? found[0] : undefined;
}

/** Currency shown in a value. "¥" is left out: it can mean yuan or yen. */
export function valueCurrency(value: string): Currency | undefined {
  const code = value
    .toUpperCase()
    .match(/\b(EUR|USD|GBP|CNY|RMB|JPY|INR)\b/)?.[1];
  if (code) return code === "RMB" ? "CNY" : (code as Currency);
  if (/人民币|\d\s*元/.test(value)) return "CNY";
  if (value.includes("₹")) return "INR";
  if (value.includes("€")) return "EUR";
  if (value.includes("£")) return "GBP";
  if (value.includes("$")) return "USD";
  return undefined;
}

/**
 * A number from a cell: "$13.89", "40€", "12,50 €", "1,234.5", "~7".
 * Returns undefined for "TBD", "$xx", "-", ranges and empty cells.
 */
export function cellNumber(raw: string): number | undefined {
  const text = cellText(raw);
  if (/\d\s*[-–]\s*\d/.test(text)) return undefined; // a range: not one value
  const match = text.match(/\d[\d.,]*/);
  if (!match) return undefined;
  let digits = match[0].replace(/[.,]$/, "");
  const lastComma = digits.lastIndexOf(",");
  const lastDot = digits.lastIndexOf(".");
  if (lastComma > lastDot) {
    // "12,50" or "1.234,5": the comma is the decimal separator
    const decimals = digits.length - lastComma - 1;
    digits =
      decimals === 3 && lastDot === -1
        ? digits.replace(/,/g, "") // "1,234": thousands
        : digits.replace(/\./g, "").replace(",", ".");
  } else {
    digits = digits.replace(/,/g, "");
  }
  const value = Number(digits);
  return Number.isFinite(value) ? value : undefined;
}

/** "0.5 m" → unit "m". Counts ("pcs", "x") are not units. */
export function cellUnit(raw: string): string | undefined {
  const match = cellText(raw).match(/^\s*[\d.,]+\s*(mm|cm|m|g|kg|ml|l)\b/i);
  return match?.[1].toLowerCase();
}
