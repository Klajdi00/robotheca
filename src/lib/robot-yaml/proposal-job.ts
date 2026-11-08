import type { PrismaClient } from "@/generated/prisma/client";
import type { Analysis } from "@/lib/import/analyse";
import {
  type AnalyseError,
  analyseError,
  type WorkerDeps,
} from "@/lib/import/jobs";
import type { RepoRef } from "@/lib/import/url";
import { readerHandler } from "@/worker/handlers";
import { SandboxError } from "@/worker/sandbox";
import { type ProposeJobInput, removeOldProposals } from "./proposals";
import { proposeRobothecaYaml } from "./propose";

export type { ProposeJobInput };

// The worker's side of the robotheca.yaml generator (proposals.ts): the
// repository is read in the sandbox child exactly as the import reads it.

/** The worker's job: read the repository in the sandbox, propose the file. */
export async function runProposeJob(
  deps: WorkerDeps,
  input: ProposeJobInput,
): Promise<"done" | "failed" | "gone"> {
  const { db } = deps;
  await removeOldProposals(db);
  const row = await db.robothecaYamlProposal.findUnique({
    where: { id: input.proposalId },
  });
  if (!row || row.status !== "PENDING") return "gone";
  const ref: RepoRef = {
    owner: row.repoOwner,
    repo: row.repoName,
    ref: row.ref,
  };

  let analysis: Analysis;
  try {
    ({ analysis } = await deps.run<{ analysis: Analysis }>(
      "import.analyse",
      { ref },
      readerHandler(deps.reader),
    ));
  } catch (e) {
    if (!(e instanceof SandboxError)) throw e;
    await failProposal(db, row.id, analyseError(e));
    return "failed";
  }

  const url = `https://github.com/${analysis.repo.owner}/${analysis.repo.name}`;
  const proposal = proposeRobothecaYaml(analysis, url);
  await db.robothecaYamlProposal.update({
    where: { id: row.id },
    data: {
      status: "DONE",
      repoUrl: url,
      repoOwner: analysis.repo.owner,
      repoName: analysis.repo.name,
      commitSha: analysis.commitSha,
      text: proposal.text,
      toFill: proposal.toFill,
      fromCreator: proposal.from === "creator",
    },
  });
  return "done";
}

async function failProposal(db: PrismaClient, id: string, error: AnalyseError) {
  await db.robothecaYamlProposal.update({
    where: { id },
    data: { status: "FAILED", error },
  });
}

/** A job that threw or was lost: its request fails, so nobody waits forever. */
export async function abandonProposal(
  db: PrismaClient,
  kind: string,
  input: unknown,
) {
  if (kind !== "robotheca.propose") return;
  const id = (input as Partial<ProposeJobInput> | null)?.proposalId;
  if (typeof id !== "string") return;
  await db.robothecaYamlProposal.updateMany({
    where: { id, status: "PENDING" },
    data: { status: "FAILED", error: "worker_failed" },
  });
}
