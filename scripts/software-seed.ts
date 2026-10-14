// Usage:
//   npm run software:seed -- --dry-run   check the seed and list what would be created; writes nothing
//   npm run software:seed                create the new entries as drafts
// The software catalogue's seed (Phase 10, step 1): seed/software.json, the
// entries of docs/software/first-import.md. An entry whose slug is already in
// the database is kept as it is (an editor may have edited it): the seed
// never overwrites, publishes or removes anything.

import { readFile } from "node:fs/promises";
import path from "node:path";
import "dotenv/config";
import { parseSoftwareSeed } from "../src/lib/software/seed";

const SEED_FILE = path.join(__dirname, "../seed/software.json");

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const seed = parseSoftwareSeed(await readFile(SEED_FILE, "utf8"));
  if (!seed.ok) {
    console.error(
      `seed/software.json is not valid (${seed.errors.length} error(s)); nothing written:\n` +
        seed.errors.map((e) => `  ${e.message}`).join("\n"),
    );
    return 1;
  }

  const { prisma } = await import("../src/lib/prisma-client");
  const { loadSoftwareSeed } = await import("../src/lib/software/load");
  try {
    const result = await loadSoftwareSeed(prisma, seed.entries, { dryRun });
    for (const slug of result.created) {
      console.log(`  ${dryRun ? "would create" : "created"}: ${slug}`);
    }
    console.log(
      `${seed.entries.length} entries in seed/software.json: ` +
        `${result.created.length} ${dryRun ? "to create" : "created"} as drafts, ` +
        `${result.kept.length} kept (already in the database, left as they are).`,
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
