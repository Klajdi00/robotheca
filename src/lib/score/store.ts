import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { StoredAbout } from "@/lib/describe/job";
import type { ModelFile } from "@/lib/model/plan";
import type { RobotYaml } from "@/lib/robot-yaml";
import type { TreeEntry } from "@/lib/robots/repo-files";
import { listKey } from "@/lib/robots/folder";
import { folderOf } from "@/lib/robots/folder-store";
import {
  type Buildability,
  buildabilityScore,
  type ScoreFacts,
} from "./buildability";
import { robotLotsCount } from "@/lib/robots/cost-corrections";
import { correctedTreeFacts } from "./tree-corrections";
import {
  isCodeLink,
  partsListDocument,
  type ReadmeFacts,
  treeFacts,
} from "./facts";

// The buildability score of a published robot (Phase 9), from what the
// database holds for its pinned commit. Recomputed after every publish and
// after the robot is described (src/lib/describe/job.ts).

/** The README as measured for a commit; `readme` null: the repository has none. */
export interface StoredReadmeFacts {
  commitSha: string;
  readme: ReadmeFacts | null;
}

export interface StoredBuildability extends Buildability {
  commitSha: string;
  measuredAt: string;
}

const ROBOT = {
  sourceRepo: true,
  sourceRef: true,
  sourcePlatform: true,
  repoTree: true,
  files: true,
  software: true,
  externalLinks: true,
  hardwareLicense: true,
  softwareLicense: true,
  closedParts: true,
  about: true,
  readmeFacts: true,
  model: { select: { kind: true, urdfPath: true, files: true, missing: true } },
  estimatedCost: true,
  estimatedCostCurrency: true,
  statedCost: true,
  bomItems: {
    select: {
      quantity: true,
      unitPrice: true,
      totalPrice: true,
      currency: true,
      group: true,
      section: true,
      choice: true,
      supplierUrl: true,
      euSupplierUrl: true,
    },
  },
  _count: { select: { buildSteps: true } },
} satisfies Prisma.RobotSelect;

type RobotRow = Prisma.RobotGetPayload<{ select: typeof ROBOT }>;

/** The facts of a published robot; null when its README is not measured yet. */
export function factsFromRobot(
  robot: RobotRow,
  /** Its folder, when its repository holds several robots (listKey). */
  folder: string | null = null,
): ScoreFacts | null {
  const readme = robot.readmeFacts as StoredReadmeFacts | null;
  if (!readme || readme.commitSha !== robot.sourceRef) return null;
  const tree = (robot.repoTree ?? []) as TreeEntry[];
  const files = (robot.files ?? {}) as NonNullable<RobotYaml["files"]>;
  const model = robot.model;
  const urdf = model?.kind === "URDF" ? model : null;
  const meshes = new Set(
    ((urdf?.files ?? []) as unknown as ModelFile[])
      .map((f) => f.path)
      .filter((p) => p !== urdf?.urdfPath),
  );
  const found = correctedTreeFacts(
    listKey({ sourceRepo: robot.sourceRepo, folder }),
    treeFacts(tree, meshes, readme.readme?.namesMujoco ?? false),
  );
  const about = robot.about as StoredAbout | null;
  const links = (robot.externalLinks ?? []) as NonNullable<
    RobotYaml["external_links"]
  >;
  const closed = (robot.closedParts ?? []) as NonNullable<
    RobotYaml["closed_parts"]
  >;
  const lines = robot.bomItems;
  // Prices without a count are lots, unless with them the list adds up to
  // far less than the creator's own total (decision 5, 2026-10-30).
  const lots = robotLotsCount({ ...robot, folder }, lines);
  return {
    // A folder robot.yaml names counts even if its files have other types.
    printableParts: Math.max(found.printableParts, files.parts_3d ? 1 : 0),
    cadFiles: Math.max(found.cadFiles, files.cad ? 1 : 0),
    cadLink: links.some((l) => l.type === "cad"),
    linkedPartsList: links.some((l) => l.type === "bom"),
    partsListDocument: partsListDocument(tree, files.bom),
    linkedCode: links.some((l) => isCodeLink(l, robot.sourceRepo)),
    urdf: urdf ? { missing: urdf.missing.length } : null,
    bom: lines.length
      ? {
          lines: lines.length,
          // A price without a count ("Several", "-") is one priced lot
          // (item 17, decision 5, the owner, 2026-10-30).
          priced: lines.filter(
            (l) =>
              (lots || l.quantity !== null) &&
              (l.unitPrice !== null || l.totalPrice !== null),
          ).length,
          linked: lines.filter((l) => l.supplierUrl || l.euSupplierUrl).length,
        }
      : null,
    code: found.code,
    // Facts read for another commit say nothing about this one.
    howToRun:
      about && about.commitSha === robot.sourceRef
        ? about.howToRun.length > 0
        : null,
    framework:
      (robot.software as RobotYaml["software"] | null)?.framework ?? null,
    readme: readme.readme,
    buildSteps: robot._count.buildSteps,
    simulationFiles: Math.max(found.simulationFiles, files.simulation ? 1 : 0),
    hardwareLicense: robot.hardwareLicense,
    softwareLicense: robot.softwareLicense,
    closedParts: closed.map((p) => p.name),
  };
}

/**
 * Measure a robot again from the database without storing anything (a dry
 * run); null while its README is not measured.
 */
export async function measureBuildability(
  db: PrismaClient,
  robotId: string,
): Promise<{ robot: RobotRow; score: Buildability } | null> {
  const robot = await db.robot.findUnique({
    where: { id: robotId },
    select: ROBOT,
  });
  // A listing outside GitHub has no files Robotheca measured: no score.
  if (!robot || robot.sourcePlatform !== "GITHUB") return null;
  const facts = factsFromRobot(robot, await folderOf(db, robotId));
  if (!facts) return null;
  return { robot, score: buildabilityScore(facts) };
}

/**
 * Measure a robot again from the database and store the score. Returns
 * null (and stores nothing) while its README is not measured.
 */
export async function refreshBuildability(
  db: PrismaClient,
  robotId: string,
): Promise<Buildability | null> {
  const measured = await measureBuildability(db, robotId);
  if (!measured) return null;
  const { robot, score } = measured;
  const stored: StoredBuildability = {
    ...score,
    commitSha: robot.sourceRef,
    measuredAt: new Date().toISOString(),
  };
  await db.robot.update({
    where: { id: robotId },
    data: {
      buildability: stored as unknown as Prisma.InputJsonValue,
      buildabilityScore: score.total,
    },
  });
  return score;
}

/** Whether a robot's README must be measured before it can be scored. */
export function needsReadme(robot: {
  sourceRef: string;
  readmeFacts: unknown;
}): boolean {
  const stored = robot.readmeFacts as StoredReadmeFacts | null;
  return (
    !stored ||
    stored.commitSha !== robot.sourceRef ||
    // Measured before READMEs were read for MuJoCo (2026-10-23).
    (stored.readme !== null && stored.readme.namesMujoco === undefined)
  );
}
