// Usage:
//   npm run seo:write -- --sample N [--seed S]   N random published pages (robots, software, AI models in thirds); prints only
//   npm run seo:write -- --only slug,slug [--apply]   these pages
//   npm run seo:write -- --missing [--apply]     every published page without its words, or with an older summary
//   npm run seo:write -- --recheck [--only a,b] [--apply]   stored words through today's checks; only failing ones are written again
// The words of each page's search result (src/lib/seo/line.ts, the owner,
// 2026-10-22): a short kind for the title and one plain sentence, written
// once by the model from Robotheca's own summary. Nothing is saved without
// --apply; every call goes in the batch's ledger and stops at its budget
// (BATCH_BUDGET_USD), saved or not. Each answer then goes to a second
// check that reads it next to the summary. An answer that fails the checks is
// asked for again, up to three tries, then left out (the page keeps its
// summary).

import "dotenv/config";
import { Prisma } from "../src/generated/prisma/client";

type Row = {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  type: "robot" | "software" | "AI model";
};

/** Tries per page before it keeps its summary. */
const TRIES = 3;

/** A small seeded generator, so a sample can be drawn again. */
function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function pick<T>(items: T[], n: number, random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

async function main() {
  const args = process.argv.slice(2);
  const value = (flag: string) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const apply = args.includes("--apply");
  const sample = Number(value("--sample") ?? 0);
  const missing = args.includes("--missing");
  const recheck = args.includes("--recheck");
  const only = value("--only")?.split(",").filter(Boolean) ?? [];
  if (
    [missing, sample > 0, recheck || only.length > 0].filter(Boolean).length !==
      1 ||
    (apply && sample > 0)
  ) {
    console.error(
      "Usage: npm run seo:write -- --sample N [--seed S] | --only slug,slug [--apply] | --missing [--apply] | --recheck [--only slug,slug] [--apply]",
    );
    return 2;
  }

  const { prisma } = await import("../src/lib/prisma-client");
  const { llmProvider } = await import("../src/lib/llm");
  const { recordSpend, batchSpentUsd, batchBudgetUsd, batchWithinBudget } =
    await import("../src/lib/llm/spend");
  const {
    checkSearchMeta,
    readSearchMeta,
    searchMetaProblem,
    writeSearchMeta,
  } = await import("../src/lib/seo/line");
  try {
    const llm = llmProvider();
    if (!llm) {
      console.error("No AI provider is configured (LLM_PROVIDER).");
      return 1;
    }
    const robots = await prisma.robot.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        slug: true,
        name: true,
        summary: true,
        ...((missing || recheck) && { searchMeta: true }),
      },
      orderBy: { slug: "asc" },
    });
    const software = await prisma.software.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        slug: true,
        name: true,
        summary: true,
        kind: true,
        ...((missing || recheck) && { searchMeta: true }),
      },
      orderBy: { slug: "asc" },
    });
    const all: Array<Row & { searchMeta?: unknown }> = [
      ...robots.map((r) => ({ ...r, type: "robot" as const })),
      ...software.map((s) => ({
        ...s,
        type:
          s.kind === "AI_MODEL" ? ("AI model" as const) : ("software" as const),
      })),
    ].filter((r) => r.summary?.trim());

    let rows: Array<Row & { searchMeta?: unknown }>;
    if (recheck) {
      // Pages whose stored words are still read (the summary is unchanged),
      // optionally only some of them.
      rows = all.filter(
        (r) =>
          readSearchMeta(r.searchMeta, r.summary) &&
          (only.length === 0 || only.includes(r.slug)),
      );
    } else if (sample > 0) {
      const random = seeded(Number(value("--seed") ?? 20261022));
      const third = Math.ceil(sample / 3);
      rows = [
        ...pick(
          all.filter((r) => r.type === "robot"),
          third,
          random,
        ),
        ...pick(
          all.filter((r) => r.type === "software"),
          third,
          random,
        ),
        ...pick(
          all.filter((r) => r.type === "AI model"),
          sample - 2 * third,
          random,
        ),
      ];
    } else if (only.length > 0) {
      rows = all.filter((r) => only.includes(r.slug));
      const unknown = only.filter((s) => !rows.some((r) => r.slug === s));
      if (unknown.length > 0) {
        console.error(`Not published, or no summary: ${unknown.join(", ")}`);
        return 1;
      }
    } else {
      rows = all.filter((r) => !readSearchMeta(r.searchMeta, r.summary));
    }
    console.log(
      `${rows.length} page(s); ${apply ? "the answers are saved" : "nothing is saved"}.`,
    );

    const today = new Date().toISOString().slice(0, 10);
    const before = await batchSpentUsd(prisma);
    let written = 0;
    let kept = 0;
    const refused: string[] = [];
    for (const row of rows) {
      if (!(await batchWithinBudget(prisma))) {
        console.log("Stopped: the batch budget is reached.");
        break;
      }
      const entry = { name: row.name, type: row.type, summary: row.summary! };
      // --recheck: the stored words go through today's word checks and the
      // second check; words that pass are kept, the others are written
      // again, starting from why they failed.
      let result: Awaited<ReturnType<typeof writeSearchMeta>> | null = null;
      if (recheck) {
        const stored = readSearchMeta(row.searchMeta, row.summary)!;
        let problem = searchMetaProblem(stored, entry);
        if (!problem) {
          try {
            const check = await checkSearchMeta(llm, entry, stored);
            await recordSpend(prisma, {
              scope: "batch",
              kind: "search.check",
              usage: check.usage,
            });
            problem = check.problem;
          } catch {
            // The check did not answer: keep the words as they are.
            problem = null;
          }
        }
        if (!problem) {
          kept++;
          continue;
        }
        console.log(
          `  ${row.type.padEnd(8)} ${row.slug}: FAILS NOW (${problem})`,
        );
        result = {
          ok: false,
          problem,
          answer: { kind: stored.kind, line: stored.line },
          usage: null,
        };
      }
      // Up to three tries, each told why the last was refused; then the
      // page keeps its summary.
      // A call that fails (no complete answer, a time-out) leaves this page
      // with its summary; the others go on.
      try {
        for (let attempt = 0; attempt < TRIES && !result?.ok; attempt++) {
          result = await writeSearchMeta(
            llm,
            entry,
            today,
            result && !result.ok && result.answer
              ? { answer: result.answer, problem: result.problem }
              : undefined,
          );
          if (result.usage) {
            await recordSpend(prisma, {
              scope: "batch",
              kind: "search.line",
              usage: result.usage,
            });
          }
          if (result.ok) {
            // The second check: every claim must be in the summary.
            const { meta } = result;
            const check = await checkSearchMeta(llm, entry, meta);
            await recordSpend(prisma, {
              scope: "batch",
              kind: "search.check",
              usage: check.usage,
            });
            if (check.problem) {
              result = {
                ok: false,
                problem: check.problem,
                answer: { kind: meta.kind, line: meta.line },
                usage: null,
              };
            }
          }
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        result = {
          ok: false,
          problem: `the AI did not answer (${message})`,
          answer: null,
          usage: null,
        };
      }
      if (!result) continue;
      if (!result.ok) {
        refused.push(`${row.type} ${row.slug}: ${result.problem}`);
        console.log(
          `  ${row.type.padEnd(8)} ${row.slug}: REFUSED (${result.problem})`,
        );
        if (recheck && apply) {
          // The stored words fail today's rules and none passed: the page
          // goes back to its summary, cut to fit.
          const data = { searchMeta: Prisma.DbNull };
          if (row.type === "robot") {
            await prisma.robot.update({ where: { id: row.id }, data });
          } else {
            await prisma.software.update({ where: { id: row.id }, data });
          }
        }
        continue;
      }
      written++;
      console.log(
        `  ${row.type.padEnd(8)} ${row.slug}\n      kind: ${result.meta.kind}\n      line: ${result.meta.line}`,
      );
      if (apply) {
        const data = { searchMeta: { ...result.meta } };
        if (row.type === "robot") {
          await prisma.robot.update({ where: { id: row.id }, data });
        } else {
          await prisma.software.update({ where: { id: row.id }, data });
        }
      }
    }
    const after = await batchSpentUsd(prisma);
    console.log(
      `${recheck ? `${kept} kept, ` : ""}${written} written, ${refused.length} refused. AI: $${(after - before).toFixed(4)} (batch so far $${after.toFixed(2)} of $${batchBudgetUsd().toFixed(2)}).`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
