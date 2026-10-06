import type { PrismaClient } from "@/generated/prisma/client";

// The account that suggests robots on Robotheca's behalf (Phase 7 imports
// from the surveys): "Suggested by Robotheca". Nobody can sign in with it:
// it has no GitHub or Google account, and its address is on the reserved
// .invalid domain, so no sign-in link can ever reach anyone.

export const ROBOTHECA_USER = {
  id: "robotheca",
  name: "Robotheca",
  email: "system@robotheca.invalid",
} as const;

export const isRobothecaJob = (job: { userId: string }) =>
  job.userId === ROBOTHECA_USER.id;

export async function ensureRobothecaUser(db: PrismaClient) {
  await db.user.upsert({
    where: { id: ROBOTHECA_USER.id },
    create: { ...ROBOTHECA_USER, emailVerified: false },
    update: {},
  });
}
