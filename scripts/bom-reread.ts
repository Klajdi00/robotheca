// Usage: npm run robots:bom-reread -- --all | <slug> [<slug> …] [--changed] [--apply]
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
// With --changed (2026-10-21, after the missions: sections, packs, prices
// per line, quantities the prices contradict), a robot whose current
// file now reads differently gets the new reading too, even when its
// parts points stay the same; each line shows the cost before and after.

import "dotenv/config";
import { Prisma } from "../src/generated/prisma/client";
import {
  bomFormatOf,
  type BomLine,
  decodeBomBytes,
  MAX_BOM_BYTES,
  parseBom,
  proseTotal,
  type StatedTotal,
} from "../src/lib/bom";
import { classifyTree } from "../src/lib/import/classify";
import { generateRobotYaml, parseRobotYaml } from "../src/lib/robot-yaml";
import {
  type CostLine,
  displayedCost,
  type StatedCost,
} from "../src/lib/robots/cost";
import { folderOf } from "../src/lib/robots/folder-store";
import { guideFiles } from "../src/lib/robots/guide";
import type { TreeEntry } from "../src/lib/robots/repo-files";
import { formatMoney } from "../src/lib/money/format";

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/;
/** A README inside a parts folder: the JPL Open Source Rover's tables. */
const FOLDER_README =
  /(^|\/)(bom|bills?[_ -]?of[_ -]?materials?|parts[_ -]?list|parts|components|hardware|design)\/README\.md$/i;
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
    // A price without a count is one priced lot (decision 5, 2026-10-30).
    priced: lines.filter((l) => l.unitPrice != null || l.totalPrice != null)
      .length,
    linked: lines.filter((l) => l.supplierUrl || l.euSupplierUrl).length,
  };
}

/** The fields a new reading can change, line by line. */
const FIELDS = [
  "name",
  "quantity",
  "unitPrice",
  "totalPrice",
  "currency",
  "section",
  "group",
  "choice",
] as const;

function differs(
  stored: Array<Partial<Record<(typeof FIELDS)[number], unknown>>>,
  read: BomLine[],
): boolean {
  if (stored.length !== read.length) return true;
  return read.some((line, i) =>
    FIELDS.some((f) => (stored[i][f] ?? null) !== (line[f] ?? null)),
  );
}

function costText(
  readme: { amount: number; currency: string } | null,
  lines: CostLine[],
  stated: StatedCost | null,
): string {
  const cost = displayedCost(readme, lines, stated);
  if (!cost) return "no cost";
  const range = cost.under
    ? "under "
    : cost.min !== undefined
      ? `${formatMoney(cost.min, cost.currency)}–`
      : "";
  return `${cost.partial ? "from " : ""}${range}${formatMoney(cost.amount, cost.currency)} (${cost.source})`;
}

/**
 * Field by field: PostgreSQL stores JSON with its keys in another order, so
 * comparing JSON text listed 25 unchanged costs as changes (2026-10-21).
 */
function sameStated(a: StatedCost | null, b: StatedCost | null): boolean {
  if (!a || !b) return a === b;
  return (
    a.min === b.min &&
    a.max === b.max &&
    a.currency === b.currency &&
    a.path === b.path &&
    Boolean(a.under) === Boolean(b.under)
  );
}

function statedText(s: StatedCost): string {
  const high = formatMoney(s.max, s.currency);
  if (s.under) return `under ${high} (${s.path})`;
  return `${s.min < s.max ? `${formatMoney(s.min, s.currency)}–` : ""}${high} (${s.path})`;
}

const asCostLine = (l: BomLine): CostLine => ({
  quantity: l.quantity ?? null,
  unitPrice: l.unitPrice ?? null,
  totalPrice: l.totalPrice ?? null,
  currency: l.currency ?? null,
  group: l.group ?? null,
  section: l.section ?? null,
  choice: l.choice ?? null,
});

function withBom<T extends { files?: Files | null }>(owner: T, path: string) {
  return { ...owner, files: { ...(owner.files ?? {}), bom: path } };
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const changed = args.includes("--changed");
  const rest = args.filter((a) => !a.startsWith("--"));
  const all = args.includes("--all");
  if (!all && rest.length === 0) {
    console.error(
      "Usage: npm run robots:bom-reread -- --all | <slug> [<slug> …] [--changed] [--apply]",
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
        estimatedCost: true,
        estimatedCostCurrency: true,
        statedCost: true,
        bomItems: {
          orderBy: { position: "asc" },
          select: {
            name: true,
            currency: true,
            section: true,
            group: true,
            choice: true,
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
      type Reading = {
        path: string;
        lines: BomLine[];
        counts: Counts;
        stated?: StatedTotal;
      };
      let best: Reading | null = null;
      // The current file's new reading (--changed).
      let again: Reading | null = null;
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
          const reading: Reading = {
            path,
            lines: result.lines,
            counts: countLines(result.lines),
            ...(result.statedTotal && { stated: result.statedTotal }),
          };
          if (path === current) again = reading;
          if (
            !best ||
            partsPoints(reading.counts) > partsPoints(best.counts) ||
            (partsPoints(reading.counts) === partsPoints(best.counts) &&
              reading.counts.lines > best.counts.lines)
          ) {
            best = reading;
          }
        } catch {
          // A file that cannot be read is skipped.
        }
      }
      const now = countLines(robot.bomItems);
      // A better file, or (--changed) the same file read differently.
      let chosen: Reading | null =
        best && partsPoints(best.counts) > partsPoints(now) ? best : null;
      if (!chosen && changed && again && differs(robot.bomItems, again.lines)) {
        chosen = again;
      }

      // --changed: the creator's cost in prose (Robot.statedCost), the
      // README's range or total first, else the parts list's stated total.
      // undefined: the README could not be read, so it stays as it is.
      let stated: StatedCost | null | undefined;
      if (changed) {
        // Its own folder's README, when its repository holds several robots.
        const readmePath = guideFiles(
          [...tree] as TreeEntry[],
          await folderOf(prisma, robot.id),
        ).readme;
        let fromReadme: StatedCost | null | undefined = null;
        if (readmePath) {
          try {
            const text = decodeBomBytes(
              await reader.file(
                match[1],
                match[2],
                robot.sourceRef,
                readmePath,
                MAX_BOM_BYTES,
              ),
            );
            const total = proseTotal(text, true);
            fromReadme = total ? { ...total, path: readmePath } : null;
          } catch {
            fromReadme = undefined;
          }
        }
        const list = chosen ?? again;
        const fromList =
          list?.stated && list.path
            ? { ...list.stated, path: list.path }
            : null;
        stated =
          fromReadme === undefined
            ? (fromList ?? undefined)
            : (fromReadme ?? fromList);
      }
      const storedStated = (robot.statedCost as StatedCost | null) ?? null;
      const statedChange =
        stated !== undefined && !sameStated(stated, storedStated);
      if (!chosen && !statedChange) continue;
      better++;

      const readme =
        robot.estimatedCost !== null && robot.estimatedCostCurrency
          ? {
              amount: robot.estimatedCost,
              currency: robot.estimatedCostCurrency,
            }
          : null;
      const after = statedChange ? (stated ?? null) : storedStated;
      const costs = `cost ${costText(readme, robot.bomItems, storedStated)} → ${costText(readme, chosen ? chosen.lines.map(asCostLine) : robot.bomItems, after)}`;
      if (!chosen) {
        console.log(
          `${apply ? "CHANGED" : "WOULD   "} ${robot.slug}: stated cost ${storedStated ? statedText(storedStated) : "none"} → ${after ? statedText(after) : "none"}; ${costs}`,
        );
        if (apply) {
          await prisma.robot.update({
            where: { id: robot.id },
            data: {
              statedCost: after ? json(after) : Prisma.DbNull,
            },
          });
        }
        continue;
      }
      const score = robot.buildability as {
        total: number;
        components: Array<{ key: string; points: number }>;
      } | null;
      const partsNow =
        score?.components.find((c) => c.key === "parts")?.points ?? 0;
      const gain = partsPoints(chosen.counts) - partsNow;
      const total = score ? score.total + Math.max(0, gain) : null;
      console.log(
        `${apply ? "CHANGED" : "WOULD   "} ${robot.slug}: ${current ?? "(none)"} ${now.lines}/${now.priced}/${now.linked} → ${chosen.path} ${chosen.counts.lines}/${chosen.counts.priced}/${chosen.counts.linked} (lines/priced/linked); parts ${partsNow} → ${partsPoints(chosen.counts)}; score ${score?.total ?? "-"} → ${total ?? "-"}${total !== null && total >= 80 && (score?.total ?? 0) < 80 ? " READY" : ""}; ${costs}`,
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
          data: chosen.lines.map((l) => ({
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
            section: l.section ?? null,
            group: l.group ?? null,
            choice: l.choice ?? null,
          })),
        }),
        prisma.robot.update({
          where: { id: robot.id },
          data: {
            files: json(
              withBom({ files: robot.files as Files | null }, chosen.path)
                .files,
            ),
            robotYaml: generateRobotYaml(withBom(parsed.robot, chosen.path)),
            ...(statedChange && {
              statedCost: after ? json(after) : Prisma.DbNull,
            }),
          },
        }),
        ...(job?.prefill
          ? [
              prisma.importJob.update({
                where: { id: job.id },
                data: {
                  prefill: json(
                    withBom(
                      job.prefill as { files?: Files | null },
                      chosen.path,
                    ),
                  ),
                },
              }),
            ]
          : []),
      ]);
      await refreshBuildability(prisma, robot.id);
    }
    console.log(
      `${robots.length} robots read: ${better} would get a better${changed ? " or changed" : ""} parts list.${apply ? " Applied." : " Dry run: nothing written (add --apply)."}`,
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
