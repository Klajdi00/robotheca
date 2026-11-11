import type { Prisma, PrismaClient } from "@/generated/prisma/client";

// Giving a robot its RBT number when it becomes public (the owner's rule
// of 2026-11-11, src/lib/robots/rbt.ts): the next value of the counter
// that only goes up (robot_rbt_seq), once. Only after the robots already
// live have been numbered (scripts/rbt-numbers.ts): before that run, a new
// robot waits and is numbered with the others, in creation order. A draft
// or a local test robot never gets one; a robot that has one keeps it.

type Db = PrismaClient | Prisma.TransactionClient;

export async function giveRbtNumber(db: Db, robotId: string): Promise<void> {
  await db.$executeRaw`
    UPDATE "Robot"
    SET "rbtNumber" = nextval('robot_rbt_seq')
    WHERE "id" = ${robotId}
      AND "rbtNumber" IS NULL
      AND "status" = 'PUBLISHED'
      AND "localOnly" = false
      AND EXISTS (SELECT 1 FROM "Robot" WHERE "rbtNumber" IS NOT NULL)
  `;
}
