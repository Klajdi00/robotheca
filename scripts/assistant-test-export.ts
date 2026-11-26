// The build assistant's 20-question test (docs/AI_ASSISTANT.md §1.7): the
// documents every model is given, read once from the live data and cut with
// the assistant's own code (src/lib/assistant/pieces.ts). Read only. For
// each test robot: Robotheca's facts, its build steps, its parts list and,
// when the page shows the guide, the guide files at the pinned commit with
// Robotheca's English translations, built by the same code as the stored
// pieces (src/lib/assistant/index-robot.ts). For question 20 ("What can I build?"),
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
  const { decodeRepoText, guideLanguage, MAX_GUIDE_FILE_BYTES } =
    await import("../src/lib/robots/guide");
  const { guideShown } = await import("../src/lib/robots/guide-rights");
  const { guidePaths, ROBOT_FOR_PIECES, robotPieces } =
    await import("../src/lib/assistant/index-robot");
  const { folderOf } = await import("../src/lib/robots/folder-store");
  const reader = octokitReader();

  type Row = NonNullable<Awaited<ReturnType<typeof load>>>;
  function load(where: { slug: string } | { id: string }) {
    return db.robot.findFirst({
      where: { ...where, status: "PUBLISHED" },
      include: ROBOT_FOR_PIECES,
    });
  }

  /** The robot's pieces, as the assistant stores them (index-robot.ts). */
  async function pieces(robot: Row): Promise<Piece[]> {
    const github = parseGitHubRepo(robot.sourceRepo);
    const texts = [];
    // Its folder, when its repository holds several robots (index-robot.ts).
    const folder = await folderOf(db, robot.id);
    for (const path of github ? guidePaths(robot, folder) : []) {
      try {
        const bytes = await reader.file(
          github!.owner,
          github!.repo,
          robot.sourceRef,
          path,
          MAX_GUIDE_FILE_BYTES,
        );
        const text = decodeRepoText(bytes);
        texts.push({ path, text, language: guideLanguage(text) });
      } catch (e) {
        console.error(`${robot.slug}: ${path} not read (${String(e)})`);
      }
    }
    return robotPieces({ ...robot, folder }, texts);
  }

  const robots: Record<string, unknown> = {};
  for (const slug of SLUGS) {
    const robot = await load({ slug });
    if (!robot) {
      console.error(`${slug}: not published`);
      continue;
    }
    const all = await pieces(robot);
    robots[slug] = {
      name: robot.name,
      sourceRepo: robot.sourceRepo,
      sourceRef: robot.sourceRef,
      guideShown: guideShown(robot),
      pieces: all,
    };
    console.error(`${slug}: ${all.length} pieces`);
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
    // Facts and parts only: no guide file is read for these.
    const [facts, ...rest] = robotPieces(
      { ...robot, folder: await folderOf(db, robot.id) },
      [],
    );
    const kept = rest.filter(
      (p) =>
        p.kind === "parts" &&
        p.text
          .split("\n")
          .some((line) => positions.has(Number(line.split(".", 1)[0]))),
    );
    across.push({
      slug: robot.slug,
      name: robot.name,
      pieces: [facts, ...kept],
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
