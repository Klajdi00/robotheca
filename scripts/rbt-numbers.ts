// The RBT numbers for the robots already live (the owner's rule of
// 2026-11-11, src/lib/robots/rbt.ts), run by the lead after the deploy that
// carries the c_rbt_number migration, and after a backup.
// Usage:
//   npm run robots:rbt-numbers            a dry run: every number it would give
//   npm run robots:rbt-numbers -- --write  write them (one transaction) and
//                                          move the counter past the highest
// Run again, it numbers only robots still without one.

import "dotenv/config";

async function main() {
  const args = process.argv.slice(2);
  if (args.some((a) => a !== "--write")) {
    console.error("Usage: npm run robots:rbt-numbers [-- --write]");
    return 2;
  }
  const write = args.includes("--write");
  const { prisma } = await import("../src/lib/prisma-client");
  const { numberRobots } = await import("../src/lib/robots/rbt-numbering");
  try {
    const { lines, written, highest } = await numberRobots(prisma, { write });
    for (const l of lines) {
      console.log(
        `${l.number}  ${l.slug}  (${l.name}, created ${l.createdAt})`,
      );
    }
    console.log(
      lines.length === 0
        ? "Every published robot already has its number."
        : written
          ? `${lines.length} number(s) written; the next robot published gets ${highest + 1}.`
          : `${lines.length} number(s) to give (dry run: nothing written; add --write).`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
