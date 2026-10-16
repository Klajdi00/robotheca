// Usage: npm run batch:import -- docs/batches/<id>.json [--publish] [--agent] [--read-again] [--seed N] [--wait-minutes N]
// Imports a batch of robots as Robotheca (the /import-batch skill): loads
// the candidates (survey = the batch id), queues the new ones, waits for the
// worker to read them, then decides each one (src/lib/import/batch.ts).
// With --publish, the robots that pass every check are published as
// Robotheca and the others wait for an admin on /admin/survey; without it,
// nothing is published and the report says what would be. The report is
// written next to the candidates file: docs/batches/<id>-report.md.
//
// The worker must be running: `npm run worker` (or `npm run dev`) here; on
// the server, run the command inside the worker's container
// (`docker compose exec worker npm run batch:import -- …`), where its health
// check answers. Running it again is safe: only new candidates are queued,
// and every import of the batch is decided again.

import { randomInt } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import "dotenv/config";
import type { GitHubUsage } from "../src/lib/import/batch";
import type { SurveyEntry } from "../src/lib/import/survey";

const USAGE =
  "Usage: npm run batch:import -- docs/batches/<id>.json [--publish] [--agent] [--read-again] [--seed N] [--wait-minutes N]";

const POLL_MS = 10_000;

/** The value after a flag, as a positive whole number. */
function numberAfter(args: string[], flag: string): number | null | "bad" {
  const i = args.indexOf(flag);
  if (i < 0) return null;
  const n = Number(args[i + 1]);
  return Number.isInteger(n) && n > 0 ? n : "bad";
}

async function workerAnswers(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const body = (await response.json()) as { ok?: boolean };
    return response.ok && body.ok === true;
  } catch {
    return false;
  }
}

/** GitHub's counter of API calls this hour, for the token (free to read). */
async function githubCounter(): Promise<{
  used: number;
  reset: number;
} | null> {
  const { testMode } = await import("../src/lib/test-mode");
  if (testMode() || !process.env.GITHUB_TOKEN) return null;
  try {
    const { Octokit } = await import("@octokit/rest");
    const { BOT_USER_AGENT } = await import("../src/lib/bot");
    const octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
      userAgent: BOT_USER_AGENT,
      request: { timeout: 20_000 },
    });
    const { data } = await octokit.rest.rateLimit.get();
    return { used: data.resources.core.used, reset: data.resources.core.reset };
  } catch {
    return null;
  }
}

function githubUsage(
  before: Awaited<ReturnType<typeof githubCounter>>,
  after: Awaited<ReturnType<typeof githubCounter>>,
): GitHubUsage {
  if (!before || !after) {
    return {
      calls: null,
      note: "not measured (no GitHub token here, or test mode); about 5 API calls per robot",
    };
  }
  if (before.reset !== after.reset) {
    return {
      calls: null,
      note: "not measured: GitHub's hourly counter started again during the run; about 5 API calls per robot",
    };
  }
  return {
    calls: after.used - before.used,
    note: "GitHub's counter for the token: the worker's calls and any other use of the same token",
  };
}

async function main() {
  const args = process.argv.slice(2);
  const file = args[0];
  const publish = args.includes("--publish");
  const readAgain = args.includes("--read-again");
  // Robotheca's review agent (the owner's go of 2026-10-16).
  const agent = args.includes("--agent");
  const seedArg = numberAfter(args, "--seed");
  const waitArg = numberAfter(args, "--wait-minutes");
  let unknown = false;
  for (let i = 1; i < args.length; i++) {
    if (
      args[i] === "--publish" ||
      args[i] === "--read-again" ||
      args[i] === "--agent"
    ) {
      continue;
    }
    if (args[i] === "--seed" || args[i] === "--wait-minutes") i++;
    else unknown = true;
  }
  if (
    !file ||
    !file.endsWith(".json") ||
    unknown ||
    seedArg === "bad" ||
    waitArg === "bad"
  ) {
    console.error(USAGE);
    return 2;
  }

  let entries: SurveyEntry[];
  try {
    entries = JSON.parse(await readFile(file, "utf8")) as SurveyEntry[];
    if (!Array.isArray(entries)) throw new Error("not a list");
  } catch (e) {
    console.error(`Could not read ${file}: ${(e as Error).message}`);
    return 1;
  }
  const id = path.basename(file).replace(/\.json$/, "");
  const reportFile = path.join(path.dirname(file), `${id}-report.md`);
  const seed = seedArg ?? randomInt(1, 2 ** 31 - 1);
  const timeoutMs = (waitArg ?? 120) * 60_000;

  const port = Number(process.env.WORKER_PORT) || 3199;
  const health = `http://127.0.0.1:${port}/health`;
  if (!(await workerAnswers(health))) {
    console.error(
      [
        `No worker answers at ${health}. Nothing was loaded or queued.`,
        "Start it first: `npm run worker` (or `npm run dev`) on this computer;",
        "on the server, run this command inside the worker's container:",
        `  docker compose exec worker npm run batch:import -- ${args.join(" ")}`,
      ].join("\n"),
    );
    return 1;
  }

  const { prisma } = await import("../src/lib/prisma-client");
  const { githubReader } = await import("../src/lib/github");
  const { renderReport, runBatch, waitForImports } =
    await import("../src/lib/import/batch");
  try {
    console.log(
      `Batch ${id}: ${entries.length} entries, ${publish ? "publishing what passes every check" : "dry run (nothing is published)"}, seed ${seed}.`,
    );
    const before = await githubCounter();
    const report = await runBatch(
      { db: prisma, reader: githubReader(), llm: null },
      {
        id,
        entries,
        publish,
        readAgain,
        agent,
        seed,
        wait: (stage, jobIds) =>
          waitForImports(prisma, jobIds, stage, {
            timeoutMs,
            pollMs: POLL_MS,
            alive: () => workerAnswers(health),
            log: (line) => console.log(line),
          }),
      },
    );
    const after = await githubCounter();
    const markdown = renderReport(report, {
      file: file.replace(/\\/g, "/"),
      github: githubUsage(before, after),
    });
    await writeFile(reportFile, markdown, "utf8");

    const published = publish
      ? `${report.published.length} published`
      : `${report.wouldPublish.length} would be published`;
    console.log(
      [
        `${report.candidates} candidates: ${published}, ${report.review.length} sent to review, ${report.failed.length} failed, ${report.known.length} already known` +
          (report.waiting.length
            ? `, ${report.waiting.length} still being read or published`
            : "") +
          ".",
        `AI during the run: $${report.cost.usd.toFixed(4)}. Sample seed: ${seed}.`,
        ...report.notes,
        `Report: ${reportFile}`,
      ].join("\n"),
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  },
);
