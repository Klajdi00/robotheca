import { readFile } from "node:fs/promises";
import path from "node:path";
import type {
  CompleteRequest,
  CompleteResult,
  ExtractRequest,
  ExtractResult,
  LlmProvider,
} from "./types";

// Test mode only: answers with tests/fixtures/llm/<schemaName>.json, or for
// plain text tests/fixtures/llm/<task>.txt where {{text}} stands for the
// text between the prompt's <<<TEXT and TEXT>>> markers. Browser tests never
// call a paid API.

const fixture = (name: string) =>
  path.join(process.cwd(), "tests", "fixtures", "llm", name);

const tokens = (request: { system: string; user: string }) =>
  Math.ceil((request.system.length + request.user.length) / 4);

export function fakeProvider(): LlmProvider {
  return {
    name: "fake",
    async extract(request: ExtractRequest): Promise<ExtractResult> {
      const json: unknown = JSON.parse(
        await readFile(fixture(`${request.schemaName}.json`), "utf8"),
      );
      return {
        json,
        usage: {
          provider: "fake",
          model: "fake",
          inputTokens: tokens(request),
          outputTokens: 0,
        },
      };
    },

    async complete(request: CompleteRequest): Promise<CompleteResult> {
      const template = await readFile(fixture(`${request.task}.txt`), "utf8");
      const marked = /<<<TEXT\n([\s\S]*?)\nTEXT>>>/.exec(request.user);
      const text = template.replace("{{text}}", () => marked?.[1] ?? "");
      return {
        text,
        usage: {
          provider: "fake",
          model: "fake",
          inputTokens: tokens(request),
          outputTokens: Math.ceil(text.length / 4),
        },
      };
    },
  };
}
