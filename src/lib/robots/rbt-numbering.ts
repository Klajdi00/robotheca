import type { PrismaClient } from "@/generated/prisma/client";
import { rbtLabel } from "./id-card";
import { rbtPlan } from "./rbt";

// Numbering the robots already live (the owner's rule of 2026-11-11,
// src/lib/robots/rbt.ts), run by the lead after the deploy and a backup:
// scripts/rbt-numbers.ts. A dry run unless `write`; a run with `write`
// writes every number in one transaction and moves the counter
// (robot_rbt_seq) past the highest, so new publications follow on. Run
// again, it numbers only robots still without one.

export interface RbtLine {
  number: string;
  slug: string;
  name: string;
  createdAt: string;
}

export async function numberRobots(
  db: PrismaClient,
  { write }: { write: boolean },
): Promise<{ lines: RbtLine[]; written: boolean; highest: number }> {
  const robots = await db.robot.findMany({
    select: {
      id: true,
      slug: true,
      name: true,
      sourceRepo: true,
      createdAt: true,
      status: true,
      localOnly: true,
      rbtNumber: true,
    },
  });
  const plan = rbtPlan(
    robots.map((r) => ({ ...r, published: r.status === "PUBLISHED" })),
  );
  const lines = plan.map((p) => ({
    number: rbtLabel(p.number),
    slug: p.robot.slug,
    name: p.robot.name,
    createdAt: p.robot.createdAt.toISOString(),
  }));
  const highest = Math.max(
    0,
    ...robots.map((r) => r.rbtNumber ?? 0),
    ...plan.map((p) => p.number),
  );
  if (!write || plan.length === 0) return { lines, written: false, highest };
  await db.$transaction(async (tx) => {
    for (const p of plan) {
      await tx.robot.update({
        where: { id: p.robot.id },
        data: { rbtNumber: p.number },
      });
    }
    // The next number given is highest + 1 (setval's value is the last given).
    await tx.$executeRaw`SELECT setval('robot_rbt_seq', ${highest}::integer, true)`;
  });
  return { lines, written: true, highest };
}
