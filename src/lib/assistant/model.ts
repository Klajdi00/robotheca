import { LlmError } from "@/lib/llm";
import {
  openAiCompatibleProvider,
  scalewayBaseUrl,
  scalewayKeyProblem,
} from "@/lib/llm/openai-compatible";
import type { EmbeddingProvider, LlmProvider } from "@/lib/llm/types";

// The build assistant's models (docs/AI_ASSISTANT.md §1.5, §1.7). The owner
// chose qwen3.6-35b-a3b on 2026-10-23 after the 20-question test (22/22,
// docs/assistant/model-test/run-2026-10-23/scores.md), with Mistral Small
// 3.2 as the fallback when it fails or is retired (20/22 in the same test).
// Both on Scaleway in Paris; neither marked "preview" nor given an end of
// life on Scaleway's supported-models page (read 2026-10-23), which gives
// 3 months' notice before an active model's end of life. .env can pin
// others (ASSISTANT_MODEL, ASSISTANT_FALLBACK_MODEL, "none" for no
// fallback); a model changes only after the test is run again.

export const ASSISTANT_MODEL = "qwen3.6-35b-a3b";
export const ASSISTANT_FALLBACK_MODEL = "mistral-small-3.2-24b-instruct-2506";
export const ASSISTANT_EMBEDDING_MODEL = "qwen3-embedding-8b";
/** Vector size stored for each piece (halfvec(1024), §1.4). */
export const EMBEDDING_DIMENSIONS = 1024;

/** Reasoning turned off where the model allows it (as in the test). */
const REASONING_EFFORT: Record<string, string> = {
  "qwen3.6-35b-a3b": "none",
  "mistral-medium-3.5-128b": "none",
  "gpt-oss-120b": "low",
};

/** The model that answers first and the one used when it fails. */
export function assistantModels(): {
  primary: string;
  fallback: string | null;
} {
  const primary = process.env.ASSISTANT_MODEL?.trim() || ASSISTANT_MODEL;
  const asked = process.env.ASSISTANT_FALLBACK_MODEL?.trim();
  const fallback = asked === "none" ? null : asked || ASSISTANT_FALLBACK_MODEL;
  return { primary, fallback: fallback === primary ? null : fallback };
}

/** Scaleway's OpenAI-format API for one model, from .env. */
export function scalewayModel(model: string): LlmProvider & EmbeddingProvider {
  const apiKey = process.env.SCALEWAY_SECRET_KEY?.trim() ?? "";
  const project = process.env.SCALEWAY_PROJECT_ID?.trim() ?? "";
  const problem = apiKey ? scalewayKeyProblem(apiKey) : "it is not set";
  if (problem) throw new LlmError("failed", `SCALEWAY_SECRET_KEY: ${problem}`);
  return openAiCompatibleProvider({
    name: "scaleway",
    baseUrl: scalewayBaseUrl(project),
    apiKey,
    model,
    embeddingModel: ASSISTANT_EMBEDDING_MODEL,
    reasoningEffort: REASONING_EFFORT[model],
  });
}

export interface ModelAttempt<T> {
  model: string;
  /** The call; null when the model answered something unusable. */
  run: () => Promise<T | null>;
}

export interface WithFallback<T> {
  value: T;
  /** The model that gave the answer. */
  model: string;
  /** Models tried before it, and why each was left. */
  failed: Array<{ model: string; reason: string }>;
}

/**
 * Tries each model in turn and keeps the first usable answer: an error, a
 * time-out, a rate limit, an unusable answer or a retired model moves on
 * to the next. A stop asked by the person (the signal) never does.
 */
export async function withFallback<T>(
  attempts: Array<ModelAttempt<T>>,
  signal?: AbortSignal,
): Promise<WithFallback<T>> {
  const failed: Array<{ model: string; reason: string }> = [];
  for (const attempt of attempts) {
    try {
      const value = await attempt.run();
      if (value !== null) return { value, model: attempt.model, failed };
      failed.push({ model: attempt.model, reason: "unusable answer" });
    } catch (e) {
      if (signal?.aborted || !(e instanceof LlmError)) throw e;
      failed.push({ model: attempt.model, reason: `${e.code}: ${e.message}` });
    }
  }
  throw new LlmError(
    "failed",
    `No model answered (${failed.map((f) => `${f.model}: ${f.reason}`).join("; ")})`,
  );
}
