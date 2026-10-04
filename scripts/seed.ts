// Usage:
//   npm run seed -- --dry-run   check every seed and print the table; writes nothing
//   npm run seed                check, then load the robots that pass into the database
// Seeds: seed/*.robot.yaml. Per-seed options: seed/seed-options.json.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import "dotenv/config";
import { githubSource } from "./seed/github";
import {
  checkSeed,
  type SeedCheck,
  type SeedOptions,
  summaryRow,
  writeSeed,
} from "./seed/load";

const SEED_DIR = path.join(__dirname, "../seed");

async function loadOptions(): Promise<Record<string, SeedOptions>> {
  try {
    const text = await readFile(
      path.join(SEED_DIR, "seed-options.json"),
      "utf8",
    );
    return JSON.parse(text) as Record<string, SeedOptions>;
  } catch {
    return {};
  }
}

function printTable(checks: SeedCheck[]) {
  const rows = checks.map(summaryRow);
  const columns: Array<[keyof (typeof rows)[number], string]> = [
    ["robot", "Robot"],
    ["repository", "Repository"],
    ["commit", "Commit"],
    ["hardware", "Hardware license"],
    ["software", "Software license"],
    ["commercialUse", "Commercial use"],
    ["closedParts", "Closed parts"],
    ["urdf", "URDF"],
    ["bom", "BOM"],
    ["image", "Image"],
    ["status", "Status"],
  ];
  console.log(`| ${columns.map(([, title]) => title).join(" | ")} |`);
  console.log(`|${columns.map(() => "---").join("|")}|`);
  for (const row of rows) {
    console.log(
      `| ${columns.map(([key]) => row[key].replace(/\|/g, "\\|")).join(" | ")} |`,
    );
  }
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const options = await loadOptions();
  const files = (await readdir(SEED_DIR))
    .filter((f) => f.endsWith(".robot.yaml"))
    .sort();
  if (files.length === 0) {
    console.error("No seed files in seed/.");
    return 1;
  }

  const checks: SeedCheck[] = [];
  for (const file of files) {
    const text = await readFile(path.join(SEED_DIR, file), "utf8");
    checks.push(await checkSeed(file, text, githubSource, options[file]));
  }
  printTable(checks);

  const ready = checks.filter((c) => c.ok);
  console.log(`\n${ready.length} of ${checks.length} seeds ready.`);
  if (dryRun) {
    console.log("Dry run: nothing written.");
    return ready.length === checks.length ? 0 : 1;
  }

  const { prisma } = await import("../src/lib/prisma-client");
  try {
    for (const check of ready) {
      const saved = await writeSeed(prisma, check);
      console.log(`Loaded ${saved.slug}`);
    }
  } finally {
    await prisma.$disconnect();
  }
  return ready.length === checks.length ? 0 : 1;
}

main().then((code) => process.exit(code));
