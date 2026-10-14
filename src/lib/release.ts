import type { PrismaClient } from "@/generated/prisma/client";
import { ROBOTHECA_USER } from "@/lib/import/robotheca-user";

// The release copy (public beta step 8, 2026-10-14): what the production
// database starts from, made from a COPY of the development database
// (scripts/release-db.ts), never from the development database itself.
// Removed: robots and imports from local tests (Robot.localOnly,
// ImportJob.localOnly), people who are neither Robotheca, an admin, nor the
// owner or suggester of a robot that stays (test accounts), every session
// and sign-in link (they must not open production), test reports and
// decisions, and the job queue's history. `npm run data:check` then passes.

export interface ReleaseCounts {
  robots: number;
  importJobs: number;
  people: number;
  sessions: number;
  signInLinks: number;
  reports: number;
  decisions: number;
  queuedJobs: number;
}

export async function cleanForRelease(
  db: PrismaClient,
  options: { adminGithubIds: string[] },
): Promise<ReleaseCounts> {
  return db.$transaction(async (tx) => {
    // Their bills of materials, steps, translations and models go with them.
    const robots = await tx.robot.deleteMany({ where: { localOnly: true } });
    const importJobs = await tx.importJob.deleteMany({
      where: { localOnly: true },
    });
    const keep = new Set<string>([ROBOTHECA_USER.id]);
    const linked = await tx.robot.findMany({
      select: { ownerId: true, suggestedById: true },
    });
    for (const r of linked) {
      if (r.ownerId) keep.add(r.ownerId);
      if (r.suggestedById) keep.add(r.suggestedById);
    }
    if (options.adminGithubIds.length > 0) {
      const admins = await tx.user.findMany({
        where: { githubId: { in: options.adminGithubIds } },
        select: { id: true },
      });
      for (const a of admins) keep.add(a.id);
    }
    // Their accounts, sessions, imports, stars and parts lists go with them.
    const people = await tx.user.deleteMany({
      where: { id: { notIn: [...keep] } },
    });
    const sessions = await tx.session.deleteMany({});
    const signInLinks = await tx.verification.deleteMany({});
    const decisions = await tx.moderationDecision.deleteMany({});
    const reports = await tx.report.deleteMany({});
    const queuedJobs = await tx.processingJob.deleteMany({});
    return {
      robots: robots.count,
      importJobs: importJobs.count,
      people: people.count,
      sessions: sessions.count,
      signInLinks: signInLinks.count,
      reports: reports.count,
      decisions: decisions.count,
      queuedJobs: queuedJobs.count,
    };
  });
}
