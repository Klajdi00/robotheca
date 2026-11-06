// Usage: npx tsx scripts/software-hub.ts [--list] [N]
// AI models' figures on Hugging Face (src/lib/software/hub-job.ts), read
// once by hand for up to N due models (default 60): the same requests,
// spacing and stops as the worker's hourly run. --list only names the
// models due, with no request. Only after the owner's yes (layouts step 3).

import "dotenv/config";

async function main() {
  const args = process.argv.slice(2);
  const list = args.includes("--list");
  const limit = Number(args.find((a) => /^\d+$/.test(a))) || 60;
  const { prisma } = await import("../src/lib/prisma-client");
  const { dueHubEntries, readHubFigures } =
    await import("../src/lib/software/hub-job");
  const { hubModelRepo } = await import("../src/lib/software/hub");
  try {
    if (list) {
      const due = await dueHubEntries(prisma, new Date(), limit);
      for (const e of due) {
        console.log(
          `  ${e.slug}: ${hubModelRepo(e.weightsSource) ?? "not a model page"}`,
        );
      }
      console.log(`${due.length} due (nothing read).`);
      return 0;
    }
    const run = await readHubFigures(prisma, { limit });
    console.log(
      `${run.read} read, ${run.missing} without figures${run.stopped ? `; stopped: ${run.stopped}${run.detail ? ` (${run.detail})` : ""}` : ""}.`,
    );
    return run.stopped === "error" ? 1 : 0;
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
