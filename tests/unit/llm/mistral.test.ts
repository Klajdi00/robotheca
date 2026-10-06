import { describe, expect, it } from "vitest";
import { LlmError } from "@/lib/llm";
import { mistralProvider } from "@/lib/llm/mistral";

// Plain text from Mistral (translations, Phase 7): same endpoint as the
// structured extraction, without a JSON schema.

function provider(answer: () => Response, sent: unknown[] = []) {
  return mistralProvider({
    apiKey: "test-key",
    model: "mistral-small-2603",
    fetch: (async (_url: string, init: RequestInit) => {
      sent.push(JSON.parse(String(init.body)));
      return answer();
    }) as unknown as typeof fetch,
  });
}

const request = {
  task: "translate_markdown",
  system: "Translate.",
  user: "<<<TEXT\n# 组装\nTEXT>>>",
  maxOutputTokens: 500,
};

const reply = (content: unknown, finish = "stop") =>
  new Response(
    JSON.stringify({
      model: "mistral-small-2603",
      choices: [{ finish_reason: finish, message: { content } }],
      usage: { prompt_tokens: 40, completion_tokens: 12 },
    }),
  );

describe("mistral complete()", () => {
  it("sends the text without a schema and returns the answer", async () => {
    const sent: Array<Record<string, unknown>> = [];
    const result = await provider(() => reply("# Assembly"), sent).complete(
      request,
    );
    expect(result).toEqual({
      text: "# Assembly",
      usage: {
        provider: "mistral",
        model: "mistral-small-2603",
        inputTokens: 40,
        outputTokens: 12,
      },
    });
    expect(sent[0]).toMatchObject({
      model: "mistral-small-2603",
      temperature: 0,
      max_tokens: 500,
      messages: [
        { role: "system", content: "Translate." },
        { role: "user", content: request.user },
      ],
    });
    expect(sent[0]).not.toHaveProperty("response_format");
  });

  it("refuses a cut-off answer", async () => {
    await expect(
      provider(() => reply("# Assem", "length")).complete(request),
    ).rejects.toMatchObject({ code: "invalid_output" });
  });

  it("reports the rate limit", async () => {
    const error = await provider(
      () => new Response("slow down", { status: 429 }),
    )
      .complete(request)
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(LlmError);
    expect(error).toMatchObject({ code: "rate_limited" });
  });
});
