// A sandboxed child process (docs/SECURITY.md §1.3): parses repository files
// and converts 3D models. It has no environment, no database and no network
// of its own: every file comes from the parent, with the parent's limits.

import type { GitHubReader } from "@/lib/github";
import { analyseRepo } from "@/lib/import/analyse";
import type { ChosenFiles } from "@/lib/import/classify";
import type { RepoRef } from "@/lib/import/url";
import {
  checkRobot,
  type EditorialOptions,
  type RepoSource,
  type RobotCheck,
} from "@/lib/ingest/check";
import { buildModel, type ModelRecord } from "@/lib/ingest/model";
import {
  buildPreviewGlb,
  MAX_STEP_FILE_BYTES,
  type ModelFile,
  type PreviewSource,
} from "@/lib/model";
import { parseStep, StepError } from "@/lib/model/step";
import {
  convertUrdfPreview,
  type UrdfPreviewInput,
  type UrdfPreviewOutput,
} from "@/lib/model/urdf-convert";
import {
  decodeRepoText,
  guideLanguage,
  MAX_GUIDE_DOCS,
  MAX_GUIDE_FILE_BYTES,
  type SourceLanguage,
  splitMarkdown,
  visibleMarkdown,
} from "@/lib/robots/guide";
import { type GitHubRepo, parseGitHubRepo } from "@/lib/robots/from-yaml";
import { repoTree } from "@/lib/robots/executables";
import {
  type repoFetcher,
  ViewerError,
} from "@/components/robots/model-viewer/download";
import { compileModel } from "@/lib/simulate/compile";
import type { SimulateInput, SimulateOutput } from "@/lib/simulate/job";
import {
  failedPhysics,
  judgePhysics,
  measurePhysics,
  type PhysicsCheck,
} from "@/lib/simulate/physics";
import { request, serve } from "./child-runtime";
import { codeOf } from "./protocol";
import type { PreviewPolicy, TreeEntries } from "./handlers";

/** A GitHub reader whose every call goes to the parent. */
function parentReader(): GitHubReader {
  const unavailable = () =>
    Promise.reject(new Error("Not available in the worker child"));
  return {
    repo: (owner, name) => request("reader.repo", [owner, name]),
    commit: (owner, name, ref) => request("reader.commit", [owner, name, ref]),
    tree: async (owner, name, sha) =>
      repoTree(
        (await request<TreeEntries>("reader.tree", [owner, name, sha])).entries,
      ),
    file: (owner, name, sha, path, maxBytes) =>
      request("reader.file", [owner, name, sha, path, maxBytes]),
    lfsPointer: unavailable,
    isPublicMember: unavailable,
    loginOf: unavailable,
  };
}

/** A RepoSource (used by checkRobot) whose every call goes to the parent. */
function parentSource(): RepoSource {
  return {
    tree: async (repo, sha) =>
      repoTree(
        (await request<TreeEntries>("source.tree", [repo, sha])).entries,
      ),
    file: (repo, sha, path, maxBytes) =>
      request("source.file", [repo, sha, path, maxBytes]),
  };
}

export interface CheckInput {
  file: string;
  yamlText: string;
  options?: EditorialOptions;
  /** False: check only (the seed's dry run). */
  buildModel: boolean;
}

export interface CheckOutput {
  check: RobotCheck;
  /** Undefined when not built; null when the robot has no 3D model. */
  model?: ModelRecord | null;
}

export interface TextsInput {
  repo: GitHubRepo;
  sha: string;
  /** The README first, then the guide documents (src/lib/robots/guide.ts). */
  paths: string[];
}

export interface RepoText {
  path: string;
  /** As GitHub shows it: HTML comments left out. */
  text: string;
  /** Null when written in English. */
  language: SourceLanguage | null;
  /** Pieces to translate (empty for English). */
  pieces: string[];
}

export interface StepInput {
  repo: GitHubRepo;
  sha: string;
  /** The plan's STEP files (src/lib/model/plan.ts planStepModel). */
  files: ModelFile[];
  source: PreviewSource;
}

/** A STEP file left out of the preview, and why. */
export interface SkippedStep {
  path: string;
  reason: "too_large" | "no_shapes";
}

export interface StepOutput {
  glb: Uint8Array;
  triangles: number;
  skipped: SkippedStep[];
}

/** Triangles in one robot's STEP preview, at most. */
export const MAX_STEP_TRIANGLES = 4_000_000;

/**
 * Errors that leave one STEP file out instead of failing the preview: too
 * large to download, or nothing to show (not STEP, unreadable, or no shapes,
 * like SolidWorks assemblies that only point to other files).
 */
const SKIPPED = new Map<string, SkippedStep["reason"]>([
  ["too_large", "too_large"],
  ["not_step", "no_shapes"],
  ["unreadable", "no_shapes"],
  ["no_shapes", "no_shapes"],
]);

export const tasks = {
  async "import.analyse"(input: {
    ref: RepoRef;
    chosen?: ChosenFiles;
    /** The robot's own folder, when its repository holds several robots. */
    folder?: string | null;
  }) {
    return analyseRepo(
      parentReader(),
      input.ref,
      input.chosen,
      input.folder ?? null,
    );
  },

  async "robot.check"(input: CheckInput): Promise<CheckOutput> {
    const source = parentSource();
    const check = await checkRobot(
      input.file,
      input.yamlText,
      source,
      input.options,
    );
    if (!input.buildModel || !check.ok || !check.record || !check.robot) {
      return { check };
    }
    const github = parseGitHubRepo(check.robot.source.repository);
    if (!github || !check.model || !("plan" in check.model)) {
      return { check, model: null };
    }
    // What the database says about this robot (opt-out, override): the
    // parent knows; we only have the slug.
    const policy = await request<PreviewPolicy>("policy", [
      check.record.robot.slug,
    ]);
    const model = await buildModel({
      model: check.model,
      robot: check.robot,
      github,
      sha: check.record.robot.sourceRef,
      source,
      // Same rule as saveRobot: the editorial option, else an override
      // already in the database, else the licenses.
      commercialUse:
        check.override?.value ??
        policy.commercialUseOverride ??
        check.record.robot.commercialUse,
      previewOptOut: policy.previewOptOut,
    });
    return { check, model };
  },

  async "robot.texts"(input: TextsInput): Promise<RepoText[]> {
    const source = parentSource();
    const texts: RepoText[] = [];
    for (const path of input.paths.slice(0, MAX_GUIDE_DOCS + 2)) {
      let bytes: Uint8Array;
      try {
        bytes = await source.file(
          input.repo,
          input.sha,
          path,
          MAX_GUIDE_FILE_BYTES,
        );
      } catch (e) {
        if (codeOf(e) === "not_found" || codeOf(e) === "too_large") continue;
        throw e;
      }
      const text = visibleMarkdown(decodeRepoText(bytes));
      const language = guideLanguage(text);
      texts.push({
        path,
        text,
        language,
        pieces: language ? splitMarkdown(text) : [],
      });
    }
    return texts;
  },

  // A URDF preview converted again with its joints (track C, the 3D
  // viewer's step 2): src/lib/model/urdf-convert.ts.
  async "model.urdf"(input: UrdfPreviewInput): Promise<UrdfPreviewOutput> {
    return convertUrdfPreview(parentSource(), input);
  },

  async "model.step"(input: StepInput): Promise<StepOutput> {
    const source = parentSource();
    const parts: Array<{ path: string; positions: Float32Array<ArrayBuffer> }> =
      [];
    const skipped: SkippedStep[] = [];
    let triangles = 0;
    for (const file of input.files) {
      let positions: Float32Array<ArrayBuffer>;
      try {
        positions = await parseStep(
          await source.file(
            input.repo,
            input.sha,
            file.path,
            MAX_STEP_FILE_BYTES,
          ),
        );
      } catch (e) {
        const reason = SKIPPED.get(codeOf(e) ?? "");
        if (!reason) throw e;
        skipped.push({ path: file.path, reason });
        continue;
      }
      triangles += positions.length / 9;
      if (triangles > MAX_STEP_TRIANGLES) {
        throw new StepError("too many triangles for a preview", "too_detailed");
      }
      parts.push({ path: file.path, positions });
    }
    if (parts.length === 0) {
      throw new StepError(
        "no STEP file could be converted",
        skipped.every((s) => s.reason === "too_large")
          ? "too_large"
          : "no_shapes",
      );
    }
    const preview = await buildPreviewGlb(
      { kind: "parts", parts },
      input.source,
    );
    return { ...preview, skipped };
  },

  async "model.simulate"(input: SimulateInput): Promise<SimulateOutput> {
    const source = parentSource();
    const { default: loadMujoco } = await import("@mujoco/mujoco");
    const mujoco = await loadMujoco();
    // The browser's loader, with the parent's GitHub reads (it follows Git
    // LFS itself) in place of the browser's downloads.
    let total = 0;
    const fetcher: typeof repoFetcher = () => async (path, options) => {
      let bytes: Uint8Array;
      try {
        bytes = await source.file(
          input.repo,
          input.sha,
          path,
          input.plan.limit,
        );
      } catch (e) {
        if (codeOf(e) === "too_large")
          throw new ViewerError("too-large", `${path} is too large`);
        throw new ViewerError("download", `${path} could not be downloaded`);
      }
      total += bytes.byteLength;
      if (total > input.plan.limit)
        throw new ViewerError("too-large", "The original files are too large");
      options.onBytes(bytes.byteLength);
      return bytes as Uint8Array<ArrayBuffer>;
    };
    try {
      const { model, source: loaded } = await compileModel(
        mujoco,
        input.plan,
        { onProgress() {}, onStage() {} },
        new AbortController().signal,
        fetcher,
      );
      // The settle test with gravity (Sim-ready, BUILD_PLAN 2b).
      let physics: PhysicsCheck;
      try {
        physics = judgePhysics(measurePhysics(mujoco, model));
      } catch (e) {
        physics = failedPhysics(e instanceof Error ? e.message : String(e));
      } finally {
        model.delete();
      }
      return {
        ok: true,
        source: loaded.kind,
        error: null,
        ...(loaded.adjustments && { adjustments: loaded.adjustments }),
        physics,
      };
    } catch (e) {
      if (e instanceof ViewerError) {
        return { ok: false, source: null, error: e.message };
      }
      throw e;
    }
  },
};

serve(tasks);
