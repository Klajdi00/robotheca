import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { ROBOTHECA_ACTOR } from "@/lib/import/batch";
import {
  adminEditable,
  editRobothecaRobot,
  type RelatedRepo,
} from "./admin-edit";

// Tidies the names of robots Robotheca added from a reviewed list of
// decisions (docs/names/): names that read like a file or repository name
// ("Forge_1", "RoboticArm-of-UR5-like"). Each goes through the admin's edit
// (editRobothecaRobot): the card and its robot.yaml change, the slug stays,
// and a robot its creator has claimed is refused (their name stands). The
// published import's draft follows, so a later re-publish keeps the name. A
// decision whose `from` is no longer the robot's name is refused too
// (someone changed it since).

export interface NameDecision {
  slug: string;
  /** The name the decision was made on. */
  from: string;
  to: string;
  why: string;
}

export interface NameFixResult {
  changed: number;
  refused: number;
  same: number;
  lines: string[];
}

const json = (value: unknown) => value as Prisma.InputJsonValue;

export async function fixNames(
  db: PrismaClient,
  decisions: NameDecision[],
  options: { apply: boolean },
): Promise<NameFixResult> {
  const result: NameFixResult = { changed: 0, refused: 0, same: 0, lines: [] };
  const refuse = (d: NameDecision, why: string) => {
    result.refused++;
    result.lines.push(`REFUSED  ${d.slug}: ${why}`);
  };
  for (const d of decisions) {
    const to = d.to.replace(/\s+/g, " ").trim();
    const robot = await db.robot.findUnique({
      where: { slug: d.slug },
      select: {
        name: true,
        summary: true,
        category: true,
        difficulty: true,
        relatedRepos: true,
        status: true,
        localOnly: true,
        suggestedById: true,
        ownerId: true,
        importJobs: {
          where: { status: "PUBLISHED" },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true, prefill: true },
        },
      },
    });
    if (!robot || robot.status !== "PUBLISHED" || robot.localOnly) {
      refuse(d, "not a published robot");
      continue;
    }
    if (!adminEditable(robot)) {
      refuse(d, "not one Robotheca added, or claimed by its creator");
      continue;
    }
    if (robot.name === to) {
      result.same++;
      result.lines.push(`SAME     ${d.slug}: ${to}`);
      continue;
    }
    if (robot.name !== d.from) {
      refuse(d, `its name is now “${robot.name}”, not “${d.from}”`);
      continue;
    }
    if (!to || to.length > 80) {
      refuse(d, "the new name must have 1 to 80 characters");
      continue;
    }
    if (options.apply) {
      const related = ((robot.relatedRepos ?? []) as unknown as RelatedRepo[])
        .map((r) => (r.note ? `${r.url} | ${r.note}` : r.url))
        .join("\n");
      // Everything but the name stays as it is.
      const edited = await editRobothecaRobot(db, ROBOTHECA_ACTOR, d.slug, {
        name: to,
        summary: robot.summary,
        category: robot.category,
        difficulty: robot.difficulty,
        related,
      });
      if (!edited.ok) {
        refuse(
          d,
          "error" in edited
            ? edited.error
            : Object.values(edited.errors).join("; "),
        );
        continue;
      }
      const job = robot.importJobs[0];
      const prefill = job?.prefill;
      if (
        job &&
        prefill &&
        typeof prefill === "object" &&
        !Array.isArray(prefill)
      ) {
        await db.importJob.update({
          where: { id: job.id },
          data: { prefill: json({ ...prefill, name: to }) },
        });
      }
    }
    result.changed++;
    result.lines.push(
      `${options.apply ? "CHANGED" : "WOULD   "} ${d.slug}: ${robot.name} → ${to} (${d.why})`,
    );
  }
  return result;
}
