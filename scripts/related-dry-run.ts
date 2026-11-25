// "Related robots" (track A, B13; src/lib/related/): what the list would
// show on each published robot's page, for a person to read before it is
// switched on (lessons.md: a rule that picks is run read-only on the live
// data first, each pick read). **Read-only: it writes nothing.**
//
// Usage: npm run robots:related-dry-run              (every listed robot)
//        npm run robots:related-dry-run -- --slug so-101
//        npm run robots:related-dry-run -- --limit 40
//
// For each robot: its framework and main parts, then its related robots
// with the reason each would show. At the end: how many robots get a
// list, how many picks rest on each kind of link, and how many robots
// would show the same five as another robot (the largest groups named).

import "dotenv/config";

async function main() {
  const arg = (name: string) => {
    const at = process.argv.indexOf(name);
    return at > -1 ? process.argv[at + 1] : undefined;
  };
  const slug = arg("--slug");
  const limit = Number(arg("--limit")) || undefined;
  const { prisma } = await import("../src/lib/prisma-client");
  const { relatedFor } = await import("../src/lib/related/load");
  const { mainPartsIn } = await import("../src/lib/related/pick");
  const { listedRobots } = await import("../src/lib/robots/visibility");
  try {
    const robots = await prisma.robot.findMany({
      where: listedRobots(slug ? { slug } : {}),
      select: {
        id: true,
        slug: true,
        name: true,
        category: true,
        software: true,
        bomItems: { select: { name: true, supplier: true } },
      },
      orderBy: { slug: "asc" },
      take: limit,
    });
    let withList = 0;
    const kinds = { framework: 0, part: 0, both: 0 };
    // Robots whose list is the same five robots (in any order).
    const sameFive = new Map<string, string[]>();
    for (const robot of robots) {
      const related = await relatedFor(prisma, robot);
      const framework =
        (robot.software as { framework?: string } | null)?.framework ?? "none";
      const parts = mainPartsIn(robot.bomItems);
      console.log(
        `\n${robot.slug} (${robot.name}): framework ${framework}; main parts: ${parts.join(", ") || "none"}`,
      );
      if (related.length === 0) {
        console.log("  no list");
        continue;
      }
      withList++;
      if (related.length === 5) {
        const key = related
          .map((r) => r.slug)
          .sort()
          .join(" ");
        sameFive.set(key, [...(sameFive.get(key) ?? []), robot.slug]);
      }
      for (const r of related) {
        const runs = r.reason.includes("runs ");
        const uses = r.reason.includes("uses ");
        kinds[runs && uses ? "both" : runs ? "framework" : "part"]++;
        console.log(`  ${r.name} (/robots/${r.slug}): ${r.reason}`);
      }
    }
    console.log(
      `\n${robots.length} robot(s) read; ${withList} would show a list. Picks by link: the framework ${kinds.framework}, a main part ${kinds.part}, both ${kinds.both}.`,
    );
    const shared = [...sameFive.entries()]
      .filter(([, robots]) => robots.length > 1)
      .sort((a, b) => b[1].length - a[1].length);
    const sharing = shared.reduce((n, [, robots]) => n + robots.length, 0);
    console.log(
      `Robots that share the same five with another robot: ${sharing} (in ${shared.length} group(s)).`,
    );
    for (const [five, robots] of shared.slice(0, 5)) {
      console.log(`  ${robots.length} robots show: ${five}`);
      console.log(`    on: ${robots.join(", ")}`);
    }
    console.log("Read-only: nothing was written.");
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
