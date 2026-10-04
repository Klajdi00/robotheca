import "server-only";
import { readFile } from "node:fs/promises";
import { ECB_DAILY_URL, type EurRates, parseEcbXml } from "./ecb";

// The ECB publishes once per working day: cache for 6 hours. If the ECB is
// unreachable, the last good rates of this process are used; with none, the
// site works without "≈ €" amounts and budget filters skip other currencies.

const REVALIDATE_SECONDS = 6 * 60 * 60;
let lastGood: EurRates | null = null;

export async function getEurRates(): Promise<EurRates | null> {
  // Tests pin the rates to a saved ECB file.
  const fixture = process.env.EXCHANGE_RATES_FIXTURE;
  if (fixture) return parseEcbXml(await readFile(fixture, "utf8"));

  try {
    const response = await fetch(ECB_DAILY_URL, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return lastGood;
    const rates = parseEcbXml(await response.text());
    if (rates) lastGood = rates;
    return rates ?? lastGood;
  } catch {
    return lastGood;
  }
}
