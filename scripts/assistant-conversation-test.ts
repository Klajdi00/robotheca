// The build assistant's beginner conversations (the owner, 2026-10-25):
// five conversations of 3 to 4 turns (docs/assistant/model-test/
// conversations.json), each turn answered as the site answers it, with
// what the visitor sees, the model that answered and the cost.
// Usage:
//   npm run assistant:conversations -- --mode before --models qwen3.6-35b-a3b,mistral-small-3.2-24b-instruct-2506
// "--models" is the site's order: the first, then the fallback.
// Data: the pieces export (robot pages) and the catalogue export
// (docs/assistant/model-test/pieces-*.json, on this computer only).
// Keys: SCALEWAY_SECRET_KEY and SCALEWAY_PROJECT_ID; never printed.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import "dotenv/config";
import {
  ANSWER_SCHEMA,
  ANSWER_SYSTEM,
  answerPrompt,
  documentsOf,
  parseAnswer,
} from "../src/lib/assistant/answer";
import { CHAT_TEMPERATURE } from "../src/lib/assistant/ask";
import {
  anyWish,
  type CatalogueRobot,
  catalogueEntry,
  cataloguePiece,
  chooseRobots,
  costLine,
  partsNote,
  wishesOf,
  wishesOfConversation,
} from "../src/lib/assistant/catalogue";
import {
  answerStream,
  CHAT_SYSTEM,
  chatMessages,
  type Exchange,
  namesRobot,
} from "../src/lib/assistant/chat";
import { scalewayModel } from "../src/lib/assistant/model";
import { selectPieces } from "../src/lib/assistant/model-test";
import {
  aboutLicence,
  LEGAL_NOTICE,
  withoutOwnLegalNotice,
} from "../src/lib/assistant/notices";
import type { Piece } from "../src/lib/assistant/pieces";
import { smallTalk, welcome } from "../src/lib/assistant/small-talk";
import { costOf } from "../src/lib/llm/prices";
import type { LlmProvider } from "../src/lib/llm/types";
import { parseEcbXml } from "../src/lib/money/ecb";

const DIR = "docs/assistant/model-test";
const CONVERSATIONS = `${DIR}/conversations.json`;
const PIECES = `${DIR}/pieces-2026-10-23.json`;
const CATALOGUE = `${DIR}/pieces-catalogue-2026-10-24.json`;
/** With each robot's tools and listing (3D printer: needed or not). */
const CATALOGUE_AFTER = `${DIR}/pieces-catalogue-2026-10-25.json`;
const ECB = "tests/fixtures/ecb-eurofxref-daily.xml";
/** The site's, unless "--temperature" says otherwise (the comparison). */
let temperature = CHAT_TEMPERATURE;

interface Conversation {
  id: string;
  title: string;
  page: string;
  turns: string[];
}

interface PiecesExport {
  robots: Record<string, { name: string; pieces: Piece[] }>;
}

export interface Turn {
  question: string;
  /** What the visitor sees. */
  shown: string;
  /** "fixed welcome", "Robotheca's own text", the model's id… */
  by: string;
  /** Models tried before, and why each was left. */
  failed: string[];
  inputTokens: number;
  outputTokens: number;
  costEur: number;
}

function option(args: string[], name: string) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

/** Today's single-turn assistant (before 2026-10-25), as the site runs it. */
async function before(
  conversation: Conversation,
  data: PiecesExport,
  catalogue: CatalogueRobot[],
  models: Array<{ model: string; llm: LlmProvider }>,
): Promise<Turn[]> {
  const rates = parseEcbXml(readFileSync(ECB, "utf8"));
  const entries = catalogue.map(catalogueEntry);
  const robot =
    conversation.page === "catalogue" ? null : data.robots[conversation.page];
  const turns: Turn[] = [];
  for (const question of conversation.turns) {
    const turn: Turn = {
      question,
      shown: "",
      by: "",
      failed: [],
      inputTokens: 0,
      outputTokens: 0,
      costEur: 0,
    };
    turns.push(turn);
    const talk = smallTalk(question);
    if (talk) {
      const w = welcome(talk, robot?.name ?? null);
      turn.shown = `${w.text}\n${w.tryThese} ${w.examples.join(" · ")}`;
      turn.by = "fixed welcome";
      continue;
    }
    let documents;
    if (robot) {
      documents = documentsOf(
        selectPieces(
          question,
          robot.pieces.map((p) => ({ ...p, robot: robot.name })),
          { always: (p) => p.kind === "facts" },
        ),
      );
    } else {
      const wishes = wishesOf(question);
      const chosen = anyWish(wishes)
        ? chooseRobots(entries, wishes, rates)
        : [];
      documents = documentsOf(
        chosen.map((e) => ({ ...cataloguePiece(e), robot: e.name })),
      );
    }
    if (documents.length === 0) {
      turn.shown = robot
        ? "I couldn't find that in this robot's documents. You can ask the creator on their Issues page."
        : 'I couldn\'t find a robot on Robotheca that fits that. Try a budget, a level or the parts you already have, for example: "Best robot under €200 for a beginner?"';
      turn.by = "Robotheca's own text (nothing found, no model)";
      continue;
    }
    const user = answerPrompt({
      page: robot
        ? `the ${robot.name} robot page`
        : 'the "What can I build?" page (all robots)',
      question,
      documents,
    });
    const given = new Set(documents.map((d) => d.id));
    for (const { model, llm } of models) {
      try {
        const { json, usage } = await llm.extract({
          system: ANSWER_SYSTEM,
          user,
          schema: ANSWER_SCHEMA as unknown as Record<string, unknown>,
          schemaName: "assistant_answer",
          maxOutputTokens: 1_200,
        });
        turn.inputTokens += usage.inputTokens;
        turn.outputTokens += usage.outputTokens;
        turn.costEur += costOf({ ...usage, model }).amount;
        const answer = parseAnswer(json, given);
        if (!answer) {
          turn.failed.push(`${model}: unusable answer`);
          continue;
        }
        turn.by = model;
        if (
          answer.notInDocuments &&
          (answer.citations.length === 0 || answer.answer === "")
        ) {
          turn.shown = robot
            ? "I couldn't find that in this robot's documents. You can ask the creator on their Issues page."
            : "I couldn't find a robot on Robotheca that fits that.";
          turn.by += " (Robotheca's own text shown)";
        } else {
          turn.shown = withoutOwnLegalNotice(answer.answer);
          if (aboutLicence(question)) turn.shown += `\n\n${LEGAL_NOTICE}`;
        }
        break;
      } catch (e) {
        turn.failed.push(
          `${model}: ${e instanceof Error ? e.message : String(e)}`,
        );
      }
    }
    if (!turn.by) {
      turn.shown = "The assistant could not answer just now.";
      turn.by = "no model";
    }
  }
  return turns;
}

export function report(
  title: string,
  conversations: Conversation[],
  results: Turn[][],
): string {
  const asked = results.flat();
  const paid = asked.filter((t) => t.costEur > 0);
  const cost = asked.reduce((s, t) => s + t.costEur, 0);
  const lines = [
    `# ${title}`,
    "",
    `Run ${new Date().toISOString()}. ${asked.length} turns, ${paid.length} answered by a model.`,
    `Cost: €${cost.toFixed(4)} in all; per 1,000 questions about €${((cost / asked.length) * 1000).toFixed(2)} (every turn) or €${paid.length ? ((cost / paid.length) * 1000).toFixed(2) : "0"} (turns a model answered).`,
    "",
  ];
  conversations.forEach((c, i) => {
    lines.push(`## ${c.id}. ${c.title} (${c.page})`, "");
    for (const t of results[i]) {
      lines.push(
        `**Visitor:** ${t.question}`,
        "",
        `**Assistant** *(${t.by}${t.failed.length ? `; tried before: ${t.failed.join("; ")}` : ""})*:`,
        "",
        ...t.shown.split("\n").map((l) => `> ${l}`),
        "",
      );
    }
  });
  return lines.join("\n") + "\n";
}

/**
 * The conversation assistant (2026-10-25), as the site runs it: the
 * earlier turns, wishes gathered over the conversation, the answer
 * streamed and checked sentence by sentence, the next model when one
 * fails.
 */
async function after(
  conversation: Conversation,
  data: PiecesExport,
  catalogue: CatalogueRobot[],
  models: Array<{ model: string; llm: LlmProvider }>,
): Promise<Turn[]> {
  const rates = parseEcbXml(readFileSync(ECB, "utf8"));
  const entries = catalogue.map(catalogueEntry);
  const robot =
    conversation.page === "catalogue" ? null : data.robots[conversation.page];
  // The facts piece with the page's cost line, as the indexing now writes
  // it (index-robot.ts); the export of 2026-10-23 predates it.
  const listed = catalogue.find((r) => r.slug === conversation.page);
  const robotPieces = (robot?.pieces ?? []).map((p) => ({
    ...p,
    robot: robot!.name,
    text:
      p.kind === "facts" && p.heading === `About ${robot!.name}` && listed
        ? p.text.replace(
            /\nSource: /,
            `\n${costLine(catalogueEntry(listed))}\nSource: `,
          )
        : p.text,
  }));
  const history: Exchange[] = [];
  const turns: Turn[] = [];
  for (const question of conversation.turns) {
    const turn: Turn = {
      question,
      shown: "",
      by: "",
      failed: [],
      inputTokens: 0,
      outputTokens: 0,
      costEur: 0,
    };
    turns.push(turn);
    const talk = smallTalk(question);
    if (talk) {
      const w = welcome(talk, robot?.name ?? null);
      turn.shown = `${w.text}\n${w.tryThese} ${w.examples.join(" · ")}`;
      turn.by = "fixed welcome";
      continue;
    }
    const earlier = history.map((h) => h.question);
    let documents;
    if (robot) {
      documents = documentsOf(
        selectPieces([...earlier.slice(-1), question].join(" "), robotPieces, {
          always: (p) => p.kind === "facts",
        }),
      );
    } else {
      const wishes = wishesOfConversation([...earlier, question]);
      const chosen = anyWish(wishes)
        ? chooseRobots(entries, wishes, rates)
        : [];
      documents = documentsOf(
        chosen.map((e) => {
          const piece = cataloguePiece(e);
          const note = partsNote(e, wishes);
          return {
            ...piece,
            text: note ? `${piece.text}\n${note}` : piece.text,
            robot: e.name,
          };
        }),
      );
    }
    const messages = chatMessages({
      page: robot
        ? `the ${robot.name} robot page`
        : 'the "What can I build?" assistant (all robots)',
      question,
      documents,
      history,
    });
    const given = new Set(documents.map((d) => d.id));
    for (const { model, llm } of models) {
      const stream = answerStream({
        robotPage: robot !== null,
        givenIds: given,
        question,
        documentText: documents.map((d) => d.text).join("\n"),
      });
      const started = Date.now();
      let first = 0;
      try {
        for await (const event of llm.stream!({
          task: "assistant_chat",
          system: CHAT_SYSTEM,
          messages,
          maxOutputTokens: 1_200,
          temperature,
        })) {
          if (event.type === "usage") {
            turn.inputTokens += event.usage.inputTokens;
            turn.outputTokens += event.usage.outputTokens;
            turn.costEur += costOf({ ...event.usage, model }).amount;
            continue;
          }
          if (stream.push(event.text) && !first) first = Date.now() - started;
        }
      } catch (e) {
        turn.failed.push(
          `${model}: ${e instanceof Error ? e.message : String(e)}`,
        );
        continue;
      }
      const end = stream.end();
      if (end.status !== "not_found" && end.text === "") {
        turn.failed.push(`${model}: unusable answer`);
        continue;
      }
      const seconds = (ms: number) => (ms / 1000).toFixed(1);
      turn.by = `${model}, ${end.status}, first words after ${seconds(first || Date.now() - started)} s, all after ${seconds(Date.now() - started)} s`;
      if (end.status === "not_found") {
        turn.shown = robot
          ? "I couldn't find that in this robot's documents. You can ask the creator on their Issues page."
          : "I couldn't find a robot on Robotheca that fits that.";
        break;
      }
      const text = withoutOwnLegalNotice(end.text);
      // As chatView and the response: each source once, and on "What can
      // I build?" only the robots the answer names.
      const sources = [
        ...new Set(
          end.sources
            .map((id) => documents[Number(id.slice(1)) - 1])
            .filter(Boolean)
            .filter((d) => robot || namesRobot(text, d.robot))
            .map((d) => (robot ? (d.heading ?? d.kind) : d.robot)),
        ),
      ];
      turn.shown = [
        text,
        ...(end.status === "partial" && robot
          ? [
              "*(Robotheca adds: You can ask the creator on their Issues page.)*",
            ]
          : []),
        ...(aboutLicence(question)
          ? [`*(Robotheca adds: ${LEGAL_NOTICE})*`]
          : []),
        ...(sources.length ? [`*Sources: ${sources.join(" · ")}*`] : []),
        ...(end.followUps.length
          ? [`*Buttons: ${end.followUps.map((f) => `[${f}]`).join(" ")}*`]
          : []),
        ...(end.dropped.length
          ? [`*(Left out by the checks: ${end.dropped.join(" / ")})*`]
          : []),
      ].join("\n\n");
      history.push({ question, answer: text });
      break;
    }
    if (!turn.by) {
      turn.shown = "The assistant could not answer just now.";
      turn.by = "no model";
    }
  }
  return turns;
}

async function main() {
  const args = process.argv.slice(2);
  const mode = option(args, "--mode");
  const models = (option(args, "--models") ?? "").split(",").filter(Boolean);
  if ((mode !== "before" && mode !== "after") || models.length === 0) {
    throw new Error(
      "Usage: assistant-conversation-test.ts --mode before|after --models <id,id> [--name <file>]",
    );
  }
  const t = option(args, "--temperature");
  if (t !== undefined) temperature = Number(t);
  const conversations = (
    JSON.parse(readFileSync(CONVERSATIONS, "utf8")) as {
      conversations: Conversation[];
    }
  ).conversations;
  const data = JSON.parse(readFileSync(PIECES, "utf8")) as PiecesExport;
  const catalogue = JSON.parse(
    readFileSync(mode === "after" ? CATALOGUE_AFTER : CATALOGUE, "utf8"),
  ) as CatalogueRobot[];
  const providers = models.map((model) => ({
    model,
    llm: scalewayModel(model),
  }));
  const results: Turn[][] = [];
  for (const c of conversations) {
    results.push(
      await (mode === "after" ? after : before)(c, data, catalogue, providers),
    );
    console.log(`${c.id}: ${results.at(-1)!.length} turns`);
  }
  const out = path.join(DIR, "conversations-2026-10-25");
  mkdirSync(out, { recursive: true });
  const name = option(args, "--name") ?? mode;
  writeFileSync(
    path.join(out, `${name}.md`),
    report(
      mode === "after"
        ? `After: the conversation assistant (${models.join(", then ")}, temperature ${temperature})`
        : "Before: today's single-turn assistant (no memory, no general tips)",
      conversations,
      results,
    ),
  );
  writeFileSync(
    path.join(out, `${name}.json`),
    JSON.stringify(results, null, 1),
  );
  console.log(`Report: ${out}/${name}.md`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
