import {
  bomFormatOf,
  decodeBomBytes,
  MAX_BOM_BYTES,
  parseBom,
} from "@/lib/bom";
import { type GitHubReader, type RepoInfo } from "@/lib/github";
import type { RepoSource } from "@/lib/ingest/check";
import { parseUrdf, planUrdfModel } from "@/lib/model";
import type { ModelPlan } from "@/lib/model/plan";
import { MAX_URDF_BYTES } from "@/lib/model/urdf";
import { parseRobotYaml, type RobotYaml } from "@/lib/robot-yaml";
import {
  type ExecutableFiles,
  findExecutables,
} from "@/lib/robots/executables";
import { type OrderLink, orderLinksIn } from "@/lib/robots/order-links";
import {
  type ChosenFiles,
  type Classified,
  classifyTree,
  type FileOptions,
  fileOptions,
  type Folder,
  rankPhotos,
} from "./classify";
import { scopeTree } from "@/lib/robots/folder";
import { type ReadmeClaims, readmeClaims } from "./readme-claims";
import { readmeImages } from "./readme-images";
import { bomFileFor, notBomFilesFor } from "./bom-files";
import { withFrozenLicenses } from "./frozen-licenses";
import {
  assignLicenses,
  type FoundLicenses,
  identifyLicenseText,
  type LicenseFile,
} from "./licenses";
import { folderLicenses } from "./folder-licenses";
import type { RepoRef } from "./url";
import {
  type ReadmeFacts,
  readmeFacts,
  type TreeFacts,
  treeFacts,
} from "@/lib/score/facts";

// Step 2 of the import: what is in the repository, at a pinned commit.
// Everything is read as data with size limits; nothing is executed.

const MAX_LICENSE_BYTES = 128 * 1024;
const MAX_LICENSE_FILES = 6;
const MAX_ROBOT_YAML_BYTES = 64 * 1024;
const MAX_README_BYTES = 512 * 1024;
const MAX_URDFS = 6;
const MAX_BOM_TRIES = 4;

export interface UrdfOption {
  path: string;
  meshes: number;
  missing: number;
  bytes: number;
  /** Why it cannot be shown, when it cannot. */
  error?: string;
  /**
   * The files the 3D view loads (item 15: the review step's preview).
   * Absent in analyses made before, and when the URDF cannot be shown.
   */
  plan?: ModelPlan;
}

export interface Analysis {
  repo: {
    owner: string;
    ownerId: number;
    ownerType: RepoInfo["owner"]["type"];
    name: string;
    url: string;
    description: string | null;
    defaultBranch: string;
    fork: boolean;
    archived: boolean;
  };
  ref: string;
  commitSha: string;
  fileCount: number;
  found: Omit<Classified, "urdfs" | "partsFolders"> & {
    partsFolders: Folder[];
  };
  /** URDF files, the most complete first. */
  urdfs: UrdfOption[];
  licenses: FoundLicenses;
  robotYaml:
    { ok: true; robot: RobotYaml } | { ok: false; errors: string[] } | null;
  bom: { path: string; lines: number; currencies: string[] } | null;
  bomTried: Array<{ path: string; reason: string }>;
  readme: { path: string; chars: number } | null;
  /** Programs, scripts and firmware (docs/SECURITY.md §1.1). */
  executables: ExecutableFiles | null;
  /**
   * "Order this board" (2026-10-14): the creator's own PCBWay or Elecrow
   * project pages linked in the README or robot.yaml's external_links.
   * Absent in analyses made before.
   */
  orderLinks?: OrderLink[];
  /**
   * What the buildability score measures (Phase 9), so the review shows the
   * score the robot will get. Absent in analyses made before.
   */
  score?: {
    tree: TreeFacts;
    bom: { lines: number; priced: number; linked: number } | null;
    readme: ReadmeFacts | null;
  };
  /**
   * The README's title and the licenses its license lines name (2026-10-15,
   * for the batch's checks: a board's title, a README that names another
   * license than the files). Never used as the license. Absent in analyses
   * made before.
   */
  readmeClaims?: ReadmeClaims;
  /**
   * Every URDF and every print or CAD folder, for the card's choices when
   * detection missed them (item 15, 2026-11-04). Absent in analyses made
   * before.
   */
  options?: FileOptions;
  /** What the person chose, when this is a second reading with choices. */
  chosen?: ChosenFiles;
  /**
   * The robot's own folder, in a repository that holds several robots
   * (src/lib/robots/folder.ts): only that folder was read, with the root
   * README and the root licence files. Absent: the whole repository.
   */
  folder?: string;
  /**
   * For a robot in a folder, which licence files were read as its own
   * (the owner's rule, folder-licenses.ts), and the two readings when the
   * folder's and the root's differ: a person then decides.
   */
  folderLicense?: {
    from: "folder" | "root" | "none";
    conflict: { folder: string[]; root: string[] } | null;
  };
}

/** RepoSource (used by the seed's checks) over the import's GitHub reader. */
export function repoSourceFrom(reader: GitHubReader): RepoSource {
  return {
    tree: (repo, sha) => reader.tree(repo.owner, repo.repo, sha),
    file: (repo, sha, path, maxBytes = 2 * 1024 * 1024) =>
      reader.file(repo.owner, repo.repo, sha, path, maxBytes),
  };
}

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

export async function analyseRepo(
  reader: GitHubReader,
  input: RepoRef,
  /** The person's choices on the card (item 15): read first, kept first. */
  chosen?: ChosenFiles,
  /** The robot's own folder: only it is read (src/lib/robots/folder.ts). */
  folder: string | null = null,
): Promise<{ analysis: Analysis; readmeText: string }> {
  const repo = await reader.repo(input.owner, input.repo);
  const { login: owner } = repo.owner;
  const name = repo.name;
  const ref = input.ref ?? repo.defaultBranch;
  const sha = await reader.commit(owner, name, ref);
  // A robot in a folder sees its folder, the root README and the root
  // licence files; another robot's folder is never read.
  const tree = scopeTree(await reader.tree(owner, name, sha), folder);
  const get = (path: string, max: number) =>
    reader.file(owner, name, sha, path, max);

  // URDFs first: their mesh folders are not printable parts. The person's
  // URDF is read even when it is not among the first ones.
  const chosenUrdf =
    chosen?.urdf && tree.has(chosen.urdf) ? chosen.urdf : undefined;
  const urdfPaths = [
    ...(chosenUrdf ? [chosenUrdf] : []),
    ...[...tree.keys()].filter((p) => /\.urdf$/i.test(p) && p !== chosenUrdf),
  ].slice(0, MAX_URDFS);
  const urdfs: UrdfOption[] = [];
  const meshFolders = new Set<string>();
  // The URDFs' meshes are the robot's look, not parts to print.
  const urdfMeshes = new Set<string>();
  for (const path of urdfPaths) {
    const size = tree.get(path) ?? 0;
    if (size > MAX_URDF_BYTES) {
      urdfs.push({
        path,
        meshes: 0,
        missing: 0,
        bytes: size,
        error: "too large",
      });
      continue;
    }
    try {
      const plan = planUrdfModel(
        path,
        parseUrdf(text(await get(path, MAX_URDF_BYTES))),
        tree,
      );
      const meshes = plan.files.filter((f) => f.path !== path);
      for (const m of meshes) {
        meshFolders.add(m.path.split("/").slice(0, -1).join("/"));
        urdfMeshes.add(m.path);
      }
      urdfs.push({
        path,
        meshes: meshes.length,
        missing: plan.missing.length,
        bytes: plan.originalBytes,
        // A URDF without one mesh found would show an empty model.
        ...(meshes.length === 0
          ? { error: "none of its meshes were found" }
          : { plan }),
      });
    } catch (e) {
      urdfs.push({
        path,
        meshes: 0,
        missing: 0,
        bytes: size,
        error: (e as Error).message,
      });
    }
  }
  const chosenFirst = (u: UrdfOption) =>
    Number(u.path === chosenUrdf && !u.error);
  urdfs.sort(
    (a, b) =>
      chosenFirst(b) - chosenFirst(a) ||
      Number(!!a.error) - Number(!!b.error) ||
      a.missing - b.missing ||
      b.meshes - a.meshes,
  );

  const classified = classifyTree(tree, [...meshFolders], chosen, folder ?? "");

  const licenseFiles: LicenseFile[] = [];
  for (const path of classified.licenseFiles.slice(0, MAX_LICENSE_FILES)) {
    try {
      licenseFiles.push({
        path,
        id: identifyLicenseText(text(await get(path, MAX_LICENSE_BYTES))),
      });
    } catch {
      licenseFiles.push({ path, id: null });
    }
  }
  // Read first: the license reader uses it to split a code license and a
  // design license kept in two root files.
  let readmeText = "";
  if (classified.readme) {
    try {
      readmeText = text(await get(classified.readme, MAX_README_BYTES));
    } catch {
      readmeText = "";
    }
  }
  // Six robots' licenses stay as their pages show them until the owner
  // decides (frozen-licenses.ts). A robot in a folder takes its folder's
  // licence file when there is one, else the root's; both and different:
  // a person decides (the owner, 2026-11-11; folder-licenses.ts).
  const inFolderRead = folder
    ? folderLicenses(licenseFiles, folder, repo.licenseSpdx, readmeText)
    : null;
  const licenses = inFolderRead
    ? inFolderRead.licenses
    : withFrozenLicenses(
        owner,
        name,
        assignLicenses(licenseFiles, repo.licenseSpdx, readmeText),
      );

  let robotYaml: Analysis["robotYaml"] = null;
  if (classified.robotYaml) {
    try {
      const parsed = parseRobotYaml(
        text(await get(classified.robotYaml, MAX_ROBOT_YAML_BYTES)),
      );
      robotYaml = parsed.ok
        ? { ok: true, robot: parsed.robot }
        : {
            ok: false,
            errors: parsed.errors.map(
              (e) => `${e.path || "file"}: ${e.message}`,
            ),
          };
    } catch (e) {
      robotYaml = { ok: false, errors: [(e as Error).message] };
    }
  }

  // The parts list: robotheca.yaml's file first, then one named for this
  // repository (bom-files.ts), then likely files, the README last.
  const named = bomFileFor(owner, name, folder);
  // An accessory's list (bom-files.ts) is never the robot's.
  const notBom = notBomFilesFor(owner, name, folder);
  const candidates = [
    ...(robotYaml?.ok && robotYaml.robot.files?.bom
      ? [robotYaml.robot.files.bom]
      : []),
    ...(named ? [named] : []),
    ...classified.bomCandidates.filter((p) => !notBom.has(p)),
  ].filter((p, i, all) => all.indexOf(p) === i && tree.has(p));
  let bom: Analysis["bom"] = null;
  let bomCounts: NonNullable<Analysis["score"]>["bom"] = null;
  const bomTried: Analysis["bomTried"] = [];
  for (const path of candidates.slice(0, MAX_BOM_TRIES)) {
    const format = bomFormatOf(path);
    if (!format) continue;
    if ((tree.get(path) ?? 0) > MAX_BOM_BYTES) {
      bomTried.push({ path, reason: "too large" });
      continue;
    }
    try {
      const result = parseBom(
        decodeBomBytes(await get(path, MAX_BOM_BYTES)),
        format,
      );
      if (result.ok && result.lines.length > 0) {
        const currencies = [
          ...new Set(
            result.lines
              .map((l): string | undefined => l.currency ?? undefined)
              .filter((c): c is string => !!c),
          ),
        ];
        bom = { path, lines: result.lines.length, currencies };
        bomCounts = {
          lines: result.lines.length,
          // A price without a count is one priced lot (decision 5, 2026-10-30).
          priced: result.lines.filter(
            (l) => l.unitPrice !== undefined || l.totalPrice !== undefined,
          ).length,
          linked: result.lines.filter((l) => l.supplierUrl || l.euSupplierUrl)
            .length,
        };
        break;
      }
      bomTried.push({
        path,
        reason: result.ok ? "no parts table" : result.reason,
      });
    } catch (e) {
      bomTried.push({ path, reason: (e as Error).message });
    }
  }

  // The photo (2026-10-14): pictures the README shows rank first, but each is
  // scored like the others, so a drawing, a diagram or a logo at the top of
  // a README is no longer taken as the robot's photo (rankPhotos).
  const { urdfs: _urdfs, ...classifiedRest } = classified;
  const shown = classified.readme
    ? readmeImages(readmeText, classified.readme, tree, { owner, name })
    : [];
  const found = {
    ...classifiedRest,
    images: rankPhotos(tree, {
      shown,
      names: [name],
      meshFolders: [...meshFolders],
    }).slice(0, 8),
  };
  const readmeScore = classified.readme
    ? readmeFacts(readmeText, classified.readme, [...tree], { owner, name })
    : null;
  return {
    analysis: {
      repo: {
        owner,
        ownerId: repo.owner.id,
        ownerType: repo.owner.type,
        name,
        url: repo.url,
        description: repo.description,
        defaultBranch: repo.defaultBranch,
        fork: repo.fork,
        archived: repo.archived,
      },
      ref,
      commitSha: sha,
      fileCount: tree.size,
      found,
      urdfs,
      licenses,
      robotYaml,
      bom,
      bomTried,
      readme: classified.readme
        ? { path: classified.readme, chars: readmeText.length }
        : null,
      executables: findExecutables(tree),
      // A fork's README is usually its upstream's: a project page linked
      // there was shared by someone else, so a fork gives none (an admin
      // can add the creator's own after checking).
      orderLinks: repo.fork
        ? []
        : orderLinksIn(
            [
              ...(classified.robotYaml && robotYaml?.ok
                ? [
                    {
                      path: classified.robotYaml,
                      text: (robotYaml.robot.external_links ?? [])
                        .map((l) => l.url)
                        .join("\n"),
                    },
                  ]
                : []),
              ...(classified.readme
                ? [{ path: classified.readme, text: readmeText }]
                : []),
            ],
            new Date().toISOString(),
          ),
      score: {
        tree: treeFacts(
          [...tree],
          urdfMeshes,
          readmeScore?.namesMujoco ?? false,
        ),
        bom: bomCounts,
        readme: readmeScore,
      },
      readmeClaims: readmeClaims(readmeText),
      options: fileOptions(tree),
      ...(chosen && { chosen }),
      ...(folder &&
        inFolderRead && {
          folder,
          folderLicense: {
            from: inFolderRead.from,
            conflict: inFolderRead.conflict,
          },
        }),
    },
    readmeText,
  };
}

/** One line per kind of file, for the LLM prompt and the "Files we found" list. */
export function fileSummary(analysis: Analysis): string[] {
  const { found, urdfs, bom } = analysis;
  const lines: string[] = [];
  const urdf = urdfs.find((u) => !u.error);
  if (urdf)
    lines.push(`Robot description (URDF): ${urdf.path}, ${urdf.meshes} meshes`);
  if (found.xacros.length)
    lines.push(`Xacro files (not read): ${found.xacros.length}`);
  const parts = found.partsFolders[0];
  if (parts)
    lines.push(
      `3D printable parts: ${parts.path || "(root)"}/ (${parts.count} files)`,
    );
  if (found.cad.count)
    lines.push(
      `CAD files: ${found.cad.count} in ${found.cad.path || "(root)"}/`,
    );
  if (found.electronics.count) {
    lines.push(
      `Electronics files: ${found.electronics.count} in ${found.electronics.path || "(root)"}/`,
    );
  }
  if (bom) lines.push(`Parts list: ${bom.path} (${bom.lines} lines)`);
  if (found.software.length)
    lines.push(`Software files: ${found.software.slice(0, 5).join(", ")}`);
  if (found.docs) lines.push(`Documentation folder: ${found.docs}/`);
  return lines;
}
