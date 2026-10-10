import {
  type CompleteRequest,
  type CompleteResult,
  type ExtractRequest,
  type ExtractResult,
  LlmError,
  type LlmProvider,
  type LlmUsage,
} from "./types";

// Claude's Messages API (the owner's choice, 2026-10-10): structured
// extraction (output_config.format, a JSON schema) and plain text
// (translations). Thinking is turned off where the model allows it: these
// tasks are extraction and translation, and thinking would be paid as
// output tokens.

const ENDPOINT = "https://api.anthropic.com/v1/messages";
const API_VERSION = "2023-06-01";
const TIMEOUT_MS = 60_000;
/** Translations of long guides take longer. */
const COMPLETE_TIMEOUT_MS = 180_000;
/** Retries after a rate limit (429) or an overloaded API (529). */
const RATE_LIMIT_RETRIES = 4;

/**
 * The lowest thinking setting per model, with low effort (Claude's docs,
 * 2026-10-10): Haiku 5.5 turns thinking off; Sonnet 5.5 thinks only between
 * tools ("disabled" is refused there). Other models keep their defaults.
 */
const QUIET: Record<string, Record<string, unknown>> = {
  "claude-haiku-5-5": {
    thinking: { type: "disabled" },
    output_config: { effort: "low" },
  },
  "claude-sonnet-5-5": {
    thinking: { type: "between_tools" },
    output_config: { effort: "low" },
  },
};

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

/**
 * A schema as Claude's structured outputs take it: every object closed
 * (additionalProperties false), without the number and length bounds it
 * does not support (the caller validates the answer anyway).
 */
export function claudeSchema(schema: unknown): unknown {
  if (Array.isArray(schema)) return schema.map(claudeSchema);
  if (!schema || typeof schema !== "object") return schema;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(schema)) {
    if (
      [
        "minimum",
        "maximum",
        "exclusiveMinimum",
        "exclusiveMaximum",
        "multipleOf",
        "minLength",
        "maxLength",
        "maxItems",
      ].includes(key)
    ) {
      continue;
    }
    // Only 0 or 1 is supported.
    if (key === "minItems" && typeof value === "number" && value > 1) {
      out[key] = 1;
      continue;
    }
    out[key] = claudeSchema(value);
  }
  if (out.type === "object") out.additionalProperties = false;
  // A list of types ("string or null") is refused with an enum: one
  // branch per type instead, each with what applies to it.
  if (Array.isArray(out.type)) return typeBranches(out);
  return out;
}

const KEYS_OF_TYPE: Record<string, string[]> = {
  object: ["properties", "required", "additionalProperties"],
  array: ["items", "minItems"],
};

function typeBranches(schema: Record<string, unknown>): unknown {
  const {
    type,
    enum: values,
    ...rest
  } = schema as {
    type: string[];
    enum?: unknown[];
  } & Record<string, unknown>;
  const specific = new Set(Object.values(KEYS_OF_TYPE).flat());
  const shared = Object.fromEntries(
    Object.entries(rest).filter(([k]) => !specific.has(k)),
  );
  const branches = type.map((t) => {
    if (t === "null") return { type: "null" };
    const branch: Record<string, unknown> = { type: t };
    for (const k of KEYS_OF_TYPE[t] ?? []) if (k in rest) branch[k] = rest[k];
    if (t === "object") branch.additionalProperties = false;
    if (values) branch.enum = values.filter((v) => v !== null);
    return branch;
  });
  return { ...shared, anyOf: branches };
}

export function anthropicProvider(options: {
  apiKey: string;
  model: string;
  /** Another model for translations (task "translate_markdown"). */
  translateModel?: string;
  fetch?: typeof fetch;
  /** Waiting between retries (tests skip it). */
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
}): LlmProvider {
  const doFetch = options.fetch ?? fetch;
  const sleep = options.sleep ?? wait;

  async function messages(
    payload: Record<string, unknown> & { model: string },
    request: { signal?: AbortSignal },
    timeoutMs: number,
    attempt = 0,
  ): Promise<{ text: string; usage: LlmUsage }> {
    const timeout = AbortSignal.timeout(timeoutMs);
    const signal = request.signal
      ? AbortSignal.any([request.signal, timeout])
      : timeout;
    let response: Response;
    try {
      response = await doFetch(ENDPOINT, {
        method: "POST",
        headers: {
          "x-api-key": options.apiKey,
          "anthropic-version": API_VERSION,
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({ ...(QUIET[payload.model] ?? {}), ...payload }),
        signal,
      });
    } catch {
      throw timeout.aborted
        ? new LlmError("timeout", "Claude did not answer in time")
        : new LlmError("failed", "Could not reach Claude");
    }
    if (response.status === 429 || response.status === 529) {
      // Wait as asked (retry-after), else 2, 4, 8… seconds; give up after
      // RATE_LIMIT_RETRIES (the job then fails and can run again).
      if (attempt < RATE_LIMIT_RETRIES) {
        const asked = Number(response.headers.get("retry-after"));
        const pause =
          Number.isFinite(asked) && asked > 0
            ? Math.min(asked * 1000, 60_000)
            : 2000 * 2 ** attempt;
        await sleep(pause, request.signal);
        return messages(payload, request, timeoutMs, attempt + 1);
      }
      throw new LlmError("rate_limited", "Claude rate limit reached");
    }
    if (!response.ok) {
      // Claude's own message says what was refused (never the key).
      const reason = await response
        .json()
        .then((b: { error?: { message?: string } }) => b.error?.message)
        .catch(() => undefined);
      throw new LlmError(
        "failed",
        `Claude answered ${response.status}${reason ? `: ${String(reason).slice(0, 200)}` : ""}`,
      );
    }

    const body = (await response.json()) as {
      model?: string;
      content?: Array<{ type?: string; text?: unknown }>;
      stop_reason?: string;
      usage?: { input_tokens?: number; output_tokens?: number };
    };
    const usage: LlmUsage = {
      provider: "anthropic",
      model: body.model ?? payload.model,
      inputTokens: body.usage?.input_tokens ?? 0,
      outputTokens: body.usage?.output_tokens ?? 0,
    };
    const texts = (body.content ?? []).filter(
      (b): b is { type: "text"; text: string } =>
        b.type === "text" && typeof b.text === "string",
    );
    // Cut off (max_tokens) or refused: not a complete answer.
    if (texts.length === 0 || body.stop_reason !== "end_turn") {
      throw new LlmError(
        "invalid_output",
        `Claude returned no complete answer (${body.stop_reason ?? "no reason"})`,
      );
    }
    return { text: texts.map((b) => b.text).join(""), usage };
  }

  return {
    name: "anthropic",
    async extract(request: ExtractRequest): Promise<ExtractResult> {
      const { text, usage } = await messages(
        {
          model: options.model,
          max_tokens: request.maxOutputTokens,
          system: request.system,
          messages: [{ role: "user", content: request.user }],
          output_config: {
            ...((QUIET[options.model]?.output_config as object) ?? {}),
            format: {
              type: "json_schema",
              schema: claudeSchema(request.schema),
            },
          },
        },
        request,
        TIMEOUT_MS,
      );
      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        throw new LlmError("invalid_output", "Claude did not return JSON");
      }
      return { json, usage };
    },

    async complete(request: CompleteRequest): Promise<CompleteResult> {
      const model =
        request.task === "translate_markdown" && options.translateModel
          ? options.translateModel
          : options.model;
      const { text, usage } = await messages(
        {
          model,
          max_tokens: request.maxOutputTokens,
          system: request.system,
          messages: [{ role: "user", content: request.user }],
        },
        request,
        COMPLETE_TIMEOUT_MS,
      );
      return { text, usage };
    },
  };
}
