import type { PrismaClient } from "@/generated/prisma/client";
import { parseRepoInput, repoUrl } from "@/lib/import/url";
import { enqueue } from "@/lib/jobs/queue";

// The robotheca.yaml generator's requests (the owner's go of 2026-11-08,
// option a): a signed-in visitor pastes a public repository on
// /robotheca-yaml; the worker reads it in its sandbox as the import does
// (src/worker/child.ts "import.analyse", docs/SECURITY.md §1.3), with no
// AI; the page shows the proposed file. Nothing is published. A request is
// kept 7 days, then removed, and removed with the person's account
// (src/lib/auth.ts). The worker's side is proposal-job.ts (the web server
// never loads worker code).

export const PROPOSAL_DAYS = 7;
const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

/** Readings per person per hour (environment override). */
export function proposalsPerHour(): number {
  const value = Number(process.env.ROBOTHECA_YAML_PROPOSALS_PER_HOUR);
  return Number.isInteger(value) && value > 0 ? value : 10;
}

export interface ProposeJobInput {
  proposalId: string;
}

export type StartProposalError = "invalid_link" | "too_many";

export type StartProposalResult =
  { ok: true; id: string } | { ok: false; error: StartProposalError };

/** A request from a signed-in person: checked, saved, queued for the worker. */
export async function startProposal(
  db: PrismaClient,
  userId: string,
  input: string,
): Promise<StartProposalResult> {
  const ref = parseRepoInput(input);
  if (!ref) return { ok: false, error: "invalid_link" };
  const recent = await db.robothecaYamlProposal.count({
    where: { userId, createdAt: { gte: new Date(Date.now() - HOUR) } },
  });
  if (recent >= proposalsPerHour()) return { ok: false, error: "too_many" };

  const proposal = await db.$transaction(async (tx) => {
    const row = await tx.robothecaYamlProposal.create({
      data: {
        userId,
        repoUrl: repoUrl(ref),
        repoOwner: ref.owner,
        repoName: ref.repo,
        ref: ref.ref,
      },
    });
    await enqueue(tx, "robotheca.propose", {
      proposalId: row.id,
    } satisfies ProposeJobInput);
    return row;
  });
  return { ok: true, id: proposal.id };
}

/** A request its author may see; null for anyone else, or once removed. */
export async function loadProposal(
  db: PrismaClient,
  userId: string,
  id: string,
) {
  return db.robothecaYamlProposal.findFirst({
    where: {
      id,
      userId,
      createdAt: { gte: new Date(Date.now() - PROPOSAL_DAYS * DAY) },
    },
  });
}

/** Requests older than PROPOSAL_DAYS: removed (they held who asked). */
export async function removeOldProposals(db: PrismaClient) {
  const { count } = await db.robothecaYamlProposal.deleteMany({
    where: { createdAt: { lt: new Date(Date.now() - PROPOSAL_DAYS * DAY) } },
  });
  return count;
}
