// Usage: npm run assistant:refresh -- --dry-run | --run
// Makes Robotheca's own assistant pieces of every published robot again
// from the database (src/lib/assistant/refresh.ts): its facts and its
// catalogue piece, which carry the cost and the parts count (the owner,
// 2026-11-10: "What can I build?" kept LeKiwi's cost of 25 October). No
// file is read from GitHub. --dry-run counts the robots and pieces that
// would change and what their new vectors would cost; --run writes them,
// within the assistant's monthly budget (it stops when the budget is
// spent). The owner sees the dry run's count and cost before --run.
import "dotenv/config";

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  if (!dryRun && !args.includes("--run")) {
    throw new Error("Give --dry-run or --run");
  }
  const { prisma: db } = await import("../src/lib/prisma-client");
  const { assistantWithinBudget, assistantSpentEur, assistantBudgetEur } =
    await import("../src/lib/llm/spend");
  const { priceOf } = await import("../src/lib/llm/prices");
  const { assistantEmbedder } = await import("../src/lib/assistant/deps");
  const { ASSISTANT_EMBEDDING_MODEL } =
    await import("../src/lib/assistant/model");
  const { refreshFacts } = await import("../src/lib/assistant/refresh");

  const { embedder, model } = dryRun
    ? { embedder: null, model: ASSISTANT_EMBEDDING_MODEL }
    : assistantEmbedder();
  const robots = await db.robot.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true, slug: true },
    orderBy: { slug: "asc" },
  });
  let robotsChanged = 0;
  let pieces = 0;
  let tokens = 0;
  let skipped = 0;
  for (const robot of robots) {
    if (!dryRun && embedder && !(await assistantWithinBudget(db))) {
      console.log("Stopped: this month's assistant budget is spent.");
      break;
    }
    const outcome = await refreshFacts(db, robot.id, {
      embedder,
      embeddingModel: model,
      dryRun,
    });
    if (outcome.status === "skipped") {
      skipped++;
      continue;
    }
    if (outcome.changed > 0) {
      robotsChanged++;
      pieces += outcome.changed;
      tokens += outcome.tokens;
      console.log(`${robot.slug}: ${outcome.changed} piece(s)`);
    }
  }
  const price = priceOf(model);
  const cost = (tokens * price.input) / 1_000_000;
  console.log(
    `${dryRun ? "DRY RUN: " : ""}${robots.length} published robots, ${skipped} without assistant pieces; ${robotsChanged} robots with ${pieces} pieces ${dryRun ? "to make again" : "made again"}, about ${tokens} tokens, about ${price.currency} ${cost.toFixed(4)} for their vectors (${model}).`,
  );
  console.log(
    `The assistant's budget this month: ${(await assistantSpentEur(db)).toFixed(4)} spent of ${assistantBudgetEur()}.`,
  );
  await db.$disconnect();
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
