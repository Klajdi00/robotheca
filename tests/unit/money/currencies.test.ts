import { describe, expect, it } from "vitest";
import {
  CURRENCIES,
  currencyForLanguages,
  fromEur,
  isCurrency,
} from "@/lib/money/currencies";

// The "≈" currency picker (item 22.10, the owner's choice 4C of
// 2026-11-08): ten currencies, the default from the browser's languages.

describe("the visitor's currency", () => {
  it("offers the ten currencies the owner approved", () => {
    expect(CURRENCIES.map((c) => c.code)).toEqual([
      "EUR",
      "USD",
      "GBP",
      "CHF",
      "CNY",
      "JPY",
      "KRW",
      "INR",
      "CAD",
      "AUD",
    ]);
    expect(isCurrency("USD")).toBe(true);
    expect(isCurrency("BTC")).toBe(false);
    expect(isCurrency(null)).toBe(false);
  });

  it("follows the region of the browser's first language that names one", () => {
    expect(currencyForLanguages(["en-US", "en"])).toBe("USD");
    expect(currencyForLanguages(["en-GB"])).toBe("GBP");
    expect(currencyForLanguages(["fr-CA"])).toBe("CAD");
    expect(currencyForLanguages(["de-CH"])).toBe("CHF");
    expect(currencyForLanguages(["de-AT"])).toBe("EUR");
    expect(currencyForLanguages(["bg-BG"])).toBe("EUR");
    expect(currencyForLanguages(["zh-Hans-CN"])).toBe("CNY");
    expect(currencyForLanguages(["hi-IN"])).toBe("INR");
    expect(currencyForLanguages(["en_AU"])).toBe("AUD");
    // A region we have no currency for: the next language decides.
    expect(currencyForLanguages(["pt-BR", "en-US"])).toBe("USD");
  });

  it("uses a language of one country when no region is given, else the euro", () => {
    expect(currencyForLanguages(["ja"])).toBe("JPY");
    expect(currencyForLanguages(["ko"])).toBe("KRW");
    // "en", "fr" or "zh" alone name no one country.
    expect(currencyForLanguages(["en"])).toBe("EUR");
    expect(currencyForLanguages(["zh"])).toBe("EUR");
    expect(currencyForLanguages(["zh-TW"])).toBe("EUR");
    expect(currencyForLanguages([])).toBe("EUR");
  });

  it("converts from euros at the per-euro rate", () => {
    const perEur = { USD: 1.1225, JPY: 176.99 };
    expect(fromEur(100, "EUR", perEur)).toBe(100);
    expect(fromEur(100, "USD", perEur)).toBeCloseTo(112.25);
    expect(fromEur(100, "GBP", perEur)).toBeNull();
  });
});
