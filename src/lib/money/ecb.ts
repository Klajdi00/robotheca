// ECB euro foreign exchange reference rates. Used ONLY to filter and sort by
// budget and to show "≈ €X" next to non-euro prices; stored and displayed
// prices always keep their own currency.

export interface EurRates {
  /** Date of the ECB reference rates, YYYY-MM-DD. */
  date: string;
  /** Units of each currency per 1 EUR, e.g. { USD: 1.1225 }. EUR is 1. */
  perEur: Record<string, number>;
}

export const ECB_DAILY_URL =
  "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";

/** Read the ECB daily XML. Returns null if it does not look right. */
export function parseEcbXml(xml: string): EurRates | null {
  const date = xml.match(/<Cube\s+time=['"](\d{4}-\d{2}-\d{2})['"]/)?.[1];
  if (!date) return null;
  const perEur: Record<string, number> = { EUR: 1 };
  for (const match of xml.matchAll(
    /<Cube\s+currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]\s*\/>/g,
  )) {
    const rate = Number(match[2]);
    if (Number.isFinite(rate) && rate > 0) perEur[match[1]] = rate;
  }
  return Object.keys(perEur).length > 1 ? { date, perEur } : null;
}

/** Amount in euros, or null when the currency has no ECB rate. */
export function toEur(
  amount: number,
  currency: string,
  rates: EurRates | null,
): number | null {
  if (currency === "EUR") return amount;
  const rate = rates?.perEur[currency];
  return rate ? amount / rate : null;
}
