import type { Analysis } from "./analyse";

// Robots, not modules (docs/IMPORT_PLAN.md §3 item 2, 2026-10-15): a
// repository whose files are a circuit board without the robot's body, or
// whose name or README title says it is a board or a module, is not a robot
// someone can rebuild. Read from the analysis only (file names and the
// README's title, nothing downloaded). It never rejects anything: a board
// or module goes to the review list with the label `module` (like the five
// set aside on 2026-10-11, docs/surveys/parts-and-modules.md), and when the
// check is unsure the robot goes to the review list too.

export type ModuleVerdict = "robot" | "module" | "unsure";

export interface ModuleCheck {
  verdict: ModuleVerdict;
  /** Why, in plain words (empty for a robot). */
  reasons: string[];
}

export interface ModuleInput {
  /** The repository's name. */
  name: string;
  /** The README's first heading. */
  readmeTitle: string | null;
  found: Pick<Analysis["found"], "partsFolders" | "cad" | "electronics">;
  /** A URDF whose meshes were found. */
  urdf: boolean;
}

export const MODULE_LABEL = "module";

export function moduleInputOf(analysis: Analysis): ModuleInput {
  return {
    name: analysis.repo.name,
    readmeTitle: analysis.readmeClaims?.title ?? null,
    found: analysis.found,
    urdf: analysis.urdfs.some((u) => !u.error),
  };
}

/** "ControlBoard_v2" → "Control Board v2": words a pattern can find. */
const spaced = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/[-_.]+/g, " ");

/** What boards and modules call themselves. */
const BOARD =
  /\b(?:boards?|pcbs?|pcba|modules?|escs?|flight ?controllers?|motor ?drivers?|servo ?drivers?|driver ?boards?|breakouts?|shields?)\b|模块|驱动板|控制板|主控板|核心板|开发板|扩展板|飞控|电调|基板|モジュール|보드|모듈/i;
/** What robots call themselves. */
const ROBOT =
  /\b(?:robots?|bots?|rovers?|arms?|humanoids?|quadrupeds?|bipeds?|hexapods?|drones?|quadcopters?|multicopters?|cars?|vehicles?|hands?|dogs?|walkers?|manipulators?|grippers?|mouse|mice|micromouse|tanks?|crawlers?|balancers?|exoskeletons?)\b|机器人|机械臂|小车|ロボット|로봇/i;
/** Several projects in one repository. */
const NOT_ONE = /\b(?:archives?|collections?)\b/i;

/** A folder of the electronics (KiCad's 3D models of the board, footprints…). */
const ELECTRONICS_FOLDER =
  /(^|\/)(pcbs?|pcba|kicad|electronics?|eda|gerbers?|3d ?models?|3dshapes|footprints?|libs?|librar(y|ies)|schematics?|boards?|hardware\/pcb)(\/|$)|\.(pretty|3dshapes)(\/|$)/i;

/** CAD files that draw a body, not the circuit board's own 3D model. */
function bodyCad(found: ModuleInput["found"]): boolean {
  const { cad, electronics } = found;
  if (cad.count === 0) return false;
  const boardFolders = new Set(electronics.folders);
  const inBoardFolder = (folder: string) =>
    ELECTRONICS_FOLDER.test(folder) ||
    [...boardFolders].some(
      (b) => folder === b || (b !== "" && folder.startsWith(`${b}/`)),
    );
  const folders = cad.folders.length > 0 ? cad.folders : [cad.path];
  return folders.some((f) => !inBoardFolder(f));
}

function says(
  input: ModuleInput,
  re: RegExp,
): { where: string; word: string } | null {
  const name = spaced(input.name).match(re);
  if (name) return { where: `the name “${input.name}”`, word: name[0] };
  const title = input.readmeTitle?.match(re);
  if (title && input.readmeTitle) {
    return { where: `the README title “${input.readmeTitle}”`, word: title[0] };
  }
  return null;
}

export function checkRobotOrModule(input: ModuleInput): ModuleCheck {
  const { found } = input;
  const printable = found.partsFolders.some((f) => f.count > 0);
  const body = printable || input.urdf || bodyCad(found);
  const electronics = found.electronics.count > 0;
  const board = says(input, BOARD);
  const robot = says(input, ROBOT);
  const several = says(input, NOT_ONE);
  const noBody = "no printable parts, CAD of a body or URDF";

  if (!body) {
    if (board) {
      return {
        verdict: "module",
        reasons: [
          `looks like a board or module: ${board.where} says “${board.word}”, and the repository has ${noBody}`,
        ],
      };
    }
    if (electronics && !robot) {
      return {
        verdict: "module",
        reasons: [
          `looks like a board or module: only electronics files (KiCad, Gerber), ${noBody}`,
        ],
      };
    }
    return {
      verdict: "unsure",
      reasons: [
        electronics
          ? `only electronics files in the repository, ${noBody}: check that the robot's mechanical files are linked`
          : `no build files found in the repository: ${noBody}, no electronics`,
      ],
    };
  }

  const reasons: string[] = [];
  if (board) {
    reasons.push(
      `may be a board or module: ${board.where} says “${board.word}”; check it is a whole robot`,
    );
  }
  if (several) {
    reasons.push(
      `may not be one robot: ${several.where} says “${several.word}”`,
    );
  }
  return { verdict: reasons.length > 0 ? "unsure" : "robot", reasons };
}
