// Usage: npm run vision:numbers -- [YYYY-MM]
// The three numbers of docs/VISION.md for one month (default: last month,
// UTC): robot pages checked, community corrections accepted, "I built
// this" photos received. Read only. On the live database it runs only with
// the owner's go (CLAUDE.md), from the server, like the other reports.

import "dotenv/config";

async function main() {
  const { lastMonth, visionNumbers } =
    await import("../src/lib/vision/numbers");
  const month = process.argv[2] ?? lastMonth();
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const n = await visionNumbers(prisma, month);
    const show = (value: number | null) =>
      value === null ? "not counted yet" : String(value);
    console.log(`Robotheca, ${n.month}:`);
    console.log(
      `- Robot pages checked in the last 30 days: ${show(n.pagesChecked)}`,
    );
    console.log(
      `- Community corrections accepted: ${show(n.correctionsAccepted)}`,
    );
    console.log(`- "I built this" photos received: ${show(n.builtPhotos)}`);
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
