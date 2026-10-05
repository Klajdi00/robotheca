// A sandboxed child process (docs/SECURITY.md §1.3): parses repository files
// and converts 3D models. It has no environment, no database and no network
// of its own: every file comes from the parent, with the parent's limits.

import type { GitHubReader } from "@/lib/github";
import { analyseRepo } from "@/lib/import/analyse";
import type { RepoRef } from "@/lib/import/url";
import {
  checkRobot,
  type EditorialOptions,
  type RepoSource,
  type RobotCheck,
} from "@/lib/ingest/check";
import { buildModel, type ModelRecord } from "@/lib/ingest/model";
import { parseGitHubRepo } from "@/lib/robots/from-yaml";
import { repoTree } from "@/lib/robots/executables";
import { request, serve } from "./child-runtime";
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

export const tasks = {
  async "import.analyse"(input: { ref: RepoRef }) {
    return analyseRepo(parentReader(), input.ref);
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
};

serve(tasks);
