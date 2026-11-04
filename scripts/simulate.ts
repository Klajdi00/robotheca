// "Try it in the browser" (item 22.2): each robot with a URDF is loaded once
// in MuJoCo by the worker ("robot.simulate"), as the visitor's browser loads
// it; the button shows only for robots that loaded. Robots are checked when
// they are published; this script queues the others, or all again.
// Usage:
//   npm run robots:simulate -- <slug> [<slug>...]   check these robots
//   npm run robots:simulate -- --all               every published robot with a URDF
//   npm run robots:simulate -- --all --force       again, even at a checked commit
//   npm run robots:simulate -- --report            what the checks found

import "dotenv/config";

const USAGE =
  "Usage: npm run robots:simulate -- <slug>... | --all [--force] | --report";

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith("--")));
  const slugs = args.filter((a) => !a.startsWith("--"));
  if (
    [...flags].some((f) => !["--all", "--force", "--report"].includes(f)) ||
    (flags.size === 0 && slugs.length === 0) ||
    (flags.has("--force") && flags.has("--report"))
  ) {
    console.error(USAGE);
    return 2;
  }
  const { prisma } = await import("../src/lib/prisma-client");
  const { enqueue } = await import("../src/lib/jobs/queue");
  const { simulationCheck } = await import("../src/lib/simulate/plan");
  try {
    const robots = await prisma.robot.findMany({
      where: {
        ...(slugs.length > 0
          ? { slug: { in: slugs } }
          : { status: "PUBLISHED" as const }),
        sourcePlatform: "GITHUB",
        model: { kind: "URDF" },
      },
      select: {
        id: true,
        slug: true,
        sourceRef: true,
        model: { select: { simulation: true } },
      },
      orderBy: { slug: "asc" },
    });
    const missing = slugs.filter((s) => !robots.some((r) => r.slug === s));
    if (missing.length) {
      console.error(`No robot with a URDF and the slug: ${missing.join(", ")}`);
      return 1;
    }

    if (flags.has("--report")) {
      let loaded = 0;
      let refused = 0;
      let waiting = 0;
      for (const robot of robots) {
        const check = simulationCheck(robot.model?.simulation);
        if (!check || check.commit !== robot.sourceRef) {
          waiting++;
          console.log(`waiting  ${robot.slug}`);
        } else if (check.ok) {
          loaded++;
          console.log(`loads    ${robot.slug} (${check.source})`);
        } else {
          refused++;
          const missed = check.missing.length
            ? ` [${check.missing.length} mesh file(s) not in the repository]`
            : "";
          console.log(`refused  ${robot.slug}: ${check.error}${missed}`);
        }
      }
      console.log(
        `${robots.length} robots with a URDF: ${loaded} load, ${refused} do not, ${waiting} not checked at their commit.`,
      );
      return 0;
    }

    for (const robot of robots) {
      await enqueue(prisma, "robot.simulate", {
        robotId: robot.id,
        ...(flags.has("--force") && { force: true }),
      });
    }
    console.log(
      `${robots.length} robot(s) queued for the worker's MuJoCo check.`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
