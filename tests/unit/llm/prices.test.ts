import { afterEach, describe, expect, it, vi } from "vitest";
import { costOf, priceOf } from "@/lib/llm/prices";
import { assistantBudgetEur, monthStart } from "@/lib/llm/spend";

// The spending record in the provider's own currency (the owner's decision
// 5, 2026-10-16): dollars for Anthropic and Mistral, euros for Scaleway,
// never converted.

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("what a model call costs", () => {
  it("in dollars for Anthropic and Mistral", () => {
    expect(
      costOf({
        provider: "anthropic",
        model: "claude-haiku-5-5",
        inputTokens: 1_000_000,
        outputTokens: 1_000_000,
      }),
    ).toEqual({ amount: 0.6, currency: "USD" });
    expect(priceOf("mistral-small-2603").currency).toBe("USD");
  });

  it("in euros for Scaleway's models", () => {
    const cost = costOf({
      provider: "scaleway",
      model: "qwen3.6-35b-a3b",
      inputTokens: 6_300,
      outputTokens: 600,
    });
    expect(cost.currency).toBe("EUR");
    // §1.6: 6,300 in at €0.25 and 600 out at €1.50 per million.
    expect(cost.amount).toBeCloseTo(0.002475, 9);
  });

  it("an unknown model at a high price, in its provider's currency", () => {
    expect(priceOf("some-new-model", "scaleway")).toEqual({
      input: 3,
      output: 15,
      currency: "EUR",
    });
    expect(priceOf("some-new-model", "mistral").currency).toBe("USD");
    expect(priceOf("fake")).toEqual({ input: 0, output: 0, currency: "USD" });
  });

  it("an override keeps the model's currency", () => {
    vi.stubEnv("LLM_PRICE_IN_PER_M", "1");
    vi.stubEnv("LLM_PRICE_OUT_PER_M", "2");
    expect(priceOf("gemma-4-26b-a4b-it")).toEqual({
      input: 1,
      output: 2,
      currency: "EUR",
    });
  });
});

describe("the assistant's monthly budget", () => {
  it("is €20 unless ASSISTANT_BUDGET_EUR says otherwise", () => {
    expect(assistantBudgetEur()).toBe(20);
    vi.stubEnv("ASSISTANT_BUDGET_EUR", "5");
    expect(assistantBudgetEur()).toBe(5);
  });

  it("counts from the first of the month, in UTC", () => {
    expect(monthStart(new Date("2026-10-31T23:59:59Z")).toISOString()).toBe(
      "2026-10-01T00:00:00.000Z",
    );
    expect(monthStart(new Date("2026-11-01T00:00:00Z")).toISOString()).toBe(
      "2026-11-01T00:00:00.000Z",
    );
  });
});
