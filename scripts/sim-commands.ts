// Usage: npx tsx scripts/sim-commands.ts <batch.json> [--apply] [--approved-by "<who>"]
// The copy-paste simulation commands (BUILD_PLAN 2b, track B): a reviewed
// batch, each { tool, label, code, sourceUrl, placeholder?, position? },
// with tool one of mujoco, isaac_lab, lerobot, hf_jobs. Each goes through
// the guard of src/lib/simulate/commands-save.ts: the documentation file is
// read at its pinned commit and the command refused unless its code is in
// it word for word. Dry run unless --apply (the same check, nothing
// written). With --apply the commands are saved "pending"; with
// --approved-by too, approved by that person, who read each one at its
// lines first. Run by the lead on the server, after a review.

import "dotenv/config";
import { readFileSync } from "node:fs";

async function main() {
  const file = process.argv[2];
  const apply = process.argv.includes("--apply");
  const at = process.argv.indexOf("--approved-by");
  const approvedBy = at > 0 ? process.argv[at + 1]?.trim() : undefined;
  if (!file) throw new Error("Give a batch file");
  if (at > 0 && !approvedBy) throw new Error("--approved-by needs a name");
  const batch = JSON.parse(readFileSync(file, "utf8")) as Array<{
    tool: string;
    label: string;
    code: string;
    sourceUrl: string;
    placeholder?: string;
    position?: number;
  }>;
  const { prisma } = await import("../src/lib/prisma-client");
  const { githubReader } = await import("../src/lib/github");
  const { addSimCommand, approveSimCommand, checkSimCommand } =
    await import("../src/lib/simulate/commands-save");
  const { commandHref } = await import("../src/lib/simulate/commands");
  const reader = githubReader();
  let ok = 0;
  let refused = 0;
  try {
    for (const c of batch) {
      if (!apply) {
        const checked = await checkSimCommand(reader, c);
        if (checked.ok) {
          ok++;
          const [a, b] = checked.source.lines;
          console.log(`  ok ${c.tool} "${checked.label}": lines ${a}-${b}`);
        } else {
          refused++;
          console.log(`  REFUSED ${c.tool} "${c.label}": ${checked.reason}`);
        }
        continue;
      }
      const outcome = await addSimCommand(prisma, reader, {
        ...c,
        by: approvedBy ?? "scripts/sim-commands.ts",
      });
      if (!outcome.ok) {
        refused++;
        console.log(`  REFUSED ${c.tool} "${c.label}": ${outcome.reason}`);
        continue;
      }
      ok++;
      if (approvedBy)
        await approveSimCommand(prisma, outcome.command.id, approvedBy);
      console.log(
        `  saved ${c.tool} "${outcome.command.label}" (${approvedBy ? "approved" : "pending"}): ${commandHref(outcome.command)}`,
      );
    }
  } finally {
    await prisma.$disconnect();
  }
  console.log(
    `${apply ? "Saved" : "Dry run"}: ${ok} ok, ${refused} refused, of ${batch.length}.`,
  );
  if (refused > 0) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
