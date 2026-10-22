// Provider-agnostic LLM interface (docs/ARCHITECTURE.md §1): structured
// extraction (a JSON object that follows a schema), and plain text
// (translations of guides, Phase 7).

export interface ExtractRequest {
  system: string;
  user: string;
  /** JSON Schema of the answer (strict: every property required). */
  schema: Record<string, unknown>;
  schemaName: string;
  maxOutputTokens: number;
  signal?: AbortSignal;
}

export interface LlmUsage {
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
}

export interface ExtractResult {
  /** Parsed JSON; still to be validated by the caller. */
  json: unknown;
  usage: LlmUsage;
}

export interface CompleteRequest {
  /** What the text is for ("translate_markdown"): the fake provider's fixture. */
  task: string;
  system: string;
  user: string;
  maxOutputTokens: number;
  signal?: AbortSignal;
}

export interface CompleteResult {
  text: string;
  usage: LlmUsage;
}

export interface LlmProvider {
  name: string;
  extract(request: ExtractRequest): Promise<ExtractResult>;
  complete(request: CompleteRequest): Promise<CompleteResult>;
}

/** Texts turned into vectors (the assistant's retrieval, docs/AI_ASSISTANT.md). */
export interface EmbedRequest {
  texts: string[];
  /** The vectors' length (pgvector halfvec(1024)). */
  dimensions: number;
  signal?: AbortSignal;
}

export interface EmbedResult {
  /** One unit-length vector per text, in the same order. */
  vectors: number[][];
  usage: LlmUsage;
}

export interface EmbeddingProvider {
  name: string;
  embed(request: EmbedRequest): Promise<EmbedResult>;
}

export class LlmError extends Error {
  constructor(
    readonly code: "failed" | "rate_limited" | "invalid_output" | "timeout",
    message: string,
  ) {
    super(message);
    this.name = "LlmError";
  }
}
