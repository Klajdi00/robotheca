// Usage: npm run robots:guide-steps -- [<slug> …] [--apply]
// Build steps from a guide file for robots Robotheca added (suggestions)
// whose README lists none (item 17, decision 6, the owner, 2026-10-30):
// the guide's "Step N" headings, or the assembly guides a docs index lists
// in order (src/lib/robots/guide-steps.ts), read at the pinned commit.
// Dry run by default: prints the steps each robot would get. With --apply
// it writes them as a publish does (BuildStep, robot.yaml, the published
// import's draft, so a re-publish keeps them) and scores the robot again.
// Robots their creator or the seed added are left alone.

import "dotenv/config";
import type { Prisma } from "../src/generated/prisma/client";
import { generateRobotYaml, parseRobotYaml } from "../src/lib/robot-yaml";
import {
  GUIDE_INDEX,
  GUIDE_NAME,
  type GuideStep,
  indexSteps,
  stepHeadings,
} from "../src/lib/robots/guide-steps";

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/;
// Copies of other projects, and guides the creator archived (Project
// Quiver's docs/Archive/: one old sub-assembly, the dry run of 2026-10-30).
const VENDORED =
  /(^|\/)(node_modules|third[_-]?party|vendor|external|archived?|old|deprecated|legacy|obsolete)\//i;
const MAX_GUIDE_BYTES = 512 * 1024;
const MAX_TRIES = 6;
const json = (value: unknown) => value as Prisma.InputJsonValue;

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const slugs = args.filter((a) => !a.startsWith("--"));
  const { prisma } = await import("../src/lib/prisma-client");
  const { githubReader } = await import("../src/lib/github");
  const { refreshBuildability } = await import("../src/lib/score/store");
  const reader = githubReader();
  try {
    const robots = await prisma.robot.findMany({
      where: {
        status: "PUBLISHED",
        localOnly: false,
        addedVia: "SUGGESTION",
        sourcePlatform: "GITHUB",
        buildSteps: { none: {} },
        ...(slugs.length ? { slug: { in: slugs } } : {}),
      },
      select: {
        id: true,
        slug: true,
        sourceRepo: true,
        sourceRef: true,
        repoTree: true,
        robotYaml: true,
        importJobs: {
          where: { status: "PUBLISHED" },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true, prefill: true },
        },
      },
      orderBy: { slug: "asc" },
    });
    let found = 0;
    for (const robot of robots) {
      const match = GITHUB_REPO.exec(robot.sourceRepo);
      if (!match) continue;
      const tree = new Map(
        (robot.repoTree as Array<[string, number]> | null) ?? [],
      );
      const paths = new Set(tree.keys());
      const candidates = [...tree.keys()]
        .filter(
          (p) =>
            !VENDORED.test(p) &&
            (GUIDE_NAME.test(p) || GUIDE_INDEX.test(p)) &&
            (tree.get(p) ?? 0) <= MAX_GUIDE_BYTES,
        )
        // An index first (its list covers every guide: one guide's own steps
        // would be part of the build only), then guides; nearest the top.
        .sort(
          (a, b) =>
            Number(GUIDE_INDEX.test(b)) - Number(GUIDE_INDEX.test(a)) ||
            a.split("/").length - b.split("/").length ||
            a.localeCompare(b),
        )
        .slice(0, MAX_TRIES);
      let steps: GuideStep[] = [];
      for (const path of candidates) {
        try {
          const bytes = await reader.file(
            match[1],
            match[2],
            robot.sourceRef,
            path,
            MAX_GUIDE_BYTES,
          );
          const text = new TextDecoder().decode(bytes);
          steps = GUIDE_INDEX.test(path)
            ? indexSteps(text, path, paths)
            : stepHeadings(text, path);
        } catch (error) {
          console.log(`ERROR    ${robot.slug}: ${path}: ${String(error)}`);
          continue;
        }
        if (steps.length) break;
      }
      if (!steps.length) continue;
      found++;
      console.log(
        `${apply ? "CHANGED" : "WOULD   "} ${robot.slug}: ${steps.length} steps from ${[...new Set(steps.map((s) => s.doc))].join(", ")}`,
      );
      for (const [i, s] of steps.entries()) {
        console.log(`           ${i + 1}. ${s.title} (${s.doc})`);
      }
      if (!apply) continue;
      const parsed = parseRobotYaml(robot.robotYaml);
      if (!parsed.ok) {
        console.log(
          `REFUSED  ${robot.slug}: its stored robot.yaml does not parse`,
        );
        continue;
      }
      const buildSteps = steps.map((s) => ({ title: s.title, doc: s.doc }));
      const job = robot.importJobs[0];
      await prisma.$transaction([
        prisma.buildStep.createMany({
          data: steps.map((s, i) => ({
            robotId: robot.id,
            position: i + 1,
            title: s.title,
            docPath: s.doc,
          })),
        }),
        prisma.robot.update({
          where: { id: robot.id },
          data: {
            robotYaml: generateRobotYaml({
              ...parsed.robot,
              build_steps: buildSteps,
            }),
          },
        }),
        ...(job?.prefill
          ? [
              prisma.importJob.update({
                where: { id: job.id },
                data: {
                  prefill: json({
                    ...(job.prefill as object),
                    build_steps: buildSteps,
                  }),
                },
              }),
            ]
          : []),
      ]);
      await refreshBuildability(prisma, robot.id);
    }
    console.log(
      `${found} of ${robots.length} robots without steps ${apply ? "got" : "would get"} steps from a guide.` +
        (apply ? "" : " Dry run: nothing written (add --apply)."),
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
