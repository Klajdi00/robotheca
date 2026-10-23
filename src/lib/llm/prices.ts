import type { LlmUsage } from "./types";

// What the model costs, per million tokens, in the currency the provider
// bills in: never converted (the owner's decision 5, 2026-10-16).
// Mistral Small 4 (mistral-small-2603): $0.15 in, $0.60 out, as listed by
// OpenRouter and tokencost on 2026-10-06 (Mistral's own page did not show
// it). Claude: Anthropic's pricing page, read on 2026-10-10 (Haiku 5.5 for
// prompts up to 100,000 tokens; a longer prompt costs five times more).
// Scaleway's Generative APIs (Paris), in euros before tax, read on
// 2026-10-15 (docs/AI_ASSISTANT.md §1.5) and again, unchanged, on
// 2026-10-23; the model names are checked with GET /v1/models before the
// first call. LLM_PRICE_IN_PER_M /
// LLM_PRICE_OUT_PER_M override them, in the model's currency.

export type SpendCurrency = "USD" | "EUR";

const PRICES: Record<
  string,
  { input: number; output: number; currency: SpendCurrency }
> = {
  "mistral-small-2603": { input: 0.15, output: 0.6, currency: "USD" },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, currency: "USD" },
  "claude-sonnet-5-5": { input: 2, output: 10, currency: "USD" },
  "claude-opus-5-5": { input: 4, output: 20, currency: "USD" },
  "qwen3.6-35b-a3b": { input: 0.25, output: 1.5, currency: "EUR" },
  "gpt-oss-120b": { input: 0.15, output: 0.6, currency: "EUR" },
  "mistral-small-3.2-24b-instruct-2506": {
    input: 0.15,
    output: 0.35,
    currency: "EUR",
  },
  "mistral-medium-3.5-128b": { input: 1.5, output: 7.5, currency: "EUR" },
  "gemma-4-26b-a4b-it": { input: 0.25, output: 0.5, currency: "EUR" },
  "qwen3-embedding-8b": { input: 0.1, output: 0, currency: "EUR" },
};

/** The currency a provider bills in, for a model missing from PRICES. */
const PROVIDER_CURRENCY: Record<string, SpendCurrency> = { scaleway: "EUR" };

/** An unknown model is counted at a high price, so a budget still holds. */
const UNKNOWN = { input: 3, output: 15 };

const override = (name: string) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n >= 0 && process.env[name] !== undefined
    ? n
    : null;
};

export function priceOf(
  model: string,
  provider?: string,
): { input: number; output: number; currency: SpendCurrency } {
  const known = PRICES[model] ??
    (model === "fake" ? { input: 0, output: 0, currency: "USD" } : null) ?? {
      ...UNKNOWN,
      currency: (provider && PROVIDER_CURRENCY[provider]) || "USD",
    };
  return {
    input: override("LLM_PRICE_IN_PER_M") ?? known.input,
    output: override("LLM_PRICE_OUT_PER_M") ?? known.output,
    currency: known.currency,
  };
}

/** What a call cost, in the provider's own currency. */
export function costOf(
  usage: Pick<LlmUsage, "provider" | "model" | "inputTokens" | "outputTokens">,
): { amount: number; currency: SpendCurrency } {
  const price = priceOf(usage.model, usage.provider);
  return {
    amount:
      (usage.inputTokens * price.input + usage.outputTokens * price.output) /
      1_000_000,
    currency: price.currency,
  };
}
