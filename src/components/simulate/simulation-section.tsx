import Link from "next/link";
import { External, inlineLink } from "@/components/robots/page-ui";
import { RobotSection } from "@/components/robots/robot-section";
import { CopyButton } from "@/components/software/copy-button";
import {
  commandHref,
  shownCommands,
  SIM_TOOL_TEXT,
  type SimCommand,
} from "@/lib/simulate/commands";
import { getApprovedSimCommands } from "@/lib/simulate/commands-data";
import { type SimReady, simReadyShown } from "@/lib/simulate/sim-ready";
import { SimReadyBadge } from "./sim-ready-badge";

// The robot page's Simulation section (track B's own component): "Try it
// in the browser", the Sim-ready label when the worker's check passed, and
// then the commands to use the robot in MuJoCo, Isaac Lab and LeRobot,
// each copied word for word from the project's own documentation
// (src/lib/simulate/commands.ts). The page places it only for robots that
// load in MuJoCo.

export interface SimulationFiles {
  /** "owner/name" on GitHub, and the pinned commit. */
  repo: string;
  commit: string;
  urdf: string;
  /** The creator's MuJoCo scene, when that is the model that loaded. */
  scene: string | null;
}

const fileHref = (files: SimulationFiles, path: string) =>
  `https://github.com/${files.repo}/blob/${files.commit}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;

function Command({
  command,
  file,
  files,
}: {
  command: SimCommand;
  /** The robot's file the example path stands for; null: a dataset. */
  file: string | null;
  files: SimulationFiles;
}) {
  const [a, b] = command.source.lines;
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h4 className="text-[15px] font-bold">{command.label}</h4>
        <CopyButton
          text={command.code}
          label="Copy"
          hiddenLabel={`the ${command.label} command`}
        />
      </div>
      <pre
        tabIndex={0}
        className="relative mt-1 overflow-x-auto rounded-card border border-border bg-panel-2 p-3 font-mono text-[13px] leading-relaxed whitespace-pre"
      >
        <code>{command.code}</code>
      </pre>
      {command.placeholder && (
        <p className="mt-1 text-[14px] text-text-2">
          Replace{" "}
          <code className="font-mono [overflow-wrap:anywhere]">
            {command.placeholder}
          </code>{" "}
          {file ? (
            <>
              with where this file is on your computer:{" "}
              <External href={fileHref(files, file)} className={inlineLink}>
                <span className="[overflow-wrap:anywhere]">{file}</span>
              </External>
              .
            </>
          ) : (
            "with your own dataset on Hugging Face (recordings of your robot)."
          )}
        </p>
      )}
      <p className="mt-1 text-[13px] text-muted">
        <External href={commandHref(command)} className={inlineLink}>
          From{" "}
          <span className="[overflow-wrap:anywhere]">
            {command.source.repo}/{command.source.path}
          </span>{" "}
          <span className="whitespace-nowrap">
            at {command.source.commit.slice(0, 7)},
          </span>{" "}
          <span className="whitespace-nowrap">
            {b > a ? `lines ${a}–${b}` : `line ${a}`}
          </span>
        </External>
      </p>
    </div>
  );
}

export async function SimulationSection({
  slug,
  name,
  simReady,
  lerobot,
  files,
}: {
  slug: string;
  name: string;
  simReady: SimReady;
  /** LeRobot lists it (a link to the LeRobot entry). */
  lerobot: boolean;
  files: SimulationFiles | null;
}) {
  const groups =
    simReady.ready && files && simReadyShown()
      ? shownCommands(
          { simReady: true, lerobot },
          await getApprovedSimCommands(),
        )
      : [];
  return (
    <RobotSection id="simulation" title="Simulation">
      <SimReadyBadge simReady={simReady} className="mt-3" />
      <p className="mt-3 max-w-[68ch] text-[15px] text-text-2">
        {name} runs in MuJoCo in your browser, from the creator&apos;s own files
        at the pinned commit: move each joint within its real limits.
      </p>
      <Link
        href={`/robots/${slug}/try`}
        className="mt-3 inline-flex min-h-11 items-center rounded-button border-2 border-text px-4 text-[15px] font-bold hover:bg-panel-2"
      >
        Try it in the browser
      </Link>
      {groups.length > 0 && files && (
        <div className="mt-6 flex max-w-[820px] flex-col gap-6">
          <p className="text-[14px] leading-normal text-muted">
            To use it on your own computer: each command is copied word for word
            from the project&apos;s own documentation and links to the lines it
            comes from. Training uses recordings of the real robot: robot
            projects rarely ship a task to train on in simulation.
          </p>
          {groups.map(({ tool, commands }) => (
            <section key={tool} aria-labelledby={`sim-${tool}`}>
              <h3 id={`sim-${tool}`} className="text-[17px] font-bold">
                {SIM_TOOL_TEXT[tool].title}
              </h3>
              <p className="mt-1 text-[15px] text-text-2">
                {SIM_TOOL_TEXT[tool].intro}
              </p>
              <div className="mt-3 flex flex-col gap-4">
                {commands.map((c) => (
                  <Command
                    key={c.id}
                    command={c}
                    // MuJoCo opens the model that loaded; Isaac Lab
                    // converts a URDF; LeRobot trains on a dataset.
                    file={
                      tool === "mujoco"
                        ? (files.scene ?? files.urdf)
                        : tool === "isaac_lab"
                          ? files.urdf
                          : null
                    }
                    files={files}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </RobotSection>
  );
}
