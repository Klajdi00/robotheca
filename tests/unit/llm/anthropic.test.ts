import { describe, expect, it } from "vitest";
import { LlmError } from "@/lib/llm";
import { anthropicProvider, claudeSchema } from "@/lib/llm/anthropic";

// Claude's Messages API (2026-10-10): plain text for translations, a JSON
// schema for the import's card, thinking off where the model allows it.

function provider(
  answer: () => Response,
  sent: Array<Record<string, unknown>> = [],
  waits: number[] = [],
  options: { model?: string; translateModel?: string } = {},
) {
  return anthropicProvider({
    apiKey: "test-key",
    model: options.model ?? "claude-haiku-5-5",
    translateModel: options.translateModel,
    fetch: (async (_url: string, init: RequestInit) => {
      sent.push({
        headers: init.headers,
        body: JSON.parse(String(init.body)),
      });
      return answer();
    }) as unknown as typeof fetch,
    sleep: async (ms) => {
      waits.push(ms);
    },
  });
}

const request = {
  task: "translate_markdown",
  system: "Translate.",
  user: "<<<TEXT\n# 组装\nTEXT>>>",
  maxOutputTokens: 500,
};

const reply = (text: string, stop = "end_turn", model = "claude-haiku-5-5") =>
  new Response(
    JSON.stringify({
      model,
      stop_reason: stop,
      content: [
        { type: "thinking", thinking: "…" },
        { type: "text", text },
      ],
      usage: { input_tokens: 40, output_tokens: 12 },
    }),
  );

describe("anthropic complete()", () => {
  it("sends the text with thinking off and returns the answer", async () => {
    const sent: Array<Record<string, unknown>> = [];
    const result = await provider(() => reply("# Assembly"), sent).complete(
      request,
    );
    expect(result).toEqual({
      text: "# Assembly",
      usage: {
        provider: "anthropic",
        model: "claude-haiku-5-5",
        inputTokens: 40,
        outputTokens: 12,
      },
    });
    expect(sent[0].headers).toMatchObject({
      "x-api-key": "test-key",
      "anthropic-version": "2023-06-01",
    });
    expect(sent[0].body).toEqual({
      model: "claude-haiku-5-5",
      max_tokens: 500,
      system: "Translate.",
      messages: [{ role: "user", content: request.user }],
      thinking: { type: "disabled" },
      output_config: { effort: "low" },
    });
  });

  it("uses the translation model for translations only", async () => {
    const sent: Array<Record<string, unknown>> = [];
    const claude = provider(() => reply("ok"), sent, [], {
      translateModel: "claude-sonnet-5-5",
    });
    await claude.complete(request);
    await claude.complete({ ...request, task: "other" });
    expect(sent.map((s) => (s.body as { model: string }).model)).toEqual([
      "claude-sonnet-5-5",
      "claude-haiku-5-5",
    ]);
    // Sonnet 5.5 refuses "disabled": it thinks only between tools.
    expect((sent[0].body as { thinking: unknown }).thinking).toEqual({
      type: "between_tools",
    });
  });

  it("refuses a cut-off or refused answer", async () => {
    for (const stop of ["max_tokens", "refusal"]) {
      await expect(
        provider(() => reply("# Assem", stop)).complete(request),
      ).rejects.toMatchObject({ code: "invalid_output" });
    }
  });

  it("waits and tries again after a rate limit or an overload", async () => {
    const answers = [
      new Response("", { status: 429, headers: { "retry-after": "3" } }),
      new Response("", { status: 529 }),
      reply("# Assembly"),
    ];
    const waits: number[] = [];
    const result = await provider(() => answers.shift()!, [], waits).complete(
      request,
    );
    expect(result.text).toBe("# Assembly");
    expect(waits).toEqual([3000, 4000]);
  });

  it("reports the rate limit when it lasts", async () => {
    const error = await provider(() => new Response("", { status: 429 }))
      .complete(request)
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(LlmError);
    expect((error as LlmError).code).toBe("rate_limited");
  });
});

describe("anthropic extract()", () => {
  const schema = {
    type: "object",
    properties: {
      name: { type: "string", maxLength: 80 },
      tags: {
        type: "array",
        items: { type: "object", properties: { t: { type: "string" } } },
        minItems: 2,
        maxItems: 5,
      },
      hours: { type: ["number", "null"], minimum: 0 },
    },
    required: ["name", "tags", "hours"],
  };

  it("asks for JSON that follows the schema and parses it", async () => {
    const sent: Array<Record<string, unknown>> = [];
    const result = await provider(
      () => reply('{"name":"Arm","tags":[],"hours":null}'),
      sent,
    ).extract({
      system: "Fill the card.",
      user: "README",
      schema,
      schemaName: "card",
      maxOutputTokens: 800,
    });
    expect(result.json).toEqual({ name: "Arm", tags: [], hours: null });
    expect(sent[0].body).toMatchObject({
      thinking: { type: "disabled" },
      output_config: {
        effort: "low",
        format: { type: "json_schema", schema: claudeSchema(schema) },
      },
    });
  });

  it("closes every object and drops the bounds Claude does not take", () => {
    expect(claudeSchema(schema)).toEqual({
      type: "object",
      properties: {
        name: { type: "string" },
        tags: {
          type: "array",
          items: {
            type: "object",
            properties: { t: { type: "string" } },
            additionalProperties: false,
          },
          minItems: 1,
        },
        hours: { anyOf: [{ type: "number" }, { type: "null" }] },
      },
      required: ["name", "tags", "hours"],
      additionalProperties: false,
    });
  });

  // Claude refuses a list of types next to an enum (2026-10-10:
  // "Enum value 'arm' does not match declared type ['string', 'null']").
  it("turns a list of types into one branch per type", () => {
    expect(
      claudeSchema({
        type: "object",
        properties: {
          category: { type: ["string", "null"], enum: ["arm", "drone", null] },
          cost: {
            type: ["object", "null"],
            required: ["amount"],
            properties: { amount: { type: "number" } },
          },
        },
        required: ["category", "cost"],
      }),
    ).toEqual({
      type: "object",
      properties: {
        category: {
          anyOf: [{ type: "string", enum: ["arm", "drone"] }, { type: "null" }],
        },
        cost: {
          anyOf: [
            {
              type: "object",
              required: ["amount"],
              properties: { amount: { type: "number" } },
              additionalProperties: false,
            },
            { type: "null" },
          ],
        },
      },
      required: ["category", "cost"],
      additionalProperties: false,
    });
  });

  it("says why Claude refused a request", async () => {
    const error = await provider(
      () =>
        new Response(
          JSON.stringify({
            type: "error",
            error: { type: "invalid_request_error", message: "Invalid schema" },
          }),
          { status: 400 },
        ),
    )
      .complete(request)
      .catch((e: unknown) => e);
    expect((error as LlmError).message).toBe(
      "Claude answered 400: Invalid schema",
    );
  });

  it("refuses an answer that is not JSON", async () => {
    await expect(
      provider(() => reply("Sure! Here it is")).extract({
        system: "s",
        user: "u",
        schema,
        schemaName: "card",
        maxOutputTokens: 100,
      }),
    ).rejects.toMatchObject({ code: "invalid_output" });
  });
});
