// Usage: npm run data:check
// Checks the database in DATABASE_URL before it serves production (and after
// any restore): robots published in local tests, where someone stood in for
// the owner or the admin (Robot.localOnly), must never be there. Lists them
// and exits 1 if there are any. The site hides them in production anyway.
// In development they are expected: this command then fails on purpose.

import "dotenv/config";

async function main() {
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const [robots, jobs] = await Promise.all([
      prisma.robot.findMany({
        where: { localOnly: true },
        select: { slug: true, sourceRepo: true },
        orderBy: { slug: "asc" },
      }),
      prisma.importJob.count({ where: { localOnly: true } }),
    ]);
    if (robots.length === 0 && jobs === 0) {
      console.log("No local test data: this database may serve production.");
      return 0;
    }
    console.error(
      `This database holds local test data and must not serve production:\n` +
        robots.map((r) => `  robot ${r.slug} (${r.sourceRepo})\n`).join("") +
        `  ${jobs} import job(s) from local tests`,
    );
    return 1;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
