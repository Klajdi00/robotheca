// The buildability score (Phase 9). Robots are scored when they are
// published; this script scores the others again or for the first time.
// Usage:
//   npm run robots:score -- <slug> [<slug>...]   score these robots
//   npm run robots:score -- --all               every published robot
//   npm run robots:score -- --report            the scores, lowest first
// A robot whose README was not measured at its commit is queued for the
// worker ("robot.score" reads the README in a sandbox); the others are
// scored here, from the database.

import "dotenv/config";

const USAGE = "Usage: npm run robots:score -- <slug>... | --all | --report";

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith("--")));
  const slugs = args.filter((a) => !a.startsWith("--"));
  if (
    [...flags].some((f) => f !== "--all" && f !== "--report") ||
    (flags.size === 0 && slugs.length === 0)
  ) {
    console.error(USAGE);
    return 2;
  }
  const { prisma } = await import("../src/lib/prisma-client");
  const { enqueue } = await import("../src/lib/jobs/queue");
  const { needsReadme, refreshBuildability } =
    await import("../src/lib/score/store");
  try {
    const robots = await prisma.robot.findMany({
      // Listings outside GitHub are never scored (no files measured).
      where: {
        ...(slugs.length > 0
          ? { slug: { in: slugs } }
          : { status: "PUBLISHED" as const }),
        sourcePlatform: "GITHUB",
      },
      select: {
        id: true,
        slug: true,
        sourceRef: true,
        readmeFacts: true,
        buildabilityScore: true,
      },
      orderBy: { slug: "asc" },
    });
    const missing = slugs.filter((s) => !robots.some((r) => r.slug === s));
    if (missing.length) {
      console.error(`No robot with the slug: ${missing.join(", ")}`);
      return 1;
    }

    if (flags.has("--report")) {
      const scored = robots
        .filter((r) => r.buildabilityScore !== null)
        .sort((a, b) => a.buildabilityScore! - b.buildabilityScore!);
      for (const r of scored) {
        console.log(`${String(r.buildabilityScore).padStart(3)}  ${r.slug}`);
      }
      const total = scored.reduce((n, r) => n + r.buildabilityScore!, 0);
      console.log(
        `${scored.length} scored, ${robots.length - scored.length} not yet; average ${scored.length ? Math.round(total / scored.length) : 0}.`,
      );
      return 0;
    }

    let queued = 0;
    let scored = 0;
    for (const robot of robots) {
      if (needsReadme(robot)) {
        await enqueue(prisma, "robot.score", { robotId: robot.id });
        queued++;
      } else if (await refreshBuildability(prisma, robot.id)) {
        scored++;
      }
    }
    console.log(
      `${scored} scored now; ${queued} queued for the worker (their README is read first).`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
