// Usage: npm run survey:load -- docs/surveys/china-2026-10-05.json
// Loads a survey's GitHub projects as candidates to import (/admin/survey).
// Projects only on other platforms are left out (their rules forbid
// automated access: docs/surveys/). Running it again adds new projects and
// refreshes the survey facts, never the import status.

import { readFile } from "node:fs/promises";
import path from "node:path";
import "dotenv/config";

interface SurveyEntry {
  name: string;
  url: string;
  platform: string;
  category?: string;
  license?: string;
  stars?: number | null;
  status?: string;
  summary?: string;
  notes?: string;
}

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: npm run survey:load -- <survey.json>");
    return 2;
  }
  const survey = path.basename(file).replace(/\.json$/, "");
  const entries = JSON.parse(await readFile(file, "utf8")) as SurveyEntry[];
  const github = entries.filter(
    (e) =>
      e.platform === "github" &&
      /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(e.url),
  );

  const { prisma } = await import("../src/lib/prisma-client");
  try {
    let added = 0;
    for (const e of github) {
      const facts = {
        survey,
        platform: e.platform,
        name: e.name.slice(0, 200),
        category: e.category ?? null,
        license: e.license ?? null,
        stars: typeof e.stars === "number" ? e.stars : null,
        progress: e.status ?? null,
        summary: e.summary?.slice(0, 500) ?? null,
        notes: e.notes?.slice(0, 2000) ?? null,
      };
      const url = e.url.replace(/\/$/, "");
      const existing = await prisma.candidate.findUnique({ where: { url } });
      await prisma.candidate.upsert({
        where: { url },
        create: { url, ...facts },
        update: facts,
      });
      if (!existing) added++;
    }
    console.log(
      `${survey}: ${github.length} GitHub projects (${added} new), ${entries.length - github.length} on other platforms left out.`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
