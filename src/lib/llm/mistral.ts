import {
  type CompleteRequest,
  type CompleteResult,
  type ExtractRequest,
  type ExtractResult,
  LlmError,
  type LlmProvider,
  type LlmUsage,
} from "./types";

// Mistral's chat completions API (docs/ARCHITECTURE.md §1): structured
// extraction (strict JSON schema) and plain text (translations).

const ENDPOINT = "https://api.mistral.ai/v1/chat/completions";
const TIMEOUT_MS = 60_000;
/** Translations of long guides take longer. */
const COMPLETE_TIMEOUT_MS = 180_000;

export function mistralProvider(options: {
  apiKey: string;
  model: string;
  fetch?: typeof fetch;
}): LlmProvider {
  const doFetch = options.fetch ?? fetch;

  async function chat(
    payload: Record<string, unknown>,
    request: { signal?: AbortSignal },
    timeoutMs: number,
  ): Promise<{ content: string; usage: LlmUsage }> {
    const timeout = AbortSignal.timeout(timeoutMs);
    const signal = request.signal
      ? AbortSignal.any([request.signal, timeout])
      : timeout;
    let response: Response;
    try {
      response = await doFetch(ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${options.apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          model: options.model,
          temperature: 0,
          ...payload,
        }),
        signal,
      });
    } catch {
      throw timeout.aborted
        ? new LlmError("timeout", "Mistral did not answer in time")
        : new LlmError("failed", "Could not reach Mistral");
    }
    if (response.status === 429) {
      throw new LlmError("rate_limited", "Mistral rate limit reached");
    }
    if (!response.ok) {
      throw new LlmError("failed", `Mistral answered ${response.status}`);
    }

    const body = (await response.json()) as {
      model?: string;
      choices?: Array<{
        message?: { content?: unknown };
        finish_reason?: string;
      }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const choice = body.choices?.[0];
    const content = choice?.message?.content;
    if (typeof content !== "string" || choice?.finish_reason === "length") {
      throw new LlmError(
        "invalid_output",
        "Mistral returned no complete answer",
      );
    }
    return {
      content,
      usage: {
        provider: "mistral",
        model: body.model ?? options.model,
        inputTokens: body.usage?.prompt_tokens ?? 0,
        outputTokens: body.usage?.completion_tokens ?? 0,
      },
    };
  }

  return {
    name: "mistral",
    async extract(request: ExtractRequest): Promise<ExtractResult> {
      const { content, usage } = await chat(
        {
          max_tokens: request.maxOutputTokens,
          messages: [
            { role: "system", content: request.system },
            { role: "user", content: request.user },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: request.schemaName,
              strict: true,
              schema: request.schema,
            },
          },
        },
        request,
        TIMEOUT_MS,
      );
      let json: unknown;
      try {
        json = JSON.parse(content);
      } catch {
        throw new LlmError("invalid_output", "Mistral did not return JSON");
      }
      return { json, usage };
    },

    async complete(request: CompleteRequest): Promise<CompleteResult> {
      const { content, usage } = await chat(
        {
          max_tokens: request.maxOutputTokens,
          messages: [
            { role: "system", content: request.system },
            { role: "user", content: request.user },
          ],
        },
        request,
        COMPLETE_TIMEOUT_MS,
      );
      return { text: content, usage };
    },
  };
}
