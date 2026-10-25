import {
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
  type StreamEvent,
  type StreamRequest,
} from "./types";

// Any API in the OpenAI format, at a configurable address (docs/AI_ASSISTANT.md
// §1.2): Scaleway's Generative APIs in Paris now, a self-hosted vLLM later.
// Read against Scaleway's documentation on 2026-10-22: Bearer key, JSON
// schema answers, reasoning off with reasoning_effort "none", embeddings
// with a dimensions field the documentation does not settle (so a longer
// vector is cut and made unit length again).

export const SCALEWAY_BASE_URL = "https://api.scaleway.ai/v1";

/** Scaleway's Project IDs and secret keys are both UUIDs. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Scaleway's address for one Project (SCALEWAY_PROJECT_ID): "Insert your
 * Project ID in the Generative APIs service URL" (Scaleway's documentation,
 * read 2026-10-23). Without it, calls go to the Organization's default
 * Project, where Robotheca's key has no rights.
 */
export function scalewayBaseUrl(projectId: string): string {
  if (!UUID.test(projectId.trim())) {
    throw new Error("SCALEWAY_PROJECT_ID is not a Project ID");
  }
  return `https://api.scaleway.ai/${projectId.trim().toLowerCase()}/v1`;
}

/**
 * Why SCALEWAY_SECRET_KEY cannot be a secret key, or null; never shows the
 * key. A key with one stray character got 403 "insufficient permissions",
 * which reads like a rights problem (2026-10-23).
 */
export function scalewayKeyProblem(key: string): string | null {
  const k = key.trim();
  if (/^SCW/i.test(k)) {
    return "it is the access key (SCW…); the secret key is needed";
  }
  if (!UUID.test(k)) {
    return `a secret key has 36 characters (8-4-4-4-12, digits and a to f); this one has ${k.length}`;
  }
  return null;
}

const TIMEOUT_MS = 60_000;
const COMPLETE_TIMEOUT_MS = 180_000;
const EMBED_TIMEOUT_MS = 60_000;
/** Retries after a rate limit (HTTP 429). */
const RATE_LIMIT_RETRIES = 4;

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

/** The first `dimensions` values, scaled back to unit length. */
export function shortenVector(vector: number[], dimensions: number): number[] {
  const kept = vector.slice(0, dimensions);
  const norm = Math.hypot(...kept);
  return norm > 0 ? kept.map((value) => value / norm) : kept;
}

export function openAiCompatibleProvider(options: {
  /** Shown in usage and the ledger ("scaleway"). */
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  /** Needed only for embed(). */
  embeddingModel?: string;
  /** "none" turns a reasoning model's thinking off (Scaleway, qwen3.6). */
  reasoningEffort?: string;
  fetch?: typeof fetch;
  /** Waiting between retries (tests skip it). */
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
}): LlmProvider & EmbeddingProvider {
  const doFetch = options.fetch ?? fetch;
  const sleep = options.sleep ?? wait;
  const base = options.baseUrl.replace(/\/+$/, "");
  const label = options.name;

  async function post(
    path: string,
    payload: Record<string, unknown>,
    request: { signal?: AbortSignal },
    timeoutMs: number,
    attempt = 0,
  ): Promise<unknown> {
    const timeout = AbortSignal.timeout(timeoutMs);
    const signal = request.signal
      ? AbortSignal.any([request.signal, timeout])
      : timeout;
    let response: Response;
    try {
      response = await doFetch(`${base}${path}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${options.apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal,
      });
    } catch {
      throw timeout.aborted
        ? new LlmError("timeout", `${label} did not answer in time`)
        : new LlmError("failed", `Could not reach ${label}`);
    }
    if (response.status === 429) {
      // Wait as asked (Retry-After), else 2, 4, 8… seconds; give up after
      // RATE_LIMIT_RETRIES.
      if (attempt < RATE_LIMIT_RETRIES) {
        const asked = Number(response.headers.get("Retry-After"));
        const pause =
          Number.isFinite(asked) && asked > 0
            ? Math.min(asked * 1000, 60_000)
            : 2000 * 2 ** attempt;
        await sleep(pause, request.signal);
        return post(path, payload, request, timeoutMs, attempt + 1);
      }
      throw new LlmError("rate_limited", `${label} rate limit reached`);
    }
    if (!response.ok) {
      throw new LlmError("failed", `${label} answered ${response.status}`);
    }
    try {
      return await response.json();
    } catch {
      throw new LlmError("invalid_output", `${label} did not return JSON`);
    }
  }

  async function chat(
    payload: Record<string, unknown>,
    request: { signal?: AbortSignal },
    timeoutMs: number,
  ): Promise<{ content: string; usage: LlmUsage }> {
    const body = (await post(
      "/chat/completions",
      {
        model: options.model,
        temperature: 0,
        ...(options.reasoningEffort
          ? { reasoning_effort: options.reasoningEffort }
          : {}),
        ...payload,
      },
      request,
      timeoutMs,
    )) as {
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
        `${label} returned no complete answer`,
      );
    }
    return {
      content,
      usage: {
        provider: label,
        model: body.model ?? options.model,
        inputTokens: body.usage?.prompt_tokens ?? 0,
        outputTokens: body.usage?.completion_tokens ?? 0,
      },
    };
  }

  return {
    name: label,

    async extract(request: ExtractRequest): Promise<ExtractResult> {
      const { content, usage } = await chat(
        {
          max_tokens: request.maxOutputTokens,
          messages: [
            { role: "system", content: request.system },
            { role: "user", content: request.user },
          ],
          // Scaleway's documented shape: no "strict" field.
          response_format: {
            type: "json_schema",
            json_schema: { name: request.schemaName, schema: request.schema },
          },
        },
        request,
        TIMEOUT_MS,
      );
      let json: unknown;
      try {
        json = JSON.parse(content);
      } catch {
        throw new LlmError("invalid_output", `${label} did not return JSON`);
      }
      return { json, usage };
    },

    // The OpenAI-format stream (server-sent events): "data: {…}" lines with
    // the text's pieces, the usage last (stream_options), then [DONE].
    async *stream(request: StreamRequest): AsyncIterable<StreamEvent> {
      const timeout = AbortSignal.timeout(COMPLETE_TIMEOUT_MS);
      const signal = request.signal
        ? AbortSignal.any([request.signal, timeout])
        : timeout;
      let response: Response;
      try {
        response = await doFetch(`${base}/chat/completions`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${options.apiKey}`,
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          body: JSON.stringify({
            model: options.model,
            temperature: request.temperature ?? 0,
            ...(options.reasoningEffort
              ? { reasoning_effort: options.reasoningEffort }
              : {}),
            max_tokens: request.maxOutputTokens,
            stream: true,
            stream_options: { include_usage: true },
            messages: [
              { role: "system", content: request.system },
              ...request.messages,
            ],
          }),
          signal,
        });
      } catch {
        throw timeout.aborted
          ? new LlmError("timeout", `${label} did not answer in time`)
          : new LlmError("failed", `Could not reach ${label}`);
      }
      if (response.status === 429) {
        throw new LlmError("rate_limited", `${label} rate limit reached`);
      }
      if (!response.ok || !response.body) {
        throw new LlmError("failed", `${label} answered ${response.status}`);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let cut = false;
      let usage: LlmUsage | null = null;
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let newline: number;
          while ((newline = buffer.indexOf("\n")) >= 0) {
            const line = buffer.slice(0, newline).trim();
            buffer = buffer.slice(newline + 1);
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (data === "[DONE]") continue;
            let chunk: {
              model?: string;
              choices?: Array<{
                delta?: { content?: unknown };
                finish_reason?: string | null;
              }>;
              usage?: { prompt_tokens?: number; completion_tokens?: number };
            };
            try {
              chunk = JSON.parse(data);
            } catch {
              continue;
            }
            const choice = chunk.choices?.[0];
            const text = choice?.delta?.content;
            if (typeof text === "string" && text) yield { type: "text", text };
            if (choice?.finish_reason === "length") cut = true;
            if (chunk.usage) {
              usage = {
                provider: label,
                model: chunk.model ?? options.model,
                inputTokens: chunk.usage.prompt_tokens ?? 0,
                outputTokens: chunk.usage.completion_tokens ?? 0,
              };
            }
          }
        }
      } catch (e) {
        if (e instanceof LlmError) throw e;
        throw timeout.aborted
          ? new LlmError("timeout", `${label} did not answer in time`)
          : new LlmError("failed", `${label}'s stream broke off`);
      }
      if (cut) {
        throw new LlmError(
          "invalid_output",
          `${label} returned no complete answer`,
        );
      }
      yield {
        type: "usage",
        usage: usage ?? {
          provider: label,
          model: options.model,
          inputTokens: 0,
          outputTokens: 0,
        },
      };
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

    async embed(request: EmbedRequest): Promise<EmbedResult> {
      const model = options.embeddingModel;
      if (!model) {
        throw new LlmError("failed", `${label} has no embedding model set`);
      }
      if (request.texts.length === 0) {
        return {
          vectors: [],
          usage: { provider: label, model, inputTokens: 0, outputTokens: 0 },
        };
      }
      const body = (await post(
        "/embeddings",
        { model, input: request.texts, dimensions: request.dimensions },
        request,
        EMBED_TIMEOUT_MS,
      )) as {
        model?: string;
        data?: Array<{ index?: number; embedding?: unknown }>;
        usage?: { prompt_tokens?: number; total_tokens?: number };
      };
      const rows = body.data ?? [];
      const vectors: number[][] = [];
      for (let i = 0; i < request.texts.length; i++) {
        const row = rows.find((r) => r.index === i) ?? rows[i];
        const embedding = row?.embedding;
        if (
          !Array.isArray(embedding) ||
          embedding.length < request.dimensions ||
          !embedding.every((v) => typeof v === "number" && Number.isFinite(v))
        ) {
          throw new LlmError(
            "invalid_output",
            `${label} returned no usable vector for text ${i + 1}`,
          );
        }
        vectors.push(
          embedding.length === request.dimensions
            ? (embedding as number[])
            : shortenVector(embedding as number[], request.dimensions),
        );
      }
      return {
        vectors,
        usage: {
          provider: label,
          model: body.model ?? model,
          inputTokens:
            body.usage?.prompt_tokens ?? body.usage?.total_tokens ?? 0,
          outputTokens: 0,
        },
      };
    },
  };
}
