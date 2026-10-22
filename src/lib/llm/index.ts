import { testMode } from "@/lib/test-mode";
import { anthropicProvider } from "./anthropic";
import { fakeProvider } from "./fake";
import { mistralProvider } from "./mistral";
import type { LlmProvider } from "./types";

export {
  type CompleteRequest,
  type CompleteResult,
  type EmbeddingProvider,
  type EmbedRequest,
  type EmbedResult,
  type ExtractRequest,
  type ExtractResult,
  LlmError,
  type LlmProvider,
  type LlmUsage,
} from "./types";

export const DEFAULT_MISTRAL_MODEL = "mistral-small-2603";
export const DEFAULT_CLAUDE_MODEL = "claude-haiku-5-5";

/**
 * The configured provider (LLM_PROVIDER), or null when none is set up: the
 * import then asks the user to fill in the card by hand. "anthropic" (the
 * owner's choice, 2026-10-10) reads ANTHROPIC_API_KEY, ANTHROPIC_MODEL and,
 * for translations only, ANTHROPIC_TRANSLATE_MODEL; "mistral" reads
 * LLM_API_KEY and LLM_MODEL.
 */
export function llmProvider(): LlmProvider | null {
  if (testMode()) return fakeProvider();
  const provider = process.env.LLM_PROVIDER;
  if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY) {
    return anthropicProvider({
      apiKey: process.env.ANTHROPIC_API_KEY,
      model: process.env.ANTHROPIC_MODEL || DEFAULT_CLAUDE_MODEL,
      translateModel: process.env.ANTHROPIC_TRANSLATE_MODEL || undefined,
    });
  }
  const apiKey = process.env.LLM_API_KEY;
  if (provider === "mistral" && apiKey) {
    return mistralProvider({
      apiKey,
      model: process.env.LLM_MODEL || DEFAULT_MISTRAL_MODEL,
    });
  }
  return null;
}
