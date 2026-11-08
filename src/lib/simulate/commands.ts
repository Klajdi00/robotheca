import { sourceHref, type UseItSource } from "@/lib/software/use-it";

// The copy-paste simulation commands of Sim-ready robots (BUILD_PLAN 2b,
// docs/SIM_REPLAY_PLAN.md b): load and view the robot in MuJoCo, import it
// into Isaac Lab, and, for robots LeRobot supports, train a policy with
// LeRobot, on the user's own computer or on their own Hugging Face account
// (Hugging Face Jobs, billed to them by Hugging Face). Every command is
// copied word for word from the project's own documentation at a pinned
// commit, with a link to its lines; Robotheca never writes one (the lesson
// of 2026-11-06). They are saved only through commands-save.ts's guard
// (the same findInSource as "Use it"), and shown only once a person
// approved them. Nothing here reads the database: pages and tests import it.

export const SIM_TOOLS = ["mujoco", "isaac_lab", "lerobot", "hf_jobs"] as const;
export type SimTool = (typeof SIM_TOOLS)[number];

export const isSimTool = (v: unknown): v is SimTool =>
  typeof v === "string" && (SIM_TOOLS as readonly string[]).includes(v);

/** How each tool's commands are introduced on the robot page. */
export const SIM_TOOL_TEXT: Record<SimTool, { title: string; intro: string }> =
  {
    mujoco: {
      title: "View it in MuJoCo",
      intro: "Open the robot's model in MuJoCo's own viewer on your computer.",
    },
    isaac_lab: {
      title: "Import it into Isaac Lab",
      intro:
        "Convert the robot's URDF for NVIDIA Isaac Lab (it needs an NVIDIA graphics card).",
    },
    lerobot: {
      title: "Train a policy with LeRobot",
      intro:
        "LeRobot trains on recordings of the real robot, on your own graphics card.",
    },
    hf_jobs: {
      title: "Train on your Hugging Face account",
      intro:
        "LeRobot can send a training run to Hugging Face Jobs on your own Hugging Face account; Hugging Face bills it to you, not Robotheca.",
    },
  };

export interface SimCommand {
  id: string;
  tool: SimTool;
  position: number;
  label: string;
  code: string;
  source: UseItSource;
  /** The example path the visitor replaces with the robot's file. */
  placeholder: string | null;
  status: "pending" | "approved";
}

/** A stored row as the page reads it; null when it is malformed. */
export function readSimCommand(row: {
  id: string;
  tool: string;
  position: number;
  label: string;
  code: string;
  sourceRepo: string;
  sourcePath: string;
  sourceCommit: string;
  lineStart: number;
  lineEnd: number;
  placeholder: string | null;
  status: string;
}): SimCommand | null {
  if (
    !isSimTool(row.tool) ||
    !row.label.trim() ||
    !row.code.trim() ||
    !/^[0-9a-f]{40}$/.test(row.sourceCommit) ||
    !(row.lineStart > 0 && row.lineEnd >= row.lineStart) ||
    (row.placeholder !== null && !row.code.includes(row.placeholder))
  )
    return null;
  return {
    id: row.id,
    tool: row.tool,
    position: row.position,
    label: row.label,
    code: row.code,
    source: {
      repo: row.sourceRepo,
      path: row.sourcePath,
      commit: row.sourceCommit,
      lines: [row.lineStart, row.lineEnd],
    },
    placeholder: row.placeholder,
    status: row.status === "approved" ? "approved" : "pending",
  };
}

export interface CommandRobot {
  /** Sim-ready (sim-ready.ts): no commands for a model that fails. */
  simReady: boolean;
  /** LeRobot lists it (a USES or CAN_RUN link to the LeRobot entry). */
  lerobot: boolean;
}

/** The tools whose commands apply to a robot. */
export function toolsFor(robot: CommandRobot): SimTool[] {
  if (!robot.simReady) return [];
  return robot.lerobot
    ? ["mujoco", "isaac_lab", "lerobot", "hf_jobs"]
    : ["mujoco", "isaac_lab"];
}

/**
 * What the robot page shows: approved commands of the tools that apply,
 * grouped by tool in SIM_TOOLS's order, each tool's in its own order.
 */
export function shownCommands(
  robot: CommandRobot,
  commands: SimCommand[],
): Array<{ tool: SimTool; commands: SimCommand[] }> {
  return toolsFor(robot)
    .map((tool) => ({
      tool,
      commands: commands
        .filter((c) => c.tool === tool && c.status === "approved")
        .sort((a, b) => a.position - b.position || a.id.localeCompare(b.id)),
    }))
    .filter((g) => g.commands.length > 0);
}

/** The command's lines on GitHub, at its commit. */
export const commandHref = (c: SimCommand) => sourceHref(c.source);
