import type { PrismaClient } from "@/generated/prisma/client";
import { folderOf } from "@/lib/robots/folder-store";
import { catalogueEntry, costLine, partsListLine } from "./catalogue";

// A robot page's cost and parts count as the page shows them today (the
// owner, 2026-11-10). A robot's facts piece is made when the robot is
// described, so a cost that changed since (a rule, a hand correction, a
// parts list read again) reached the answer as it was then: LeKiwi's
// €537.65, the parts list's sum of 25 October, where the page has shown
// the creator's €545.80 since 4 November.

export interface CurrentFacts {
  /** costLine: "Cost: €545.80, excluding 3D-printing filament. As …" */
  cost: string;
  /** partsListLine: "Parts list: 31 lines.", or null without one. */
  parts: string | null;
}

/** The robot's cost line and parts count, from the database now. */
export async function currentFacts(
  db: Pick<PrismaClient, "robot" | "robotFolder">,
  robotId: string,
): Promise<CurrentFacts | null> {
  const robot = await db.robot.findUnique({
    where: { id: robotId },
    include: { bomItems: { orderBy: { position: "asc" } } },
  });
  if (!robot) return null;
  const entry = catalogueEntry({
    ...robot,
    folder: await folderOf(db, robotId),
  });
  return { cost: costLine(entry), parts: partsListLine(entry.partsLines) };
}

/**
 * The facts pieces with today's "Cost:" line, the parts count right after
 * it; a piece without a "Cost:" line is left as it is.
 */
export function withCurrentFacts<T extends { kind: string; text: string }>(
  pieces: T[],
  current: CurrentFacts,
): T[] {
  return pieces.map((piece) => {
    if (piece.kind !== "facts") return piece;
    const lines = piece.text.split("\n");
    const at = lines.findIndex((l) => l.startsWith("Cost: "));
    if (at === -1) return piece;
    const kept = lines.filter(
      (l, i) => i !== at && !(i > at && l.startsWith("Parts list: ")),
    );
    kept.splice(at, 0, current.cost, ...(current.parts ? [current.parts] : []));
    return { ...piece, text: kept.join("\n") };
  });
}
