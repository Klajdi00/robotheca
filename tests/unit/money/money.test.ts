import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseEcbXml, toEur } from "@/lib/money/ecb";
import {
  formatApproxEur,
  formatMoney,
  formatRateDate,
} from "@/lib/money/format";
import { root } from "../robot-yaml/helpers";

const xml = readFileSync(
  path.join(root, "tests/fixtures/ecb-eurofxref-daily.xml"),
  "utf8",
);

describe("ECB reference rates", () => {
  it("reads the date and the rates per euro", () => {
    const rates = parseEcbXml(xml);
    expect(rates?.date).toBe("2026-10-02");
    expect(rates?.perEur).toMatchObject({
      EUR: 1,
      USD: 1.1225,
      CNY: 7.5259,
      GBP: 0.85033,
    });
  });

  it("rejects anything that is not the ECB file", () => {
    expect(parseEcbXml("<html>maintenance</html>")).toBeNull();
    expect(parseEcbXml("<Cube time='2026-10-02'></Cube>")).toBeNull();
  });

  it("converts to euros only for comparing", () => {
    const rates = parseEcbXml(xml);
    expect(toEur(972.06, "USD", rates)).toBeCloseTo(972.06 / 1.1225, 6);
    expect(toEur(545.8, "EUR", rates)).toBe(545.8);
    expect(toEur(10, "XYZ", rates)).toBeNull();
    expect(toEur(10, "USD", null)).toBeNull();
    expect(toEur(10, "EUR", null)).toBe(10);
  });
});

describe("formatting", () => {
  it.each([
    [545.8, "EUR", "€545.80"],
    [673, "EUR", "€673"],
    [972.06, "USD", "$972.06"],
    [12.5, "GBP", "£12.50"],
    [90, "CNY", "¥90"],
  ])("%s %s → %s", (amount, currency, text) => {
    expect(formatMoney(amount, currency)).toBe(text);
  });

  it("rounds approximate euros", () => {
    expect(formatApproxEur(865.97)).toBe("€866");
  });

  it("formats the rate date", () => {
    expect(formatRateDate("2026-10-02")).toBe("2 Oct 2026");
  });
});
