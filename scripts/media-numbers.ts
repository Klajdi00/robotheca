// Usage: npm run media:numbers
// The media kit's counts (docs/MEDIA_KIT.md, B14): the companies whose
// parts the published robots use most, each counted once per robot, from
// the parts lists (src/lib/media/brands.ts). Read only. On the live
// database it runs only with the owner's go (CLAUDE.md). The library's own
// figures come from robotheca.org/numbers on the day, with that date.

import "dotenv/config";

async function main() {
  const { BRANDS, brandCounts } = await import("../src/lib/media/brands");
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const parts = await prisma.bomItem.findMany({
      where: { robot: { status: "PUBLISHED", localOnly: false } },
      select: { robotId: true, name: true, supplier: true },
    });
    const robots = new Set(parts.map((p) => p.robotId)).size;
    const day = new Date().toISOString().slice(0, 10);
    console.log(
      `Parts lists of ${robots} published robots, read on ${day} (UTC):`,
    );
    for (const b of brandCounts(parts)) {
      console.log(`- ${b.name}: ${b.robots} robots`);
      // A few lines it matched, to read before using the figure (lessons:
      // a picking rule is read on the live data, each pick checked).
      const brand = BRANDS.find((x) => x.name === b.name)!;
      const seen = [
        ...new Set(
          parts
            .filter((p) => brand.pattern.test(`${p.name} ${p.supplier ?? ""}`))
            .map((p) => p.name),
        ),
      ].slice(0, 5);
      for (const name of seen) console.log(`    matched: ${name}`);
    }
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
