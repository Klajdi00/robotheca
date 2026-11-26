// Usage:
//   npm run seed -- --dry-run   check every seed and print the table; writes nothing
//   npm run seed                check, then load the robots that pass into the database
// Seeds: seed/*.robot.yaml. Per-seed options: seed/seed-options.json.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import "dotenv/config";
import type { PrismaClient } from "../src/generated/prisma/client";
import type { EditorialOptions, RobotCheck } from "../src/lib/ingest/check";
import { saveRobot } from "../src/lib/ingest/save";
import { readFolder } from "../src/lib/robots/folder";
import type { CheckOutput } from "../src/worker/child";
import { type PreviewPolicy, sourceHandler } from "../src/worker/handlers";
import { childRunner } from "../src/worker/runner";
import { SandboxError } from "../src/worker/sandbox";
import { githubSource } from "./seed/github";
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

/** What the database says about a robot (opt-out, override), if anything. */
function previewPolicy(prisma: PrismaClient | null) {
  return async (slug: string): Promise<PreviewPolicy> => {
    const existing = await prisma?.robot.findUnique({
      where: { slug },
      select: { previewOptOut: true, commercialUseOverride: true },
    });
    return {
      commercialUseOverride: existing?.commercialUseOverride ?? null,
      previewOptOut: existing?.previewOptOut ?? false,
    };
  };
}

/**
 * Check one seed (and build its 3D model unless dry run) in a sandboxed
 * child process, like an import: repository files are never parsed here.
 */
async function checkSeed(
  file: string,
  yamlText: string,
  options: EditorialOptions | undefined,
  prisma: PrismaClient | null,
): Promise<CheckOutput> {
  try {
    return await childRunner<CheckOutput>(
      "robot.check",
      { file, yamlText, options, buildModel: !!prisma },
      sourceHandler(githubSource, previewPolicy(prisma)),
    );
  } catch (e) {
    if (!(e instanceof SandboxError)) throw e;
    return {
      check: {
        file,
        ok: false,
        problems: [
          `the check ${e.code === "failed" ? "failed" : "stopped"}: ${e.message}`,
        ],
        hasUrdf: false,
        bom: { status: "none" },
      },
    };
  }
}

/** A seed's options, its folder written as robots store it. */
function seedOptions(
  options: EditorialOptions | undefined,
): EditorialOptions | undefined {
  if (!options?.folder) return options;
  const folder = readFolder(options.folder);
  if (folder === "invalid") {
    throw new Error(`seed-options.json: "${options.folder}" is not a folder`);
  }
  return { ...options, folder };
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

  const prisma = dryRun
    ? null
    : (await import("../src/lib/prisma-client")).prisma;
  try {
    const results: CheckOutput[] = [];
    for (const file of files) {
      const text = await readFile(path.join(SEED_DIR, file), "utf8");
      results.push(
        await checkSeed(file, text, seedOptions(options[file]), prisma),
      );
    }
    printTable(results.map((r) => r.check));

    const ready = results.filter((r) => r.check.ok);
    console.log(`
${ready.length} of ${results.length} seeds ready.`);
    if (!prisma) {
      console.log("Dry run: nothing written.");
      return ready.length === results.length ? 0 : 1;
    }
    for (const { check, model } of ready) {
      // A seed in a folder of its repository (seed-options.json "folder";
      // several robots in one repository, track A) is saved with it.
      const folder = seedOptions(options[check.file])?.folder;
      const saved = await saveRobot(
        prisma,
        check,
        model ?? null,
        folder ? { folder } : {},
      );
      const preview = model?.preview
        ? `3D preview ${(model.preview.glb.byteLength / 1e6).toFixed(2)} MB`
        : model
          ? `3D from original files (${model.previewNote})`
          : "no 3D model";
      console.log(`Loaded ${saved.slug}: ${preview}`);
    }
    return ready.length === results.length ? 0 : 1;
  } finally {
    await prisma?.$disconnect();
  }
}

main().then((code) => process.exit(code));
