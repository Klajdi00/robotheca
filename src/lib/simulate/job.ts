import type { Prisma } from "@/generated/prisma/client";
import { repoSourceFrom } from "@/lib/import/analyse";
import type { WorkerDeps } from "@/lib/import/jobs";
import { type ModelFile, resolveMeshRef } from "@/lib/model";
import { MAX_URDF_BYTES } from "@/lib/model/urdf";
import { ORIGINALS_VIEWER_LIMIT } from "@/lib/model/viewer";
import { type GitHubRepo, parseGitHubRepo } from "@/lib/robots/from-yaml";
import { sourceHandler } from "@/worker/handlers";
import { type Limits, SandboxError } from "@/worker/sandbox";
import {
  planWithFiles,
  type SimulationCheck,
  type SimulationPlan,
  simulationCheck,
} from "./plan";
import type { Adjustment } from "./adjust";
import { heldSimulation } from "./held";
import { type PhysicsCheck, physicsCheck } from "./physics";
import { urdfMeshRefs } from "./urdf-meshes";

// The worker's "robot.simulate" job (item 22.2, the owner, 2026-11-04): a
// robot with a URDF is loaded once in MuJoCo, with the code the visitor's
// browser runs (compile.ts), in a sandboxed child, and the result is kept in
// RobotModel.simulation. "Try it in the browser" shows only when it loaded.
// The simulator's files are the URDF and every mesh it names, visual and
// collision, found at the pinned commit (letter case aside).

/** MuJoCo compiles larger robots for a while and holds their meshes. */
export const SIMULATE_LIMITS: Partial<Limits> = {
  timeoutMs: 300_000,
  heapMb: 1024,
  rssMb: 2048,
};

// One check at a time in a worker, whatever its concurrency: ToddlerBot
// needed about 1.6 GB (2026-11-04), and the server keeps about 2.3 GB free
// beside the site.
let running: Promise<unknown> = Promise.resolve();
function oneAtATime<T>(task: () => Promise<T>): Promise<T> {
  const next = running.then(task, task);
  running = next.catch(() => undefined);
  return next;
}

export interface SimulateJobInput {
  robotId: string;
  /** Check again even when this commit was checked (a fix in the loader). */
  force?: boolean;
}

export interface SimulateInput {
  plan: SimulationPlan;
  repo: GitHubRepo;
  sha: string;
}

export interface SimulateOutput {
  ok: boolean;
  source: "mjcf" | "urdf" | null;
  error: string | null;
  /** The physics changes it needed to load (adjust.ts); absent when none. */
  adjustments?: Adjustment[];
  /** The settle test with gravity (physics.ts), when it loaded. */
  physics?: PhysicsCheck;
}

export type SimulateOutcome = "loaded" | "refused" | "no_urdf" | "up_to_date";

const FAILED: Record<SandboxError["code"], string> = {
  timeout: "Loading it in MuJoCo took too long.",
  memory: "Loading it in MuJoCo needed too much memory.",
  crashed: "MuJoCo stopped unexpectedly while loading it.",
  failed: "It could not be loaded in MuJoCo.",
};

/** The simulator's files: the URDF, then each mesh reference's file. */
export function simulatorFiles(
  urdfPath: string,
  urdfText: string,
  tree: ReadonlyMap<string, number>,
): { files: ModelFile[]; missing: string[] } {
  const files: ModelFile[] = [
    { path: urdfPath, size: tree.get(urdfPath) ?? 0 },
  ];
  const missing: string[] = [];
  for (const ref of urdfMeshRefs(urdfText)) {
    const path = resolveMeshRef(ref, urdfPath, tree.keys());
    if (path) files.push({ path, size: tree.get(path) ?? 0, ref });
    else missing.push(ref);
  }
  return { files, missing };
}

/** Why a robot's files make no plan (MuJoCo would not get to try). */
function noPlanReason(files: ModelFile[], limit: number): string {
  if (files.length < 2)
    return "None of the URDF's meshes are in the repository.";
  const other = files.slice(1).find((f) => !/\.(stl|obj)$/i.test(f.path));
  if (other) return `MuJoCo reads STL and OBJ meshes only: ${other.path}`;
  if (files.reduce((n, f) => n + f.size, 0) > limit)
    return "Its files are too large to load in a browser.";
  return "It has no URDF to load.";
}

export async function runSimulateJob(
  deps: Pick<WorkerDeps, "db" | "reader" | "run">,
  input: SimulateJobInput,
): Promise<SimulateOutcome> {
  const { db } = deps;
  const robot = await db.robot.findUnique({
    where: { id: input.robotId },
    select: {
      slug: true,
      name: true,
      sourceRepo: true,
      sourceRef: true,
      repoTree: true,
      model: {
        select: {
          kind: true,
          urdfPath: true,
          files: true,
          originalBytes: true,
          simulation: true,
        },
      },
    },
  });
  const github = robot && parseGitHubRepo(robot.sourceRepo);
  if (!robot?.model || robot.model.kind !== "URDF" || !robot.model.urdfPath) {
    return "no_urdf";
  }
  const stored = simulationCheck(robot.model.simulation);
  // A model that loaded before the physics check (or an older version of
  // it) is checked again, so every loaded robot gets a Sim-ready answer.
  const current =
    stored?.commit === robot.sourceRef &&
    (!stored.ok || physicsCheck(stored.physics) !== null);
  if (!input.force && current) return "up_to_date";

  const save = async (
    check: Omit<SimulationCheck, "commit" | "checkedAt">,
  ): Promise<SimulateOutcome> => {
    const value: SimulationCheck = {
      commit: robot.sourceRef,
      ...check,
      checkedAt: new Date().toISOString(),
    };
    await db.robotModel.update({
      where: { robotId: input.robotId },
      data: { simulation: value as unknown as Prisma.InputJsonValue },
    });
    return check.ok ? "loaded" : "refused";
  };
  const refused = (
    error: string,
    files: ModelFile[] = [],
    missing: string[] = [],
  ) => save({ files, missing, ok: false, source: null, error });

  if (!github) return refused("It is not hosted on GitHub.");
  const tree = new Map(
    (Array.isArray(robot.repoTree) ? robot.repoTree : []) as Array<
      [string, number]
    >,
  );
  const urdfPath = robot.model.urdfPath;
  const source = repoSourceFrom(deps.reader);
  let urdfText: string;
  try {
    urdfText = new TextDecoder().decode(
      await source.file(github, robot.sourceRef, urdfPath, MAX_URDF_BYTES),
    );
  } catch {
    return refused("Its URDF could not be read from GitHub.");
  }
  const { files, missing } = simulatorFiles(urdfPath, urdfText, tree);
  const plan = planWithFiles(robot, files);
  if (!plan) {
    return refused(noPlanReason(files, ORIGINALS_VIEWER_LIMIT), files, missing);
  }

  let output: SimulateOutput;
  try {
    output = await oneAtATime(() =>
      deps.run<SimulateOutput>(
        "model.simulate",
        { plan, repo: github, sha: robot.sourceRef } satisfies SimulateInput,
        sourceHandler(source),
        SIMULATE_LIMITS,
      ),
    );
  } catch (e) {
    if (!(e instanceof SandboxError)) throw e;
    console.error(
      `Simulation check of ${robot.sourceRepo}: ${e.message}${e.detail ? ` (${e.detail})` : ""}`,
    );
    return refused(FAILED[e.code], files, missing);
  }
  // Loaded only with adjusted physics, but held back after a check by eye.
  const held = output.adjustments?.length
    ? heldSimulation(robot.sourceRepo)
    : null;
  if (held) return refused(held, files, missing);
  return save({ files, missing, ...output });
}
