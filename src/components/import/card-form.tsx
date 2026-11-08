"use client";

import Link from "next/link";
import { useActionState } from "react";
import { type CardState, saveCardAction } from "@/app/import/actions";
import type { CardInput, FileChoice, FileField } from "@/lib/import/card";

// Step 3: the robot card. Fields filled in automatically are marked
// "Please check" (mockups/import.html) until the user changes them or
// confirms them at the next step.

type Field = keyof CardInput;

/** Which draft field (robot.yaml key) each form field edits. */
const DRAFT_KEY: Partial<Record<Field, string>> = {
  name: "name",
  summary: "summary",
  category: "category",
  difficulty: "difficulty",
  build_time_hours: "build_time_hours",
  print_time_hours: "print_time_hours",
  tools: "tools",
  cost_amount: "estimated_cost",
  cost_currency: "estimated_cost",
  steps: "build_steps",
  specs: "specs",
  framework: "software",
};

const SPDX_SUGGESTIONS = [
  "CERN-OHL-P-2.0",
  "CERN-OHL-W-2.0",
  "CERN-OHL-S-2.0",
  "CC-BY-4.0",
  "CC-BY-SA-4.0",
  "CC-BY-NC-SA-4.0",
  "CC0-1.0",
  "MIT",
  "Apache-2.0",
  "BSD-3-Clause",
  "GPL-3.0-or-later",
  "LGPL-3.0-or-later",
];

const SELECT_LABELS = {
  urdf: "3D robot description (URDF)",
  parts_3d: "Printable parts folder",
  cad: "CAD source folder",
  bom: "Parts list",
  image: "Photo",
} as const;

// Item 15 (the forum, 2026-11-04): every URDF, print and CAD folder of
// the repository, beside what detection found.
const OTHER_LABELS: Record<FileField, string> = {
  urdf: "Other URDF files in the repository",
  parts_3d: "Other folders with STL, 3MF or OBJ files",
  cad: "Other folders with CAD files",
  bom: "Other files",
  image: "Other images",
};
const OTHER_HELP =
  "Not the right one? Choose another: Robotheca reads the repository again with your choice, and keeps this card.";

const inputClass =
  "h-[46px] w-full rounded-input border bg-bg px-3.5 text-[16px] text-text";
const areaClass =
  "w-full rounded-input border bg-bg px-3.5 py-2.5 text-[15px] leading-relaxed text-text";

interface FieldState {
  ai: boolean;
  error?: string;
}

/** Label, control and the lines under it (help, "Please check", error). */
function Row({
  field,
  label,
  help,
  state,
  children,
}: {
  field: Field;
  label: string;
  help?: string;
  state: FieldState;
  children: (props: {
    "aria-describedby"?: string;
    "aria-invalid"?: true;
    className: string;
  }) => React.ReactNode;
}) {
  const lines: Array<{ text: string; tone: "muted" | "ai" | "error" }> = [];
  if (state.ai)
    lines.push({
      text: "Filled in from the README. Please check.",
      tone: "ai",
    });
  else if (help) lines.push({ text: help, tone: "muted" });
  if (state.error) lines.push({ text: state.error, tone: "error" });
  const hintId = lines.length ? `${field}-hint` : undefined;
  const border = state.error
    ? "border-2 border-warning"
    : state.ai
      ? "border-link bg-panel-2"
      : "border-border-strong";

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={field} className="text-[15px] font-semibold">
        {label}
        {state.ai && (
          <span className="ml-2 rounded-chip bg-selected px-1.5 py-0.5 text-[12px] font-semibold text-link-hover">
            Please check
          </span>
        )}
      </label>
      {children({
        "aria-describedby": hintId,
        ...(state.error ? { "aria-invalid": true as const } : {}),
        className: border,
      })}
      {hintId && (
        <div id={hintId} className="flex flex-col gap-0.5 text-[13px]">
          {lines.map((l) => (
            <p
              key={l.text}
              className={
                l.tone === "error"
                  ? "text-warning"
                  : l.tone === "ai"
                    ? "text-link-hover"
                    : "text-muted"
              }
            >
              {l.text}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export interface CardFormProps {
  id: string;
  initial: CardInput;
  aiFields: string[];
  kind: "OWNER" | "SUGGESTION";
  from: "robot.yaml" | "llm" | "files" | "robot";
  choices: Record<FileField, FileChoice[]>;
  categories: Array<[string, string]>;
  levels: Array<[string, string]>;
  licenseFiles: { hardware: string | null; software: string | null };
}

export function CardForm(props: CardFormProps) {
  const { id, initial, kind } = props;
  const [state, action, pending] = useActionState<CardState, FormData>(
    saveCardAction.bind(null, id),
    {},
  );
  const errors = state.errors ?? {};
  const ai = new Set(props.aiFields);
  const fieldState = (field: Field): FieldState => ({
    ai: !!DRAFT_KEY[field] && ai.has(DRAFT_KEY[field]!),
    error: errors[field],
  });

  const text = (
    field: Field,
    label: string,
    options: {
      help?: string;
      mono?: boolean;
      maxLength?: number;
      list?: string;
    } = {},
  ) => (
    <Row
      field={field}
      label={label}
      help={options.help}
      state={fieldState(field)}
    >
      {({ className, ...aria }) => (
        <input
          id={field}
          name={field}
          type="text"
          defaultValue={initial[field]}
          maxLength={options.maxLength}
          list={options.list}
          {...aria}
          className={`${inputClass} ${className} ${options.mono ? "font-mono" : ""}`}
        />
      )}
    </Row>
  );

  const option = (c: FileChoice) => (
    <option key={c.value} value={c.value}>
      {c.label}
    </option>
  );
  const select = (field: FileField, none: string) => {
    const choices = props.choices[field];
    const found = choices.filter((c) => !c.other);
    const other = choices.filter((c) => c.other);
    // The card's current value is always offered, even when detection does
    // not list it (a robot.yaml's path).
    const current = initial[field];
    const kept =
      current && !choices.some((c) => c.value === current)
        ? [{ value: current, label: `${current} (as on the card)` }]
        : [];
    return (
      <Row
        field={field}
        label={SELECT_LABELS[field]}
        help={other.length > 0 ? OTHER_HELP : undefined}
        state={fieldState(field)}
      >
        {({ className, ...aria }) => (
          <select
            id={field}
            name={field}
            defaultValue={current}
            {...aria}
            className={`${inputClass} ${className}`}
          >
            <option value="">{none}</option>
            {kept.map(option)}
            {other.length > 0 ? (
              <>
                <optgroup label="Found by Robotheca">
                  {found.map(option)}
                </optgroup>
                <optgroup label={OTHER_LABELS[field]}>
                  {other.map(option)}
                </optgroup>
              </>
            ) : (
              found.map(option)
            )}
          </select>
        )}
      </Row>
    );
  };

  const choice = (
    field: "category" | "difficulty",
    label: string,
    none: string,
    options: Array<[string, string]>,
  ) => (
    <Row field={field} label={label} state={fieldState(field)}>
      {({ className, ...aria }) => (
        <select
          id={field}
          name={field}
          defaultValue={initial[field]}
          {...aria}
          className={`${inputClass} ${className}`}
        >
          <option value="">{none}</option>
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      )}
    </Row>
  );

  const area = (
    field: "summary" | "steps" | "specs",
    label: string,
    rows: number,
    help: string,
    mono = false,
  ) => (
    <Row field={field} label={label} help={help} state={fieldState(field)}>
      {({ className, ...aria }) => (
        <textarea
          id={field}
          name={field}
          rows={rows}
          defaultValue={initial[field]}
          {...aria}
          className={`${areaClass} ${className} ${mono ? "font-mono" : ""}`}
        />
      )}
    </Row>
  );

  return (
    <form
      action={action}
      noValidate
      className="flex flex-col gap-5 rounded-card border border-border bg-panel p-6"
    >
      {props.from === "robot.yaml" && (
        <p className="rounded-card bg-success-bg px-3 py-2 text-[14px] text-success">
          Filled in from the repository&apos;s robotheca.yaml, as the creator
          wrote it.
        </p>
      )}
      {props.from === "robot" && (
        <p className="rounded-card bg-selected px-3 py-2 text-[14px] text-text-2">
          Filled in from the robot&apos;s current page. The files were read
          again at the latest commit.
        </p>
      )}

      {text("name", "Name", { maxLength: 80 })}
      {area(
        "summary",
        "Summary",
        2,
        "One sentence: what the robot is and what it does (at most 200 characters).",
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {choice("category", "Category", "Choose a category", props.categories)}
        {choice("difficulty", "Level", "Choose a level", props.levels)}
      </div>

      {kind === "OWNER" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {text("hardware_license", "Hardware license (required)", {
            mono: true,
            list: "spdx-licenses",
            help: props.licenseFiles.hardware
              ? `Found in ${props.licenseFiles.hardware}. An SPDX license expression.`
              : "Not found in the repository: choose one. People need to know what they may do with your designs, including whether kits can be sold.",
          })}
          {text("software_license", "Software license (required)", {
            mono: true,
            list: "spdx-licenses",
            help: props.licenseFiles.software
              ? `Found in ${props.licenseFiles.software}. An SPDX license expression.`
              : "Not found in the repository: choose one.",
          })}
          <datalist id="spdx-licenses">
            {SPDX_SUGGESTIONS.map((spdx) => (
              <option key={spdx} value={spdx} />
            ))}
          </datalist>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5 rounded-card border border-border-strong p-4 text-[14px]">
          <p className="font-semibold">
            Licenses, from the repository&apos;s license files
          </p>
          <p className="font-mono text-text-2">
            Hardware: {initial.hardware_license || "not found"}
          </p>
          <p className="font-mono text-text-2">
            Software: {initial.software_license || "not found"}
          </p>
          <p className="text-muted">
            A suggestion uses only what the license files say. Only the creator
            can choose another license.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {text("build_time_hours", "Hands-on time (hours)", { mono: true })}
        {text("print_time_hours", "Print time (hours)", { mono: true })}
      </div>

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        {text("cost_amount", "Cost of the parts, as the README states it", {
          mono: true,
          help: "Leave it empty when the parts list has every price: the page adds it up.",
        })}
        {text("cost_currency", "Currency", {
          mono: true,
          maxLength: 3,
          help: "EUR, USD…",
        })}
      </div>

      {text("tools", "Tools needed", {
        help: "Separated by commas, for example: 3D printer, soldering iron.",
      })}
      {text("framework", "Software framework", {
        mono: true,
        help: "For example lerobot or ros2. Leave it empty if there is none.",
      })}
      {area(
        "steps",
        "Build steps",
        5,
        "One step per line: Title | hours | link to the creator's instructions (a file such as docs/assembly.md, or a web page). Hours and link are optional.",
      )}
      {area(
        "specs",
        "Specifications",
        3,
        "One per line, with the unit in the key: reach_mm: 400",
        true,
      )}

      <fieldset className="flex flex-col gap-4 rounded-card border border-border-strong p-4">
        <legend className="px-1 text-[15px] font-semibold">
          Files on the robot page
        </legend>
        {select("urdf", "No 3D robot description")}
        {select("parts_3d", "No printable parts folder")}
        {select("cad", "No CAD source folder")}
        {select("bom", "No parts list")}
        {select("image", "No photo")}
      </fieldset>

      {(state.error || Object.keys(errors).length > 0) && (
        <p
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
        >
          {state.error === "signed_out"
            ? "Your session ended. Please sign in again."
            : state.error === "locked"
              ? "This import is already finished."
              : state.error === "not_found"
                ? "This import does not exist, or it is not yours."
                : "Some fields need a change: see the messages above."}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/import"
          className="inline-flex h-11 items-center rounded-button border border-border-strong px-4 font-semibold hover:bg-panel-2"
        >
          Back
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Continue to review"}
        </button>
      </div>
    </form>
  );
}
