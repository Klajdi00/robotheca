import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  budgetEur,
  byBudget,
  MAX_BUDGET,
  readBudget,
  readWorkshopForm,
  WORKSHOP_LIVE,
  workshopShown,
} from "@/lib/workshop";

// My workshop (track C, docs/ACCOUNTS_PLAN.md b): the budget, and the
// robots within it first on "What can I build?".

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("My workshop", () => {
  it("is on since the owner approved its /privacy text (2026-11-08)", () => {
    expect(WORKSHOP_LIVE).toBe(true);
    vi.stubEnv("ROBOTHECA_TEST_MODE", "");
    vi.stubEnv("WORKSHOP_PREVIEW", "");
    expect(workshopShown()).toBe(true);
  });

  it("is named on /privacy, in the data kept, downloaded and deleted", () => {
    const privacy = readFileSync(
      path.join(import.meta.dirname, "../../src/app/privacy/page.tsx"),
      "utf8",
    ).replace(/\s+/g, " ");
    expect(privacy).toContain("Your workshop:</strong> if you use My workshop");
    expect(privacy).toContain("your favourites, your workshop, your questions");
    expect(privacy).toContain("favourites, your workshop, questions to");
  });

  it("reads a budget: a whole amount in one of the ten currencies", () => {
    expect(readBudget("200", "EUR")).toEqual({ amount: 200, currency: "EUR" });
    expect(readBudget(" 1,500 ", "USD")).toEqual({
      amount: 1500,
      currency: "USD",
    });
    expect(readBudget(80, "GBP")).toEqual({ amount: 80, currency: "GBP" });
    for (const [amount, currency] of [
      ["0", "EUR"],
      ["-5", "EUR"],
      ["12.5", "EUR"],
      ["", "EUR"],
      ["abc", "EUR"],
      [String(MAX_BUDGET + 1), "EUR"],
      ["100", "BTC"],
      ["100", undefined],
    ]) {
      expect(readBudget(amount, currency), `${amount} ${currency}`).toBeNull();
    }
  });

  it("reads the form: an empty budget clears it, unknown tools are dropped", () => {
    expect(
      readWorkshopForm({
        budget: "300",
        currency: "CHF",
        tools: ["3d-printer", "3d-printer", "laser-sword", 7],
      }),
    ).toEqual({
      ok: true,
      budget: { amount: 300, currency: "CHF" },
      tools: ["3d-printer"],
    });
    expect(
      readWorkshopForm({ budget: "  ", currency: "EUR", tools: [] }),
    ).toEqual({ ok: true, budget: null, tools: [] });
    expect(
      readWorkshopForm({ budget: "a lot", currency: "EUR", tools: [] }),
    ).toEqual({ ok: false, error: "budget" });
  });

  it("converts the budget to euros at the ECB rate", () => {
    const perEur = { USD: 1.25 };
    expect(budgetEur({ amount: 200, currency: "EUR" }, perEur)).toBe(200);
    expect(budgetEur({ amount: 250, currency: "USD" }, perEur)).toBe(200);
    expect(budgetEur({ amount: 100, currency: "GBP" }, perEur)).toBeNull();
  });

  it("puts robots within the budget first, then unknown costs, then over", () => {
    const robots = [
      { name: "Over A", cost: 500 },
      { name: "Within A", cost: 150 },
      { name: "Unknown", cost: null },
      { name: "Within B", cost: 200 },
      { name: "Over B", cost: 201 },
    ];
    const sorted = byBudget(robots, (r) => r.cost, 200);
    expect(sorted.map((s) => [s.item.name, s.fit])).toEqual([
      ["Within A", "within"],
      ["Within B", "within"],
      ["Unknown", "unknown"],
      ["Over A", "over"],
      ["Over B", "over"],
    ]);
    // No budget: the order is kept, nothing marked.
    expect(byBudget(robots, (r) => r.cost, null).map((s) => s.fit)).toEqual(
      Array(5).fill(null),
    );
  });
});
