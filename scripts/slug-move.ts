// Usage: npm run robots:slug-move -- [--apply]
// Moves the robot addresses listed in src/lib/robots/slug-moves.ts (the
// old address redirects, next.config.ts). Dry run by default: prints what
// would change.

import "dotenv/config";
import { moveSlugs } from "../src/lib/robots/slug-move";
import { SLUG_MOVES } from "../src/lib/robots/slug-moves";

async function main() {
  const apply = process.argv.includes("--apply");
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const result = await moveSlugs(prisma, SLUG_MOVES, { apply });
    for (const line of result.lines) console.log(line);
    console.log(
      `${result.moved} ${apply ? "moved" : "to move"}, ${result.refused} refused, ${result.same} already moved.` +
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
