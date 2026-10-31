// Writes a step-by-step guide from docs/guides/<robot>.json (docs/
// GUIDES_PLAN.md, the owner's yes of 2026-10-31), as a DRAFT that a person
// publishes or rejects on /admin/guides. --dry reads the sources, their
// licences and sections without any AI call. On the server:
//   docker compose exec worker npm run guides:write -- docs/guides/so-101.json
import "dotenv/config";
import { readFileSync } from "node:fs";
import type { GuideSpec } from "../src/lib/guides/types";

const USAGE = "Usage: npm run guides:write -- docs/guides/<robot>.json [--dry]";
/** Writing a guide well needs the stronger model (the example, 2026-10-31). */
const GUIDE_MODEL = process.env.GUIDE_MODEL || "claude-sonnet-5-5";

function readSpec(file: string): GuideSpec {
  const spec = JSON.parse(readFileSync(file, "utf8")) as GuideSpec;
  const ok =
    typeof spec.robot === "string" &&
    Array.isArray(spec.sources) &&
    spec.sources.every(
      (s) =>
        typeof s.repo === "string" &&
        typeof s.ref === "string" &&
        typeof s.path === "string" &&
        Array.isArray(s.sections) &&
        s.sections.every(
          (x) =>
            typeof x.from === "string" &&
            (x.to === null || typeof x.to === "string"),
        ),
    );
  if (!ok)
    throw new Error(
      `${file}: not a guide spec (robot, sources[repo, ref, path, sections[from, to]])`,
    );
  return spec;
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--"));
  if (!file) {
    console.error(USAGE);
    return 2;
  }
  const spec = readSpec(file);
  const { prisma } = await import("../src/lib/prisma-client");
  const { githubReader } = await import("../src/lib/github");
  const { readSources, sectionsOf, writeGuide, GuideError } =
    await import("../src/lib/guides/write");
  try {
    const reader = githubReader();
    if (args.includes("--dry")) {
      const { robot, sources, licence, shareAlike } = await readSources(
        prisma,
        reader,
        spec,
      );
      console.log(
        `Robot: ${robot.slug}. Licence of the originals: ${licence}${shareAlike ? " (share-alike)" : ""}`,
      );
      for (const s of sources)
        console.log(
          `Source: ${s.info.repo}@${s.info.sha.slice(0, 7)} ${s.info.path} (${s.info.licence})`,
        );
      for (const s of sectionsOf(sources)) {
        console.log(
          `- ${s.heading}: lines ${s.firstLine}-${s.lastLine}, ${s.original.length} characters${s.partsTable ? ", parts table left out" : ""}${s.unresolvedLinks.length ? `, links not found: ${s.unresolvedLinks.join(" ")}` : ""}`,
        );
      }
      console.log("Dry run: no AI call, nothing stored.");
      return 0;
    }
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.error("ANTHROPIC_API_KEY is not set");
      return 1;
    }
    const { anthropicProvider } = await import("../src/lib/llm/anthropic");
    const llm = anthropicProvider({ apiKey, model: GUIDE_MODEL });
    const result = await writeGuide(
      prisma,
      { reader, llm, model: GUIDE_MODEL, log: (line) => console.log(line) },
      spec,
    );
    console.log(
      [
        `Draft ${result.id}: ${result.steps} steps, ${result.differences} differences, ${result.blocking} blocking problems.`,
        `Cost: $${result.costUsd.toFixed(2)} (${GUIDE_MODEL}).`,
        `A person reviews it on /admin/guides/${result.id}.`,
      ].join("\n"),
    );
    return 0;
  } catch (error) {
    if (error instanceof GuideError) {
      console.error(`Stopped (${error.code}): ${error.message}`);
      return 1;
    }
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  },
);
