import { isPhotoPath } from "@/lib/robots/photos";

// Sort a repository's files by what they are for (docs/ARCHITECTURE.md §3),
// from paths and sizes only: nothing is downloaded here.

export interface Folder {
  path: string;
  count: number;
  bytes: number;
}

export interface Classified {
  robotYaml: string | null;
  readme: string | null;
  urdfs: string[];
  /** Found but not read yet (they need macro expansion). */
  xacros: string[];
  /** Folders holding printable parts, best first. */
  partsFolders: Folder[];
  cad: Folder & { folders: string[] };
  electronics: Folder & { folders: string[] };
  software: string[];
  bomCandidates: string[];
  docs: string | null;
  /** Possible photos of the robot, best first. */
  images: string[];
  licenseFiles: string[];
}

const PRINTABLE = /\.(stl|3mf|obj)$/i;
const CAD = /\.(step|stp|f3d|f3z|sldprt|sldasm|fcstd|iges|igs|scad)$/i;
const ELECTRONICS =
  /\.(kicad_pcb|kicad_sch|kicad_pro|brd|gbr|gtl|gbl|gerber)$/i;
const SOFTWARE =
  /(^|\/)(package\.xml|CMakeLists\.txt|setup\.py|pyproject\.toml|platformio\.ini|requirements\.txt)$|\.(ino)$/i;
const BOM_NAME =
  /(^|[/_ -])(bom|bill[_ -]?of[_ -]?materials|parts[_ -]?list|parts|components)([_ -][^/]*)?\.(csv|tsv|md)$|(^|\/)[^/]*清单[^/]*\.(csv|tsv|md)$|(^|[/_ -])bom[㐀-鿿][^/]*\.(csv|tsv|md)$/i;
const NOT_A_PHOTO =
  /(logo|icon|badge|banner|favicon|screenshot|diagram|schematic|wiring|qr)/i;
const PHOTO_DIR = /(^|\/)(media|images?|img|photos?|pictures?|docs?|assets)\//i;
/** LICENSE, COPYING, LICENSE-MIT…, and a role first: HARDWARE-LICENSE.txt. */
const LICENSE =
  /(^|\/)((hardware|hw|software|sw|firmware|code|docs?|documentation|cad|mechanical|electronics|pcb)[-_.])?(LICEN[CS]E|COPYING)([-_.][A-Za-z0-9._-]*)?(\.(md|txt|rst))?$/i;
const SKIP =
  /(^|\/)(node_modules|\.git|\.github|vendor|third[_-]?party|external)\//i;
/**
 * Meshes for simulators and robot descriptions (ROS *_description
 * packages): what a simulator loads, not the parts to print.
 */
const SIMULATION =
  /(^|\/)(sim|sims|simulation|simulations|mujoco|mjcf|gazebo|isaac[\w-]*|maniskill|[\w-]*descriptions?)\//i;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MIN_IMAGE_BYTES = 20 * 1024;

const dirOf = (path: string) => path.split("/").slice(0, -1).join("/");
const depth = (path: string) => (path ? path.split("/").length : 0);

/** Every folder (and the root, "") with how many matching files it holds. */
function folders(files: Array<[string, number]>): Folder[] {
  const byFolder = new Map<string, Folder>();
  for (const [path, size] of files) {
    const parts = dirOf(path).split("/").filter(Boolean);
    for (let i = 0; i <= parts.length; i++) {
      const folder = parts.slice(0, i).join("/");
      const entry = byFolder.get(folder) ?? {
        path: folder,
        count: 0,
        bytes: 0,
      };
      entry.count++;
      entry.bytes += size;
      byFolder.set(folder, entry);
    }
  }
  return [...byFolder.values()];
}

/**
 * Folders, best first: the most specific folder that still holds most (80 %)
 * of the files, then the others by how many they hold. The repository root
 * comes last: "the whole repository" is not a folder to point to.
 */
function rankFolders(files: Array<[string, number]>): Folder[] {
  const most = (f: Folder) => (f.count >= files.length * 0.8 ? 1 : 0);
  return folders(files).sort(
    (a, b) =>
      Number(a.path === "") - Number(b.path === "") ||
      most(b) - most(a) ||
      (most(a) ? 0 : b.count - a.count) ||
      depth(b.path) - depth(a.path),
  );
}

/** The best folder, or null when the files sit at the root only. */
function bestFolder(files: Array<[string, number]>): Folder | null {
  const best = rankFolders(files)[0];
  return best && best.path !== "" ? best : null;
}

function group(files: Array<[string, number]>): Folder & { folders: string[] } {
  const best = bestFolder(files);
  return {
    path: best?.path ?? "",
    count: files.length,
    bytes: files.reduce((sum, [, size]) => sum + size, 0),
    folders: [...new Set(files.map(([p]) => dirOf(p)))].sort().slice(0, 10),
  };
}

export function classifyTree(
  tree: Map<string, number>,
  /** Folders holding the URDF's meshes: not printable parts. */
  meshFolders: string[] = [],
): Classified {
  const files = [...tree].filter(([path]) => !SKIP.test(path));
  const find = (re: RegExp) => files.filter(([p]) => re.test(p));
  const inMeshFolder = (p: string) =>
    meshFolders.some((f) => f !== "" && (p === f || p.startsWith(`${f}/`)));

  const printable = find(PRINTABLE).filter(
    ([p]) => !inMeshFolder(p) && !SIMULATION.test(p),
  );
  const partsFolders = rankFolders(printable).slice(0, 8);

  const root = (re: RegExp) =>
    files.find(([p]) => !p.includes("/") && re.test(p))?.[0] ?? null;

  const images = files
    .filter(([p]) => isPhotoPath(p))
    .filter(
      ([p, size]) =>
        size >= MIN_IMAGE_BYTES &&
        size <= MAX_IMAGE_BYTES &&
        !NOT_A_PHOTO.test(p) &&
        !inMeshFolder(p),
    )
    .sort(([a, sa], [b, sb]) => {
      const score = (p: string) =>
        (depth(p) <= 1 ? 2 : 0) + (PHOTO_DIR.test(p) ? 1 : 0);
      return score(b) - score(a) || sb - sa;
    })
    .slice(0, 8)
    .map(([p]) => p);

  const docs =
    ["docs", "doc", "documentation", "Docs", "Documentation"].find((d) =>
      files.some(([p]) => p.startsWith(`${d}/`)),
    ) ?? null;

  const readme = root(/^README(\.(md|markdown|rst|txt))?$/i);
  const bomFiles = find(BOM_NAME).map(([p]) => p);
  // The README comes last: many READMEs carry the parts list as a table.
  const bomCandidates = [
    ...bomFiles.sort((a, b) => depth(a) - depth(b)),
    ...(readme && /\.md$/i.test(readme) ? [readme] : []),
  ];

  return {
    robotYaml: root(/^robot\.yaml$/),
    readme,
    urdfs: find(/\.urdf$/i).map(([p]) => p),
    xacros: find(/\.xacro$/i).map(([p]) => p),
    partsFolders,
    cad: group(find(CAD)),
    electronics: group(find(ELECTRONICS)),
    software: find(SOFTWARE)
      .map(([p]) => p)
      .slice(0, 20),
    bomCandidates,
    docs,
    images,
    licenseFiles: find(LICENSE)
      .filter(([p]) => depth(p) <= 4)
      .map(([p]) => p)
      .sort((a, b) => depth(a) - depth(b) || a.localeCompare(b)),
  };
}
