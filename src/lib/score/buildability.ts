// The buildability score v1 (Phase 9, docs/ARCHITECTURE.md §5): from 0 to
// 100, how complete a robot's files are for someone who wants to rebuild
// it. Deterministic: the same facts always give the same score. Each part
// says why it has its points and, when some are missing, what would add
// them. It measures what is published, not how good the robot is.

export const SCORE_VERSION = 1;

export interface ScoreFacts {
  /** STL and 3MF files that are not the URDF's meshes. */
  printableParts: number;
  /** CAD source files in the repository. */
  cadFiles: number;
  /** CAD kept outside the repository (an Onshape document, a CAD link). */
  cadLink: boolean;
  /** The URDF read at publish, with the mesh files it names that are missing. */
  urdf: { missing: number } | null;
  bom: { lines: number; priced: number; linked: number } | null;
  code: boolean;
  /** Whether the documents say how to install or run the software; null: not read yet. */
  howToRun: boolean | null;
  framework: string | null;
  readme: { chars: number; pictures: number } | null;
  buildSteps: number;
  simulationFiles: number;
  /** SPDX expressions; "NONE" when the repository has no license. */
  hardwareLicense: string;
  softwareLicense: string;
  /** Parts whose design is not open (robot.yaml closed_parts). */
  closedParts: string[];
}

export type ComponentKey =
  | "cad"
  | "description"
  | "parts"
  | "software"
  | "docs"
  | "simulation"
  | "licenses";

export interface ScoreComponent {
  key: ComponentKey;
  label: string;
  points: number;
  max: number;
  /** What was found: "12 of 20 lines have a quantity and a price". */
  reason: string;
  /** What would add the missing points; null when none are missing. */
  hint: string | null;
}

export interface Buildability {
  version: typeof SCORE_VERSION;
  total: number;
  components: ScoreComponent[];
  closedParts: { names: string[]; points: number; hint: string | null };
}

/** Thresholds of v1. */
export const README_CHARS = 1500;
export const BUILD_STEPS = 3;
const CLOSED_PART_POINTS = 10;
const CLOSED_PARTS_MAX = 20;

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;
const hints = (list: Array<string | false>) =>
  list.filter(Boolean).join(" ") || null;
const licensed = (spdx: string) => spdx.trim().toUpperCase() !== "NONE";

function cad(f: ScoreFacts): ScoreComponent {
  const printable = f.printableParts > 0 ? 10 : 0;
  const source = f.cadFiles > 0 || f.cadLink ? 10 : 0;
  const found = [
    f.printableParts > 0 &&
      plural(
        f.printableParts,
        "printable part (STL, 3MF)",
        "printable parts (STL, 3MF)",
      ),
    f.cadFiles > 0 && plural(f.cadFiles, "CAD source file", "CAD source files"),
    f.cadLink && "a CAD document linked",
  ].filter(Boolean);
  return {
    key: "cad",
    label: "3D and CAD files",
    points: printable + source,
    max: 20,
    reason: found.length
      ? `${found.join(", ")}.`
      : "No printable parts or CAD files.",
    hint: hints([
      !printable && "Add the parts to print (STL or 3MF files).",
      !source &&
        "Add the CAD source (STEP, or the CAD program's own files) so people can change the design.",
    ]),
  };
}

function description(f: ScoreFacts): ScoreComponent {
  const points = !f.urdf ? 0 : f.urdf.missing > 0 ? 10 : 15;
  return {
    key: "description",
    label: "Robot description",
    points,
    max: 15,
    reason: !f.urdf
      ? "No URDF."
      : f.urdf.missing > 0
        ? `A URDF, but ${plural(f.urdf.missing, "mesh file it names is", "mesh files it names are")} not in the repository.`
        : "A URDF with all its mesh files.",
    hint: !f.urdf
      ? "Add a URDF: the robot can then be seen in 3D and tried in the browser."
      : f.urdf.missing > 0
        ? "Add the missing mesh files of the URDF to the repository."
        : null,
  };
}

function parts(f: ScoreFacts): ScoreComponent {
  if (!f.bom || f.bom.lines === 0) {
    return {
      key: "parts",
      label: "Parts list",
      points: 0,
      max: 20,
      reason: "No parts list.",
      hint: "Add a parts list (a table or CSV) with quantities, prices and where to buy each part.",
    };
  }
  const { lines, priced, linked } = f.bom;
  const points =
    5 + Math.round((10 * priced) / lines) + Math.round((5 * linked) / lines);
  return {
    key: "parts",
    label: "Parts list",
    points,
    max: 20,
    reason: `${plural(lines, "line", "lines")}: ${priced} with a quantity and a price, ${linked} with a shop link.`,
    hint: hints([
      priced < lines &&
        `Add quantities and prices to ${plural(lines - priced, "line", "lines")}.`,
      linked < lines &&
        `Add shop links to ${plural(lines - linked, "line", "lines")}.`,
    ]),
  };
}

function software(f: ScoreFacts): ScoreComponent {
  const code = f.code ? 5 : 0;
  const run = f.howToRun ? 5 : 0;
  const framework = f.framework ? 5 : 0;
  const found = [
    f.code && "code in this repository",
    f.howToRun && "instructions to install or run it",
    f.framework && `built on ${f.framework}`,
  ].filter(Boolean);
  return {
    key: "software",
    label: "Software",
    points: code + run + framework,
    max: 15,
    reason:
      (found.length
        ? `${found.join(", ")}.`
        : "No code in this repository."
      ).replace(/^./, (c) => c.toUpperCase()) +
      (f.howToRun === null ? " The documents have not been read yet." : ""),
    hint: hints([
      !code && "Add the robot's code to this repository.",
      f.howToRun === false &&
        "Explain in the README how to install and run the software.",
      !framework &&
        "Say which software framework it uses (ROS 2, LeRobot, Arduino…).",
    ]),
  };
}

function docs(f: ScoreFacts): ScoreComponent {
  const long = f.readme && f.readme.chars >= README_CHARS ? 5 : 0;
  const steps = f.buildSteps >= BUILD_STEPS ? 5 : 0;
  const pictures = f.readme && f.readme.pictures > 0 ? 5 : 0;
  return {
    key: "docs",
    label: "Documentation",
    points: long + steps + pictures,
    max: 15,
    reason: f.readme
      ? `README of ${f.readme.chars.toLocaleString("en")} characters with ${plural(f.readme.pictures, "picture", "pictures")}; ${plural(f.buildSteps, "build step", "build steps")}.`
      : `No README; ${plural(f.buildSteps, "build step", "build steps")}.`,
    hint: hints([
      !long &&
        `Write a README of at least ${README_CHARS.toLocaleString("en")} characters: what the robot does and how to build it.`,
      !steps && `Split the build into at least ${BUILD_STEPS} steps.`,
      !pictures && "Show the robot and its assembly in pictures in the README.",
    ]),
  };
}

function simulation(f: ScoreFacts): ScoreComponent {
  const points = f.simulationFiles > 0 ? 5 : 0;
  return {
    key: "simulation",
    label: "Simulation",
    points,
    max: 5,
    reason: points
      ? `${plural(f.simulationFiles, "simulation file", "simulation files")} (MuJoCo, Gazebo, Webots or Isaac).`
      : "No simulation files.",
    hint: points
      ? null
      : "Add a simulation model (MuJoCo, Gazebo, Webots or Isaac).",
  };
}

function licenses(f: ScoreFacts): ScoreComponent {
  const hardware = licensed(f.hardwareLicense) ? 5 : 0;
  const software = licensed(f.softwareLicense) ? 5 : 0;
  return {
    key: "licenses",
    label: "Licenses",
    points: hardware + software,
    max: 10,
    reason: `Hardware: ${hardware ? f.hardwareLicense : "no license"}; software: ${software ? f.softwareLicense : "no license"}.`,
    hint: hints([
      !hardware &&
        "Add a license for the hardware (e.g. CERN-OHL-S-2.0 or CC-BY-SA-4.0).",
      !software && "Add a license for the software (e.g. MIT or Apache-2.0).",
    ]),
  };
}

export function buildabilityScore(f: ScoreFacts): Buildability {
  const components = [
    cad(f),
    description(f),
    parts(f),
    software(f),
    docs(f),
    simulation(f),
    licenses(f),
  ];
  const closed = Math.min(
    CLOSED_PARTS_MAX,
    CLOSED_PART_POINTS * f.closedParts.length,
  );
  const sum = components.reduce((n, c) => n + c.points, 0);
  return {
    version: SCORE_VERSION,
    total: Math.max(0, sum - closed),
    components,
    closedParts: {
      names: f.closedParts,
      points: -closed,
      hint: f.closedParts.length
        ? `Publish the design of ${f.closedParts.join(", ")}.`
        : null,
    },
  };
}

/** The part with the most points missing (highlighted on the page). */
export function weakest(score: Buildability): ScoreComponent | null {
  let worst: ScoreComponent | null = null;
  for (const c of score.components) {
    if (
      c.points < c.max &&
      (!worst || c.max - c.points > worst.max - worst.points)
    ) {
      worst = c;
    }
  }
  return worst;
}
