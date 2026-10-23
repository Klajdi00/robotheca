import type { WorkerDeps } from "@/lib/import/jobs";
import { parseGitHubRepo } from "@/lib/robots/from-yaml";
import type { RepoText } from "@/worker/child";
import { readerHandler } from "@/worker/handlers";
import { assistantEmbedder } from "./deps";
import { type IndexOutcome, indexRobot } from "./index-robot";

// The worker's "assistant.index" job: a robot's pieces made again after its
// description and translation (the "robot.describe" job), so new robots and
// new commits are covered without extra work (docs/AI_ASSISTANT.md §1.1).
// Queued only while the assistant is switched on (ASSISTANT_ENABLED). Guide
// files are read by the sandboxed reader, as for the description.

export interface AssistantIndexJobInput {
  robotId: string;
}

export async function runAssistantIndexJob(
  deps: Pick<WorkerDeps, "db" | "reader" | "run">,
  input: AssistantIndexJobInput,
): Promise<IndexOutcome> {
  const { embedder, model } = assistantEmbedder();
  return indexRobot(deps.db, input.robotId, {
    texts: async (robot, paths) => {
      const github = parseGitHubRepo(robot.sourceRepo);
      if (!github) return [];
      const texts = await deps.run<RepoText[]>(
        "robot.texts",
        { repo: github, sha: robot.sourceRef, paths },
        readerHandler(deps.reader),
      );
      return texts.map((t) => ({
        path: t.path,
        text: t.text,
        language: t.language,
      }));
    },
    embedder,
    embeddingModel: model,
  });
}
