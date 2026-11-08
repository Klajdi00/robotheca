import {
  runUrdfPreviewJob,
  type UrdfPreviewJobInput,
} from "@/lib/model/urdf-preview-job";
import { assistantMode } from "@/lib/assistant/flag";
import {
  type AssistantIndexJobInput,
  runAssistantIndexJob,
} from "@/lib/assistant/job";
import { type DescribeJobInput, runDescribeJob } from "@/lib/describe/job";
import {
  runStepPreviewJob,
  type StepPreviewJobInput,
} from "@/lib/ingest/step-job";
import { runPhotoVideoJob } from "@/lib/media/photo-video";
import { recordRepoStats } from "@/lib/robots/repo-stats";
import { runScoreJob, type ScoreJobInput } from "@/lib/score/job";
import { readCandidates } from "@/lib/scout/read";
import { runSimulateJob, type SimulateJobInput } from "@/lib/simulate/job";
import { checkSoftware } from "@/lib/software/check";
import { describeSoftware } from "@/lib/software/describe";
import { softwareSource } from "@/lib/software/source";
import { recordSoftwareStats } from "@/lib/software/stats";
import {
  abandonImportJob,
  type AnalyseJobInput,
  type PublishJobInput,
  runAnalyseJob,
  runPublishJob,
  type WorkerDeps,
} from "@/lib/import/jobs";
import {
  abandonProposal,
  type ProposeJobInput,
  runProposeJob,
} from "@/lib/robot-yaml/proposal-job";
import {
  type ClaimedJob,
  claimNext,
  enqueue,
  failJob,
  finishJob,
  recoverStale,
} from "@/lib/jobs/queue";

// The worker's main loop: claim a job, run it, record the outcome.
// A job that throws is failed (not retried) and its import updated, so
// nobody waits forever.

export async function runJob(deps: WorkerDeps, job: ClaimedJob) {
  try {
    switch (job.kind) {
      case "import.analyse":
        await runAnalyseJob(deps, job.input as AnalyseJobInput);
        break;
      case "import.publish":
        await runPublishJob(deps, job.input as PublishJobInput);
        break;
      case "robot.describe": {
        const input = job.input as DescribeJobInput;
        const outcome = await runDescribeJob(deps, input);
        console.log(`Robot ${input.robotId}: ${outcome}`);
        // The assistant's pieces follow the facts and the translation (a
        // guide opted out or given permission changes them too).
        if (assistantMode() !== "off") {
          await enqueue(deps.db, "assistant.index", { robotId: input.robotId });
        }
        break;
      }
      case "assistant.index": {
        const input = job.input as AssistantIndexJobInput;
        const outcome = await runAssistantIndexJob(deps, input);
        console.log(
          `Robot ${input.robotId} assistant pieces: ${
            outcome.status === "indexed"
              ? `${outcome.pieces} (${outcome.embedded} new vectors, ${outcome.kept} kept, ${outcome.missing} without)`
              : outcome.status
          }`,
        );
        break;
      }
      case "robot.preview": {
        const input = job.input as StepPreviewJobInput;
        const outcome = await runStepPreviewJob(deps, input);
        console.log(`Robot ${input.robotId} STEP preview: ${outcome}`);
        break;
      }
      case "robot.urdf-preview": {
        // The 3D viewer's joints (track C): src/lib/model/urdf-preview-job.ts.
        const input = job.input as UrdfPreviewJobInput;
        const outcome = await runUrdfPreviewJob(deps, input);
        console.log(`Robot ${input.robotId} URDF preview: ${outcome}`);
        break;
      }
      case "robot.simulate": {
        const input = job.input as SimulateJobInput;
        const outcome = await runSimulateJob(deps, input);
        console.log(`Robot ${input.robotId} in MuJoCo: ${outcome}`);
        break;
      }
      case "scout.read": {
        const urls = (job.input as { urls?: unknown }).urls;
        const list = Array.isArray(urls)
          ? urls.filter((u): u is string => typeof u === "string").slice(0, 50)
          : [];
        const outcomes = await readCandidates(deps, list);
        console.log(
          `Scout: ${outcomes.filter((o) => o.ok).length} of ${list.length} pasted repositories read`,
        );
        break;
      }
      case "robot.score": {
        const input = job.input as ScoreJobInput;
        const outcome = await runScoreJob(deps, input);
        console.log(`Robot ${input.robotId} buildability: ${outcome}`);
        break;
      }
      case "robot.stats": {
        const input = job.input as { robotId: string };
        const outcome = await recordRepoStats(
          deps.db,
          deps.reader,
          input.robotId,
        );
        if (outcome !== "recorded") {
          console.log(`Robot ${input.robotId} GitHub counts: ${outcome}`);
        }
        break;
      }
      case "software.stats": {
        const input = job.input as { softwareId: string };
        const outcome = await recordSoftwareStats(
          deps.db,
          deps.reader,
          input.softwareId,
        );
        if (outcome !== "recorded") {
          console.log(`Software ${input.softwareId} GitHub counts: ${outcome}`);
        }
        break;
      }
      case "software.check": {
        const input = job.input as { softwareId: string };
        const outcome = await checkSoftware(
          deps.db,
          softwareSource(),
          input.softwareId,
        );
        console.log(`Software ${input.softwareId} check: ${outcome}`);
        break;
      }
      case "software.describe": {
        const input = job.input as { softwareId: string; force?: boolean };
        const outcome = await describeSoftware(
          { db: deps.db, source: softwareSource(), llm: deps.llm },
          input.softwareId,
          { force: input.force },
        );
        console.log(`Software ${input.softwareId} description: ${outcome}`);
        break;
      }
      case "photo.video": {
        const input = job.input as { src: string };
        const outcome = await runPhotoVideoJob(deps.db, input);
        console.log(`Photo ${input.src}: ${outcome}`);
        break;
      }
      case "robotheca.propose": {
        const input = job.input as ProposeJobInput;
        const outcome = await runProposeJob(deps, input);
        console.log(`robotheca.yaml proposal ${input.proposalId}: ${outcome}`);
        break;
      }
      default:
        throw new Error(`Unknown job kind ${job.kind}`);
    }
    await finishJob(deps.db, job.id);
  } catch (e) {
    console.error(`Job ${job.id} (${job.kind}) failed:`, e);
    await failJob(deps.db, job.id, (e as Error).message ?? String(e));
    await abandonImportJob(deps, job.kind, job.input);
    await abandonProposal(deps.db, job.kind, job.input);
  }
}

/** Jobs lost by a stopped worker: queued again, or given up on. */
export async function recover(deps: WorkerDeps) {
  for (const job of await recoverStale(deps.db)) {
    await abandonImportJob(deps, job.kind, job.input);
    await abandonProposal(deps.db, job.kind, job.input);
  }
}

/** Run queued jobs until none is left (tests and one-off runs). */
export async function drainQueue(deps: WorkerDeps): Promise<number> {
  let count = 0;
  for (
    let job = await claimNext(deps.db);
    job;
    job = await claimNext(deps.db)
  ) {
    await runJob(deps, job);
    count++;
  }
  return count;
}
