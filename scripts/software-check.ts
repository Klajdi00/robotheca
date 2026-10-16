// Usage:
//   npm run software:check -- <slug> [<slug> …]   check these entries now
//   npm run software:check -- --due [N]          the N entries due (default 25)
// The software catalogue's check (Phase 10, steps 2 and 3), run by hand,
// for example to fill a new wave at once; the worker runs the same check
// weekly on its own. Each entry's repository facts, newest commit, latest
// release and, when the commit changed, its code license read from the
// license files at that commit. Read only on GitHub; it writes only the
// entries' facts (nothing is published).

import "dotenv/config";

async function main() {
  const args = process.argv.slice(2);
  const { prisma } = await import("../src/lib/prisma-client");
  const { checkSoftware, dueSoftwareIds } =
    await import("../src/lib/software/check");
  const { softwareSource } = await import("../src/lib/software/source");
  try {
    let ids: string[];
    if (args[0] === "--due") {
      const n = Number(args[1] ?? 25);
      ids = await dueSoftwareIds(
        prisma,
        new Date(),
        Number.isInteger(n) && n > 0 ? n : 25,
      );
    } else if (args.length > 0) {
      const rows = await prisma.software.findMany({
        where: { slug: { in: args } },
        select: { id: true, slug: true },
      });
      const missing = args.filter((a) => !rows.some((r) => r.slug === a));
      if (missing.length > 0) {
        console.error(`Not in the catalogue: ${missing.join(", ")}`);
        return 1;
      }
      ids = rows.map((r) => r.id);
    } else {
      console.error(
        "Usage: npm run software:check -- <slug> [<slug> …] | --due [N]",
      );
      return 2;
    }

    const source = softwareSource();
    const counts: Record<string, number> = {};
    for (const id of ids) {
      const outcome = await checkSoftware(prisma, source, id);
      counts[outcome] = (counts[outcome] ?? 0) + 1;
      const row = await prisma.software.findUniqueOrThrow({
        where: { id },
        select: {
          slug: true,
          codeLicense: true,
          commercialUse: true,
          checkError: true,
        },
      });
      console.log(
        `  ${row.slug}: ${outcome}` +
          (row.checkError
            ? ` (${row.checkError})`
            : `, code license ${row.codeLicense ?? "left for an editor"}, commercial use ${row.commercialUse ?? "not known yet"}`),
      );
    }
    console.log(
      `${ids.length} checked: ` +
        Object.entries(counts)
          .map(([k, v]) => `${v} ${k}`)
          .join(", "),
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
