// The build assistant's 20-question test (docs/AI_ASSISTANT.md §1.7): the
// documents every model is given, read once from the live data and cut with
// the assistant's own code (src/lib/assistant/pieces.ts). Read only. For
// each test robot: Robotheca's facts, its build steps, its parts list and,
// when the page shows the guide, the guide files at the pinned commit with
// Robotheca's English translations. For question 20 ("What can I build?"),
// every published robot whose parts list names an ST3215/STS3215 servo.
// Run in the worker on the server (it has the database and the GitHub
// token): npx tsx scripts/assistant-test-export.ts /tmp/pieces.json
import "dotenv/config";
import { writeFileSync } from "node:fs";

const SLUGS = [
  "so-101",
  "koch-v1-1",
  "lekiwi",
  "esp-drone",
  "electronbot",
  "atlas-rover-mk-1",
  "parol6",
  "qmini",
  "microduck",
  "micro-wheeled-leg-robot",
  "fast-drone-250",
];

type Piece = import("../src/lib/assistant/pieces").Piece;

async function main() {
  const out = process.argv[2];
  if (!out) throw new Error("Usage: assistant-test-export.ts <out.json>");
  const { prisma: db } = await import("../src/lib/prisma-client");
  const { octokitReader } = await import("../src/lib/github/octokit");
  const { parseGitHubRepo } = await import("../src/lib/robots/from-yaml");
  const { guideFiles, decodeRepoText, guideLanguage, MAX_GUIDE_FILE_BYTES } =
    await import("../src/lib/robots/guide");
  const { guideShown } = await import("../src/lib/robots/guide-rights");
  const { guidePieces, partsPieces, factsPiece } =
    await import("../src/lib/assistant/pieces");
  const reader = octokitReader();

  type Row = NonNullable<Awaited<ReturnType<typeof load>>>;
  function load(where: { slug: string } | { id: string }) {
    return db.robot.findFirst({
      where: { ...where, status: "PUBLISHED" },
      include: {
        bomItems: { orderBy: { position: "asc" } },
        buildSteps: { orderBy: { position: "asc" } },
        translations: true,
      },
    });
  }

  function facts(robot: Row): Piece {
    const about = robot.about as {
      electronics?: string[];
      wiring?: string[];
      howToRun?: string[];
    } | null;
    return factsPiece({
      name: robot.name,
      summary: robot.summary,
      category: robot.category,
      difficulty: robot.difficulty,
      hardwareLicense: robot.hardwareLicense,
      softwareLicense: robot.softwareLicense,
      documentationLicense: robot.documentationLicense,
      commercialUse: robot.commercialUse,
      closedParts: robot.closedParts as Array<{
        name: string;
        note?: string;
      }> | null,
      tools: robot.tools,
      // The test asks nothing about cost; the page's cost line is left out.
      cost: null,
      sourceRepo: robot.sourceRepo,
      sourceRef: robot.sourceRef,
      about: about
        ? {
            electronics: about.electronics ?? [],
            wiring: about.wiring ?? [],
            howToRun: about.howToRun ?? [],
          }
        : null,
    });
  }

  /** Robotheca's own list of build steps, as the robot page shows it. */
  function steps(robot: Row): Piece | null {
    if (robot.buildSteps.length === 0) return null;
    return {
      kind: "facts",
      heading: `Build steps of ${robot.name}`,
      text: robot.buildSteps
        .map(
          (s) =>
            `Step ${s.position}: ${s.title}` +
            (s.docPath ? ` (instructions: ${s.docPath})` : "") +
            (s.url ? ` (instructions: ${s.url})` : ""),
        )
        .join("\n"),
      path: null,
      language: "en",
      translated: false,
    };
  }

  async function guide(robot: Row): Promise<Piece[]> {
    if (!guideShown(robot)) return [];
    const github = parseGitHubRepo(robot.sourceRepo);
    if (!github) return [];
    const files = guideFiles((robot.repoTree ?? []) as Array<[string, number]>);
    const paths = [files.englishReadme, files.readme, ...files.docs].filter(
      (p): p is string => p !== null,
    );
    const pieces: Piece[] = [];
    for (const path of paths) {
      let bytes: Uint8Array;
      try {
        bytes = await reader.file(
          github.owner,
          github.repo,
          robot.sourceRef,
          path,
          MAX_GUIDE_FILE_BYTES,
        );
      } catch (e) {
        console.error(`${robot.slug}: ${path} not read (${String(e)})`);
        continue;
      }
      const text = decodeRepoText(bytes);
      const language = guideLanguage(text) ?? "en";
      pieces.push(...guidePieces(text, { path, language, translated: false }));
      const translation = robot.translations.find(
        (t) => t.path === path && t.commitSha === robot.sourceRef,
      );
      if (translation) {
        pieces.push(
          ...guidePieces(translation.text, {
            path,
            language: "en",
            translated: true,
          }),
        );
      }
    }
    return pieces;
  }

  const parts = (robot: Row) =>
    partsPieces(
      robot.bomItems,
      (robot.files as { bom?: string } | null)?.bom ?? null,
    );

  const robots: Record<string, unknown> = {};
  for (const slug of SLUGS) {
    const robot = await load({ slug });
    if (!robot) {
      console.error(`${slug}: not published`);
      continue;
    }
    const pieces = [
      facts(robot),
      steps(robot),
      ...parts(robot),
      ...(await guide(robot)),
    ].filter((p): p is Piece => p !== null);
    robots[slug] = {
      name: robot.name,
      sourceRepo: robot.sourceRepo,
      sourceRef: robot.sourceRef,
      guideShown: guideShown(robot),
      pieces,
    };
    console.error(`${slug}: ${pieces.length} pieces`);
  }

  // Question 20: robots whose parts list names an ST3215 or STS3215 servo,
  // with the parts piece holding that line and the robot's facts.
  const lines = await db.bomItem.findMany({
    where: {
      name: { contains: "3215", mode: "insensitive" },
      robot: { status: "PUBLISHED" },
    },
    select: { robotId: true, position: true },
  });
  const across: Array<{ slug: string; name: string; pieces: Piece[] }> = [];
  for (const robotId of [...new Set(lines.map((l) => l.robotId))]) {
    const robot = await load({ id: robotId });
    if (!robot) continue;
    const positions = new Set(
      lines.filter((l) => l.robotId === robotId).map((l) => l.position),
    );
    const kept = parts(robot).filter((p) =>
      p.text
        .split("\n")
        .some((line) => positions.has(Number(line.split(".", 1)[0]))),
    );
    across.push({
      slug: robot.slug,
      name: robot.name,
      pieces: [facts(robot), ...kept],
    });
  }
  console.error(`across robots: ${across.length} with a 3215 line`);

  writeFileSync(
    out,
    JSON.stringify(
      { exportedAt: new Date().toISOString(), robots, across },
      null,
      1,
    ),
  );
  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
