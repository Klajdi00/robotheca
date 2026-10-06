import { testMode } from "@/lib/test-mode";
import { fakeProvider } from "./fake";
import { mistralProvider } from "./mistral";
import type { LlmProvider } from "./types";

export {
  type CompleteRequest,
  type CompleteResult,
  type ExtractRequest,
  type ExtractResult,
  LlmError,
  type LlmProvider,
  type LlmUsage,
} from "./types";

export const DEFAULT_MISTRAL_MODEL = "mistral-small-2603";

/**
 * The configured provider (LLM_PROVIDER), or null when none is set up: the
 * import then asks the user to fill in the card by hand.
 */
export function llmProvider(): LlmProvider | null {
  if (testMode()) return fakeProvider();
  const provider = process.env.LLM_PROVIDER;
  const apiKey = process.env.LLM_API_KEY;
  if (provider === "mistral" && apiKey) {
    return mistralProvider({
      apiKey,
      model: process.env.LLM_MODEL || DEFAULT_MISTRAL_MODEL,
    });
  }
  return null;
}
