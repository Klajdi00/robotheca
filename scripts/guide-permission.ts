// A creator allowed Robotheca to show their robot's full guide, translated,
// although the license does not (docs/PLAN.md Phase 7). Recorded in the
// database only; the worker then translates the guide.
// Usage:
//   npm run guide:permission -- <slug> --by <github-login> --note "<where they said so>"
//   npm run guide:permission -- <slug> --remove

import "dotenv/config";
import { parseArgs } from "node:util";
import { Prisma } from "../src/generated/prisma/client";
import type { GuidePermission } from "../src/lib/robots/guide-rights";

const USAGE =
  'Usage: npm run guide:permission -- <slug> --by <github-login> --note "<where>" | <slug> --remove';

async function main() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: {
        by: { type: "string" },
        note: { type: "string" },
        remove: { type: "boolean" },
      },
    });
  } catch {
    console.error(USAGE);
    return 2;
  }
  const { values, positionals } = parsed;
  const [slug] = positionals;
  const by = values.by?.trim().replace(/^@/, "");
  const note = values.note?.trim();
  if (positionals.length !== 1 || (values.remove ? by || note : !by || !note)) {
    console.error(USAGE);
    return 2;
  }
  const { prisma } = await import("../src/lib/prisma-client");
  const { enqueue } = await import("../src/lib/jobs/queue");
  try {
    const robot = await prisma.robot.findUnique({ where: { slug } });
    if (!robot) {
      console.error(`No robot with the slug "${slug}".`);
      return 1;
    }
    const permission: GuidePermission | null = values.remove
      ? null
      : { by: by!, at: new Date().toISOString().slice(0, 10), note: note! };
    await prisma.robot.update({
      where: { id: robot.id },
      data: {
        guidePermission: permission
          ? (permission as unknown as Prisma.InputJsonValue)
          : Prisma.DbNull,
      },
    });
    await enqueue(prisma, "robot.describe", { robotId: robot.id, force: true });
    console.log(
      permission
        ? `${robot.name}: permission from @${permission.by} recorded; the worker will translate the guide.`
        : `${robot.name}: permission removed; the worker will remove the translations the license does not allow.`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
