import {
  bomFormatOf,
  type BomLine,
  decodeBomBytes,
  MAX_BOM_BYTES,
  parseBom,
} from "../../src/lib/bom";
import { Prisma, type PrismaClient } from "../../src/generated/prisma/client";
import {
  classifyRobotLicenses,
  type CommercialUse,
} from "../../src/lib/licenses";
import { parseRobotYaml, type RobotYaml } from "../../src/lib/robot-yaml";
import {
  partLinkProblems,
  type RobothecaPartLinks,
} from "../../src/lib/robots/part-links";
import { type ModelRecord, modelData, planSeedModel, previewRefusal, type SeedModel } from "./model";
import {
  type BuildStepRecord,
  COMMIT_SHA,
  type GitHubRepo,
  parseGitHubRepo,
  recordFromRobotYaml,
  type RobotRecord,
} from "../../src/lib/robots/from-yaml";

// Seed robots: check each seed/*.robot.yaml against its pinned commit on
// GitHub, read its BOM, then (unless dry run) write it to the database.
// Repository files are only read, never executed.

export interface RepoSource {
  /** Every file at a commit, with its size in bytes. */
  tree(repo: GitHubRepo, sha: string): Promise<Map<string, number>>;
  /** Raw bytes of one file at a commit. */
  file(
    repo: GitHubRepo,
    sha: string,
    path: string,
    maxBytes?: number,
  ): Promise<Uint8Array>;
}

export interface SeedOptions {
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
}

export type BomOutcome =
  | { status: "read"; lines: BomLine[]; tables: number[]; partsTables: number }
  | { status: "none" }
  | { status: "unreadable"; reason: string };

export interface SeedCheck {
  file: string;
  /** False when the robot cannot be loaded; `problems` says why. */
  ok: boolean;
  problems: string[];
  robot?: RobotYaml;
  record?: { robot: RobotRecord; buildSteps: BuildStepRecord[] };
  hasUrdf: boolean;
  image?: { path: string; sizeKb: number };
  bom: BomOutcome;
  override?: SeedOptions["commercialUse"];
  partLinks?: RobothecaPartLinks;
  /** 3D model plan (or why the URDF could not be read). */
  model?: SeedModel;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;

function existsIn(tree: Map<string, number>, path: string) {
  const clean = path.replace(/^\.\//, "").replace(/\/$/, "");
  if (tree.has(clean)) return true;
  for (const key of tree.keys()) if (key.startsWith(`${clean}/`)) return true;
  return false;
}

export async function checkSeed(
  file: string,
  yamlText: string,
  source: RepoSource,
  options: SeedOptions = {},
): Promise<SeedCheck> {
  const check: SeedCheck = {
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
      ...parsed.errors.map((e) => `robot.yaml: ${e.path || "file"}: ${e.message}`),
    );
    return check;
  }
  const robot = parsed.robot;
  check.robot = robot;

  const github = parseGitHubRepo(robot.source.repository);
  const sha = robot.source.ref ?? "";
  if (!github) check.problems.push("source.repository is not a GitHub repository");
  if (!COMMIT_SHA.test(sha)) {
    check.problems.push("source.ref must be a full 40-character commit SHA");
  }
  if (!github || !COMMIT_SHA.test(sha)) return check;

  let tree: Map<string, number>;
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
      .map(([key, value]) => [`files.${key}`, value as string] as [string, string]),
    ...(files.images ?? []).map((p, i): [string, string] => [`files.images[${i}]`, p]),
    ...(robot.build_steps ?? [])
      .filter((s) => s.doc)
      .map((s, i): [string, string] => [`build_steps[${i}].doc`, s.doc!]),
  ];
  for (const [field, path] of paths) {
    if (!existsIn(tree, path)) check.problems.push(`${field}: ${path} is not in the repository`);
  }

  check.hasUrdf = !!files.urdf && existsIn(tree, files.urdf);

  // An image is optional (the page has a no-photo state), but a listed one
  // must be a real image of reasonable size.
  const imagePath = files.images?.[0];
  const imageSize = imagePath ? tree.get(imagePath) : undefined;
  if (!imagePath || imageSize === undefined) {
    // none, or reported above as missing
  } else if (!IMAGE_EXT.test(imagePath)) {
    check.problems.push(`${imagePath} is not an image`);
  } else if (imageSize > MAX_IMAGE_BYTES) {
    check.problems.push(`${imagePath} is larger than 5 MB`);
  } else {
    check.image = { path: imagePath, sizeKb: Math.round(imageSize / 1024) };
  }

  // The parts list never blocks a robot: unreadable means an empty list.
  if (files.bom) check.bom = await readBom(github, sha, files.bom, tree, source, options);

  // A 3D model that cannot be read never blocks a robot: no viewer instead.
  check.model = await planSeedModel(robot, github, sha, tree, source);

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
      check.problems.push("seed option partLinks: say why each match is certain (evidence)");
    }
  }

  check.record = recordFromRobotYaml(robot, yamlText, sha);
  check.ok = check.problems.length === 0;
  return check;
}

/** Link names and mesh files (paths and file names) of the 3D model. */
function modelNames(model: SeedModel | undefined): Set<string> {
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
  options: SeedOptions,
): Promise<BomOutcome> {
  const format = bomFormatOf(path);
  if (!format) return { status: "unreadable", reason: "not a CSV or Markdown file" };
  const size = tree.get(path);
  if (size === undefined) return { status: "unreadable", reason: "file not found" };
  if (size > MAX_BOM_BYTES) return { status: "unreadable", reason: "file too large" };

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
  };
}

/**
 * Write one checked robot: create or update by slug, replace its BOM and
 * steps. A commercial-use override from the seed options is stored; without
 * one, an override already in the database is kept.
 */
export async function writeSeed(
  prisma: PrismaClient,
  check: SeedCheck,
  model?: ModelRecord | null,
) {
  if (!check.ok || !check.record) throw new Error(`${check.file} is not loadable`);
  const { robot, buildSteps } = check.record;
  const lines = check.bom.status === "read" ? check.bom.lines : [];
  // Json columns: Prisma needs DbNull to clear a value on update.
  const json = <T>(value: T | null) => value ?? Prisma.DbNull;

  return prisma.$transaction(async (tx) => {
    const existing = await tx.robot.findUnique({
      where: { slug: robot.slug },
      select: {
        commercialUseOverride: true,
        commercialUseNote: true,
        robothecaPartLinks: true,
      },
    });
    const override =
      check.override ??
      (existing?.commercialUseOverride
        ? { value: existing.commercialUseOverride, note: existing.commercialUseNote ?? "" }
        : undefined);

    const data = {
      ...robot,
      status: "PUBLISHED" as const,
      commercialUse: override?.value ?? robot.commercialUse,
      commercialUseOverride: override?.value ?? null,
      commercialUseNote: override?.note ?? null,
      files: json(robot.files),
      software: json(robot.software),
      aiModels: json(robot.aiModels),
      specs: json(robot.specs),
      partLinks: json(robot.partLinks),
      // Like the override: the seed option, else what is in the database.
      robothecaPartLinks: check.partLinks
        ? (check.partLinks as unknown as Prisma.InputJsonValue)
        : ((existing?.robothecaPartLinks as Prisma.InputJsonValue | null) ??
          Prisma.DbNull),
      closedParts: json(robot.closedParts),
      externalLinks: json(robot.externalLinks),
    };
    const saved = await tx.robot.upsert({
      where: { slug: robot.slug },
      create: data,
      update: data,
    });
    await tx.bomItem.deleteMany({ where: { robotId: saved.id } });
    await tx.buildStep.deleteMany({ where: { robotId: saved.id } });
    if (lines.length > 0) {
      await tx.bomItem.createMany({
        data: lines.map((line) => ({ robotId: saved.id, ...line })),
      });
    }
    if (buildSteps.length > 0) {
      await tx.buildStep.createMany({
        data: buildSteps.map((step) => ({ robotId: saved.id, ...step })),
      });
    }
    if (model) {
      const data = modelData(model);
      await tx.robotModel.upsert({
        where: { robotId: saved.id },
        create: { robotId: saved.id, ...data },
        update: data,
      });
    } else if (model === null) {
      await tx.robotModel.deleteMany({ where: { robotId: saved.id } });
    }
    return saved;
  });
}

/** One row of the table shown before seeding. */
export function summaryRow(check: SeedCheck) {
  const robot = check.robot;
  const licenses = robot ? classifyRobotLicenses(robot.license) : undefined;
  const bom =
    check.bom.status === "read"
      ? `yes: ${check.bom.lines.length} parts (tables ${check.bom.tables.join(", ")} of ${check.bom.partsTables})`
      : check.bom.status === "none"
        ? "no file"
        : `no: ${check.bom.reason}`;
  return {
    robot: robot?.name ?? check.file,
    repository: robot?.source.repository.replace("https://github.com/", "") ?? "",
    commit: (robot?.source.ref ?? "").slice(0, 7),
    hardware: licenses?.hardware.expression ?? robot?.license.hardware ?? "",
    software: licenses?.software.expression ?? robot?.license.software ?? "",
    commercialUse: check.override
      ? `${check.override.value} (override: ${check.override.note})`
      : (licenses?.commercialUse ?? ""),
    closedParts: (robot?.closed_parts ?? []).map((p) => p.name).join(", ") || "none",
    partLinks: partLinksSummary(check),
    urdf: check.hasUrdf ? "yes" : "no",
    bom,
    image: check.image ? `yes (${check.image.sizeKb} KB)` : "no",
    model: modelSummary(check, licenses?.commercialUse),
    status: check.ok ? "ready" : `NOT LOADABLE: ${check.problems.join("; ")}`,
  };
}

function partLinksSummary(check: SeedCheck): string {
  const creator = Object.keys(check.robot?.part_links ?? {}).length;
  const robotheca = Object.keys(check.partLinks?.links ?? {}).length;
  if (!creator && !robotheca) return "none";
  return [
    creator && `${creator} from robot.yaml`,
    robotheca && `${robotheca} added by Robotheca`,
  ]
    .filter(Boolean)
    .join(", ");
}

function modelSummary(check: SeedCheck, licenseUse?: CommercialUse): string {
  const model = check.model;
  if (!model) return "none";
  if ("error" in model) return `none: ${model.error}`;
  const { plan } = model;
  const size = `${(plan.originalBytes / 1e6).toFixed(1)} MB`;
  const what = plan.kind === "URDF" ? `URDF, ${plan.files.length - 1} meshes` : `${plan.files.length} parts`;
  const missing = plan.missing.length ? `, ${plan.missing.length} missing` : "";
  const use = check.override?.value ?? licenseUse ?? "UNKNOWN";
  // Opt-outs live in the database: the real run checks them.
  const refusal = previewRefusal(use, false);
  return `${what} (${size}${missing}); ${refusal ? "original files" : "preview"}`;
}
