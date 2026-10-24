// Usage: npx tsx scripts/photo-report.ts [--all]
// READ ONLY (2026-10-14): what the photo choice of 2026-10-14
// (src/lib/import/classify.ts rankPhotos, src/lib/robots/photos.ts
// notAPhoto) would pick for each published robot, next to the photo stored
// today. Nothing is written and nothing is downloaded: the candidates come
// from Robot.repoTree, the README's pictures from the import job's analysis.
// --all also lists the robots whose photo would not change.

import "dotenv/config";
import { photoPoints, rankPhotos } from "../src/lib/import/classify";
import { isPhotoPath, notAPhoto } from "../src/lib/robots/photos";

type Tree = Array<[string, number]>;

// The tree ranking used until 2026-10-14, frozen here only to tell which
// pictures of an import's list came from its README: the list was the
// README's pictures, then this ranking's (src/lib/import/analyse.ts).
const OLD_NOT_A_PHOTO =
  /(logo|icon|badge|banner|favicon|screenshot|diagram|schematic|wiring|qr)/i;
const OLD_PHOTO_DIR =
  /(^|\/)(media|images?|img|photos?|pictures?|docs?|assets)\//i;
const SKIP =
  /(^|\/)(node_modules|\.git|\.github|vendor|third[_-]?party|external)\//i;
const depth = (p: string) => p.split("/").length;

function oldTreeRanking(tree: Tree): string[] {
  const score = (p: string) =>
    (depth(p) <= 1 ? 2 : 0) + (OLD_PHOTO_DIR.test(p) ? 1 : 0);
  return tree
    .filter(
      ([p, s]) =>
        !SKIP.test(p) &&
        isPhotoPath(p) &&
        s >= 20 * 1024 &&
        s <= 5 * 1024 * 1024 &&
        !OLD_NOT_A_PHOTO.test(p),
    )
    .sort(([a, sa], [b, sb]) => score(b) - score(a) || sb - sa)
    .slice(0, 8)
    .map(([p]) => p);
}

/**
 * The README's pictures, from an import's list: the longest start of the
 * list (at most the README's picture count) after which the list goes on
 * as the old tree ranking did. `sure` is false when that start is shorter
 * than the README's count (pictures attached on GitHub count there too).
 */
function readmeShown(
  detected: string[],
  tree: Tree,
  pictures: number | undefined,
): { shown: string[]; sure: boolean } {
  const old = oldTreeRanking(tree);
  const fits: number[] = [];
  for (let k = 0; k <= detected.length; k++) {
    const start = detected.slice(0, k);
    const rest = old.filter((p) => !start.includes(p)).slice(0, 8 - k);
    if (JSON.stringify(rest) === JSON.stringify(detected.slice(k)))
      fits.push(k);
  }
  const max = Math.min(pictures ?? detected.length, detected.length);
  const k = fits.filter((n) => n <= max).pop() ?? 0;
  return {
    shown: detected.slice(0, k),
    sure: pictures !== undefined && k === max,
  };
}

async function main() {
  const all = process.argv.includes("--all");
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const robots = await prisma.robot.findMany({
      // Listings outside GitHub show no photo (docs/HOSTED_ELSEWHERE.md).
      where: { status: "PUBLISHED", sourcePlatform: "GITHUB" },
      select: {
        slug: true,
        name: true,
        addedVia: true,
        localOnly: true,
        files: true,
        repoTree: true,
        sourceRepo: true,
        sourceRef: true,
        commercialUse: true,
        previewOptOut: true,
        readmeFacts: true,
        importJobs: {
          orderBy: { createdAt: "desc" },
          select: { detectedFiles: true, commitSha: true },
        },
      },
      orderBy: { slug: "asc" },
    });

    const counts = {
      robots: 0,
      kept: 0,
      creatorOrSeed: 0,
      noTree: 0,
      changed: 0,
      lost: 0,
      gained: 0,
      hiddenNow: 0,
    };
    const lines: string[] = [];
    for (const r of robots) {
      if (r.localOnly) continue;
      counts.robots++;
      const stored =
        (r.files as { images?: string[] } | null)?.images?.[0] ?? null;
      const shownToday = r.commercialUse === "YES" && !r.previewOptOut;
      const tag = `${r.slug} [${r.addedVia}${shownToday ? ", shown" : ", withheld"}]`;

      // A creator's or a seed's photo is a person's choice: never re-picked.
      if (r.addedVia !== "SUGGESTION") {
        counts.creatorOrSeed++;
        if (all) lines.push(`KEPT     ${tag}  ${stored ?? "(none)"} (chosen)`);
        continue;
      }
      const tree = (r.repoTree as Tree | null) ?? null;
      if (!tree) {
        counts.noTree++;
        lines.push(`NO TREE  ${tag}  ${stored ?? "(none)"}`);
        continue;
      }
      const job = r.importJobs.find((j) => j.detectedFiles);
      const detected =
        (job?.detectedFiles as { found?: { images?: string[] } } | null)?.found
          ?.images ?? [];
      const pictures = (r.readmeFacts as { readme?: { pictures?: number } })
        ?.readme?.pictures;
      const { shown, sure } = readmeShown(detected, tree, pictures);
      const repoName = r.sourceRepo.split("/").pop() ?? "";
      const options = { shown, names: [repoName, r.name] };
      const next = rankPhotos(tree, options)[0] ?? null;

      const flags: string[] = [];
      if (stored && detected[0] && stored !== detected[0])
        flags.push("chosen by hand? (not the import's pick)");
      if (job?.commitSha && job.commitSha !== r.sourceRef)
        flags.push("import at another commit");
      if (!sure && pictures) flags.push("README pictures guessed");
      // Weak: neither the README nor the name says it is a photo (folder,
      // format and depth alone give at most 3 points).
      const points = next ? photoPoints(next, options) : null;
      if (next && points !== null && !shown.includes(next) && points <= 3)
        flags.push(`weak (${points} pts)`);
      if (stored && notAPhoto(stored)) {
        counts.hiddenNow++;
        flags.push("hidden now by notAPhoto");
      }
      const note = flags.length ? `  !! ${flags.join("; ")}` : "";

      if (stored === next) {
        counts.kept++;
        if (all || flags.length)
          lines.push(`SAME     ${tag}  ${stored ?? "(none)"}${note}`);
      } else if (!next) {
        counts.lost++;
        lines.push(`LOST     ${tag}  ${stored} → (none)${note}`);
      } else if (!stored) {
        counts.gained++;
        lines.push(`GAINED   ${tag}  (none) → ${next}${note}`);
      } else {
        counts.changed++;
        lines.push(`CHANGED  ${tag}  ${stored} → ${next}${note}`);
      }
    }
    console.log(lines.join("\n"));
    console.log("\n", counts);
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
