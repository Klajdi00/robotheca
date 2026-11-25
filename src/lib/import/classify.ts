import { isPhotoPath, notAPhoto, pathWords } from "@/lib/robots/photos";

// Sort a repository's files by what they are for (docs/ARCHITECTURE.md §3),
// from paths and sizes only: nothing is downloaded here.

export interface Folder {
  path: string;
  count: number;
  bytes: number;
}

export interface Classified {
  /** robotheca.yaml at the root, else robot.yaml (its old name). */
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
// "Price breakdown.md" too (Sawppy's priced budget), and "Bill_of_material"
// or "bills-of-materials" (Just1, AcroMonk), 2026-10-30.
const BOM_NAME =
  /(^|[/_ -])(bom|bills?[_ -]?of[_ -]?materials?|parts[_ -]?list|parts|components)([_ -][^/]*)?\.(csv|tsv|md)$|(^|\/)[^/]*清单[^/]*\.(csv|tsv|md)$|(^|[/_ -])bom[㐀-鿿][^/]*\.(csv|tsv|md)$|(^|[/_ -])(price|prices|cost|costs|budget)([_ -](breakdown|list|sheet))?\.(csv|tsv|md)$/i;
// A hardware or design folder's README too (Yertle's design/README.md,
// PlayBot's hardware/README.md, 2026-10-30).
const BOM_FOLDER_README =
  /(^|\/)(bom|bills?[_ -]?of[_ -]?materials?|parts[_ -]?list|parts|components|hardware|design)\/README\.md$/i;
/** LICENSE, COPYING, LICENSE-MIT…, and a role first: HARDWARE-LICENSE.txt. */
const LICENSE =
  /(^|\/)((hardware|hw|software|sw|firmware|code|docs?|documentation|cad|mechanical|electronics|pcb)[-_.])?(LICEN[CS]E|COPYING)([-_.][A-Za-z0-9._-]*)?(\.(md|txt|rst))?$/i;
/** REUSE's license folder at the top (LICENSES/MIT.txt). */
const REUSE_LICENSE = /^LICENSES\/[^/]+\.(txt|md)$/i;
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

// The robot's photo, best first (2026-10-14). Until then the README's
// pictures came first whatever they were, then the biggest pictures near
// the root: sesame-robot got a line drawing (its README's first picture,
// "sesame-topdown.png") and other robots a logo, a schematic or a QR code.
// Now each picture gets points from its name, its folders, its format and
// its place in the README; pictures whose names say they are not a photo
// (notAPhoto) or that end below zero are left out: no photo is better than
// a diagram. Names and sizes only, nothing is downloaded. A creator's
// robot.yaml photo never goes through this: it is the creator's choice.

/** Whole words, letters on neither side (in pathWords' lower case). */
const words = (...list: string[]) =>
  new RegExp(`(?<![a-z])(?:${list.join("|")})(?![a-z])`);

/** Photos of the robot built: "real", "assembled", 实物 (the real thing)… */
const REAL = words(
  "photos?",
  "real",
  "actual",
  "irl",
  "physical",
  "assembled",
  "built",
  "finished",
  "done",
  "completed?",
  "final",
  "prototypes?",
);
const REAL_ZH = /实物|实拍|照片|成品|整机|样机|原型机|真机|合影|全家福/;
/** Names cameras and phones give: IMG_1234, DSC00001, PXL_…, 微信图片… */
const CAMERA =
  /^(img|dsc[nf]?|pxl|mvimg|vid|dji|gopr|wechat[-_ ]?img|mmexport|photo)[-_ ]?\d|^p\d{7}|^\d{8}[-_ ]\d{6}|微信图片|qq图片|tim图片/;
/** Pictures made to present the robot. */
const PRESENT = words(
  "hero",
  "cover",
  "main",
  "intro",
  "showcase",
  "header",
  "gallery",
);
const PRESENT_ZH = /外观|展示|封面|宣传/;
/** A view, or a 3D render, of the whole robot. */
const VIEW = words(
  "robots?",
  "bots?",
  "overview",
  "front",
  "side",
  "back",
  "rear",
  "perspective",
  "views?",
  "renders?",
  "rendering",
);
const VIEW_ZH = /机器人|正面|侧面|背面|视图|整体|渲染|效果图/;
/** A circuit board: a picture of the electronics, rarely of the robot. */
const BOARD = words("pcbs?", "pcba");
/** One part, a step of the build, a setting: rarely the robot itself. */
const DETAIL = words(
  "boards?",
  "mainboard",
  "motherboard",
  "mcu",
  "chips?",
  "modules?",
  "sensors?",
  "servos?",
  "motors?",
  "batter(?:y|ies)",
  "esp32",
  "stm32",
  "arduino",
  "raspberry",
  "rpi",
  "jetson",
  "cameras?",
  "remote",
  "guide",
  "tutorial",
  "steps?",
  "install(?:ation)?",
  "setup",
  "calib(?:ration)?",
  "config(?:uration)?",
  "wires?",
  "cables?",
  "links?",
  "pins?",
  "connections?",
  "connectors?",
  "system",
  "structure",
  "sim",
  "simulation",
  "gazebo",
  "rviz",
  "mujoco",
  "isaac",
  "unity",
  "parts?",
  "components?",
  "bom",
  "print(?:ing|s)?",
  "3dprint",
  "plates?",
);
const DETAIL_ZH =
  /核心板|驱动板|主控|控制板|扩展板|模块|芯片|传感器|舵机|电机|电池|动力|遥控|教程|说明|安装|焊接|结构|零件|配件|物料|打印|拼版/;
/** Drawings of the robot and screens of programs. */
const GRAPHIC = words(
  "stickers?",
  "emblem",
  "mascot",
  "avatar",
  "patch",
  "cartoon",
  "illustration",
  "poster",
  "error",
  "download",
  "terminal",
  "desktop",
  "ssh",
  "console",
  "shell",
  "cmd",
  "keil",
  "ide",
  "code",
  "pdf",
  "pages?",
  "examples?",
  "samples?",
);
/** Not the robot as a whole: an exploded view, a CAD screen, a test. */
const PARTIAL = words(
  "explode[ds]?",
  "explosion",
  "cad",
  "solidworks",
  "sw",
  "fusion",
  "freecad",
  "onshape",
  "test(?:ing)?",
  "debug",
);
const PARTIAL_ZH = /爆炸/;

/** Folders of photos of the real robot. */
const REAL_FOLDER = /(^|[^a-z])photos?$|照片|实物|原型机|样机|成品/i;
/** Folders of pictures (the README's pictures often sit in one). */
const PICTURE_FOLDER =
  /^(pics?|pictures?|images?|imgs?|media|gallery|renders?|readme[-_.]?(assets|imgs?|images?)|readmeimages?)$|图片|渲染|效果图|宣传/i;
/** Folders of programs, tools and reference documents. */
const CODE_FOLDER =
  /^(src|source|software|firmware|code|android|ios|web|website|frontend|tools|scripts|examples?|demos?|samples?|tests?|components|modules|references?|datasheets?|manuals?|bom|[\w-]+_ws)$|代码|程序|软件|固件|教程/i;

/** Words of a robot's name worth finding in a file name ("sesame"). */
const GENERIC =
  /^(robot|robots|robotic|robotics|open|source|opensource|hardware|software|project|mini|micro|small|simple|smart|version|release|master|main|desktop|based|with|from|design|home)$/;

export function nameWords(names: string[]): string[] {
  const found = names.flatMap((n) =>
    pathWords(n)
      .split(/[^a-z]+/)
      .filter((w) => w.length >= 4 && !GENERIC.test(w)),
  );
  return [...new Set(found)];
}

export interface PhotoOptions {
  /** Pictures the README shows, in order (readmeImages). */
  shown?: string[];
  /** The robot's or the repository's name, to find it in file names. */
  names?: string[];
}

/**
 * Points of one picture as the robot's photo (higher is better), or null
 * when it is not one: its name says so, or it ends below zero.
 */
export function photoPoints(
  path: string,
  options: PhotoOptions = {},
): number | null {
  if (!isPhotoPath(path) || notAPhoto(path)) return null;
  const parts = path.split("/");
  const folders = parts.slice(0, -1);
  const own = nameWords(options.names ?? []);
  const name = pathWords(parts[parts.length - 1].replace(/\.[a-z0-9]+$/i, ""));
  // The robot's own name says nothing about the picture ("Real-Drone-400").
  const rest = own.reduce((n, w) => n.split(w).join(" "), name);
  const has = (re: RegExp, zh?: RegExp) => re.test(rest) || !!zh?.test(rest);
  const readme = options.shown?.indexOf(path) ?? -1;

  let points = 0;
  // What the creator puts in the README is what they want people to see,
  // the first picture most of all.
  if (readme === 0) points += 3;
  else if (readme > 0) points += 2;
  if (has(REAL, REAL_ZH)) points += 3;
  if (CAMERA.test(rest)) points += 2;
  if (has(PRESENT, PRESENT_ZH)) points += 2;
  if (has(VIEW, VIEW_ZH)) points += 1;
  if (own.some((w) => name.includes(w))) points += 1;
  if (has(BOARD)) points -= 4;
  if (has(DETAIL, DETAIL_ZH)) points -= 2;
  if (has(GRAPHIC)) points -= 3;
  if (has(PARTIAL, PARTIAL_ZH)) points -= 1;
  // Cameras save JPEG (or WebP); drawings and screens are mostly PNG, and
  // GIFs are animations of a program or a simulation as often as not,
  // unless the README shows them.
  if (/\.(jpe?g|webp)$/i.test(path)) points += 1;
  else if (/\.gif$/i.test(path) && readme < 0) points -= 1;
  if (folders.some((f) => REAL_FOLDER.test(f))) points += 2;
  else if (folders.some((f) => PICTURE_FOLDER.test(f))) points += 1;
  if (folders.some((f) => CODE_FOLDER.test(f))) points -= 2;
  if (SIMULATION.test(path)) points -= 3;
  if (depth(path) <= 2) points += 1;
  else if (depth(path) >= 5) points -= 1;
  return points >= 0 ? points : null;
}

/**
 * Possible photos of the robot, best first (at most 8): by points, then
 * README order, then size (a bigger picture is more often a photo).
 */
export function rankPhotos(
  tree: Iterable<[string, number]>,
  options: PhotoOptions & {
    /** Folders holding the URDF's meshes: their pictures are textures. */
    meshFolders?: string[];
  } = {},
): string[] {
  const meshFolders = options.meshFolders ?? [];
  const inMeshFolder = (p: string) =>
    meshFolders.some((f) => f !== "" && (p === f || p.startsWith(`${f}/`)));
  const readme = (p: string) => {
    const i = options.shown?.indexOf(p) ?? -1;
    return i < 0 ? Infinity : i;
  };
  const scored: Array<{ path: string; size: number; points: number }> = [];
  for (const [path, size] of tree) {
    if (SKIP.test(path) || inMeshFolder(path)) continue;
    if (size < MIN_IMAGE_BYTES || size > MAX_IMAGE_BYTES) continue;
    const points = photoPoints(path, options);
    if (points !== null) scored.push({ path, size, points });
  }
  return scored
    .sort(
      (a, b) =>
        b.points - a.points ||
        readme(a.path) - readme(b.path) ||
        b.size - a.size ||
        a.path.localeCompare(b.path),
    )
    .slice(0, 8)
    .map((c) => c.path);
}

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

/**
 * Files the person chose on the card when detection missed them (item 15,
 * the forum, 2026-11-04: a robot's print and CAD files sat in a ROS
 * my_robot_description folder, which detection takes for simulation
 * meshes). Folders without the trailing "/".
 */
export interface ChosenFiles {
  urdf?: string;
  parts?: string;
  cad?: string;
}

/** Everything the person may choose from, whatever detection thought. */
export interface FileOptions {
  urdfs: string[];
  printFolders: Folder[];
  cadFolders: Folder[];
}

const MAX_URDF_OPTIONS = 40;
const MAX_FOLDER_OPTIONS = 30;

const inFolder = (path: string, folder: string) =>
  folder !== "" && path.startsWith(`${folder}/`);

/** Each folder's files, nested ones included, as one Folder. */
function chosenFolder(
  files: Array<[string, number]>,
  folder: string,
): Folder | null {
  const inside = files.filter(([p]) => inFolder(p, folder));
  if (inside.length === 0) return null;
  return {
    path: folder,
    count: inside.length,
    bytes: inside.reduce((sum, [, size]) => sum + size, 0),
  };
}

/**
 * Every URDF, and every folder holding printable or CAD files, simulation
 * and description folders included: the card offers them when detection
 * found the wrong ones or none. The folders holding the most files are
 * kept, listed by path. Paths and sizes only.
 */
export function fileOptions(tree: Map<string, number>): FileOptions {
  const files = [...tree].filter(([path]) => !SKIP.test(path));
  const foldersOf = (re: RegExp) =>
    folders(files.filter(([p]) => re.test(p)))
      .filter((f) => f.path !== "")
      .sort((a, b) => b.count - a.count || a.path.localeCompare(b.path))
      .slice(0, MAX_FOLDER_OPTIONS)
      .sort((a, b) => a.path.localeCompare(b.path));
  return {
    urdfs: files
      .filter(([p]) => /\.urdf$/i.test(p))
      .map(([p]) => p)
      .sort((a, b) => a.localeCompare(b))
      .slice(0, MAX_URDF_OPTIONS),
    printFolders: foldersOf(PRINTABLE),
    cadFolders: foldersOf(CAD),
  };
}

export function classifyTree(
  tree: Map<string, number>,
  /** Folders holding the URDF's meshes: not printable parts. */
  meshFolders: string[] = [],
  chosen: ChosenFiles = {},
  /**
   * The robot's own folder ("hardware/arm_b/"), in a repository that holds
   * several robots (src/lib/robots/folder.ts): its README, its
   * robotheca.yaml and its docs folder are looked for there. "": the whole
   * repository, as before.
   */
  base = "",
): Classified {
  const files = [...tree].filter(([path]) => !SKIP.test(path));
  const find = (re: RegExp) => files.filter(([p]) => re.test(p));
  const inMeshFolder = (p: string) =>
    meshFolders.some((f) => f !== "" && (p === f || p.startsWith(`${f}/`)));

  const printable = find(PRINTABLE).filter(
    ([p]) => !inMeshFolder(p) && !SIMULATION.test(p),
  );
  // The person's folder comes first, whatever detection would leave out.
  const chosenParts = chosen.parts
    ? chosenFolder(find(PRINTABLE), chosen.parts)
    : null;
  const partsFolders = [
    ...(chosenParts ? [chosenParts] : []),
    ...rankFolders(printable).filter((f) => f.path !== chosenParts?.path),
  ].slice(0, 8);
  const cadFiles = find(CAD);
  const chosenCad = chosen.cad ? chosenFolder(cadFiles, chosen.cad) : null;
  const cad = chosenCad
    ? {
        ...chosenCad,
        folders: [
          ...new Set(
            cadFiles
              .filter(([p]) => inFolder(p, chosenCad.path))
              .map(([p]) => dirOf(p)),
          ),
        ]
          .sort()
          .slice(0, 10),
      }
    : group(cadFiles);

  /** A file directly in a folder ("": the repository's root). */
  const directlyIn = (folder: string, re: RegExp) =>
    files.find(
      ([p]) =>
        p.startsWith(folder) &&
        !p.slice(folder.length).includes("/") &&
        re.test(p.slice(folder.length)),
    )?.[0] ?? null;
  const root = (re: RegExp) => directlyIn(base, re);

  // The README's pictures are not known here: once the README is read,
  // rankPhotos with `shown` ranks them in.
  const images = rankPhotos(files, { meshFolders });

  const docsName =
    ["docs", "doc", "documentation", "Docs", "Documentation"].find((d) =>
      files.some(([p]) => p.startsWith(`${base}${d}/`)),
    ) ?? null;
  const docs = docsName && `${base}${docsName}`;

  // A robot in a folder: its folder's README, else the repository's.
  const README_NAME = /^README(\.(md|markdown|rst|txt))?$/i;
  const readme =
    root(README_NAME) ?? (base ? directlyIn("", README_NAME) : null);
  const bomFiles = find(BOM_NAME).map(([p]) => p);
  // A README inside a parts folder: the JPL Open Source Rover keeps its
  // parts tables in parts_list/README.md (2026-10-21).
  const folderReadmes = find(BOM_FOLDER_README).map(([p]) => p);
  // The README comes last: many READMEs carry the parts list as a table.
  const bomCandidates = [
    ...bomFiles.sort((a, b) => depth(a) - depth(b)),
    ...folderReadmes.sort((a, b) => depth(a) - depth(b)),
    ...(readme && /\.md$/i.test(readme) ? [readme] : []),
  ];

  return {
    // robotheca.yaml first, then the old name, robot.yaml (accepted
    // forever). A robot.yaml of another tool (Robocorp's) fails the
    // schema and is left out of the card.
    robotYaml: root(/^robotheca\.yaml$/) ?? root(/^robot\.yaml$/),
    readme,
    urdfs: find(/\.urdf$/i).map(([p]) => p),
    xacros: find(/\.xacro$/i).map(([p]) => p),
    partsFolders,
    cad,
    electronics: group(find(ELECTRONICS)),
    software: find(SOFTWARE)
      .map(([p]) => p)
      .slice(0, 20),
    bomCandidates,
    docs,
    images,
    // REUSE keeps one file per license in LICENSES/ (Desktop Robot).
    licenseFiles: [
      ...new Set(
        [...find(LICENSE), ...find(REUSE_LICENSE)]
          // Counted from the robot's folder for the files inside it.
          .filter(
            ([p]) =>
              depth(base && p.startsWith(base) ? p.slice(base.length) : p) <= 4,
          )
          .map(([p]) => p),
      ),
    ].sort((a, b) => depth(a) - depth(b) || a.localeCompare(b)),
  };
}
