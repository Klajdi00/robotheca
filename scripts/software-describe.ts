// Usage:
//   npm run software:describe -- <slug> [<slug> …] [--force]   describe these entries
//   npm run software:describe -- --missing [N]                  the N checked entries without a summary (default 100)
// The catalogue's descriptions (Phase 10, step 7), run by hand, for example
// to describe a new wave at once; the worker describes new entries on its
// own after their first check. Claude reads each README at the checked
// commit; every call goes in the batch's ledger and stops at its budget
// (BATCH_BUDGET_USD). Nothing is published: a person reviews first.

import "dotenv/config";

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const rest = args.filter((a) => a !== "--force");
  const { prisma } = await import("../src/lib/prisma-client");
  const { describeSoftware, undescribedSoftwareIds } =
    await import("../src/lib/software/describe");
  const { softwareSource } = await import("../src/lib/software/source");
  const { llmProvider } = await import("../src/lib/llm");
  const { batchSpentUsd, batchBudgetUsd } =
    await import("../src/lib/llm/spend");
  try {
    let ids: string[];
    if (rest[0] === "--missing") {
      const n = Number(rest[1] ?? 100);
      ids = await undescribedSoftwareIds(
        prisma,
        Number.isInteger(n) && n > 0 ? n : 100,
      );
    } else if (rest.length > 0) {
      const rows = await prisma.software.findMany({
        where: { slug: { in: rest } },
        select: { id: true, slug: true },
      });
      const missing = rest.filter((a) => !rows.some((r) => r.slug === a));
      if (missing.length > 0) {
        console.error(`Not in the catalogue: ${missing.join(", ")}`);
        return 1;
      }
      ids = rows.map((r) => r.id);
    } else {
      console.error(
        "Usage: npm run software:describe -- <slug> [<slug> …] [--force] | --missing [N]",
      );
      return 2;
    }

    const deps = { db: prisma, source: softwareSource(), llm: llmProvider() };
    const before = await batchSpentUsd(prisma);
    const counts: Record<string, number> = {};
    for (const id of ids) {
      const outcome = await describeSoftware(deps, id, { force });
      counts[outcome] = (counts[outcome] ?? 0) + 1;
      const row = await prisma.software.findUniqueOrThrow({
        where: { id },
        select: { slug: true, summary: true },
      });
      console.log(
        `  ${row.slug}: ${outcome}${row.summary ? ` — ${row.summary}` : ""}`,
      );
      if (outcome === "budget_reached") break;
    }
    const after = await batchSpentUsd(prisma);
    console.log(
      `${ids.length} entries: ` +
        Object.entries(counts)
          .map(([k, v]) => `${v} ${k}`)
          .join(", ") +
        `. AI: $${(after - before).toFixed(4)}; batch spend $${after.toFixed(4)} of $${batchBudgetUsd()}.`,
    );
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
