"use client";

import {
  type ChangeEvent,
  type FormEvent,
  useId,
  useRef,
  useState,
} from "react";
import {
  type CheckResult,
  checkRobothecaYaml,
  fileNameNote,
  MAX_BYTES,
  statedCostOf,
  tooLargeResult,
} from "@/lib/robot-yaml";
import { simReadyHint } from "@/lib/robot-yaml/sim-ready-line";
import { EXAMPLE_ROBOT_YAML } from "../example";

// The checker (BUILD_PLAN item 2, docs/tracks/a-standard.md item 1): the
// file is read and checked here, in the visitor's browser, with
// src/lib/robot-yaml. Nothing is sent to Robotheca and nothing is kept.

const button =
  "inline-flex min-h-11 items-center rounded-button px-5 font-bold";

function NameNote({ check }: { check: CheckResult }) {
  if (check.nameNote === "old_name") {
    return (
      <p className="text-[15px] leading-relaxed text-text-2">
        Your file is named <code className="font-mono">robot.yaml</code>, the
        old name. Robotheca still reads it, but the name is now{" "}
        <code className="font-mono">robotheca.yaml</code>: please rename it when
        you can.
      </p>
    );
  }
  if (check.nameNote === "other_name") {
    return (
      <p className="text-[15px] leading-relaxed text-text-2">
        Your file is named{" "}
        <code className="font-mono [overflow-wrap:anywhere]">
          {check.fileName}
        </code>
        . Robotheca finds the file only when it is named{" "}
        <code className="font-mono">robotheca.yaml</code> (or{" "}
        <code className="font-mono">robot.yaml</code>), at the root of the
        repository.
      </p>
    );
  }
  return null;
}

/** The cost the file states, as robot pages write it. */
function StatedCost({ check }: { check: CheckResult }) {
  const cost = check.result.ok ? statedCostOf(check.result.robot) : null;
  if (!cost) return null;
  return (
    <p className="text-[15px] leading-relaxed text-text-2">
      The cost it states:{" "}
      <strong className="font-semibold text-text">{cost.amount}</strong>.
      {cost.note && <> Your note: &ldquo;{cost.note}&rdquo;</>} Robotheca shows
      it in its own currency, never converted.
    </p>
  );
}

/**
 * What Sim-ready will check, once the robot is on Robotheca (the checker
 * cannot run MuJoCo: it reads only the file). Only while the label shows.
 */
function SimReadyLine({ check }: { check: CheckResult }) {
  if (!check.result.ok) return null;
  const hint = simReadyHint(check.result.robot);
  return (
    <p className="text-[15px] leading-relaxed text-text-2">
      {hint.model ? (
        <>
          Sim-ready: once the robot is on Robotheca, Robotheca checks whether
          the model your file names (
          <code className="font-mono [overflow-wrap:anywhere]">
            {hint.model}
          </code>
          ) loads in MuJoCo as you wrote it and holds together with gravity.
        </>
      ) : (
        <>
          Sim-ready needs a model to check: name your URDF in{" "}
          <code className="font-mono">files.urdf</code>, or your MuJoCo file in{" "}
          <code className="font-mono">files.mujoco</code>.
        </>
      )}
    </p>
  );
}

function Result({
  check,
  simReady,
}: {
  check: CheckResult;
  simReady: boolean;
}) {
  const { result } = check;
  if (result.ok) {
    return (
      <div className="flex flex-col gap-3">
        <p className="rounded-card bg-success-bg px-4 py-3 text-[16px] font-semibold text-success">
          This file is valid: it follows robotheca.yaml version{" "}
          {result.robot.format_version}.
        </p>
        <NameNote check={check} />
        <StatedCost check={check} />
        {simReady && <SimReadyLine check={check} />}
        <p className="text-[15px] leading-relaxed text-text-2">
          This checks the file alone. When you import the robot, Robotheca also
          checks that every path in it exists in the repository, and adds up the
          parts list beside your figure, as robot pages show it.
        </p>
      </div>
    );
  }
  const count = result.errors.length;
  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-card bg-warning-bg px-4 py-3 text-[16px] font-semibold text-warning">
        {count === 1
          ? "This file has 1 problem."
          : `This file has ${count} problems.`}
      </p>
      {check.robocorp && (
        <p className="text-[15px] leading-relaxed text-text-2">
          This looks like the <code className="font-mono">robot.yaml</code> of
          Robocorp (Sema4.ai), a tool for software robots, which has the same
          name. It does not describe a physical robot, and Robotheca leaves it
          out. A robot&apos;s description is a separate file named{" "}
          <code className="font-mono">robotheca.yaml</code>.
        </p>
      )}
      <NameNote check={check} />
      <ol className="flex flex-col border-t border-border">
        {result.errors.map((e, i) => (
          <li
            key={i}
            className="flex flex-col gap-0.5 border-b border-border py-3 sm:flex-row sm:gap-4"
          >
            <span className="shrink-0 font-mono text-[14px] font-semibold text-muted sm:w-24">
              {e.line ? `Line ${e.line}` : "The file"}
            </span>
            <span className="text-[16px] leading-relaxed [overflow-wrap:anywhere]">
              {e.message}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function RobothecaYamlChecker({
  simReady = false,
}: {
  /** The Sim-ready label shows on the site (simReadyShown, on the server). */
  simReady?: boolean;
}) {
  const textId = useId();
  const fileId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [check, setCheck] = useState<CheckResult | null>(null);

  function run(source: string, name: string | null) {
    setCheck(checkRobothecaYaml(source, name));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(text, fileName);
  }

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    // A file far too large is never read into the page.
    if (file.size > MAX_BYTES) {
      setText("");
      setCheck({
        result: tooLargeResult(),
        fileName: file.name,
        nameNote: fileNameNote(file.name),
        robocorp: false,
      });
      return;
    }
    const source = await file.text();
    setText(source);
    run(source, file.name);
  }

  return (
    <div className="flex flex-col gap-8">
      {/* method="post": a form sent by JavaScript never puts the file in
          the address (lessons, 2026-10-23). */}
      <form method="post" onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={textId} className="text-[16px] font-bold">
            Paste your file
          </label>
          <textarea
            id={textId}
            name="robotheca-yaml"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={16}
            // One file line per box line, so the problems' line numbers
            // can be counted; long lines scroll inside the box.
            wrap="off"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            className="w-full rounded-card border border-border-strong bg-panel-2 p-3 font-mono text-[14px] leading-relaxed text-text"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={fileId} className="text-[16px] font-bold">
            Or choose it on your computer
          </label>
          <input
            ref={fileInput}
            id={fileId}
            type="file"
            accept=".yaml,.yml,text/yaml,application/yaml,text/plain"
            onChange={onFile}
            className="min-h-11 max-w-full text-[15px] file:mr-3 file:min-h-11 file:rounded-button file:border file:border-border-strong file:bg-panel file:px-4 file:font-semibold"
          />
          {fileName && (
            <p className="text-[14px] [overflow-wrap:anywhere] text-muted">
              Chosen: {fileName}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className={`${button} bg-accent text-white hover:brightness-110`}
          >
            Check the file
          </button>
          <button
            type="button"
            onClick={() => {
              setText(EXAMPLE_ROBOT_YAML);
              setFileName(null);
              // The file chooser no longer names the file it held.
              if (fileInput.current) fileInput.current.value = "";
              run(EXAMPLE_ROBOT_YAML, null);
            }}
            className={`${button} border border-border-strong hover:text-link-hover`}
          >
            Try the example
          </button>
        </div>
      </form>

      <section aria-labelledby="check-result" className="flex flex-col gap-3">
        <h2 id="check-result" className="text-[21px] font-extrabold">
          Result
        </h2>
        <div aria-live="polite">
          {check ? (
            <Result check={check} simReady={simReady} />
          ) : (
            <p className="text-[15px] text-muted">
              Paste or choose a file, then press &ldquo;Check the file&rdquo;.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
