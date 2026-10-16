// Usage:
//   npm run software:publish -- --ready [--dry-run]   publish every ready draft (the review agent)
//   npm run software:publish -- <slug> [<slug> …]      publish these when ready
// Robotheca's review agent for the software catalogue (the owner's go of
// 2026-10-16): a draft is published only when its licenses are settled,
// its description written and checked, its difficulty chosen, and nothing
// waits for a person (src/lib/software/publish.ts). The entries of
// seed/software-review.json wait for the owner. Reports are never touched
// here: a person decides every report.

import "dotenv/config";

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const rest = args.filter((a) => a !== "--dry-run");
  const { prisma } = await import("../src/lib/prisma-client");
  const { publishBlockers, publishSoftware, REVIEW_AGENT } =
    await import("../src/lib/software/publish");
  const { softwareRecommendations } =
    await import("../src/lib/software/recommendations");
  try {
    const waiting = new Set((await softwareRecommendations()).keys());
    let slugs: string[];
    if (rest[0] === "--ready") {
      slugs = (
        await prisma.software.findMany({
          where: { status: "DRAFT" },
          select: { slug: true },
          orderBy: { slug: "asc" },
        })
      ).map((s) => s.slug);
    } else if (rest.length > 0) {
      slugs = rest;
    } else {
      console.error(
        "Usage: npm run software:publish -- --ready [--dry-run] | <slug> [<slug> …]",
      );
      return 2;
    }

    let published = 0;
    const blockedBy = new Map<string, number>();
    for (const slug of slugs) {
      if (dryRun) {
        const entry = await prisma.software.findUnique({ where: { slug } });
        const blockers = entry ? publishBlockers(entry, waiting) : ["missing"];
        if (blockers.length === 0) {
          published++;
          console.log(`  would publish: ${slug}`);
        } else {
          for (const b of blockers)
            blockedBy.set(b, (blockedBy.get(b) ?? 0) + 1);
        }
        continue;
      }
      const result = await publishSoftware(prisma, slug, REVIEW_AGENT, waiting);
      if (result.published) {
        published++;
        console.log(`  published: ${slug}`);
      } else {
        for (const b of result.blockers) {
          blockedBy.set(b, (blockedBy.get(b) ?? 0) + 1);
        }
      }
    }
    console.log(
      `${slugs.length} drafts: ${published} ${dryRun ? "ready" : "published"}; not yet: ` +
        ([...blockedBy].map(([b, n]) => `${n} ${b}`).join("; ") || "none"),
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
