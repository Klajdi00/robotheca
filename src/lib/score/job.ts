import type { Prisma } from "@/generated/prisma/client";
import type { WorkerDeps } from "@/lib/import/jobs";
import { parseGitHubRepo } from "@/lib/robots/from-yaml";
import { folderOf } from "@/lib/robots/folder-store";
import { guideFiles } from "@/lib/robots/guide";
import type { TreeEntry } from "@/lib/robots/repo-files";
import type { RepoText } from "@/worker/child";
import { readerHandler } from "@/worker/handlers";
import { type ReadmeFacts, readmeFacts } from "./facts";
import {
  needsReadme,
  refreshBuildability,
  type StoredReadmeFacts,
} from "./store";

// The worker's "robot.score" job (Phase 9): the buildability score of a
// robot whose README was not measured at publish (robots published before
// the score existed, or a README that could not be read then). The README
// is read in a sandboxed child, like the guide (src/lib/describe/job.ts).

export interface ScoreJobInput {
  robotId: string;
}

export type ScoreOutcome =
  | "scored"
  | "missing"
  | "unreadable"
  /** A listing outside GitHub: no files to measure (docs/HOSTED_ELSEWHERE.md). */
  | "hosted_elsewhere";

export async function runScoreJob(
  deps: Pick<WorkerDeps, "db" | "reader" | "run">,
  input: ScoreJobInput,
): Promise<ScoreOutcome> {
  const { db } = deps;
  const robot = await db.robot.findUnique({
    where: { id: input.robotId },
    select: {
      id: true,
      sourceRepo: true,
      sourceRef: true,
      sourcePlatform: true,
      repoTree: true,
      readmeFacts: true,
    },
  });
  if (!robot) return "missing";
  if (robot.sourcePlatform !== "GITHUB") return "hosted_elsewhere";

  if (needsReadme(robot)) {
    const tree = (robot.repoTree ?? []) as TreeEntry[];
    // Its own folder's README, when its repository holds several robots.
    const path = guideFiles(tree, await folderOf(db, input.robotId)).readme;
    let readme: ReadmeFacts | null = null;
    if (path) {
      const github = parseGitHubRepo(robot.sourceRepo);
      if (!github) return "unreadable";
      const texts = await deps.run<RepoText[]>(
        "robot.texts",
        { repo: github, sha: robot.sourceRef, paths: [path] },
        readerHandler(deps.reader),
      );
      if (texts.length === 0) return "unreadable";
      readme = readmeFacts(texts[0].text, path, tree, {
        owner: github.owner,
        name: github.repo,
      });
    }
    const stored: StoredReadmeFacts = { commitSha: robot.sourceRef, readme };
    await db.robot.update({
      where: { id: robot.id },
      data: { readmeFacts: stored as unknown as Prisma.InputJsonValue },
    });
  }
  return (await refreshBuildability(db, robot.id)) ? "scored" : "unreadable";
}
