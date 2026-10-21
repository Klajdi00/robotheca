// Usage: npm run robots:type-fix -- <decisions.json> [--apply]
// Corrects the type of robots Robotheca added, from a reviewed list of
// decisions (docs/names/type-fix-*.json; src/lib/robots/type-fix.ts says
// what is written). Dry run by default: prints what would change. The slugs
// never change.

import { readFile } from "node:fs/promises";
import "dotenv/config";
import { type TypeDecision, fixTypes } from "../src/lib/robots/type-fix";

async function main() {
  const file = process.argv[2];
  const apply = process.argv.includes("--apply");
  if (!file || file.startsWith("--")) {
    console.error(
      "Usage: npm run robots:type-fix -- <decisions.json> [--apply]",
    );
    return 2;
  }
  const { changes } = JSON.parse(await readFile(file, "utf8")) as {
    changes: TypeDecision[];
  };
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const result = await fixTypes(prisma, changes, { apply });
    for (const line of result.lines) console.log(line);
    console.log(
      `${result.changed} ${apply ? "changed" : "to change"}, ${result.refused} refused, ${result.same} already right.` +
        (apply ? "" : " Dry run: nothing written (add --apply)."),
    );
    return result.refused > 0 ? 1 : 0;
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
