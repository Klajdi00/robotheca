import {
  type ExtractRequest,
  type ExtractResult,
  LlmError,
  type LlmProvider,
} from "./types";

// Mistral chat completions with a strict JSON schema (structured output).
// Checked against the API on 2026-10-05 with mistral-small-2603.

const ENDPOINT = "https://api.mistral.ai/v1/chat/completions";
const TIMEOUT_MS = 60_000;

export function mistralProvider(options: {
  apiKey: string;
  model: string;
  fetch?: typeof fetch;
}): LlmProvider {
  const doFetch = options.fetch ?? fetch;
  return {
    name: "mistral",
    async extract(request: ExtractRequest): Promise<ExtractResult> {
      const timeout = AbortSignal.timeout(TIMEOUT_MS);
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
      let json: unknown;
      try {
        json = JSON.parse(content);
      } catch {
        throw new LlmError("invalid_output", "Mistral did not return JSON");
      }
      return {
        json,
        usage: {
          provider: "mistral",
          model: body.model ?? options.model,
          inputTokens: body.usage?.prompt_tokens ?? 0,
          outputTokens: body.usage?.completion_tokens ?? 0,
        },
      };
    },
  };
}
