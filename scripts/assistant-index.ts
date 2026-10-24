// Usage: npm run assistant:index -- <slug> [<slug>…] | --all [--no-vectors]
// Makes the build assistant's pieces of published robots again
// (src/lib/assistant/index-robot.ts), reading the guide files from GitHub
// at each robot's pinned commit; the worker's "assistant.index" job does
// the same after each description. Vectors come from Scaleway
// (qwen3-embedding-8b, in the assistant's monthly budget; a piece whose
// text did not change keeps its vector); --no-vectors stores the pieces
// only. Stops when the month's assistant budget is spent.

import "dotenv/config";

async function main() {
  const args = process.argv.slice(2);
  const all = args.includes("--all");
  const slugs = args.filter((a) => !a.startsWith("--"));
  if (!all && slugs.length === 0) {
    throw new Error("Give robot slugs, or --all");
  }
  const { prisma: db } = await import("../src/lib/prisma-client");
  const { octokitReader } = await import("../src/lib/github/octokit");
  const { parseGitHubRepo } = await import("../src/lib/robots/from-yaml");
  const {
    decodeRepoText,
    guideLanguage,
    MAX_GUIDE_FILE_BYTES,
    visibleMarkdown,
  } = await import("../src/lib/robots/guide");
  const { assistantWithinBudget } = await import("../src/lib/llm/spend");
  const { assistantEmbedder } = await import("../src/lib/assistant/deps");
  const { indexRobot } = await import("../src/lib/assistant/index-robot");

  const reader = octokitReader();
  const { embedder, model } = args.includes("--no-vectors")
    ? { embedder: null, model: "none" }
    : assistantEmbedder();
  const robots = await db.robot.findMany({
    // Listings outside GitHub have no documents to index.
    where: {
      status: "PUBLISHED",
      sourcePlatform: "GITHUB",
      ...(all ? {} : { slug: { in: slugs } }),
    },
    select: { id: true, slug: true },
    orderBy: { slug: "asc" },
  });
  const missing = slugs.filter((s) => !robots.some((r) => r.slug === s));
  if (missing.length > 0) console.log(`Not published: ${missing.join(", ")}`);

  let pieces = 0;
  let embedded = 0;
  for (const robot of robots) {
    if (embedder && !(await assistantWithinBudget(db))) {
      console.log("Stopped: this month's assistant budget is spent.");
      break;
    }
    const outcome = await indexRobot(db, robot.id, {
      texts: async (r, paths) => {
        const github = parseGitHubRepo(r.sourceRepo);
        if (!github) return [];
        const texts = [];
        for (const path of paths) {
          try {
            const bytes = await reader.file(
              github.owner,
              github.repo,
              r.sourceRef,
              path,
              MAX_GUIDE_FILE_BYTES,
            );
            const text = visibleMarkdown(decodeRepoText(bytes));
            texts.push({ path, text, language: guideLanguage(text) });
          } catch (e) {
            console.log(`  ${r.slug}: ${path} not read (${String(e)})`);
          }
        }
        return texts;
      },
      embedder,
      embeddingModel: model,
    });
    if (outcome.status === "indexed") {
      pieces += outcome.pieces;
      embedded += outcome.embedded;
      console.log(
        `${robot.slug}: ${outcome.pieces} pieces (${outcome.embedded} new vectors, ${outcome.kept} kept, ${outcome.missing} without)`,
      );
    } else {
      console.log(`${robot.slug}: ${outcome.status}`);
    }
  }
  console.log(
    `${robots.length} robot(s), ${pieces} pieces, ${embedded} new vectors.`,
  );
  await db.$disconnect();
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
