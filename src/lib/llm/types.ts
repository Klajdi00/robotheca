// Provider-agnostic LLM interface (docs/ARCHITECTURE.md §1). The import only
// asks for structured extraction: a JSON object that follows a schema.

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

export interface LlmProvider {
  name: string;
  extract(request: ExtractRequest): Promise<ExtractResult>;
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
