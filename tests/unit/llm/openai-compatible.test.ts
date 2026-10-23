import { describe, expect, it } from "vitest";
import { LlmError } from "@/lib/llm";
import {
  openAiCompatibleProvider,
  SCALEWAY_BASE_URL,
  scalewayBaseUrl,
  scalewayKeyProblem,
  shortenVector,
} from "@/lib/llm/openai-compatible";

// The OpenAI-format provider for the build assistant (Scaleway now, vLLM
// later), as Scaleway documents it (2026-10-22).

describe("scalewayBaseUrl", () => {
  it("puts the Project ID in the address", () => {
    expect(scalewayBaseUrl(" 98E67617-ee7a-452e-8408-009d8f74ebb4\n")).toBe(
      "https://api.scaleway.ai/98e67617-ee7a-452e-8408-009d8f74ebb4/v1",
    );
  });

  it("tells what is wrong with a secret key, without showing it", () => {
    const good = "0f8e2a1c-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
    expect(scalewayKeyProblem(` ${good}\n`)).toBeNull();
    expect(scalewayKeyProblem(`${good}x`)).toBe(
      "a secret key has 36 characters (8-4-4-4-12, digits and a to f); this one has 37",
    );
    expect(scalewayKeyProblem("SCWABCDEFGHIJKLMNOPQ")).toMatch(/access key/);
    expect(scalewayKeyProblem(`${good}x`)).not.toContain(good);
  });

  it("refuses anything that is not a Project ID", () => {
    expect(() => scalewayBaseUrl("")).toThrow("not a Project ID");
    expect(() => scalewayBaseUrl("robotheca-ai")).toThrow("not a Project ID");
    expect(() =>
      scalewayBaseUrl("98e67617-ee7a-452e-8408-009d8f74ebb4/../x"),
    ).toThrow("not a Project ID");
  });
});

type Sent = { url: string; headers: unknown; body: Record<string, unknown> };

function provider(
  answer: () => Response,
  sent: Sent[] = [],
  waits: number[] = [],
  extra: { reasoningEffort?: string; embeddingModel?: string } = {},
) {
  return openAiCompatibleProvider({
    name: "scaleway",
    baseUrl: `${SCALEWAY_BASE_URL}/`,
    apiKey: "test-key",
    model: "qwen3.6-35b-a3b",
    embeddingModel: "qwen3-embedding-8b",
    ...extra,
    fetch: (async (url: string, init: RequestInit) => {
      sent.push({
        url,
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

const reply = (content: unknown, finish = "stop") =>
  new Response(
    JSON.stringify({
      model: "qwen3.6-35b-a3b",
      choices: [{ finish_reason: finish, message: { content } }],
      usage: { prompt_tokens: 300, completion_tokens: 40 },
    }),
  );

const extractRequest = {
  system: "Answer from the pieces only.",
  user: "Which servos does it use?",
  schema: {
    type: "object",
    properties: { answer: { type: "string" } },
    required: ["answer"],
    additionalProperties: false,
  },
  schemaName: "answer",
  maxOutputTokens: 600,
};

describe("openai-compatible extract()", () => {
  it("posts to the configured address with the key and a JSON schema", async () => {
    const sent: Sent[] = [];
    const result = await provider(
      () => reply('{"answer":"STS3215"}'),
      sent,
      [],
      { reasoningEffort: "none" },
    ).extract(extractRequest);
    expect(result).toEqual({
      json: { answer: "STS3215" },
      usage: {
        provider: "scaleway",
        model: "qwen3.6-35b-a3b",
        inputTokens: 300,
        outputTokens: 40,
      },
    });
    expect(sent[0].url).toBe("https://api.scaleway.ai/v1/chat/completions");
    expect(sent[0].headers).toMatchObject({
      Authorization: "Bearer test-key",
    });
    expect(sent[0].body).toMatchObject({
      model: "qwen3.6-35b-a3b",
      temperature: 0,
      reasoning_effort: "none",
      max_tokens: 600,
      response_format: {
        type: "json_schema",
        json_schema: { name: "answer", schema: extractRequest.schema },
      },
    });
  });

  it("leaves reasoning_effort out unless set", async () => {
    const sent: Sent[] = [];
    await provider(() => reply('{"answer":"x"}'), sent).extract(extractRequest);
    expect(sent[0].body).not.toHaveProperty("reasoning_effort");
  });

  it("refuses text that is not JSON, and a cut-off answer", async () => {
    await expect(
      provider(() => reply("STS3215")).extract(extractRequest),
    ).rejects.toMatchObject({ code: "invalid_output" });
    await expect(
      provider(() => reply('{"answer":"ST', "length")).extract(extractRequest),
    ).rejects.toMatchObject({ code: "invalid_output" });
  });
});

describe("openai-compatible complete()", () => {
  it("sends plain text without a schema", async () => {
    const sent: Sent[] = [];
    const result = await provider(() => reply("Hello"), sent).complete({
      task: "assistant",
      system: "Be brief.",
      user: "Hi",
      maxOutputTokens: 50,
    });
    expect(result.text).toBe("Hello");
    expect(sent[0].body).not.toHaveProperty("response_format");
  });
});

describe("openai-compatible errors", () => {
  it("waits as asked after a rate limit, then gives up", async () => {
    const waits: number[] = [];
    const answers = [
      new Response("slow down", {
        status: 429,
        headers: { "Retry-After": "3" },
      }),
      reply('{"answer":"x"}'),
    ];
    const result = await provider(() => answers.shift()!, [], waits).extract(
      extractRequest,
    );
    expect(result.json).toEqual({ answer: "x" });
    expect(waits).toEqual([3000]);

    const backoff: number[] = [];
    await expect(
      provider(
        () => new Response("slow down", { status: 429 }),
        [],
        backoff,
      ).extract(extractRequest),
    ).rejects.toMatchObject({ code: "rate_limited" });
    expect(backoff).toEqual([2000, 4000, 8000, 16000]);
  });

  it("reports other failures without the key", async () => {
    const error = await provider(() => new Response("no", { status: 401 }))
      .extract(extractRequest)
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(LlmError);
    expect((error as LlmError).code).toBe("failed");
    expect((error as LlmError).message).toBe("scaleway answered 401");
    expect((error as LlmError).message).not.toContain("test-key");
  });
});

describe("openai-compatible embed()", () => {
  const embeddingReply = (vectors: number[][]) =>
    new Response(
      JSON.stringify({
        model: "qwen3-embedding-8b",
        data: vectors.map((embedding, index) => ({ index, embedding })),
        usage: { prompt_tokens: 12, total_tokens: 12 },
      }),
    );

  it("asks for the length and keeps vectors in order", async () => {
    const sent: Sent[] = [];
    const result = await provider(
      () =>
        embeddingReply([
          [0.6, 0.8],
          [1, 0],
        ]),
      sent,
    ).embed({ texts: ["a", "b"], dimensions: 2 });
    expect(sent[0].url).toBe("https://api.scaleway.ai/v1/embeddings");
    expect(sent[0].body).toEqual({
      model: "qwen3-embedding-8b",
      input: ["a", "b"],
      dimensions: 2,
    });
    expect(result.vectors).toEqual([
      [0.6, 0.8],
      [1, 0],
    ]);
    expect(result.usage).toEqual({
      provider: "scaleway",
      model: "qwen3-embedding-8b",
      inputTokens: 12,
      outputTokens: 0,
    });
  });

  it("cuts a longer vector and makes it unit length again", async () => {
    const result = await provider(() => embeddingReply([[3, 4, 12]])).embed({
      texts: ["a"],
      dimensions: 2,
    });
    expect(result.vectors[0][0]).toBeCloseTo(0.6);
    expect(result.vectors[0][1]).toBeCloseTo(0.8);
  });

  it("refuses a vector that is too short or not numbers", async () => {
    await expect(
      provider(() => embeddingReply([[1]])).embed({
        texts: ["a"],
        dimensions: 2,
      }),
    ).rejects.toMatchObject({ code: "invalid_output" });
  });

  it("calls nothing for no texts, and needs an embedding model", async () => {
    const sent: Sent[] = [];
    const none = await provider(() => embeddingReply([]), sent).embed({
      texts: [],
      dimensions: 2,
    });
    expect(none.vectors).toEqual([]);
    expect(sent).toHaveLength(0);
    await expect(
      provider(() => embeddingReply([[1, 0]]), [], [], {
        embeddingModel: "",
      }).embed({ texts: ["a"], dimensions: 2 }),
    ).rejects.toMatchObject({ code: "failed" });
  });

  it("shortenVector keeps a zero vector as it is", () => {
    expect(shortenVector([0, 0, 0], 2)).toEqual([0, 0]);
  });
});
