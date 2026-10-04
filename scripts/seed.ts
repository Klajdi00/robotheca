// Usage:
//   npm run seed -- --dry-run   check every seed and print the table; writes nothing
//   npm run seed                check, then load the robots that pass into the database
// Seeds: seed/*.robot.yaml. Per-seed options: seed/seed-options.json.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import "dotenv/config";
import { parseGitHubRepo } from "../src/lib/robots/from-yaml";
import { githubSource } from "./seed/github";
import { buildModel, type ModelRecord } from "../src/lib/ingest/model";
import {
  checkRobot,
  type EditorialOptions,
  type RobotCheck,
  saveRobot,
} from "../src/lib/ingest/check";
import { summaryRow } from "./seed/summary";

const SEED_DIR = path.join(__dirname, "../seed");

async function loadOptions(): Promise<Record<string, EditorialOptions>> {
  try {
    const text = await readFile(
      path.join(SEED_DIR, "seed-options.json"),
      "utf8",
    );
    return JSON.parse(text) as Record<string, EditorialOptions>;
  } catch {
    return {};
  }
}

function printTable(checks: RobotCheck[]) {
  const rows = checks.map(summaryRow);
  const columns: Array<[keyof (typeof rows)[number], string]> = [
    ["robot", "Robot"],
    ["repository", "Repository"],
    ["commit", "Commit"],
    ["hardware", "Hardware license"],
    ["software", "Software license"],
    ["commercialUse", "Commercial use"],
    ["closedParts", "Closed parts"],
    ["partLinks", "Part links"],
    ["urdf", "URDF"],
    ["bom", "BOM"],
    ["image", "Image"],
    ["model", "3D"],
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

/** Build the 3D model record for a checked seed (preview when allowed). */
async function seedModel(
  prisma: import("../src/generated/prisma/client").PrismaClient,
  check: RobotCheck,
): Promise<ModelRecord | null> {
  if (!check.model || "error" in check.model || !check.robot || !check.record)
    return null;
  const existing = await prisma.robot.findUnique({
    where: { slug: check.record.robot.slug },
    select: { previewOptOut: true, commercialUseOverride: true },
  });
  const github = parseGitHubRepo(check.robot.source.repository)!;
  return buildModel({
    model: check.model,
    robot: check.robot,
    github,
    sha: check.record.robot.sourceRef,
    source: githubSource,
    // Same rule as saveRobot: the seed option, else an override already in
    // the database, else the licenses.
    commercialUse:
      check.override?.value ??
      existing?.commercialUseOverride ??
      check.record.robot.commercialUse,
    previewOptOut: existing?.previewOptOut ?? false,
  });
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

  const checks: RobotCheck[] = [];
  for (const file of files) {
    const text = await readFile(path.join(SEED_DIR, file), "utf8");
    checks.push(await checkRobot(file, text, githubSource, options[file]));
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
      const model = await seedModel(prisma, check);
      const saved = await saveRobot(prisma, check, model);
      const preview = model?.preview
        ? `3D preview ${(model.preview.glb.byteLength / 1e6).toFixed(2)} MB`
        : model
          ? `3D from original files (${model.previewNote})`
          : "no 3D model";
      console.log(`Loaded ${saved.slug}: ${preview}`);
    }
  } finally {
    await prisma.$disconnect();
  }
  return ready.length === checks.length ? 0 : 1;
}

main().then((code) => process.exit(code));
