import { Fragment, type ReactNode } from "react";
import {
  CATEGORIES,
  DIFFICULTIES,
  EXTERNAL_LINK_TYPES,
  PROJECT_STATUSES,
  robotSchema,
} from "@/lib/robot-yaml";
import { CATEGORY_LABELS } from "@/lib/robots/explore";

// Every field of robotheca.yaml v0.1 for the guide (src/app/robotheca-yaml/page.tsx),
// in the order of spec/robot-yaml-v0.1.md's table: the meaning from the
// spec, the values and limits from spec/robot.schema.json (through
// src/lib/robot-yaml, kept in step with it by its tests). Change this file
// with the spec.

const p = robotSchema.properties;
const NAME_MAX = p.name.maxLength;
const SUMMARY_MAX = p.summary.maxLength;
const LABEL_MAX = p.external_links.items.properties.label.maxLength;
const PART_NAME_MAX = p.closed_parts.items.properties.name.maxLength;
const PART_NOTE_MAX = p.closed_parts.items.properties.note.maxLength;

/** Inline code: field names, values and paths. */
export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-chip bg-panel-2 px-1 font-mono text-[0.9em] [overflow-wrap:anywhere] text-text">
      {children}
    </code>
  );
}

/** `a`, `b` (Label) and `c`: allowed values, with a label when it differs. */
function Values({ values }: { values: Array<[string, string?]> }) {
  return (
    <>
      {values.map(([value, label], i) => (
        <Fragment key={value}>
          {i > 0 && (i === values.length - 1 ? " or " : ", ")}
          <Code>{value}</Code>
          {label && ` (${label})`}
        </Fragment>
      ))}
    </>
  );
}

export interface FieldInfo {
  name: string;
  type: ReactNode;
  about: ReactNode;
  /** The allowed values, when the schema lists them. */
  values?: ReactNode;
}

export const REQUIRED_FIELDS: FieldInfo[] = [
  {
    name: "format_version",
    type: (
      <>
        Text: <Code>{'"0.1"'}</Code>
      </>
    ),
    about: (
      <>
        The version of the format. Write it in quotes: without them, YAML reads
        the number 0.1, and the file is refused.
      </>
    ),
  },
  {
    name: "name",
    type: `Text, at most ${NAME_MAX} characters`,
    about: (
      <>
        The robot&apos;s name, as people should see it. The address of its page
        on Robotheca is made from it: Example Hexapod H6 becomes{" "}
        <Code>/robots/example-hexapod-h6</Code>.
      </>
    ),
  },
  {
    name: "summary",
    type: `Text, at most ${SUMMARY_MAX} characters`,
    about: "One or two sentences: what the robot is and what it does.",
  },
  {
    name: "category",
    type: "One value",
    about: (
      <>
        The kind of robot. Robotheca shows it as the robot&apos;s type, with the
        label in brackets when it differs from the value. <Code>hexapod</Code>{" "}
        is for robots with six legs.
      </>
    ),
    values: (
      <Values
        values={CATEGORIES.map((c) => [
          c,
          CATEGORY_LABELS[c].toLowerCase() === c
            ? undefined
            : CATEGORY_LABELS[c],
        ])}
      />
    ),
  },
  {
    name: "difficulty",
    type: "One value",
    about: "How hard the robot is to build, shown as its level.",
    values: <Values values={DIFFICULTIES.map((d) => [d])} />,
  },
  {
    name: "license.hardware",
    type: "SPDX license expression",
    about: (
      <>
        The license of the hardware designs: the CAD files, the parts to print,
        the boards. For example <Code>CERN-OHL-S-2.0</Code> or{" "}
        <Code>CC-BY-NC-SA-4.0</Code>.
      </>
    ),
  },
  {
    name: "license.software",
    type: "SPDX license expression",
    about: (
      <>
        The license of the code. For example <Code>Apache-2.0</Code>, or{" "}
        <Code>MIT OR Apache-2.0</Code>.
      </>
    ),
  },
  {
    name: "source.repository",
    type: "Web address",
    about: (
      <>
        The repository&apos;s home page, starting with <Code>https://</Code> or{" "}
        <Code>http://</Code>.
      </>
    ),
  },
];

const STATUS_MEANINGS: Record<(typeof PROJECT_STATUSES)[number], string> = {
  idea: "designed, not built",
  in_progress: "being built",
  built: "it works",
  tested: "tested on real hardware, with tested.date",
};

export const OPTIONAL_FIELDS: FieldInfo[] = [
  {
    name: "status",
    type: "One value",
    about: (
      <>
        Where the project stands. An idea or a project in progress is never
        labelled &ldquo;Ready to build&rdquo;.
      </>
    ),
    values: (
      <Values values={PROJECT_STATUSES.map((s) => [s, STATUS_MEANINGS[s]])} />
    ),
  },
  {
    name: "license.documentation",
    type: "SPDX license expression",
    about: (
      <>
        The license of the guide, its text and pictures, for example{" "}
        <Code>CC-BY-SA-4.0</Code>. It decides whether others may reuse or adapt
        the guide, translations included. Without it, the hardware and software
        licenses apply to the guide.
      </>
    ),
  },
  {
    name: "source.ref",
    type: "Text",
    about: (
      <>
        The tag or commit this description refers to, for example{" "}
        <Code>v1.2.0</Code>.
      </>
    ),
  },
  {
    name: "estimated_cost",
    type: (
      <>
        <Code>amount</Code> and <Code>currency</Code>
      </>
    ),
    about: (
      <>
        The total cost of the parts as you state it, shipping excluded.{" "}
        <Code>amount</Code> is a number, 0 or more; <Code>currency</Code> is a
        three-letter ISO 4217 code in capitals, such as <Code>EUR</Code>,{" "}
        <Code>USD</Code> or <Code>CNY</Code>. Both are needed. The cost is kept
        in its own currency, as you wrote it.
      </>
    ),
  },
  {
    name: "build_time_hours",
    type: "Number, 0 or more",
    about: "Hands-on time to build the robot, in hours.",
  },
  {
    name: "print_time_hours",
    type: "Number, 0 or more",
    about: "3D printer time, in hours.",
  },
  {
    name: "tools",
    type: "List of text",
    about: (
      <>
        The tools needed to build it, for example <Code>3D printer</Code> or{" "}
        <Code>soldering iron</Code>.
      </>
    ),
  },
  {
    name: "files.urdf",
    type: "Path",
    about: (
      <>
        The robot description (a <Code>.urdf</Code> file). Robotheca builds the
        3D view from it and its STL meshes.
      </>
    ),
  },
  {
    name: "files.parts_3d",
    type: "Path",
    about: (
      <>
        The folder of parts to print (STL, 3MF or OBJ), for example{" "}
        <Code>stl/</Code>. Without a URDF, its STL files make the 3D view.
      </>
    ),
  },
  {
    name: "files.cad",
    type: "Path",
    about: (
      <>
        The CAD source files: STEP, Fusion 360, SolidWorks, FreeCAD… With
        neither a URDF nor STL parts to show, Robotheca can turn its STEP files
        into the 3D view.
      </>
    ),
  },
  {
    name: "files.electronics",
    type: "Path",
    about: "The circuit files: KiCad, .brd or Gerber files.",
  },
  {
    name: "files.bom",
    type: "Path",
    about: (
      <>
        The parts list: a CSV, TSV or Markdown table, one line per part with its
        name, quantity and price. Robotheca reads it into the robot page&apos;s
        parts list.
      </>
    ),
  },
  {
    name: "files.docs",
    type: "Path",
    about: "The documentation folder.",
  },
  {
    name: "files.simulation",
    type: "Path",
    about: "Simulation files, for MuJoCo, Gazebo, Webots or Isaac.",
  },
  {
    name: "files.images",
    type: "List of paths",
    about: (
      <>
        Pictures of the robot. The first is its photo: a JPEG, PNG, WebP or GIF
        file (never SVG), at most 5 MB, or 25 MB for an animated GIF.
      </>
    ),
  },
  {
    name: "software.framework",
    type: "Text",
    about: (
      <>
        The software framework the robot runs on, for example{" "}
        <Code>lerobot</Code> or <Code>ros2</Code>.
      </>
    ),
  },
  {
    name: "software.ros_version",
    type: "Text",
    about: "The ROS version, when the robot uses ROS.",
  },
  {
    name: "ai_models",
    type: (
      <>
        List of <Code>name</Code> and <Code>url</Code>
      </>
    ),
    about: (
      <>
        AI models made for the robot, for example on Hugging Face. Each has a{" "}
        <Code>name</Code> and a <Code>url</Code>; both are needed.
      </>
    ),
  },
  {
    name: "specs",
    type: "Free keys: text, number or true/false",
    about: (
      <>
        Specifications, one <Code>key: value</Code> per line, with the unit in
        the key: <Code>height_cm</Code>, <Code>weight_kg</Code>,{" "}
        <Code>reach_mm</Code>, <Code>dof</Code>, <Code>power</Code>…
      </>
    ),
  },
  {
    name: "build_steps",
    type: "List of steps",
    about: (
      <>
        The build steps, in order. Each has a <Code>title</Code> (needed), and
        may have <Code>hours</Code> and where its instructions are:{" "}
        <Code>doc</Code>, a file in the repository (
        <Code>docs/assembly.md</Code>), or <Code>url</Code>, a web page such as
        a docs site or a video. Not both.
      </>
    ),
  },
  {
    name: "part_links",
    type: "Free keys: a whole number, 1 or more",
    about: (
      <>
        Links a link or mesh of the 3D model, by its name, to a line of the
        parts list. The first line of the parts list is 1.
      </>
    ),
  },
  {
    name: "tested",
    type: (
      <>
        <Code>on_hardware</Code> and <Code>date</Code>
      </>
    ),
    about: (
      <>
        <Code>on_hardware</Code>: <Code>true</Code> or <Code>false</Code>.{" "}
        <Code>date</Code>: the day of the test, written YYYY-MM-DD.
      </>
    ),
  },
  {
    name: "maintainers",
    type: (
      <>
        List of <Code>name</Code> and <Code>github</Code>
      </>
    ),
    about: (
      <>
        The people who look after the project: a <Code>name</Code> (needed) and
        their GitHub user name.
      </>
    ),
  },
  {
    name: "external_links",
    type: (
      <>
        List of <Code>type</Code>, <Code>url</Code> and <Code>label</Code>
      </>
    ),
    about: (
      <>
        Resources kept outside the repository, for example a parts spreadsheet
        or a build video. <Code>type</Code> (one of the values below) and{" "}
        <Code>url</Code> are needed; <Code>label</Code> is optional, at most{" "}
        {LABEL_MAX} characters.
      </>
    ),
    values: <Values values={EXTERNAL_LINK_TYPES.map((t) => [t])} />,
  },
  {
    name: "closed_parts",
    type: (
      <>
        List of <Code>name</Code> and <Code>note</Code>
      </>
    ),
    about: (
      <>
        Parts the robot needs whose design is not open, for example a control
        board that is only sold. Both are needed: <Code>name</Code> at most{" "}
        {PART_NAME_MAX} characters, <Code>note</Code> at most {PART_NOTE_MAX}.
      </>
    ),
  },
];

/** The fields as ruled rows: the name and its type, then what it means. */
export function FieldList({ fields }: { fields: FieldInfo[] }) {
  return (
    <dl className="mt-1">
      {fields.map((field) => (
        <div
          key={field.name}
          id={`field-${field.name.replace(/\./g, "-")}`}
          className="grid scroll-mt-4 gap-x-8 gap-y-1 border-b border-border py-4 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]"
        >
          <dt className="flex min-w-0 flex-col gap-0.5">
            <code className="font-mono text-[14px] [overflow-wrap:anywhere] text-text">
              {field.name}
            </code>
            <span className="text-[13px] text-muted">{field.type}</span>
          </dt>
          <dd className="flex min-w-0 flex-col gap-1.5 text-[15px] leading-relaxed text-text-2">
            <p>{field.about}</p>
            {field.values && <p>Values: {field.values}</p>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
