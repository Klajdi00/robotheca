import { readmeImages } from "@/lib/import/readme-images";
import { visibleMarkdown } from "@/lib/robots/guide";
import type { TreeEntry } from "@/lib/robots/repo-files";
import { codeLanguages } from "@/lib/robots/software";

// What the buildability score measures in a repository (Phase 9), read from
// the file list at the pinned commit and the README. The same facts come
// from a published robot (src/lib/score/store.ts) and from an import being
// reviewed, so the creator sees the score their robot will get.

/** Printable parts. */
const PRINTABLE = /\.(stl|3mf)$/i;
/** CAD source: STEP, IGES, Fusion, FreeCAD, SolidWorks, Inventor, OpenSCAD, Parasolid, Rhino. */
const CAD =
  /\.(step|stp|iges|igs|f3d|f3z|fcstd|sldprt|sldasm|ipt|iam|scad|x_t|x_b|3dm)$/i;
/**
 * Simulation: MuJoCo (.mjcf, scene*.xml, XML in a mjcf or mujoco folder),
 * Gazebo (.sdf, .world), Webots (.wbt), Isaac (.usd, .usda, .usdc).
 */
const SIMULATION =
  /\.(mjcf|sdf|world|wbt|usd|usda|usdc)$|(^|\/)scene[^/]*\.xml$|(^|\/)(mjcf|mujoco)\/[^/]+\.xml$/i;
/**
 * MuJoCo models named otherwise (the missions, 2026-10-21): XML under a
 * folder whose name says MuJoCo or MJCF ("mujoco_interface/model/model.xml",
 * ASTRA), or under a sim folder in a repository that names MuJoCo elsewhere
 * ("sim/assets/ant.xml" beside "sim/ant_mujoco.py", Physical Ant), or
 * whose README names MuJoCo ("simulation/modeles/balancier.xml", the
 * inverted pendulum, 2026-10-23: its files are named in French). ROS
 * package and launch files are not models.
 */
const MUJOCO_FOLDER_XML =
  /(^|\/)[^/]*(mujoco|mjcf)[^/]*\/(?:[^/]+\/)*[^/]+\.xml$/i;
const SIM_FOLDER_XML =
  /(^|\/)(sim|sims|simulation|simulations)\/(?:[^/]+\/)*[^/]+\.xml$/i;
const NOT_A_MODEL = /(^|\/)(package|launch|CMakeLists)\.xml$|\.launch\.xml$/i;
const NAMES_MUJOCO = /mujoco|mjcf/i;
/** Copies of other projects inside a repository. */
const VENDORED = /(^|\/)(node_modules|third[_-]?party|vendor|external)\//i;

export interface TreeFacts {
  /** STL and 3MF files that are not the URDF's own meshes. */
  printableParts: number;
  cadFiles: number;
  simulationFiles: number;
  code: boolean;
}

/**
 * STL files among the printable parts (treeFacts' rule: not vendored, not
 * the URDF's own meshes), for a title that says "STL files".
 */
export function stlPartsCount(
  tree: TreeEntry[],
  urdfMeshes: ReadonlySet<string> = new Set(),
): number {
  return tree.filter(
    ([path]) =>
      /\.stl$/i.test(path) && !VENDORED.test(path) && !urdfMeshes.has(path),
  ).length;
}

export function treeFacts(
  tree: TreeEntry[],
  /** Mesh files the URDF uses: a robot's look, not parts to print. */
  urdfMeshes: ReadonlySet<string> = new Set(),
  /** The README names MuJoCo (ReadmeFacts.namesMujoco). */
  readmeNamesMujoco = false,
): TreeFacts {
  let printableParts = 0;
  let cadFiles = 0;
  let simulationFiles = 0;
  const namesMujoco =
    readmeNamesMujoco ||
    tree.some(([path]) => !VENDORED.test(path) && NAMES_MUJOCO.test(path));
  for (const [path] of tree) {
    if (VENDORED.test(path)) continue;
    if (PRINTABLE.test(path) && !urdfMeshes.has(path)) printableParts++;
    if (CAD.test(path)) cadFiles++;
    if (
      SIMULATION.test(path) ||
      (!NOT_A_MODEL.test(path) &&
        (MUJOCO_FOLDER_XML.test(path) ||
          (namesMujoco && SIM_FOLDER_XML.test(path))))
    ) {
      simulationFiles++;
    }
  }
  return {
    printableParts,
    cadFiles,
    simulationFiles,
    code: codeLanguages(tree).length > 0,
  };
}

// Code hosts: a link to a repository on one of them is code kept
// elsewhere (shops, videos and forums aside).
const CODE_HOSTS = new Set([
  "github.com",
  "gitlab.com",
  "codeberg.org",
  "gitee.com",
  "bitbucket.org",
]);
const NOT_REPOSITORIES = new Set([
  "orgs",
  "users",
  "user-attachments",
  "sponsors",
  "marketplace",
  "topics",
  "explore",
]);

/** "owner/repo" of a repository address, lower case; null for anything else. */
function repositoryOf(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
  if (!CODE_HOSTS.has(host)) return null;
  const [owner, repo] = parsed.pathname.split("/").filter(Boolean);
  if (!owner || !repo || NOT_REPOSITORIES.has(owner.toLowerCase())) return null;
  return `${host}/${owner}/${repo.replace(/\.git$/, "")}`.toLowerCase();
}

/** An external link to another repository's code (not the robot's own). */
export function isCodeLink(
  link: { type: string; url: string },
  sourceRepo: string,
): boolean {
  if (link.type === "shop" || link.type === "video" || link.type === "forum") {
    return false;
  }
  if (link.type === "bom") return false;
  const repo = repositoryOf(link.url);
  return repo !== null && repo !== repositoryOf(sourceRepo);
}

export interface ReadmeFacts {
  path: string;
  /** Characters a reader sees: no comments, tags, image or link addresses. */
  chars: number;
  /** Pictures it shows: from the repository, or attached on GitHub. */
  pictures: number;
  /**
   * It names MuJoCo or MJCF, so XML in a simulation folder is a model
   * (2026-10-23). Absent in facts measured before: they are read again.
   */
  namesMujoco?: boolean;
}

const ATTACHMENT =
  /(?:!\[[^\]]*\]\(|<img\b[^>]*?\ssrc\s*=\s*["'])\s*<?(https:\/\/(?:github\.com\/user-attachments\/assets\/|(?:private-)?user-images\.githubusercontent\.com\/)[^)\s"'>]+)/gi;

export function readmeFacts(
  text: string,
  path: string,
  tree: TreeEntry[],
  repo: { owner: string; name: string },
): ReadmeFacts {
  const visible = visibleMarkdown(text)
    // Images and HTML tags show no text; links show their words.
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  const attachments = new Set([...text.matchAll(ATTACHMENT)].map((m) => m[1]));
  const fromRepo = readmeImages(text, path, new Map(tree), repo);
  return {
    path,
    chars: Array.from(visible).length,
    pictures: fromRepo.length + attachments.size,
    namesMujoco: NAMES_MUJOCO.test(visible),
  };
}
