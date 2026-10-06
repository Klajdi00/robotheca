import type { LlmUsage } from "./types";

// What the model costs, in US dollars per million tokens (Phase 7 budget).
// Mistral Small 4 (mistral-small-2603): $0.15 in, $0.60 out, as listed by
// OpenRouter and tokencost on 2026-10-06 (Mistral's own page did not show
// it). LLM_PRICE_IN_PER_M / LLM_PRICE_OUT_PER_M override them.

const PRICES: Record<string, { input: number; output: number }> = {
  "mistral-small-2603": { input: 0.15, output: 0.6 },
};

/** An unknown model is counted at a high price, so a budget still holds. */
const UNKNOWN = { input: 3, output: 15 };

const override = (name: string) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n >= 0 && process.env[name] !== undefined
    ? n
    : null;
};

export function priceOf(model: string): { input: number; output: number } {
  const known =
    PRICES[model] ?? (model === "fake" ? { input: 0, output: 0 } : UNKNOWN);
  return {
    input: override("LLM_PRICE_IN_PER_M") ?? known.input,
    output: override("LLM_PRICE_OUT_PER_M") ?? known.output,
  };
}

export function costUsd(
  usage: Pick<LlmUsage, "model" | "inputTokens" | "outputTokens">,
): number {
  const price = priceOf(usage.model);
  return (
    (usage.inputTokens * price.input + usage.outputTokens * price.output) /
    1_000_000
  );
}
