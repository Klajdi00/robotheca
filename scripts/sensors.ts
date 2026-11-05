// Usage: npm run robots:sensors -- [--apply] [slug…]
// Reads the sensor tags of published GitHub robots from their part names
// and README at the pinned commit (src/lib/robots/sensors.ts) and stores
// them with the admins' earlier answers. Dry run by default.

import "dotenv/config";
import { githubReader } from "../src/lib/github";
import { storeSensors } from "../src/lib/robots/sensors-store";

async function main() {
  const apply = process.argv.includes("--apply");
  const slugs = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const result = await storeSensors(prisma, githubReader(), {
      apply,
      ...(slugs.length > 0 && { slugs }),
    });
    for (const line of result.lines) console.log(line);
    console.log(
      `${result.robots} robots read, ${result.changed} ${apply ? "written" : "to write"}, ${result.readmesFailed} READMEs unread.` +
        (apply ? "" : " Dry run: nothing written (add --apply)."),
    );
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
