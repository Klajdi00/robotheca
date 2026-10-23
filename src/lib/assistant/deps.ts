import { fakeEmbedder, fakeProvider } from "@/lib/llm/fake";
import type { EmbeddingProvider } from "@/lib/llm/types";
import { testMode } from "@/lib/test-mode";
import type { AskDeps } from "./ask";
import {
  ASSISTANT_EMBEDDING_MODEL,
  assistantModels,
  scalewayModel,
} from "./model";

// The assistant's models for this process: Scaleway from .env, or the free
// fixtures in test mode (browser tests never call a paid API).

/** The embedding model and its name (stored with each vector). */
export function assistantEmbedder(): {
  embedder: EmbeddingProvider | null;
  model: string;
} {
  if (testMode()) return { embedder: fakeEmbedder(), model: "fake" };
  if (!process.env.SCALEWAY_SECRET_KEY?.trim()) {
    return { embedder: null, model: ASSISTANT_EMBEDDING_MODEL };
  }
  const { primary } = assistantModels();
  return { embedder: scalewayModel(primary), model: ASSISTANT_EMBEDDING_MODEL };
}

/** The answering models in order (qwen3.6, then the fallback) and the embedder. */
export function assistantDeps(): AskDeps {
  const { embedder, model: embeddingModel } = assistantEmbedder();
  const embedding = embedder
    ? { provider: embedder, model: embeddingModel }
    : null;
  if (testMode()) {
    return { models: [{ model: "fake", llm: fakeProvider() }], embedding };
  }
  const { primary, fallback } = assistantModels();
  return {
    models: [primary, ...(fallback ? [fallback] : [])].map((model) => ({
      model,
      llm: scalewayModel(model),
    })),
    embedding,
  };
}
