// Usage:
//   npm run seo:write -- --sample N [--seed S]   N random published pages (robots, software, AI models in thirds); prints only
//   npm run seo:write -- --only slug,slug [--apply]   these pages
//   npm run seo:write -- --missing [--apply]     every published page without its words, or with an older summary
// The words of each page's search result (src/lib/seo/line.ts, the owner,
// 2026-10-22): a short kind for the title and one plain sentence, written
// once by the model from Robotheca's own summary. Nothing is saved without
// --apply; every call goes in the batch's ledger and stops at its budget
// (BATCH_BUDGET_USD), saved or not. Each answer then goes to a second
// check that reads it next to the summary. An answer that fails the checks is
// asked for again, up to three tries, then left out (the page keeps its
// summary).

import "dotenv/config";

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
  const only = value("--only")?.split(",").filter(Boolean) ?? [];
  if (
    [missing, sample > 0, only.length > 0].filter(Boolean).length !== 1 ||
    (apply && sample > 0)
  ) {
    console.error(
      "Usage: npm run seo:write -- --sample N [--seed S] | --only slug,slug [--apply] | --missing [--apply]",
    );
    return 2;
  }

  const { prisma } = await import("../src/lib/prisma-client");
  const { llmProvider } = await import("../src/lib/llm");
  const { recordSpend, batchSpentUsd, batchBudgetUsd, batchWithinBudget } =
    await import("../src/lib/llm/spend");
  const { checkSearchMeta, readSearchMeta, writeSearchMeta } =
    await import("../src/lib/seo/line");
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
        ...(missing && { searchMeta: true }),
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
        ...(missing && { searchMeta: true }),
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

    let rows: Row[];
    if (sample > 0) {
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
    const refused: string[] = [];
    for (const row of rows) {
      if (!(await batchWithinBudget(prisma))) {
        console.log("Stopped: the batch budget is reached.");
        break;
      }
      const entry = { name: row.name, type: row.type, summary: row.summary! };
      // Up to three tries, each told why the last was refused; then the
      // page keeps its summary.
      let result: Awaited<ReturnType<typeof writeSearchMeta>> | null = null;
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
      `${written} written, ${refused.length} refused. AI: $${(after - before).toFixed(4)} (batch so far $${after.toFixed(2)} of $${batchBudgetUsd().toFixed(2)}).`,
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
