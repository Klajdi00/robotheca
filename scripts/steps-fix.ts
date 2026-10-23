// Usage: npm run robots:steps-fix -- <decisions.json> [--apply]
// Sets build step titles of robots Robotheca added (suggestions) from a
// reviewed list of decisions (docs/steps/): the import had cut the AI's
// titles at 80 characters, often mid-sentence (2026-10-23; the import no
// longer does, src/lib/robots/step-title.ts). Each decision gives the slug,
// the step's position, the title as stored now (`old`) and the new one.
// Dry run by default: prints what would change. With --apply it writes, for
// each robot, the title in its steps (BuildStep), its robot.yaml
// (Robot.robotYaml) and its published import's draft, so a later
// re-publish keeps the choice. Refused: robots a creator or the seed added
// (their steps are a person's choice), a step whose title is no longer
// `old`, and a new title over 80 characters.

import { readFile } from "node:fs/promises";
import "dotenv/config";
import type { Prisma } from "../src/generated/prisma/client";
import { generateRobotYaml, parseRobotYaml } from "../src/lib/robot-yaml";
import { MAX_STEP_TITLE } from "../src/lib/robots/step-title";

interface Decision {
  slug: string;
  position: number;
  old: string;
  new: string;
  why: string;
}
type Steps = { build_steps?: Array<{ title: string }> | null };
const json = (value: unknown) => value as Prisma.InputJsonValue;

function withTitle<T extends Steps>(owner: T, position: number, title: string) {
  const steps = [...(owner.build_steps ?? [])];
  if (!steps[position - 1]) return owner;
  steps[position - 1] = { ...steps[position - 1], title };
  return { ...owner, build_steps: steps };
}

async function main() {
  const file = process.argv[2];
  const apply = process.argv.includes("--apply");
  if (!file || file.startsWith("--")) {
    console.error(
      "Usage: npm run robots:steps-fix -- <decisions.json> [--apply]",
    );
    return 2;
  }
  const { changes } = JSON.parse(await readFile(file, "utf8")) as {
    changes: Decision[];
  };
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    let changed = 0;
    let refused = 0;
    for (const d of changes) {
      const refuse = (why: string) => {
        refused++;
        console.error(`REFUSED  ${d.slug} #${d.position}: ${why}`);
      };
      const robot = await prisma.robot.findUnique({
        where: { slug: d.slug },
        select: {
          id: true,
          status: true,
          addedVia: true,
          localOnly: true,
          robotYaml: true,
          buildSteps: {
            where: { position: d.position },
            select: { id: true, title: true },
          },
          importJobs: {
            where: { status: "PUBLISHED" },
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { id: true, prefill: true },
          },
        },
      });
      if (!robot || robot.status !== "PUBLISHED" || robot.localOnly) {
        refuse("not a published robot");
        continue;
      }
      if (robot.addedVia !== "SUGGESTION") {
        refuse("added by its creator or the seed: their steps stand");
        continue;
      }
      const step = robot.buildSteps[0];
      if (!step || step.title !== d.old) {
        refuse(`the stored title is not "${d.old}" any more`);
        continue;
      }
      const title = d.new.replace(/\s+/g, " ").trim();
      if (!title || title.length > MAX_STEP_TITLE) {
        refuse(`the new title is empty or over ${MAX_STEP_TITLE} characters`);
        continue;
      }
      if (title === step.title) {
        console.log(`SAME     ${d.slug} #${d.position}`);
        continue;
      }
      const parsed = parseRobotYaml(robot.robotYaml);
      if (
        !parsed.ok ||
        parsed.robot.build_steps?.[d.position - 1]?.title !== d.old
      ) {
        refuse("its stored robot.yaml does not hold that step");
        continue;
      }
      const robotYaml = generateRobotYaml(
        withTitle(parsed.robot, d.position, title),
      );
      const job = robot.importJobs[0];
      changed++;
      console.log(
        `${apply ? "CHANGED" : "WOULD   "} ${d.slug} #${d.position}: "${d.old}" → "${title}"`,
      );
      if (!apply) continue;
      await prisma.$transaction([
        prisma.buildStep.update({ where: { id: step.id }, data: { title } }),
        prisma.robot.update({ where: { id: robot.id }, data: { robotYaml } }),
        ...(job?.prefill
          ? [
              prisma.importJob.update({
                where: { id: job.id },
                data: {
                  prefill: json(
                    withTitle(job.prefill as Steps, d.position, title),
                  ),
                },
              }),
            ]
          : []),
      ]);
    }
    console.log(
      `${changed} ${apply ? "changed" : "to change"}, ${refused} refused, ${changes.length - changed - refused} already right.` +
        (apply ? "" : " Dry run: nothing written (add --apply)."),
    );
    return refused > 0 ? 1 : 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
