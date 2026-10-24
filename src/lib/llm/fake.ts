import { readFile } from "node:fs/promises";
import path from "node:path";
import type {
  CompleteRequest,
  CompleteResult,
  EmbeddingProvider,
  EmbedRequest,
  EmbedResult,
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

/**
 * Test mode only: vectors from the words of a text (each word, and each
 * pair of Chinese characters, adds to one of `dimensions` slots), so texts
 * sharing words are close. Free and offline.
 */
export function fakeEmbedder(): EmbeddingProvider {
  return {
    name: "fake",
    async embed(request: EmbedRequest): Promise<EmbedResult> {
      const vectors = request.texts.map((text) => {
        const v = new Array<number>(request.dimensions).fill(0);
        const lower = text.toLowerCase();
        const words = [
          ...(lower.match(/[\p{L}\p{N}]+/gu) ?? []).filter(
            (w) => !/\p{Script=Han}/u.test(w),
          ),
          ...(lower.match(/\p{Script=Han}{2}/gu) ?? []),
        ];
        for (const word of words) {
          let h = 0;
          for (const c of word) h = (h * 31 + c.codePointAt(0)!) >>> 0;
          v[h % request.dimensions] += 1;
        }
        const norm = Math.hypot(...v) || 1;
        return v.map((x) => x / norm);
      });
      return {
        vectors,
        usage: {
          provider: "fake",
          model: "fake",
          inputTokens: request.texts.reduce((n, t) => n + t.length, 0),
          outputTokens: 0,
        },
      };
    },
  };
}

export function fakeProvider(): LlmProvider {
  return {
    name: "fake",
    async extract(request: ExtractRequest): Promise<ExtractResult> {
      // "What can I build?" asks from catalogue pieces: its own answer.
      const name =
        request.schemaName === "assistant_answer" &&
        request.user.includes('kind="catalogue"') &&
        !/kind="(?:facts|parts|guide)"/.test(request.user)
          ? "assistant_answer_catalogue"
          : request.schemaName;
      const json: unknown = JSON.parse(
        await readFile(fixture(`${name}.json`), "utf8"),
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
