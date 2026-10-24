// Robotheca's facts about robots and their guides in English (Phase 7),
// written by the worker's "robot.describe" job. This script queues the jobs
// (the worker runs them, within DESCRIBE_AI_PER_DAY) or reports their cost.
// Usage:
//   npm run robots:describe -- <slug> [<slug>...]   queue these robots
//   npm run robots:describe -- --missing            every published robot not described at its commit
//   npm run robots:describe -- ... --force          describe again
//   npm run robots:describe -- --translations [<slug>...]
//       translate the guides not yet in English, keeping the facts
//       (robots described before the 2026-10-10 rule: every guide in English)
//   npm run robots:describe -- --report [<slug>...] tokens used so far, per robot

import "dotenv/config";
import type { StoredAbout } from "../src/lib/describe/job";
import type { LlmUsage } from "../src/lib/llm";

const USAGE =
  "Usage: npm run robots:describe -- <slug>... | --missing [--force] | --translations [<slug>...] | --report [<slug>...]";

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith("--")));
  const slugs = args.filter((a) => !a.startsWith("--"));
  const known = ["--missing", "--force", "--report", "--translations"];
  if (
    [...flags].some((f) => !known.includes(f)) ||
    (!flags.has("--report") &&
      !flags.has("--missing") &&
      !flags.has("--translations") &&
      slugs.length === 0)
  ) {
    console.error(USAGE);
    return 2;
  }
  const { prisma } = await import("../src/lib/prisma-client");
  const { enqueue } = await import("../src/lib/jobs/queue");
  try {
    const robots = await prisma.robot.findMany({
      where: {
        ...(slugs.length > 0
          ? { slug: { in: slugs } }
          : { status: "PUBLISHED" }),
        // Listings outside GitHub have no documents to read.
        sourcePlatform: "GITHUB",
      },
      select: {
        id: true,
        slug: true,
        sourceRef: true,
        about: true,
        guideOptOut: true,
        translations: {
          select: {
            path: true,
            commitSha: true,
            usage: true,
            untranslated: true,
          },
        },
      },
      orderBy: { slug: "asc" },
    });
    const missing = slugs.filter((s) => !robots.some((r) => r.slug === s));
    if (missing.length) {
      console.error(`No robot with the slug: ${missing.join(", ")}`);
      return 1;
    }

    if (flags.has("--report")) {
      let input = 0;
      let output = 0;
      for (const robot of robots) {
        const about = robot.about as StoredAbout | null;
        if (!about) continue;
        const usages: LlmUsage[] = [
          about.usage.facts,
          ...robot.translations.map((t) => t.usage as unknown as LlmUsage),
        ];
        const i = usages.reduce((n, u) => n + u.inputTokens, 0);
        const o = usages.reduce((n, u) => n + u.outputTokens, 0);
        input += i;
        output += o;
        const files = robot.translations.length;
        const left = robot.translations.reduce((n, t) => n + t.untranslated, 0);
        console.log(
          `${robot.slug}: ${i} tokens in, ${o} out; ${files} file(s) translated` +
            (left ? `, ${left} piece(s) left in the original` : "") +
            (about.notTranslated.length
              ? `; over budget: ${about.notTranslated.join(", ")}`
              : ""),
        );
      }
      console.log(`Total: ${input} tokens in, ${output} tokens out.`);
      // Every paid call since the spend record began (src/lib/llm/spend.ts).
      const { batchBudgetUsd } = await import("../src/lib/llm/spend");
      // Each currency on its own, never converted.
      const spent = await prisma.llmSpend.groupBy({
        by: ["scope", "kind", "currency"],
        _sum: { amount: true, inputTokens: true, outputTokens: true },
      });
      const money = (amount: number, currency: string) =>
        `${currency === "EUR" ? "€" : "$"}${amount.toFixed(4)}`;
      for (const row of spent) {
        console.log(
          `Spent (${row.scope}, ${row.kind}): ${money(row._sum.amount ?? 0, row.currency)} for ${row._sum.inputTokens} tokens in, ${row._sum.outputTokens} out`,
        );
      }
      const batch = spent
        .filter((r) => r.scope === "batch" && r.currency === "USD")
        .reduce((n, r) => n + (r._sum.amount ?? 0), 0);
      console.log(
        `Survey batch: $${batch.toFixed(4)} of its $${batchBudgetUsd()} budget.`,
      );
      return 0;
    }

    if (flags.has("--translations")) {
      // Described at the pinned commit, with a guide file in another
      // language and no English version of it.
      const waiting = robots.filter((r) => {
        const about = r.about as StoredAbout | null;
        return (
          !r.guideOptOut &&
          about?.commitSha === r.sourceRef &&
          about.documents.some(
            (d) =>
              d.language &&
              !r.translations.some(
                (t) => t.path === d.path && t.commitSha === r.sourceRef,
              ),
          )
        );
      });
      for (const robot of waiting) {
        await enqueue(prisma, "robot.describe", {
          robotId: robot.id,
          translationsOnly: true,
        });
      }
      console.log(
        `${waiting.length} robot(s) queued for their guide in English: the worker translates them (npm run dev or npm run worker).`,
      );
      return 0;
    }

    const force = flags.has("--force");
    const queue = robots.filter(
      (r) =>
        force ||
        slugs.length > 0 ||
        (r.about as StoredAbout | null)?.commitSha !== r.sourceRef,
    );
    for (const robot of queue) {
      await enqueue(prisma, "robot.describe", {
        robotId: robot.id,
        ...(force && { force: true }),
      });
    }
    console.log(
      `${queue.length} robot(s) queued: the worker describes them (npm run dev or npm run worker).`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
