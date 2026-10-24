// Robots hosted outside GitHub (docs/HOSTED_ELSEWHERE.md): listings typed by
// hand from a research file, never read from OSHWHub or MakerWorld.
// Usage:
//   npm run robots:listing -- <file.json>             check, write the report
//   npm run robots:listing -- <file.json> --draft     save drafts of the ready ones
//   npm run robots:listing -- <file.json> --publish B1,B2 --checked-by owner
//                                                     publish the owner's checked ones
// The report goes beside the file (<file>-report.md). Above the 20% review
// stop, --draft and --publish refuse until the owner decides (--owner-go).

import "dotenv/config";
import { readFileSync, writeFileSync } from "node:fs";
import type { ListingEntry } from "../src/lib/robots/listing";

const USAGE =
  "Usage: npm run robots:listing -- <file.json> [--draft | --publish <ids> --checked-by <who>] [--owner-go]";

function value(args: string[], flag: string): string | null {
  const i = args.indexOf(flag);
  return i >= 0 ? (args[i + 1] ?? null) : null;
}

async function main() {
  const args = process.argv.slice(2);
  const file = args[0];
  const draft = args.includes("--draft");
  const publish = value(args, "--publish");
  const checkedBy = value(args, "--checked-by");
  if (
    !file?.endsWith(".json") ||
    (draft && publish) ||
    (publish && !checkedBy)
  ) {
    console.error(USAGE);
    return 2;
  }
  const parsed = JSON.parse(readFileSync(file, "utf8")) as {
    robots: ListingEntry[];
    left_out?: Array<{ name: string; url: string; reason: string }>;
  };
  const { prisma } = await import("../src/lib/prisma-client");
  const { listingReport, reviewShare } =
    await import("../src/lib/robots/listing");
  const { checkListings, publishListings, saveDrafts } =
    await import("../src/lib/robots/listing-store");
  try {
    const checks = await checkListings(prisma, parsed.robots);
    const today = new Date().toISOString().slice(0, 10);
    const reportPath = file.replace(/\.json$/, "-report.md");
    writeFileSync(
      reportPath,
      listingReport(file, checks, today, parsed.left_out),
    );
    const share = reviewShare(checks);
    console.log(
      `${share.total - share.held} ready, ${share.held} waiting for review. Report: ${reportPath}`,
    );
    for (const c of checks.filter((c) => c.problems.length > 0)) {
      console.log(`  ${c.entry.id} ${c.entry.name}: ${c.problems.join("; ")}`);
    }
    if (!draft && !publish) return 0;
    if (share.stop && !args.includes("--owner-go")) {
      console.error(
        "Above the 20% review stop: nothing saved. The owner decides (--owner-go).",
      );
      return 1;
    }
    if (draft) {
      for (const r of await saveDrafts(prisma, checks)) {
        console.log(
          `  ${r.id}: ${r.outcome}${"slug" in r ? ` (${r.slug})` : ""}`,
        );
      }
      return 0;
    }
    const ids = new Set(publish!.split(","));
    const chosen = checks.filter((c) => ids.has(c.entry.id));
    if (chosen.length !== ids.size) {
      console.error("Some of these entries are not in the file.");
      return 2;
    }
    for (const r of await publishListings(prisma, chosen, checkedBy!)) {
      console.log(
        `  ${r.id}: ${r.outcome}${"slug" in r ? ` (${r.slug})` : ""}`,
      );
    }
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
