import type { PrismaClient } from "@/generated/prisma/client";
import { listedRobots } from "@/lib/robots/visibility";
import {
  type Candidate,
  linkFramework,
  MAIN_PARTS,
  mainPartsIn,
  type PartLine,
  pickRelated,
  type Related,
} from "./pick";

// Reads what "Related robots" needs for one robot (track A, B13): the
// listed robots that name the same linking framework (LeRobot, ROS, ROS
// 2), and those whose parts lists name one of its servo or motor brands.
// Two queries at most, and none for a robot with neither.

const frameworkOf = (software: unknown): string | null => {
  const value = (software as { framework?: unknown } | null)?.framework;
  return typeof value === "string" && value.trim() ? value : null;
};

const robotFields = {
  id: true,
  slug: true,
  name: true,
  category: true,
  buildabilityScore: true,
  software: true,
} as const;

/** Parts lines read at most: a bound on a page's work, far above real use. */
const MAX_LINES = 3_000;

export async function relatedFor(
  db: PrismaClient,
  robot: {
    id: string;
    slug: string;
    category: string;
    software: unknown;
    bomItems: PartLine[];
  },
): Promise<Related[]> {
  const framework = frameworkOf(robot.software);
  const link = linkFramework(framework);
  const parts = mainPartsIn(robot.bomItems);
  if (!link && parts.length === 0) return [];

  const candidates = new Map<string, Candidate>();
  const add = (r: {
    id: string;
    slug: string;
    name: string;
    category: string;
    buildabilityScore: number | null;
    software: unknown;
  }) => {
    let candidate = candidates.get(r.id);
    if (!candidate) {
      candidate = {
        slug: r.slug,
        name: r.name,
        category: r.category,
        score: r.buildabilityScore,
        framework: frameworkOf(r.software),
        parts: [],
      };
      candidates.set(r.id, candidate);
    }
    return candidate;
  };

  if (link) {
    const robots = await db.robot.findMany({
      where: listedRobots({ id: { not: robot.id } }),
      select: robotFields,
    });
    for (const r of robots) {
      if (linkFramework(frameworkOf(r.software)) === link) add(r);
    }
  }

  if (parts.length > 0) {
    const keywords = MAIN_PARTS.filter((p) => parts.includes(p.brand)).flatMap(
      (p) => p.keywords,
    );
    const lines = await db.bomItem.findMany({
      where: {
        robotId: { not: robot.id },
        robot: listedRobots(),
        OR: keywords.flatMap((word) => [
          { name: { contains: word, mode: "insensitive" as const } },
          { supplier: { contains: word, mode: "insensitive" as const } },
        ]),
      },
      select: {
        robotId: true,
        name: true,
        supplier: true,
        robot: { select: robotFields },
      },
      take: MAX_LINES,
    });
    const byRobot = new Map<string, PartLine[]>();
    for (const line of lines) {
      add(line.robot);
      const list = byRobot.get(line.robotId) ?? [];
      list.push({ name: line.name, supplier: line.supplier });
      byRobot.set(line.robotId, list);
    }
    // The brand's own pattern decides, not the keyword that found the line.
    for (const [id, found] of byRobot) {
      candidates.get(id)!.parts = mainPartsIn(found);
    }
  }

  return pickRelated(
    { slug: robot.slug, category: robot.category, framework, parts },
    [...candidates.values()],
  );
}
