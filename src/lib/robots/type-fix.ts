import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { ROBOTHECA_ACTOR } from "@/lib/import/batch";
import type { RobotYaml } from "@/lib/robot-yaml";
import {
  adminEditable,
  editRobothecaRobot,
  type RelatedRepo,
} from "./admin-edit";

// Corrects the type of robots Robotheca added, from a reviewed list of
// decisions (docs/names/type-fix-*.json), the way src/lib/robots/name-fix.ts
// corrects names: each goes through the admin's edit (editRobothecaRobot),
// so the card and its robot.yaml change and the slug stays; a robot its
// creator has claimed is refused; a decision whose `from` is no longer the
// robot's type is refused (someone changed it since). The published
// import's draft follows. First use: hexapods filed under Quadrupeds (the
// missions, 2026-10-21).

export interface TypeDecision {
  slug: string;
  /** The type the decision was made on. */
  from: RobotYaml["category"];
  to: RobotYaml["category"];
  why: string;
}

export interface TypeFixResult {
  changed: number;
  refused: number;
  same: number;
  lines: string[];
}

const json = (value: unknown) => value as Prisma.InputJsonValue;

export async function fixTypes(
  db: PrismaClient,
  decisions: TypeDecision[],
  options: { apply: boolean },
): Promise<TypeFixResult> {
  const result: TypeFixResult = { changed: 0, refused: 0, same: 0, lines: [] };
  const refuse = (d: TypeDecision, why: string) => {
    result.refused++;
    result.lines.push(`REFUSED  ${d.slug}: ${why}`);
  };
  for (const d of decisions) {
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
    if (robot.category === d.to) {
      result.same++;
      result.lines.push(`SAME     ${d.slug}: ${d.to}`);
      continue;
    }
    if (robot.category !== d.from) {
      refuse(d, `its type is now ${robot.category}, not ${d.from}`);
      continue;
    }
    if (options.apply) {
      const related = ((robot.relatedRepos ?? []) as unknown as RelatedRepo[])
        .map((r) => (r.note ? `${r.url} | ${r.note}` : r.url))
        .join("\n");
      // Everything but the type stays as it is.
      const edited = await editRobothecaRobot(db, ROBOTHECA_ACTOR, d.slug, {
        name: robot.name,
        summary: robot.summary,
        category: d.to,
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
          data: { prefill: json({ ...prefill, category: d.to }) },
        });
      }
    }
    result.changed++;
    result.lines.push(
      `${options.apply ? "CHANGED" : "WOULD   "} ${d.slug}: ${robot.category} → ${d.to} (${d.why})`,
    );
  }
  return result;
}
