// Usage:
//   npm run robots:links -- --all [--dry-run]       every published robot
//   npm run robots:links -- <slug> [<slug> …] [--dry-run]
// The software each robot uses, found by Robotheca in its dependency files
// at its pinned commit (src/lib/software/robot-links.ts): adds the links,
// never changes or removes one. Read only on GitHub. With --dry-run it
// prints what it would add and writes nothing.

import "dotenv/config";

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const rest = args.filter((a) => a !== "--dry-run");
  const { prisma } = await import("../src/lib/prisma-client");
  const { githubReader } = await import("../src/lib/github");
  const { publicRobots } = await import("../src/lib/robots/visibility");
  const { catalogueAliases, findRobotLinks } =
    await import("../src/lib/software/robot-links");
  try {
    const robots = await prisma.robot.findMany({
      where: publicRobots(rest[0] === "--all" ? {} : { slug: { in: rest } }),
      select: { id: true, slug: true },
      orderBy: { slug: "asc" },
    });
    if (robots.length === 0) {
      console.error(
        "Usage: npm run robots:links -- --all [--dry-run] | <slug> [<slug> …]",
      );
      return 2;
    }
    const catalogue = await catalogueAliases(prisma);
    const names = new Map(
      (
        await prisma.software.findMany({ select: { id: true, slug: true } })
      ).map((s) => [s.id, s.slug]),
    );
    const reader = githubReader();
    let added = 0;
    let withLinks = 0;
    for (const robot of robots) {
      const result = await findRobotLinks(prisma, reader, robot.id, catalogue, {
        dryRun,
      });
      if (result.outcome !== "read" || result.found.length === 0) continue;
      withLinks++;
      added += result.added.length;
      console.log(
        `  ${robot.slug} (${result.files} files): ` +
          result.found
            .map(
              (l) =>
                `${names.get(l.softwareId)} (${l.path}:${l.line})` +
                (result.added.includes(l) ? "" : " [already linked]"),
            )
            .join(", "),
      );
    }
    console.log(
      `${robots.length} robots read: ${withLinks} use catalogue entries; ${added} links ${dryRun ? "would be added" : "added"}.`,
    );
    if (dryRun) console.log("Dry run: nothing written.");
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
