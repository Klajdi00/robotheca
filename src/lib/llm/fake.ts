import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ExtractRequest, ExtractResult, LlmProvider } from "./types";

// Test mode only: answers with tests/fixtures/llm/<schemaName>.json, so
// browser tests never call a paid API.

export function fakeProvider(): LlmProvider {
  return {
    name: "fake",
    async extract(request: ExtractRequest): Promise<ExtractResult> {
      const file = path.join(
        process.cwd(),
        "tests",
        "fixtures",
        "llm",
        `${request.schemaName}.json`,
      );
      const json: unknown = JSON.parse(await readFile(file, "utf8"));
      return {
        json,
        usage: {
          provider: "fake",
          model: "fake",
          inputTokens: Math.ceil(
            (request.system.length + request.user.length) / 4,
          ),
          outputTokens: 0,
        },
      };
    },
  };
}
