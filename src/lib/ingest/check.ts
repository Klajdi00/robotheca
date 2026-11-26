import {
  bomFormatOf,
  type BomLine,
  decodeBomBytes,
  MAX_BOM_BYTES,
  parseBom,
  proseTotal,
  type StatedTotal,
} from "@/lib/bom";
import type { CommercialUse } from "@/lib/licenses";
import { parseRobotYaml, type RobotYaml } from "@/lib/robot-yaml";
import {
  type ExecutableFiles,
  findExecutables,
  type RepoTree,
} from "@/lib/robots/executables";
import { isPhotoPath, photoTooLarge } from "@/lib/robots/photos";
import {
  partLinkProblems,
  type RobothecaPartLinks,
} from "@/lib/robots/part-links";
import { planModel, type PlannedModel } from "./model";
import {
  decodeRepoText,
  guideFiles,
  MAX_GUIDE_FILE_BYTES,
} from "@/lib/robots/guide";
import type { TreeEntry } from "@/lib/robots/repo-files";
import type { StatedCost } from "@/lib/robots/cost";
import { type ReadmeFacts, readmeFacts } from "@/lib/score/facts";
import {
  type BuildStepRecord,
  COMMIT_SHA,
  type GitHubRepo,
  parseGitHubRepo,
  recordFromRobotYaml,
  type RobotRecord,
} from "@/lib/robots/from-yaml";
import { scopeTree } from "@/lib/robots/folder";

// Check a robot.yaml against its repository at the pinned commit (paths,
// parts list, 3D model, part links); save.ts then saves it. Used by the seed
// and by the GitHub import. Repository files are only read, never executed.

export interface RepoSource {
  /** Every file at a commit, with its size in bytes. */
  tree(repo: GitHubRepo, sha: string): Promise<RepoTree>;
  /** Raw bytes of one file at a commit. */
  file(
    repo: GitHubRepo,
    sha: string,
    path: string,
    maxBytes?: number,
  ): Promise<Uint8Array>;
}

export interface EditorialOptions {
  /** Parts tables of the BOM file to read (see parseBom). */
  bomTables?: number[];
  /**
   * Editorial commercial-use override, stored in the database only (never in
   * robot.yaml), shown on the page with its note.
   */
  commercialUse?: { value: CommercialUse; note: string };
  /**
   * part_links added by Robotheca, not by the creator, with the evidence.
   * Database only (never in robot.yaml); only matches that are certain.
   */
  partLinks?: RobothecaPartLinks;
  /**
   * The robot's own folder, when its repository holds several robots
   * (src/lib/robots/folder.ts): the files kept with the robot, its
   * programs and its README are those of its folder, never a neighbour's.
   */
  folder?: string | null;
}

export type BomOutcome =
  | {
      status: "read";
      lines: BomLine[];
      tables: number[];
      partsTables: number;
      /** The total the file states in its prose ("TOTAL:49713CNY"). */
      statedTotal?: StatedTotal;
    }
  | { status: "none" }
  | { status: "unreadable"; reason: string };

export interface RobotCheck {
  file: string;
  /** False when the robot cannot be loaded; `problems` says why. */
  ok: boolean;
  problems: string[];
  robot?: RobotYaml;
  record?: { robot: RobotRecord; buildSteps: BuildStepRecord[] };
  hasUrdf: boolean;
  image?: { path: string; sizeKb: number };
  bom: BomOutcome;
  override?: EditorialOptions["commercialUse"];
  partLinks?: RobothecaPartLinks;
  /** 3D model plan (or why the URDF could not be read). */
  model?: PlannedModel;
  /** Programs, scripts and firmware in the repository (warning on the page). */
  executables?: ExecutableFiles | null;
  /**
   * Every file at the pinned commit, [path, size], for the project files
   * browser (Robot.repoTree). Up to MAX_TREE_FILES.
   */
  tree?: Array<[string, number]>;
  /**
   * The README as the buildability score measures it (Phase 9): null when
   * the repository has none, undefined when it could not be read.
   */
  readme?: ReadmeFacts | null;
  /**
   * The cost the creator writes in prose (Robot.statedCost, 2026-10-21): a
   * range in the README, or else the parts list's stated total.
   */
  statedCost?: StatedCost | null;
}

/** Files kept for the project files browser (more are rare and huge). */
export const MAX_TREE_FILES = 5000;

/**
 * The file list kept for the project files browser: in a very large
 * repository, the files nearest the root (README, LICENSE, docs) first, then
 * sorted by path.
 */
export function capTree(
  entries: Array<[string, number]>,
): Array<[string, number]> {
  const depth = (p: string) => p.split("/").length;
  return [...entries]
    .sort(([a], [b]) => depth(a) - depth(b) || a.localeCompare(b))
    .slice(0, MAX_TREE_FILES)
    .sort(([a], [b]) => a.localeCompare(b));
}

function existsIn(tree: Map<string, number>, path: string) {
  const clean = path.replace(/^\.\//, "").replace(/\/$/, "");
  if (tree.has(clean)) return true;
  for (const key of tree.keys()) if (key.startsWith(`${clean}/`)) return true;
  return false;
}

export async function checkRobot(
  file: string,
  yamlText: string,
  source: RepoSource,
  options: EditorialOptions = {},
): Promise<RobotCheck> {
  const check: RobotCheck = {
    file,
    ok: false,
    problems: [],
    hasUrdf: false,
    bom: { status: "none" },
    override: options.commercialUse,
    partLinks: options.partLinks,
  };

  const parsed = parseRobotYaml(yamlText);
  if (!parsed.ok) {
    check.problems.push(
      ...parsed.errors.map(
        (e) => `robot.yaml: ${e.path || "file"}: ${e.message}`,
      ),
    );
    return check;
  }
  const robot = parsed.robot;
  check.robot = robot;

  const github = parseGitHubRepo(robot.source.repository);
  const sha = robot.source.ref ?? "";
  if (!github)
    check.problems.push("source.repository is not a GitHub repository");
  if (!COMMIT_SHA.test(sha)) {
    check.problems.push("source.ref must be a full 40-character commit SHA");
  }
  if (!github || !COMMIT_SHA.test(sha)) return check;

  let tree: RepoTree;
  try {
    tree = await source.tree(github, sha);
  } catch (e) {
    check.problems.push(`cannot read the repository at ${sha}: ${String(e)}`);
    return check;
  }

  // Every path robot.yaml points to must exist at the pinned commit.
  const files = robot.files ?? {};
  const paths: Array<[string, string]> = [
    ...Object.entries(files)
      .filter(([key]) => key !== "images")
      .map(
        ([key, value]) => [`files.${key}`, value as string] as [string, string],
      ),
    ...(files.images ?? []).map((p, i): [string, string] => [
      `files.images[${i}]`,
      p,
    ]),
    ...(robot.build_steps ?? [])
      .filter((s) => s.doc)
      .map((s, i): [string, string] => [`build_steps[${i}].doc`, s.doc!]),
  ];
  for (const [field, path] of paths) {
    if (!existsIn(tree, path))
      check.problems.push(`${field}: ${path} is not in the repository`);
  }

  check.hasUrdf = !!files.urdf && existsIn(tree, files.urdf);

  // An image is optional (the page has a no-photo state), but a listed one
  // must be a real image of reasonable size.
  const imagePath = files.images?.[0];
  const imageSize = imagePath ? tree.get(imagePath) : undefined;
  if (!imagePath || imageSize === undefined) {
    // none, or reported above as missing
  } else if (!isPhotoPath(imagePath)) {
    check.problems.push(`${imagePath} is not an image`);
  } else if (photoTooLarge(imagePath, imageSize)) {
    check.problems.push(
      `${imagePath} is too large (5 MB at most, 25 MB for an animated GIF)`,
    );
  } else {
    check.image = { path: imagePath, sizeKb: Math.round(imageSize / 1024) };
  }

  // The parts list never blocks a robot: unreadable means an empty list.
  if (files.bom)
    check.bom = await readBom(github, sha, files.bom, tree, source, options);

  // A 3D model that cannot be read never blocks a robot: no viewer instead.
  check.model = await planModel(robot, github, sha, tree, source);
  // A robot in a folder keeps its folder's files, with the root README,
  // the root licences and what its own file names outside the folder.
  const own = scopeTree(
    tree,
    options.folder ?? null,
    paths.map(([, path]) => path),
  );
  check.executables = findExecutables(own);
  check.tree = capTree([...own]);
  const readme = await measureReadme(
    github,
    sha,
    own,
    source,
    options.folder ?? null,
  );
  check.readme = readme?.facts ?? (readme === null ? null : undefined);
  // The creator's cost in prose: the README's range or total, else the
  // parts list's stated total.
  const bomTotal =
    check.bom.status === "read" && files.bom && check.bom.statedTotal
      ? { ...check.bom.statedTotal, path: files.bom }
      : null;
  // An unreadable README leaves it as it is, unless the parts list states one.
  check.statedCost =
    readme === undefined
      ? (bomTotal ?? undefined)
      : (readme?.stated ?? bomTotal);

  // part_links must point to a line of the parts list and to a link or mesh
  // of the 3D model.
  const bomLines = check.bom.status === "read" ? check.bom.lines.length : 0;
  const names = modelNames(check.model);
  if (robot.part_links) {
    check.problems.push(
      ...partLinkProblems("part_links", robot.part_links, bomLines, names),
    );
  }
  if (options.partLinks) {
    check.problems.push(
      ...partLinkProblems(
        "seed option partLinks",
        options.partLinks.links,
        bomLines,
        names,
      ),
    );
    if (!options.partLinks.evidence?.trim()) {
      check.problems.push(
        "seed option partLinks: say why each match is certain (evidence)",
      );
    }
  }

  check.record = recordFromRobotYaml(robot, yamlText, sha);
  check.ok = check.problems.length === 0;
  return check;
}

/**
 * The README's length and pictures, and the cost it states in prose (a range,
 * or a sentence that says "total"); null without a README, undefined when it
 * cannot be read.
 */
async function measureReadme(
  github: GitHubRepo,
  sha: string,
  tree: Map<string, number>,
  source: RepoSource,
  /** The robot's own folder: its README is measured, else the root's. */
  folder: string | null,
): Promise<
  { facts: ReadmeFacts; stated: StatedCost | null } | null | undefined
> {
  const entries = [...tree] as TreeEntry[];
  const path = guideFiles(entries, folder).readme;
  if (!path) return null;
  try {
    const text = decodeRepoText(
      await source.file(github, sha, path, MAX_GUIDE_FILE_BYTES),
    );
    const stated = proseTotal(text, true);
    return {
      facts: readmeFacts(text, path, entries, {
        owner: github.owner,
        name: github.repo,
      }),
      stated: stated ? { ...stated, path } : null,
    };
  } catch {
    return undefined;
  }
}

/** Link names and mesh files (paths and file names) of the 3D model. */
function modelNames(model: PlannedModel | undefined): Set<string> {
  const names = new Set<string>();
  if (!model || "error" in model) return names;
  for (const link of model.urdf?.links ?? []) names.add(link.name);
  for (const file of model.plan.files) {
    if (file.path === model.plan.urdfPath) continue;
    names.add(file.path);
    names.add(file.path.split("/").pop()!);
  }
  return names;
}

async function readBom(
  github: GitHubRepo,
  sha: string,
  path: string,
  tree: Map<string, number>,
  source: RepoSource,
  options: EditorialOptions,
): Promise<BomOutcome> {
  const format = bomFormatOf(path);
  if (!format)
    return { status: "unreadable", reason: "not a CSV or Markdown file" };
  const size = tree.get(path);
  if (size === undefined)
    return { status: "unreadable", reason: "file not found" };
  if (size > MAX_BOM_BYTES)
    return { status: "unreadable", reason: "file too large" };

  let text: string;
  try {
    text = decodeBomBytes(await source.file(github, sha, path));
  } catch (e) {
    return { status: "unreadable", reason: `download failed: ${String(e)}` };
  }
  const result = parseBom(text, format, { tables: options.bomTables });
  if (!result.ok) return { status: "unreadable", reason: result.reason };
  return {
    status: "read",
    lines: result.lines,
    tables: result.tablesUsed,
    partsTables: result.partsTables,
    ...(result.statedTotal && { statedTotal: result.statedTotal }),
  };
}
