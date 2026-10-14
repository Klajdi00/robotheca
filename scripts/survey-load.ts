// Usage: npm run survey:load -- docs/surveys/china-2026-10-05.json
// Loads a survey's GitHub projects as candidates to import (/admin/survey).
// Projects only on other platforms are left out (their rules forbid
// automated access: docs/surveys/). Running it again adds new projects and
// refreshes the survey facts, never the import status.

import { readFile } from "node:fs/promises";
import path from "node:path";
import "dotenv/config";
import type { SurveyEntry } from "../src/lib/import/survey";

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: npm run survey:load -- <survey.json>");
    return 2;
  }
  const survey = path.basename(file).replace(/\.json$/, "");
  const entries = JSON.parse(await readFile(file, "utf8")) as SurveyEntry[];

  const { prisma } = await import("../src/lib/prisma-client");
  const { loadSurvey } = await import("../src/lib/import/survey");
  try {
    const loaded = await loadSurvey(prisma, survey, entries, {
      takeOver: true,
    });
    console.log(
      `${survey}: ${loaded.github} GitHub projects (${loaded.added} new), ${loaded.otherPlatforms} on other platforms left out.`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
