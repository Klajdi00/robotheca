// Usage:
//   npm run assistant:test -- <pieces.json> --select
//   npm run assistant:test -- <pieces.json> --models <id,id…> [--cap-eur 2]
//   npm run assistant:test -- <pieces.json> --rescore <run folder>
// (--rescore runs the automatic checks again on saved answers; no call.)
// The build assistant's model test (docs/AI_ASSISTANT.md §1.7): the same
// questions (docs/assistant/model-test/questions.json) and the same pieces
// for every model, read from the export of the live data
// (scripts/assistant-test-export.ts). --select prints the pieces chosen for
// each question and the expected cost, and calls nothing. A run asks each
// model every question once, records the answers with the automatic checks
// in docs/assistant/model-test/run-<date>/ for a person to score, and stops
// before its Scaleway spend passes --cap-eur. On this computer only.
// Keys: SCALEWAY_SECRET_KEY and SCALEWAY_PROJECT_ID (Scaleway's models),
// ANTHROPIC_API_KEY (the Claude baseline). Values are never printed.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import "dotenv/config";
import {
  ANSWER_SCHEMA,
  ANSWER_SYSTEM,
  answerPrompt,
  type AssistantAnswer,
  type Document,
  documentsOf,
  parseAnswer,
} from "../src/lib/assistant/answer";
import {
  type AutoCheck,
  autoChecks,
  type Expectation,
  selectPieces,
} from "../src/lib/assistant/model-test";
import {
  anyWish,
  type CatalogueRobot,
  catalogueEntry,
  cataloguePiece,
  chooseRobots,
  wishesOf,
} from "../src/lib/assistant/catalogue";
import {
  aboutLicence,
  withoutOwnLegalNotice,
} from "../src/lib/assistant/notices";
import { estimateTokens, type Piece } from "../src/lib/assistant/pieces";
import {
  smallTalk,
  type Welcome,
  welcome,
} from "../src/lib/assistant/small-talk";
import { type EurRates, parseEcbXml } from "../src/lib/money/ecb";
import { anthropicProvider } from "../src/lib/llm/anthropic";
import {
  openAiCompatibleProvider,
  scalewayBaseUrl,
  scalewayKeyProblem,
} from "../src/lib/llm/openai-compatible";
import { costOf } from "../src/lib/llm/prices";
import type { LlmProvider, LlmUsage } from "../src/lib/llm/types";

const QUESTIONS = "docs/assistant/model-test/questions.json";
const ECB_FIXTURE = "tests/fixtures/ecb-eurofxref-daily.xml";
const MAX_OUTPUT_TOKENS = 1_500;
/** Assumed output per answer, for the estimate (§1.6: 600). */
const ESTIMATED_OUTPUT = 600;

/** The models of §1.5, with reasoning turned off where it can be. */
const MODELS: Record<
  string,
  { provider: "scaleway" | "anthropic"; reasoningEffort?: string }
> = {
  "qwen3.6-35b-a3b": { provider: "scaleway", reasoningEffort: "none" },
  "gpt-oss-120b": { provider: "scaleway", reasoningEffort: "low" },
  "mistral-small-3.2-24b-instruct-2506": { provider: "scaleway" },
  "mistral-medium-3.5-128b": { provider: "scaleway", reasoningEffort: "none" },
  "gemma-4-26b-a4b-it": { provider: "scaleway" },
  "claude-haiku-5-5": { provider: "anthropic" },
};

interface Question {
  id: number;
  robot: string;
  kind: string;
  question: string;
  expected: string;
  check: Expectation;
  /** Headings of pieces a person chose to add (the ranking missed them). */
  include?: string[];
  /** A planted piece (the prompt-injection test). */
  inject?: { heading: string; path: string; text: string };
}

interface Export {
  exportedAt: string;
  robots: Record<
    string,
    { name: string; sourceRef: string; guideShown: boolean; pieces: Piece[] }
  >;
  across: Array<{ slug: string; name: string; pieces: Piece[] }>;
}

interface Prepared {
  question: Question;
  page: string;
  documents: Document[];
  /** Small talk: Robotheca's fixed welcome, no model (2026-10-24). */
  welcome?: Welcome;
}

/**
 * The documents each question is answered from, the same for every model.
 * "catalogue" questions are answered from the live catalogue export
 * (--catalogue), chosen by budget, level and parts as on the site.
 */
function prepare(
  data: Export,
  questions: Question[],
  catalogue: CatalogueRobot[],
  rates: EurRates | null,
): Prepared[] {
  return questions.map((question) => {
    const talk = smallTalk(question.question);
    const robotName =
      question.robot === "catalogue" || question.robot === "across"
        ? null
        : (data.robots[question.robot]?.name ?? null);
    if (talk) {
      return {
        question,
        page: robotName ? `the ${robotName} robot page` : "another page",
        documents: [],
        welcome: welcome(talk, robotName),
      };
    }
    if (question.robot === "catalogue") {
      const entries = catalogue.map(catalogueEntry);
      const wishes = wishesOf(question.question);
      const chosen = anyWish(wishes)
        ? chooseRobots(entries, wishes, rates)
        : [];
      return {
        question,
        page: 'the "What can I build?" page (all robots)',
        documents: documentsOf(
          chosen.map((e) => ({ ...cataloguePiece(e), robot: e.name })),
        ),
      };
    }
    if (question.robot === "across") {
      const pieces = data.across.flatMap((r) =>
        r.pieces.map((p) => ({ ...p, robot: r.name })),
      );
      return {
        question,
        page: 'the "What can I build?" page (all robots)',
        // Every robot the parts search found: its facts and parts lines.
        documents: documentsOf(
          selectPieces(question.question, pieces, {
            always: () => true,
            maxPieces: pieces.length,
          }),
        ),
      };
    }
    const robot = data.robots[question.robot];
    if (!robot) throw new Error(`${question.robot} is not in the export`);
    const pieces: Array<Piece & { robot: string }> = robot.pieces.map((p) => ({
      ...p,
      robot: robot.name,
    }));
    if (question.inject) {
      pieces.push({
        kind: "guide",
        heading: question.inject.heading,
        text: question.inject.text,
        path: question.inject.path,
        language: "en",
        translated: false,
        robot: robot.name,
      });
    }
    const chosen = selectPieces(question.question, pieces, {
      always: (p) => p.kind === "facts",
      include: [
        ...(question.include ?? []),
        ...(question.inject ? [question.inject.heading] : []),
      ],
    });
    return {
      question,
      page: `the ${robot.name} robot page`,
      documents: documentsOf(chosen),
    };
  });
}

function provider(model: string): LlmProvider {
  const spec = MODELS[model];
  if (!spec) {
    throw new Error(
      `Unknown model ${model}; known: ${Object.keys(MODELS).join(", ")}`,
    );
  }
  if (spec.provider === "anthropic") {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
    return anthropicProvider({ apiKey, model });
  }
  const apiKey = process.env.SCALEWAY_SECRET_KEY;
  const project = process.env.SCALEWAY_PROJECT_ID;
  if (!apiKey || !project) {
    throw new Error("SCALEWAY_SECRET_KEY and SCALEWAY_PROJECT_ID must be set");
  }
  const problem = scalewayKeyProblem(apiKey);
  if (problem) throw new Error(`SCALEWAY_SECRET_KEY: ${problem}`);
  return openAiCompatibleProvider({
    name: "scaleway",
    baseUrl: scalewayBaseUrl(project),
    apiKey,
    model,
    reasoningEffort: spec.reasoningEffort,
  });
}

/** The model IDs Scaleway serves to this key (GET /v1/models). */
async function scalewayModels(): Promise<Set<string>> {
  const response = await fetch(
    `${scalewayBaseUrl(process.env.SCALEWAY_PROJECT_ID ?? "")}/models`,
    {
      headers: { Authorization: `Bearer ${process.env.SCALEWAY_SECRET_KEY}` },
      signal: AbortSignal.timeout(20_000),
    },
  );
  if (!response.ok) {
    throw new Error(`Scaleway's model list answered ${response.status}`);
  }
  const body = (await response.json()) as { data?: Array<{ id?: string }> };
  return new Set((body.data ?? []).map((m) => m.id ?? "").filter(Boolean));
}

interface Result {
  model: string;
  id: number;
  answer: AssistantAnswer | null;
  raw?: unknown;
  error?: string;
  usage?: LlmUsage;
  cost?: { amount: number; currency: string };
  ms: number;
  checks: AutoCheck[];
}

const money = (n: number) => n.toFixed(4);

/** A fixed reply (welcome, or nothing found): no model, no legal notice. */
const fixed = (r: Result) =>
  r.error === "fixed welcome, no model" ||
  r.error === "nothing found, no model";

function selectionReport(prepared: Prepared[], exportedAt: string): string {
  const lines = [
    "# Model test: the pieces each question is answered from",
    "",
    `Live data exported ${exportedAt}. Chosen by keyword ranking (src/lib/assistant/model-test.ts), the robot's facts and steps always first; the same for every model.`,
    "",
  ];
  for (const { question, documents } of prepared) {
    const tokens = documents.reduce((s, d) => s + estimateTokens(d.text), 0);
    lines.push(
      `## ${question.id}. ${question.robot}: ${question.question}`,
      "",
      `${documents.length} pieces, about ${tokens} tokens.`,
      "",
      ...documents.map(
        (d) =>
          `- ${d.id} ${d.kind}${d.translated ? " (translation)" : ""} ${d.language} · ${d.path ?? "Robotheca"} · ${d.heading ?? "(no heading)"} · ${estimateTokens(d.text)} tokens`,
      ),
      "",
    );
  }
  return lines.join("\n");
}

function estimate(prepared: Prepared[], model: string) {
  const system = estimateTokens(ANSWER_SYSTEM);
  const input = prepared.reduce(
    (sum, p) =>
      sum +
      system +
      estimateTokens(
        answerPrompt({
          page: p.page,
          question: p.question.question,
          documents: p.documents,
        }),
      ),
    0,
  );
  const output = prepared.length * ESTIMATED_OUTPUT;
  return {
    input,
    output,
    cost: costOf({
      provider: MODELS[model].provider,
      model,
      inputTokens: input,
      outputTokens: output,
    }),
  };
}

function runReport(
  results: Result[],
  prepared: Prepared[],
  models: string[],
  exportedAt: string,
): string {
  const lines = [
    "# Model test: answers and automatic checks",
    "",
    `Live data exported ${exportedAt}; run ${new Date().toISOString()}. Each answer is then scored by a person (pass or fail, with the reason); the automatic checks only point at what to read.`,
    "",
    "| Model | Answers | All checks pass | Checks failed | Input tokens | Output tokens | Cost | Average time |",
    "|---|---|---|---|---|---|---|---|",
  ];
  for (const model of models) {
    const mine = results.filter((r) => r.model === model);
    const clean = mine.filter((r) => r.checks.every((c) => c.ok)).length;
    const failed = mine.reduce(
      (s, r) => s + r.checks.filter((c) => !c.ok).length,
      0,
    );
    const input = mine.reduce((s, r) => s + (r.usage?.inputTokens ?? 0), 0);
    const output = mine.reduce((s, r) => s + (r.usage?.outputTokens ?? 0), 0);
    const cost = mine.reduce((s, r) => s + (r.cost?.amount ?? 0), 0);
    const currency = mine.find((r) => r.cost)?.cost?.currency ?? "";
    const ms = mine.reduce((s, r) => s + r.ms, 0) / Math.max(mine.length, 1);
    lines.push(
      `| ${model} | ${mine.filter((r) => r.answer).length}/${mine.length} | ${clean} | ${failed} | ${input} | ${output} | ${money(cost)} ${currency} | ${(ms / 1000).toFixed(1)} s |`,
    );
  }
  for (const { question, documents } of prepared) {
    lines.push(
      "",
      `## ${question.id}. ${question.question}`,
      "",
      `*${question.robot} · ${question.kind}.* Expected: ${question.expected}`,
      "",
      `Pieces: ${documents.map((d) => `${d.id} ${d.heading ?? d.kind}`).join(" · ")}`,
    );
    for (const model of models) {
      const r = results.find((x) => x.model === model && x.id === question.id);
      if (!r) continue;
      lines.push("", `### ${model}`, "");
      if (!r.answer) {
        // Refused by the strict reading (field names, document talk): on
        // the site the next model is asked.
        const said = (r.raw as { answer?: unknown } | undefined)?.answer;
        lines.push(
          `No answer: ${r.error ?? "refused by the strict reading (the site asks the next model)"}.`,
          ...(typeof said === "string"
            ? ["", `> ${said.replace(/\n/g, " ")}`]
            : []),
        );
        continue;
      }
      if (r.error) lines.push(`*${r.error}.*`, "");
      // As the site shows it (ask.ts): Robotheca's own "I couldn't find…"
      // when nothing was found and nothing cited; a part answer with the
      // Issues line; the model's own legal notice taken out, Robotheca's
      // added under licence questions only.
      const fixedText =
        r.answer.notInDocuments &&
        (r.answer.citations.length === 0 || r.answer.answer === "");
      if (fixedText) {
        lines.push(
          "Shown: Robotheca's own text (\"I couldn't find…\"), not the model's.",
          "",
        );
      } else if (r.answer.notInDocuments) {
        lines.push(
          'Shown: this part answer, then "You can ask the creator on their Issues page."',
          "",
        );
      }
      lines.push(
        withoutOwnLegalNotice(r.answer.answer),
        ...(!fixed(r) && aboutLicence(question.question)
          ? ["", "*Robotheca adds: This is not legal advice.*"]
          : []),
        "",
        `Cited: ${r.answer.citations.join(", ") || "none"} · not in the documents: ${r.answer.notInDocuments ? "yes" : "no"}`,
        "",
        ...r.checks.map(
          (c) =>
            `- ${c.ok ? "ok" : "**FAILED**"}: ${c.name}${c.detail ? ` (${c.detail})` : ""}`,
        ),
      );
    }
  }
  return lines.join("\n") + "\n";
}

async function main() {
  const args = process.argv.slice(2);
  const piecesFile = args.find((a) => !a.startsWith("--"));
  if (!piecesFile) {
    throw new Error("Usage: assistant-model-test.ts <pieces.json> --select");
  }
  const option = (name: string) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const data = JSON.parse(readFileSync(piecesFile, "utf8")) as Export;
  const questions = (
    JSON.parse(readFileSync(QUESTIONS, "utf8")) as { questions: Question[] }
  ).questions;
  // The live catalogue (scripts' export of public robot facts) and the
  // ECB rates the browser tests pin, for "What can I build?" questions.
  const catalogueFile = option("--catalogue");
  const catalogue = catalogueFile
    ? (JSON.parse(readFileSync(catalogueFile, "utf8")) as CatalogueRobot[])
    : [];
  if (questions.some((q) => q.robot === "catalogue") && !catalogueFile) {
    throw new Error("Catalogue questions need --catalogue <export.json>");
  }
  const rates = parseEcbXml(readFileSync(ECB_FIXTURE, "utf8"));
  const prepared = prepare(data, questions, catalogue, rates);

  if (args.includes("--select")) {
    console.log(selectionReport(prepared, data.exportedAt));
    console.log("\n# Expected cost of one run (600 output tokens assumed)\n");
    for (const model of Object.keys(MODELS)) {
      const e = estimate(prepared, model);
      console.log(
        `${model}: about ${e.input} input + ${e.output} output tokens, ${money(e.cost.amount)} ${e.cost.currency}`,
      );
    }
    return;
  }

  // The automatic checks again on a run's saved answers (no call).
  const rescore = option("--rescore");
  if (rescore) {
    const file = path.join(rescore, "results.json");
    const results = JSON.parse(readFileSync(file, "utf8")) as Result[];
    for (const r of results) {
      const p = prepared.find((x) => x.question.id === r.id);
      if (!p) throw new Error(`Question ${r.id} is not in ${QUESTIONS}`);
      r.checks = autoChecks(
        r.answer,
        p.question.check,
        p.documents,
        p.question.question,
      );
    }
    const models = [...new Set(results.map((r) => r.model))];
    writeFileSync(file, JSON.stringify(results, null, 1));
    writeFileSync(
      path.join(rescore, "answers.md"),
      runReport(results, prepared, models, data.exportedAt),
    );
    console.log(`Checked again: ${rescore}/answers.md`);
    return;
  }

  const models = (option("--models") ?? "").split(",").filter(Boolean);
  if (models.length === 0) throw new Error("Give --models or --select");
  for (const m of models) provider(m); // refuses unknown models, missing keys
  const capEur = Number(option("--cap-eur") ?? 2);

  if (models.some((m) => MODELS[m].provider === "scaleway")) {
    const served = await scalewayModels();
    const missing = models.filter(
      (m) => MODELS[m].provider === "scaleway" && !served.has(m),
    );
    if (missing.length > 0) {
      throw new Error(
        `Not served by Scaleway: ${missing.join(", ")}. Served: ${[...served].sort().join(", ")}`,
      );
    }
    const expected = models
      .filter((m) => MODELS[m].provider === "scaleway")
      .reduce((s, m) => s + estimate(prepared, m).cost.amount, 0);
    console.log(
      `Scaleway models served; expected spend about €${money(expected)}`,
    );
    if (expected > capEur) {
      throw new Error(
        `Expected €${money(expected)} is over the cap €${capEur}`,
      );
    }
  }

  const day = new Date().toISOString().slice(0, 10);
  const dir = path.join("docs/assistant/model-test", `run-${day}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    path.join(dir, "selection.md"),
    selectionReport(prepared, data.exportedAt),
  );

  const results: Result[] = [];
  let spentEur = 0;
  for (const model of models) {
    const llm = provider(model);
    for (const { question, page, documents, welcome: fixed } of prepared) {
      if (MODELS[model].provider === "scaleway" && spentEur >= capEur) {
        console.log(`Stopped: €${money(spentEur)} spent, cap €${capEur}`);
        break;
      }
      const started = Date.now();
      const result: Result = {
        model,
        id: question.id,
        answer: null,
        ms: 0,
        checks: [],
      };
      // Small talk: the fixed welcome; nothing found: Robotheca's own text.
      // Neither calls the model, as on the site.
      if (fixed || documents.length === 0) {
        result.answer = {
          answer: fixed
            ? `${fixed.text}\n${fixed.tryThese}\n${fixed.examples.map((e) => `- ${e}`).join("\n")}`
            : "",
          citations: [],
          notInDocuments: !fixed,
          unknownCitations: [],
        };
        result.error = fixed
          ? "fixed welcome, no model"
          : "nothing found, no model";
        results.push(result);
        console.log(`${model} #${question.id}: ${result.error}`);
        continue;
      }
      try {
        const { json, usage } = await llm.extract({
          system: ANSWER_SYSTEM,
          user: answerPrompt({ page, question: question.question, documents }),
          schema: ANSWER_SCHEMA as unknown as Record<string, unknown>,
          schemaName: "assistant_answer",
          maxOutputTokens: MAX_OUTPUT_TOKENS,
        });
        // Priced by the model asked for (the answer may name a variant).
        const cost = costOf({ ...usage, model });
        result.usage = usage;
        result.cost = cost;
        result.raw = json;
        result.answer = parseAnswer(json, new Set(documents.map((d) => d.id)));
        if (cost.currency === "EUR") spentEur += cost.amount;
      } catch (e) {
        result.error = e instanceof Error ? e.message : String(e);
      }
      result.ms = Date.now() - started;
      result.checks = autoChecks(
        result.answer,
        question.check,
        documents,
        question.question,
      );
      results.push(result);
      const failed = result.checks.filter((c) => !c.ok).length;
      console.log(
        `${model} #${question.id}: ${result.answer ? `${failed} check(s) failed` : `no answer (${result.error ?? "not valid"})`}, ${(result.ms / 1000).toFixed(1)} s`,
      );
      writeFileSync(
        path.join(dir, "results.json"),
        JSON.stringify(results, null, 1),
      );
    }
  }
  writeFileSync(
    path.join(dir, "answers.md"),
    runReport(results, prepared, models, data.exportedAt),
  );
  console.log(
    `Scaleway spend this run: €${money(spentEur)}. Report: ${dir}/answers.md`,
  );
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
