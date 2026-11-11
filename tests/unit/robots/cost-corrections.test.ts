import { describe, expect, it } from "vitest";
import { hasPrintedParts, leavesOutFilament } from "@/lib/robots/cost";
import { robotCost } from "@/lib/robots/cost-corrections";

const line = (quantity: number, unitPrice: number) => ({
  quantity,
  unitPrice,
  totalPrice: null,
  currency: "EUR",
});

// LeKiwi's 16 lines as the live parts list holds them (2026-11-04).
const lekiwi = [
  line(3, 24.5),
  line(1, 23.5),
  line(1, 57),
  line(2, 12),
  line(1, 10),
  line(1, 21),
  line(1, 10),
  line(1, 7),
  line(1, 45.79),
  line(1, 7.18),
  line(1, 8.99),
  line(1, 9.99),
  line(3, 13.38),
  line(12, 13.38),
  line(2, 12),
  line(1, 15),
];

describe("the creator's own total, with its source and the gap", () => {
  it("shows LeKiwi's €545.80 first, where BOM.md states it, and why the list differs", () => {
    const cost = robotCost(
      {
        sourceRepo: "https://github.com/SIGRobotics-UIUC/LeKiwi",
        estimatedCost: 545.8,
        estimatedCostCurrency: "EUR",
        statedCost: null,
      },
      lekiwi,
    );
    expect(cost).toEqual({
      amount: 545.8,
      currency: "EUR",
      source: "readme",
      label: "As the creator totals it in BOM.md, for the 12V version.",
      note: "The parts list adds up to €537.65, €8.15 less: in BOM.md, the 12V base electronics' lines add up to €112.09 against its subtotal of €118.80, and the subtotals add up to €544.36",
    });
  });

  // The owner, 2026-11-11: AgiPIX's prices are estimates ("~891.22") the
  // reader leaves, so the creator's own total from bom/BOM.md is shown.
  it("shows AgiPIX's €4,430 as the creator totals it in bom/BOM.md", () => {
    const cost = robotCost(
      {
        sourceRepo: "https://github.com/SasaKuruppuarachchi/agipix",
        estimatedCost: null,
        estimatedCostCurrency: null,
        statedCost: null,
      },
      [],
    );
    expect(cost).toMatchObject({
      amount: 4430,
      currency: "EUR",
      source: "stated",
      path: "bom/BOM.md",
      label:
        "About this, as the creator totals it in bom/BOM.md, battery included (prices checked on 7 November 2026).",
      leavesOut:
        "without the carbon-fibre cutting service, tools, chargers, spares and shipping",
    });
  });

  it("takes Microban's range from its README: the list's sum falls within it", () => {
    const cost = robotCost(
      {
        sourceRepo: "https://github.com/Rhoban/microban",
        estimatedCost: 600,
        estimatedCostCurrency: "USD",
        statedCost: null,
      },
      [{ quantity: 1, unitPrice: 567.35, totalPrice: null, currency: "USD" }],
    );
    expect(cost).toEqual({ amount: 567.35, currency: "USD", source: "parts" });
  });
});

describe("3D-printing filament", () => {
  it("is left out when a print time is known and no line prices filament", () => {
    expect(leavesOutFilament(34, [{ name: "Raspberry Pi 5" }])).toBe(true);
    expect(leavesOutFilament(34, [{ name: "PLA filament 1 kg" }])).toBe(false);
    expect(leavesOutFilament(34, [{ name: "PETG spool" }])).toBe(false);
    expect(leavesOutFilament(null, [{ name: "Raspberry Pi 5" }])).toBe(false);
  });

  // The owner, 2026-11-04: also every robot with printed parts, though no
  // print time is known.
  it("is left out for printed parts without a print time", () => {
    const pi = [{ name: "Raspberry Pi 5" }];
    expect(leavesOutFilament(null, pi, true)).toBe(true);
    expect(leavesOutFilament(null, [{ name: "PLA, 1 kg" }], true)).toBe(false);
    expect(hasPrintedParts(true, [])).toBe(true);
    expect(hasPrintedParts(false, ["Soldering iron", "3D printer"])).toBe(true);
    expect(hasPrintedParts(false, ["Soldering iron"])).toBe(false);
    expect(hasPrintedParts(false, null)).toBe(false);
  });
});
