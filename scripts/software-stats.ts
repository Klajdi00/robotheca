// Usage: npx tsx scripts/software-stats.ts [N]
// Records today's GitHub counts of up to N published catalogue entries
// that have none yet (default 1000): the stars and the repository's
// creation date (src/lib/software/stats.ts), as the worker does 100 an hour.
// For a first fill, e.g. a new database. Read only on GitHub.

import "dotenv/config";

async function main() {
  const limit = Number(process.argv[2]) || 1000;
  const { prisma } = await import("../src/lib/prisma-client");
  const { githubReader } = await import("../src/lib/github");
  const { dueSoftwareStatsIds, recordSoftwareStats } =
    await import("../src/lib/software/stats");
  try {
    const reader = githubReader();
    const ids = await dueSoftwareStatsIds(prisma, new Date(), limit);
    const outcomes = new Map<string, number>();
    for (const id of ids) {
      const outcome = await recordSoftwareStats(prisma, reader, id);
      outcomes.set(outcome, (outcomes.get(outcome) ?? 0) + 1);
    }
    console.log(
      `${ids.length} entries: ` +
        [...outcomes].map(([o, n]) => `${n} ${o}`).join(", "),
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
