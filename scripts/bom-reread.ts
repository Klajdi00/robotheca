// Usage: npm run robots:bom-reread -- --all | <slug> [<slug> …] [--apply]
// Reads the parts lists of robots Robotheca added again with the current
// parts reader (2026-10-21: a header naming two currencies, a second price
// or shop column, "short name" / "total # req" headers, a README inside a
// parts_list folder): every candidate file at the robot's pinned commit,
// and keeps the one that scores the most parts points. Dry run by default:
// prints each robot's parts points and score, before and after. With
// --apply it replaces the robot's parts lines with the better reading, as
// a publish does, and records the file in its card, its robot.yaml and its
// published import's draft, then scores it again. Robots their creator or
// the seed added are left alone (their parts list is a person's choice),
// and so are robots with shop links set on parts lines (part_links).

import "dotenv/config";
import type { Prisma } from "../src/generated/prisma/client";
import {
  bomFormatOf,
  type BomLine,
  decodeBomBytes,
  MAX_BOM_BYTES,
  parseBom,
} from "../src/lib/bom";
import { classifyTree } from "../src/lib/import/classify";
import { generateRobotYaml, parseRobotYaml } from "../src/lib/robot-yaml";

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/;
/** A README inside a parts folder: the JPL Open Source Rover's tables. */
const FOLDER_README =
  /(^|\/)(bom|bill[_ -]?of[_ -]?materials|parts[_ -]?list|parts|components)\/README\.md$/i;
const MAX_TRIES = 8;

type Files = { bom?: string } & Record<string, unknown>;
const json = (value: unknown) => value as Prisma.InputJsonValue;

interface Counts {
  lines: number;
  priced: number;
  linked: number;
}

/** The parts points of the buildability score (src/lib/score). */
function partsPoints(c: Counts): number {
  if (c.lines === 0) return 0;
  return (
    5 +
    Math.round((10 * c.priced) / c.lines) +
    Math.round((5 * c.linked) / c.lines)
  );
}

function countLines(
  lines: Array<{
    quantity?: number | null;
    unitPrice?: number | null;
    totalPrice?: number | null;
    supplierUrl?: string | null;
    euSupplierUrl?: string | null;
  }>,
): Counts {
  return {
    lines: lines.length,
    priced: lines.filter(
      (l) =>
        l.quantity != null && (l.unitPrice != null || l.totalPrice != null),
    ).length,
    linked: lines.filter((l) => l.supplierUrl || l.euSupplierUrl).length,
  };
}

function withBom<T extends { files?: Files | null }>(owner: T, path: string) {
  return { ...owner, files: { ...(owner.files ?? {}), bom: path } };
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const rest = args.filter((a) => !a.startsWith("--"));
  const all = args.includes("--all");
  if (!all && rest.length === 0) {
    console.error(
      "Usage: npm run robots:bom-reread -- --all | <slug> [<slug> …] [--apply]",
    );
    return 2;
  }
  const { prisma } = await import("../src/lib/prisma-client");
  const { githubReader } = await import("../src/lib/github");
  const { publicRobots } = await import("../src/lib/robots/visibility");
  const { refreshBuildability } = await import("../src/lib/score/store");
  const reader = githubReader();
  try {
    const robots = await prisma.robot.findMany({
      where: publicRobots({
        addedVia: "SUGGESTION",
        ...(all ? {} : { slug: { in: rest } }),
      }),
      select: {
        id: true,
        slug: true,
        sourceRepo: true,
        sourceRef: true,
        repoTree: true,
        files: true,
        robotYaml: true,
        partLinks: true,
        robothecaPartLinks: true,
        buildability: true,
        bomItems: {
          select: {
            quantity: true,
            unitPrice: true,
            totalPrice: true,
            supplierUrl: true,
            euSupplierUrl: true,
          },
        },
        importJobs: {
          where: { status: "PUBLISHED" },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true, prefill: true },
        },
      },
      orderBy: { slug: "asc" },
    });
    let better = 0;
    for (const robot of robots) {
      const match = GITHUB_REPO.exec(robot.sourceRepo);
      if (!match) continue;
      if (robot.partLinks || robot.robothecaPartLinks) {
        console.log(`SKIP     ${robot.slug}: shop links set on parts lines`);
        continue;
      }
      const tree = new Map(
        (robot.repoTree as Array<[string, number]> | null) ?? [],
      );
      const current = (robot.files as Files | null)?.bom ?? null;
      const candidates = [
        ...(current ? [current] : []),
        ...classifyTree(tree).bomCandidates,
        ...[...tree.keys()].filter((p) => FOLDER_README.test(p)),
      ]
        .filter((p, i, list) => list.indexOf(p) === i && tree.has(p))
        .filter((p) => bomFormatOf(p) && (tree.get(p) ?? 0) <= MAX_BOM_BYTES)
        .slice(0, MAX_TRIES);
      let best: { path: string; lines: BomLine[]; counts: Counts } | null =
        null;
      for (const path of candidates) {
        try {
          const bytes = await reader.file(
            match[1],
            match[2],
            robot.sourceRef,
            path,
            MAX_BOM_BYTES,
          );
          const result = parseBom(decodeBomBytes(bytes), bomFormatOf(path)!);
          if (!result.ok || result.lines.length === 0) continue;
          const counts = countLines(result.lines);
          if (
            !best ||
            partsPoints(counts) > partsPoints(best.counts) ||
            (partsPoints(counts) === partsPoints(best.counts) &&
              counts.lines > best.counts.lines)
          ) {
            best = { path, lines: result.lines, counts };
          }
        } catch {
          // A file that cannot be read is skipped.
        }
      }
      const now = countLines(robot.bomItems);
      if (!best || partsPoints(best.counts) <= partsPoints(now)) continue;
      better++;
      const score = robot.buildability as {
        total: number;
        components: Array<{ key: string; points: number }>;
      } | null;
      const partsNow =
        score?.components.find((c) => c.key === "parts")?.points ?? 0;
      const gain = partsPoints(best.counts) - partsNow;
      const total = score ? score.total + Math.max(0, gain) : null;
      console.log(
        `${apply ? "CHANGED" : "WOULD   "} ${robot.slug}: ${current ?? "(none)"} ${now.lines}/${now.priced}/${now.linked} → ${best.path} ${best.counts.lines}/${best.counts.priced}/${best.counts.linked} (lines/priced/linked); parts ${partsNow} → ${partsPoints(best.counts)}; score ${score?.total ?? "-"} → ${total ?? "-"}${total !== null && total >= 80 && (score?.total ?? 0) < 80 ? " READY" : ""}`,
      );
      if (!apply) continue;
      const parsed = parseRobotYaml(robot.robotYaml);
      if (!parsed.ok) {
        console.error(
          `  ${robot.slug}: its robot.yaml does not parse: skipped`,
        );
        continue;
      }
      const job = robot.importJobs[0];
      await prisma.$transaction([
        prisma.bomItem.deleteMany({ where: { robotId: robot.id } }),
        prisma.bomItem.createMany({
          data: best.lines.map((l) => ({
            robotId: robot.id,
            position: l.position,
            name: l.name,
            category: l.category,
            quantity: l.quantity ?? null,
            unit: l.unit ?? null,
            unitPrice: l.unitPrice ?? null,
            totalPrice: l.totalPrice ?? null,
            currency: l.currency ?? null,
            supplier: l.supplier ?? null,
            supplierUrl: l.supplierUrl ?? null,
            euSupplierUrl: l.euSupplierUrl ?? null,
            partFile: l.partFile ?? null,
          })),
        }),
        prisma.robot.update({
          where: { id: robot.id },
          data: {
            files: json(
              withBom({ files: robot.files as Files | null }, best.path).files,
            ),
            robotYaml: generateRobotYaml(withBom(parsed.robot, best.path)),
          },
        }),
        ...(job?.prefill
          ? [
              prisma.importJob.update({
                where: { id: job.id },
                data: {
                  prefill: json(
                    withBom(job.prefill as { files?: Files | null }, best.path),
                  ),
                },
              }),
            ]
          : []),
      ]);
      await refreshBuildability(prisma, robot.id);
    }
    console.log(
      `${robots.length} robots read: ${better} would get a better parts list.${apply ? " Applied." : " Dry run: nothing written (add --apply)."}`,
    );
    return 0;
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
