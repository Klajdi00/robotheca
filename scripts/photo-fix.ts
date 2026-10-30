// Usage: npm run robots:photo-fix -- <decisions.json> [--apply]
// Sets the photo of robots Robotheca added (suggestions) from a reviewed list
// of decisions (docs/photos/): a repository path, or null for no photo. Dry
// run by default: prints what would change. With --apply it writes, for each
// robot, the photo in its card (Robot.files), its robot.yaml (Robot.robotYaml)
// and its published import's draft, so a later re-publish keeps the choice.
// A path must be in the robot's stored file list at its commit, a raster
// image, and at most 5 MB, or 25 MB for an animated GIF shown as a video
// (the publish check's limits, src/lib/robots/photos.ts). Robots a creator or
// the seed added are refused: their photo is a person's choice. Nothing is
// downloaded; the photo still loads from GitHub when a page is shown.

import { readFile } from "node:fs/promises";
import "dotenv/config";
import type { Prisma } from "../src/generated/prisma/client";
import { generateRobotYaml, parseRobotYaml } from "../src/lib/robot-yaml";
import { isPhotoPath, photoTooLarge } from "../src/lib/robots/photos";

interface Decision {
  slug: string;
  photo: string | null;
  why: string;
}
type Files = { images?: string[] } & Record<string, unknown>;
const json = (value: unknown) => value as Prisma.InputJsonValue;

function withPhoto<T extends { files?: Files | null }>(
  owner: T,
  photo: string | null,
): T {
  const files: Files = { ...(owner.files ?? {}) };
  if (photo) files.images = [photo];
  else delete files.images;
  return { ...owner, files };
}

async function main() {
  const file = process.argv[2];
  const apply = process.argv.includes("--apply");
  if (!file || file.startsWith("--")) {
    console.error(
      "Usage: npm run robots:photo-fix -- <decisions.json> [--apply]",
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
      const robot = await prisma.robot.findUnique({
        where: { slug: d.slug },
        select: {
          id: true,
          slug: true,
          status: true,
          addedVia: true,
          localOnly: true,
          files: true,
          robotYaml: true,
          repoTree: true,
          importJobs: {
            where: { status: "PUBLISHED" },
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { id: true, prefill: true },
          },
        },
      });
      const refuse = (why: string) => {
        refused++;
        console.error(`REFUSED  ${d.slug}: ${why}`);
      };
      if (!robot || robot.status !== "PUBLISHED" || robot.localOnly) {
        refuse("not a published robot");
        continue;
      }
      if (robot.addedVia !== "SUGGESTION") {
        refuse("added by its creator or the seed: their photo stands");
        continue;
      }
      if (d.photo) {
        const size = new Map(
          (robot.repoTree as Array<[string, number]> | null) ?? [],
        ).get(d.photo);
        if (size === undefined) {
          refuse(`${d.photo} is not in its file list`);
          continue;
        }
        if (!isPhotoPath(d.photo)) {
          refuse(`${d.photo} is not a raster image`);
          continue;
        }
        if (photoTooLarge(d.photo, size)) {
          refuse(`${d.photo} is too large (5 MB, 25 MB for a GIF)`);
          continue;
        }
      }
      const before = (robot.files as Files | null)?.images?.[0] ?? null;
      if (before === d.photo) {
        console.log(`SAME     ${d.slug}: ${before ?? "(none)"}`);
        continue;
      }
      const parsed = parseRobotYaml(robot.robotYaml);
      if (!parsed.ok) {
        refuse("its stored robot.yaml does not parse");
        continue;
      }
      const robotYaml = generateRobotYaml(withPhoto(parsed.robot, d.photo));
      const files = withPhoto(
        { files: robot.files as Files | null },
        d.photo,
      ).files;
      const job = robot.importJobs[0];
      changed++;
      console.log(
        `${apply ? "CHANGED" : "WOULD   "} ${d.slug}: ${before ?? "(none)"} → ${d.photo ?? "(none)"} (${d.why})`,
      );
      if (!apply) continue;
      await prisma.$transaction([
        prisma.robot.update({
          where: { id: robot.id },
          data: { files: json(files), robotYaml },
        }),
        ...(job?.prefill
          ? [
              prisma.importJob.update({
                where: { id: job.id },
                data: {
                  prefill: json(
                    withPhoto(job.prefill as { files?: Files | null }, d.photo),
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
