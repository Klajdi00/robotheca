// The sections of the guides in English that stayed in the original (the
// checks refused every answer), asked for again with the way of translating
// as it is now (2026-10-10: code and addresses kept out of the model's
// reach). The translated sections stay as they are; spending goes to the
// batch's ledger and budget.
// Usage:
//   npm run robots:retranslate                 every guide with sections in the original
//   npm run robots:retranslate -- <slug>...    these robots only

import "dotenv/config";
import type { Prisma } from "../src/generated/prisma/client";
import type { LlmUsage } from "../src/lib/llm";
import type { TranslatedSection } from "../src/lib/describe/translate";
import type { SourceLanguage } from "../src/lib/robots/guide";

async function main() {
  const slugs = process.argv.slice(2);
  if (slugs.some((s) => s.startsWith("-"))) {
    console.error("Usage: npm run robots:retranslate [-- <slug>...]");
    return 2;
  }
  const { prisma } = await import("../src/lib/prisma-client");
  const { llmProvider } = await import("../src/lib/llm");
  const { retranslateSections } = await import("../src/lib/describe/translate");
  const { batchWithinBudget, recordSpend } =
    await import("../src/lib/llm/spend");
  try {
    const llm = llmProvider();
    if (!llm) {
      console.error("No AI provider is configured (see .env.example).");
      return 1;
    }
    const rows = await prisma.translation.findMany({
      where: {
        untranslated: { gt: 0 },
        ...(slugs.length > 0 ? { robot: { slug: { in: slugs } } } : {}),
      },
      select: {
        id: true,
        path: true,
        commitSha: true,
        fromLanguage: true,
        sections: true,
        usage: true,
        untranslated: true,
        robot: { select: { id: true, slug: true, sourceRef: true } },
      },
      orderBy: [{ robot: { slug: "asc" } }, { path: "asc" }],
    });
    let before = 0;
    let after = 0;
    for (const row of rows) {
      const label = `${row.robot.slug} ${row.path}`;
      if (
        row.commitSha !== row.robot.sourceRef ||
        !Array.isArray(row.sections)
      ) {
        console.log(
          `${label}: skipped (not at the robot's commit: describe it again)`,
        );
        continue;
      }
      if (!(await batchWithinBudget(prisma))) {
        console.log("The batch budget is spent (BATCH_BUDGET_USD): stopped.");
        break;
      }
      const result = await retranslateSections(
        llm,
        row.path,
        row.fromLanguage as SourceLanguage,
        row.sections as unknown as TranslatedSection[],
      );
      await recordSpend(prisma, {
        scope: "batch",
        kind: "robot.translation",
        usage: result.usage,
        robotId: row.robot.id,
      });
      const old = row.usage as unknown as LlmUsage;
      await prisma.translation.update({
        where: { id: row.id },
        data: {
          text: result.text,
          sections: result.sections as unknown as Prisma.InputJsonValue,
          untranslated: result.untranslated,
          usage: {
            ...old,
            model: result.usage.model || old.model,
            inputTokens: old.inputTokens + result.usage.inputTokens,
            outputTokens: old.outputTokens + result.usage.outputTokens,
          },
        },
      });
      before += row.untranslated;
      after += result.untranslated;
      const left = result.sections
        .filter((s) => !s.translated)
        .map((s) => s.problem)
        .join(", ");
      console.log(
        `${label}: ${row.untranslated} -> ${result.untranslated} in the original${left ? ` (${left})` : ""}`,
      );
    }
    console.log(`Sections in the original: ${before} -> ${after}.`);
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
