// Usage: npm run robots:folder -- <slug> <folder>            (reads only)
//        npm run robots:folder -- <slug> <folder> --write    (after a backup)
// Several robots in one repository (track A, robotheca.yaml 1.1): gives a
// folder to a robot that is the whole repository today, so a second robot
// of its repository can be added from another folder (the reBot B601-DM
// page, before the RS arm). **Read-only unless --write**: it says whether
// the folder can be given, how many of the robot's files are in it, and
// which lines of the code name its repository.
//
// What changes with the folder (src/lib/robots/folder.ts, listKey): the
// lists kept by hand match this robot by its repository **and** its
// folder, so every entry written for the repository stops applying to it
// until it is rewritten as "<repository>#<folder without its end slash>".
// The script lists those lines; rewrite them in the same deploy.
//
// Then read the robot again (npm run robots:reread -- <slug> --publish):
// its files, parts list, licence and guide become its folder's. Until
// then its page still shows the whole repository's files.
//
// A robot that comes from a seed file (seed/*.robot.yaml) also needs
// "folder" in its entry of seed/seed-options.json, in the same deploy: the
// seed then reads and saves it in its folder too.
//
// The lead runs it on the live data with the owner's go, after a backup.

import "dotenv/config";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

/** Every source file under a folder of this checkout. */
function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === "generated" ? [] : sourceFiles(path);
    }
    return /\.(ts|tsx|ya?ml|json)$/.test(entry.name) ? [path] : [];
  });
}

/** The lines of the code and the seeds that name a repository. */
function linesNaming(repository: string): string[] {
  const needle = repository.toLowerCase();
  const root = process.cwd();
  return ["src", "seed"].flatMap((top) =>
    sourceFiles(join(root, top)).flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, i) =>
          line.toLowerCase().includes(needle)
            ? [`${relative(root, file)}:${i + 1}: ${line.trim()}`]
            : [],
        ),
    ),
  );
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const [slug, asked] = args.filter((a) => !a.startsWith("--"));
  if (!slug || !asked) {
    console.error("Usage: npm run robots:folder -- <slug> <folder> [--write]");
    return 2;
  }
  const { prisma } = await import("../src/lib/prisma-client");
  const { listKey, planFolder } = await import("../src/lib/robots/folder");
  const { folderOf, robotsInRepo, setFolder } =
    await import("../src/lib/robots/folder-store");
  const { folderRefused } = await import("../src/lib/import/publish");
  try {
    const robot = await prisma.robot.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        name: true,
        sourceRepo: true,
        sourcePlatform: true,
        ownerId: true,
        addedVia: true,
        repoTree: true,
      },
    });
    if (!robot) {
      console.error(`No robot "${slug}".`);
      return 1;
    }
    const current = await folderOf(prisma, robot.id);
    const others = (await robotsInRepo(prisma, robot.sourceRepo)).filter(
      (r) => r.id !== robot.id,
    );
    const paths = (
      (robot.repoTree as Array<[string, number]> | null) ?? []
    ).map(([path]) => path);
    const plan = planFolder({ asked, current, others, paths });
    const problems = [...plan.problems];
    if (robot.sourcePlatform !== "GITHUB") {
      problems.push(
        "Its files are not on GitHub: a folder means nothing there.",
      );
    }
    // A creator's robot is theirs: they state their folder (source.path).
    if (robot.ownerId !== null) {
      problems.push(
        "Its creator manages this page: the folder is theirs to state.",
      );
    }
    const refused = plan.folder
      ? folderRefused(robot.sourceRepo, plan.folder)
      : null;
    if (refused) problems.push(refused);

    console.log(`${robot.name} (${robot.slug}), ${robot.sourceRepo}`);
    console.log(`Folder today: ${current ?? "none (the whole repository)"}`);
    console.log(
      `Other robots of this repository: ${
        others.length === 0
          ? "none"
          : others
              .map((r) => `${r.slug} (${r.folder ?? "the whole repository"})`)
              .join(", ")
      }`,
    );
    if (plan.folder) {
      console.log(
        `Folder asked: ${plan.folder} — ${plan.filesInFolder} of the ${plan.files} files kept with the robot are in it.`,
      );
    }
    if (problems.length > 0) {
      console.log("\nNot possible:");
      for (const p of problems) console.log(`  - ${p}`);
      return 1;
    }
    const folder = plan.folder!;
    const key = listKey({ sourceRepo: robot.sourceRepo, folder });
    const named = linesNaming(robot.sourceRepo);
    console.log(
      `\nLines of src/ and seed/ that name this repository (${named.length}). An entry of a list kept by hand that is meant for this robot must become\n  ${key}\nin the same deploy, or it stops applying:`,
    );
    for (const line of named) console.log(`  ${line}`);
    if (robot.addedVia === "SEED") {
      console.log(
        `\nThis robot comes from a seed file: add "folder": "${folder}" to its entry in seed/seed-options.json in the same deploy.`,
      );
    }
    if (!write) {
      console.log("\nNothing written (add --write, after a backup).");
      return 0;
    }
    await setFolder(prisma, robot, folder);
    console.log(
      `\nWritten: ${robot.slug} is now in ${folder}. Read it again: npm run robots:reread -- ${robot.slug} --publish`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then((code) => process.exit(code))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
