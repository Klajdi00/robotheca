// The 3D viewer's joints (track C, docs/VIEWER_PLAN.md step 2): URDF
// robots' stored previews made by an older converter are converted again
// once by the worker ("robot.urdf-preview"), at the same pinned commit, so
// they carry each joint's axis and limits.
// Usage:
//   npm run models:rebuild -- --dry           list the robots, queue nothing
//   npm run models:rebuild -- --all           queue every one of them
//   npm run models:rebuild -- <slug>...       queue these robots
// The worker must be running (on the server: `docker compose exec worker
// npm run models:rebuild -- …`). Each job reads the robot's URDF and meshes
// from GitHub again, at its commit.

import "dotenv/config";

const USAGE = "Usage: npm run models:rebuild -- --dry | --all | <slug>...";

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith("--")));
  const slugs = args.filter((a) => !a.startsWith("--"));
  if (
    [...flags].some((f) => !["--all", "--dry"].includes(f)) ||
    (flags.size === 0 && slugs.length === 0) ||
    (flags.has("--all") && slugs.length > 0)
  ) {
    console.error(USAGE);
    return 2;
  }
  const { prisma } = await import("../src/lib/prisma-client");
  const { enqueue } = await import("../src/lib/jobs/queue");
  const { CONVERTER_VERSION } = await import("../src/lib/model/preview");
  try {
    const robots = await prisma.robot.findMany({
      where: {
        ...(slugs.length > 0
          ? { slug: { in: slugs } }
          : { status: "PUBLISHED" as const }),
        sourcePlatform: "GITHUB",
        model: {
          kind: "URDF",
          previewBytes: { not: null },
          OR: [
            { converterVersion: null },
            { converterVersion: { not: CONVERTER_VERSION } },
          ],
        },
      },
      select: {
        id: true,
        slug: true,
        model: { select: { converterVersion: true, previewBytes: true } },
      },
      orderBy: { slug: "asc" },
    });
    const missing = slugs.filter((s) => !robots.some((r) => r.slug === s));
    if (missing.length) {
      console.error(
        `No URDF robot with an older preview and the slug: ${missing.join(", ")}`,
      );
      return 1;
    }
    for (const robot of robots) {
      console.log(
        `${robot.slug}: converter ${robot.model?.converterVersion ?? "?"}, ${Math.round((robot.model?.previewBytes ?? 0) / 1024)} KB`,
      );
    }
    if (flags.has("--dry")) {
      console.log(
        `${robots.length} robot(s) would be converted again (converter ${CONVERTER_VERSION}); nothing queued.`,
      );
      return 0;
    }
    for (const robot of robots) {
      await enqueue(prisma, "robot.urdf-preview", { robotId: robot.id });
    }
    console.log(
      `${robots.length} robot(s) queued for the worker (converter ${CONVERTER_VERSION}).`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
