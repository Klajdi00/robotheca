import { giveRbtNumber } from "@/lib/robots/rbt-store";
import { folderOf, setFolder } from "@/lib/robots/folder-store";
import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import {
  mergeOrderLinks,
  type OrderLink,
  readOrderLinks,
} from "@/lib/robots/order-links";
import { refreshBuildability, type StoredReadmeFacts } from "@/lib/score/store";
import type { RobotCheck } from "./check";
import { type ModelRecord, modelData } from "./model";

// Save a checked robot. Kept apart from the checks: those run in the
// worker's sandboxed child processes, which never load the database client.

/** Who brought the robot in (imports); seeds leave it out. */
export interface SaveMeta {
  /**
   * The robot's own folder, when its repository holds several robots
   * (src/lib/robots/folder.ts); null: this reading is of the whole
   * repository (an import always says which). Absent (a seed): its folder
   * is left as it is, and not checked.
   */
  folder?: string | null;
  ownerId?: string | null;
  addedVia?: "SEED" | "OWNER" | "SUGGESTION";
  suggestedById?: string | null;
  /** Where each license comes from (Robot.licenseSources). */
  licenseSources?: Record<string, unknown> | null;
  /** Published in a local test with a stand-in owner (Robot.localOnly). */
  localOnly?: boolean;
  /** Editorial labels (Robot.labels): "work_in_progress", "competition". */
  labels?: string[];
  /** Licenses an admin read by hand (Robot.customLicenses). */
  customLicenses?: Record<string, unknown> | null;
  /** Commercial use as an admin read a custom license, with its note. */
  commercialUse?: { value: "YES" | "NO" | "UNKNOWN"; note: string };
  /**
   * PCBWay or Elecrow project pages found in the repository at this commit
   * (Robot.orderLinks, 2026-10-14). They replace the ones found before; an
   * admin's entries stay. Undefined (seeds): the stored ones stay as they are.
   */
  orderLinks?: OrderLink[];
}

/**
 * Write one checked robot: create or update by slug, replace its BOM and
 * steps. A commercial-use override from the seed options is stored; without
 * one, an override already in the database is kept. A slug that belongs to
 * another repository is never overwritten.
 */
export async function saveRobot(
  prisma: PrismaClient,
  check: RobotCheck,
  model?: ModelRecord | null,
  meta: SaveMeta = {},
) {
  if (!check.ok || !check.record)
    throw new Error(`${check.file} is not loadable`);
  const { robot, buildSteps } = check.record;
  const lines = check.bom.status === "read" ? check.bom.lines : [];
  // Json columns: Prisma needs DbNull to clear a value on update.
  const json = <T>(value: T | null) => value ?? Prisma.DbNull;

  const saved = await prisma.$transaction(async (tx) => {
    const existing = await tx.robot.findUnique({
      where: { slug: robot.slug },
      select: {
        id: true,
        sourceRepo: true,
        commercialUseOverride: true,
        commercialUseNote: true,
        robothecaPartLinks: true,
        orderLinks: true,
      },
    });
    if (
      existing &&
      existing.sourceRepo.toLowerCase() !== robot.sourceRepo.toLowerCase()
    ) {
      throw new Error(
        `The slug ${robot.slug} already belongs to ${existing.sourceRepo}`,
      );
    }
    // Several robots in one repository: a robot in a folder is never
    // written over by another folder's reading, or by the whole
    // repository's (an import says null). A robot with no folder yet may
    // get one; a seed says nothing and leaves the folder as it is.
    const existingFolder = existing ? await folderOf(tx, existing.id) : null;
    if (
      meta.folder !== undefined &&
      existingFolder !== null &&
      existingFolder !== meta.folder
    ) {
      throw new Error(
        `The slug ${robot.slug} already belongs to ${existing!.sourceRepo}, in ${existingFolder}`,
      );
    }
    const override =
      check.override ??
      meta.commercialUse ??
      (existing?.commercialUseOverride
        ? {
            value: existing.commercialUseOverride,
            note: existing.commercialUseNote ?? "",
          }
        : undefined);
    const orderLinks =
      meta.orderLinks &&
      mergeOrderLinks(readOrderLinks(existing?.orderLinks), meta.orderLinks);

    const data = {
      ...robot,
      status: "PUBLISHED" as const,
      commercialUse: override?.value ?? robot.commercialUse,
      commercialUseOverride: override?.value ?? null,
      commercialUseNote: override?.note ?? null,
      files: json(robot.files),
      software: json(robot.software),
      aiModels: json(robot.aiModels),
      specs: json(robot.specs),
      partLinks: json(robot.partLinks),
      // Like the override: the seed option, else what is in the database.
      robothecaPartLinks: check.partLinks
        ? (check.partLinks as unknown as Prisma.InputJsonValue)
        : ((existing?.robothecaPartLinks as Prisma.InputJsonValue | null) ??
          Prisma.DbNull),
      closedParts: json(robot.closedParts),
      executables: json(
        (check.executables ?? null) as Prisma.InputJsonValue | null,
      ),
      ...(check.tree && {
        repoTree: check.tree as unknown as Prisma.InputJsonValue,
      }),
      // Unreadable README: measured later by the worker (robot.score).
      ...(check.readme !== undefined && {
        readmeFacts: {
          commitSha: robot.sourceRef,
          readme: check.readme,
        } satisfies StoredReadmeFacts as unknown as Prisma.InputJsonValue,
      }),
      externalLinks: json(robot.externalLinks),
      // Unreadable README: kept as it is.
      ...(check.statedCost !== undefined && {
        statedCost: check.statedCost
          ? (check.statedCost as unknown as Prisma.InputJsonValue)
          : Prisma.DbNull,
      }),
      ...(orderLinks && {
        orderLinks:
          orderLinks.length > 0
            ? (orderLinks as unknown as Prisma.InputJsonValue)
            : Prisma.DbNull,
      }),
      // Only what the caller sets: a reseed keeps a claimed robot's owner.
      ...(meta.ownerId !== undefined && { ownerId: meta.ownerId }),
      ...(meta.addedVia && { addedVia: meta.addedVia }),
      ...(meta.suggestedById !== undefined && {
        suggestedById: meta.suggestedById,
      }),
      ...(meta.licenseSources !== undefined && {
        licenseSources: json(
          meta.licenseSources as Prisma.InputJsonValue | null,
        ),
      }),
      // Once local-only, always: a later publish never clears it.
      ...(meta.localOnly && { localOnly: true }),
      ...(meta.labels && { labels: meta.labels }),
      ...(meta.customLicenses !== undefined && {
        customLicenses: json(
          meta.customLicenses as Prisma.InputJsonValue | null,
        ),
      }),
    };
    const saved = await tx.robot.upsert({
      where: { slug: robot.slug },
      create: data,
      update: data,
    });
    // Its RBT number the first time it is public (src/lib/robots/rbt.ts).
    await giveRbtNumber(tx, saved.id);
    // Its own folder, when its repository holds several robots (track A,
    // 1.1): written with the robot, before its score is measured.
    if (meta.folder) await setFolder(tx, saved, meta.folder);
    // When its facts were read, and at which commit: the "Before you
    // build" card's last line (track A, B12).
    await tx.robotReading.upsert({
      where: { robotId: saved.id },
      create: { robotId: saved.id, commit: robot.sourceRef },
      update: { commit: robot.sourceRef, readAt: new Date() },
    });
    await tx.bomItem.deleteMany({ where: { robotId: saved.id } });
    await tx.buildStep.deleteMany({ where: { robotId: saved.id } });
    if (lines.length > 0) {
      await tx.bomItem.createMany({
        data: lines.map((line) => ({ robotId: saved.id, ...line })),
      });
    }
    if (buildSteps.length > 0) {
      await tx.buildStep.createMany({
        data: buildSteps.map((step) => ({ robotId: saved.id, ...step })),
      });
    }
    if (model) {
      const data = modelData(model);
      await tx.robotModel.upsert({
        where: { robotId: saved.id },
        create: { robotId: saved.id, ...data },
        update: data,
      });
    } else if (model === null) {
      await tx.robotModel.deleteMany({ where: { robotId: saved.id } });
    }
    return saved;
  });
  // The buildability score for this commit (Phase 9).
  await refreshBuildability(prisma, saved.id);
  return saved;
}
