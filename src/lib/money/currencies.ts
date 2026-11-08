// The currencies a visitor may see "≈" prices in (item 22.10, the owner's
// choice 4C of 2026-11-08). Prices always stay as each creator states them;
// only the approximate figure beside them changes, at the ECB rate of the
// day. The default comes from the browser's own languages (navigator.
// languages), read in the browser only: nothing is sent anywhere and no
// location is looked up.

export const CURRENCIES = [
  { code: "EUR", name: "Euro" },
  { code: "USD", name: "US dollar" },
  { code: "GBP", name: "British pound" },
  { code: "CHF", name: "Swiss franc" },
  { code: "CNY", name: "Chinese yuan" },
  { code: "JPY", name: "Japanese yen" },
  { code: "KRW", name: "South Korean won" },
  { code: "INR", name: "Indian rupee" },
  { code: "CAD", name: "Canadian dollar" },
  { code: "AUD", name: "Australian dollar" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

export const DEFAULT_CURRENCY: CurrencyCode = "EUR";

export function isCurrency(value: unknown): value is CurrencyCode {
  return CURRENCIES.some((c) => c.code === value);
}

/** The euro area (Bulgaria from 1 January 2026), by ISO region code. */
const EURO_AREA = new Set([
  "AT",
  "BE",
  "BG",
  "CY",
  "DE",
  "EE",
  "ES",
  "FI",
  "FR",
  "GR",
  "HR",
  "IE",
  "IT",
  "LT",
  "LU",
  "LV",
  "MT",
  "NL",
  "PT",
  "SI",
  "SK",
  // They use the euro without being members.
  "AD",
  "MC",
  "SM",
  "VA",
  "ME",
  "XK",
]);

const BY_REGION: Record<string, CurrencyCode> = {
  US: "USD",
  GB: "GBP",
  CH: "CHF",
  LI: "CHF",
  CN: "CNY",
  JP: "JPY",
  KR: "KRW",
  IN: "INR",
  CA: "CAD",
  AU: "AUD",
};

/** A language written without its region ("ja") names one country. */
const BY_LANGUAGE: Record<string, CurrencyCode> = {
  ja: "JPY",
  ko: "KRW",
};

/**
 * The first of the browser's languages that names one of our currencies:
 * by its region ("en-GB" → GBP, "fr-CA" → CAD, "de-AT" → EUR), else by a
 * language spoken in one country only ("ja" → JPY). Otherwise the euro.
 */
export function currencyForLanguages(
  languages: readonly string[],
): CurrencyCode {
  for (const tag of languages) {
    const parts = tag.split(/[-_]/);
    const language = parts[0]?.toLowerCase() ?? "";
    // The region is the part of two letters (or three digits) after the
    // language and an optional script ("zh-Hans-CN").
    const region = parts
      .slice(1)
      .find((p) => /^[A-Za-z]{2}$/.test(p))
      ?.toUpperCase();
    if (region) {
      if (BY_REGION[region]) return BY_REGION[region];
      if (EURO_AREA.has(region)) return "EUR";
      continue;
    }
    if (BY_LANGUAGE[language]) return BY_LANGUAGE[language];
  }
  return DEFAULT_CURRENCY;
}

/** The amount in another currency, from per-euro rates; null without one. */
export function fromEur(
  eur: number,
  to: CurrencyCode,
  perEur: Partial<Record<string, number>>,
): number | null {
  if (to === "EUR") return eur;
  const rate = perEur[to];
  return rate ? eur * rate : null;
}
