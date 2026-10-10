// A creator asked us not to show their guide or its English translation
// (the owner's rule since 2026-10-10: every other guide is shown in English).
// Usage:
//   npm run guide:opt-out -- <slug>          hide the guide, delete its translations
//   npm run guide:opt-out -- <slug> --undo   show it again (the worker translates it)

import "dotenv/config";
import { setGuideOptOut } from "../src/lib/ingest/opt-out";

async function main() {
  const [slug, flag] = process.argv.slice(2);
  if (!slug || (flag && flag !== "--undo")) {
    console.error("Usage: npm run guide:opt-out -- <slug> [--undo]");
    return 2;
  }
  const undo = flag === "--undo";
  const { prisma } = await import("../src/lib/prisma-client");
  const { enqueue } = await import("../src/lib/jobs/queue");
  try {
    const robot = await setGuideOptOut(prisma, slug, !undo);
    if (!robot) {
      console.error(`No robot with the slug "${slug}".`);
      return 1;
    }
    if (undo) {
      await enqueue(prisma, "robot.describe", {
        robotId: robot.id,
        translationsOnly: true,
      });
    }
    console.log(
      undo
        ? `${robot.name}: guide shown again; the worker translates it (npm run dev or npm run worker).`
        : `${robot.name}: guide hidden and its translations deleted.`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
