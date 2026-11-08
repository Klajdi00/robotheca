import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/section";
import { External, inlineLink } from "@/components/robots/page-ui";
import { RobotSection, subHeading } from "@/components/robots/robot-section";
import {
  CHECK_PATH,
  GUIDE_PATH,
  SPEC_PATH,
  MAX_ALIAS_COUNT,
  MAX_BYTES,
  MAX_DEPTH,
} from "@/lib/robot-yaml";
import { BUILD_STEPS } from "@/lib/score/buildability";
import {
  EXAMPLE_ROBOT_YAML,
  OTHER_FOLDERS_YAML,
  VALIDATOR_WORKFLOW_YAML,
} from "./example";
import { Code, FieldList, OPTIONAL_FIELDS, REQUIRED_FIELDS } from "./fields";
import { MakeForm } from "./make/make-form";

// /robotheca-yaml (at /robot-yaml until 2026-11-08, which redirects here:
// src/lib/robot-yaml/moves.ts), the robotheca.yaml guide (queue item 22.14,
// 2026-11-04): every
// field of spec/robotheca-yaml-v1.0.md, one full example (valid against
// spec/robotheca.schema.json), how the importer uses the file (src/lib/import:
// analyse.ts, classify.ts, draft.ts, card.ts, publish.ts) and the public
// validator (tools/validate-robot-yaml, published as
// robotheca/validate-robot-yaml). Change this page with them.

export const metadata: Metadata = {
  title: "The robotheca.yaml guide",
  description:
    "robotheca.yaml describes an open-source robot in one file at the root of its repository: every field, a full example, and how Robotheca's importer reads it.",
  alternates: { canonical: GUIDE_PATH },
};

const VALIDATOR_URL = "https://github.com/robotheca/validate-robot-yaml";
const SPDX_LIST_URL = "https://spdx.org/licenses/";

const SECTIONS = [
  ["A", "What it is and where it goes", "where"],
  ["B", "Required fields", "required"],
  ["C", "Optional fields", "optional"],
  ["D", "Paths and limits", "rules"],
  ["E", "A full example", "example"],
  ["F", "How the importer uses it", "importer"],
  ["G", "Check your file", "check"],
] as const;

const prose = "flex max-w-[72ch] flex-col gap-3 text-[16px] leading-relaxed";
const list = "flex list-disc flex-col gap-2 pl-6";

/** A code file, with its name above it; wide lines scroll inside the box. */
function CodeFile({ name, children }: { name: string; children: string }) {
  return (
    <figure className="flex min-w-0 flex-col gap-1.5">
      <figcaption className="font-mono text-[13px] text-muted">
        {name}
      </figcaption>
      {/* relative: the box keeps anything placed absolutely inside it, so a
          phone page never scrolls sideways (lessons, 2026-10-29). */}
      <pre
        tabIndex={0}
        className="relative max-w-full overflow-x-auto border border-border bg-panel-2 p-4 font-mono text-[13px] leading-relaxed whitespace-pre text-text-2"
      >
        <code>{children.trimEnd()}</code>
      </pre>
    </figure>
  );
}

function Section({
  id,
  children,
}: {
  id: (typeof SECTIONS)[number][2];
  children: ReactNode;
}) {
  const [letter, title] = SECTIONS.find((s) => s[2] === id)!;
  return (
    <RobotSection id={id} letter={letter} title={title}>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </RobotSection>
  );
}

export default function RobotYamlGuidePage() {
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <header className="flex max-w-[760px] flex-col gap-3">
          <h1 className="text-[clamp(32px,4vw,48px)] leading-[1.05] font-extrabold tracking-[-0.03em]">
            The robotheca.yaml guide
          </h1>
          <p className="text-[19px] leading-relaxed text-text-2">
            robotheca.yaml is a small file at the root of a robot&apos;s
            repository. It describes the robot in a standard way, so that any
            website or tool, starting with Robotheca, can understand it: what it
            is, what it costs, how hard it is, under which licenses, and where
            its files are.
          </p>
          <p className="text-[14px] text-muted">
            robotheca.yaml version 1.0. Last updated: 8 November 2026. The full
            text of the standard:{" "}
            <Link href={SPEC_PATH} className={inlineLink}>
              the robotheca.yaml specification
            </Link>
            .
          </p>
        </header>

        {/* The generator (the owner's go of 2026-11-08, option a). */}
        <section
          id="make"
          aria-labelledby="make-title"
          className="mt-8 flex max-w-[860px] scroll-mt-4 flex-col gap-3 rounded-card border border-border bg-panel p-5"
        >
          <h2 id="make-title" className="text-[21px] font-extrabold">
            Make my robotheca.yaml
          </h2>
          <p className="text-[15px] leading-relaxed text-text-2">
            Paste your repository: Robotheca reads it as its import does and
            proposes your file, ready to check and copy. What your files do not
            say is left for you to fill in.
          </p>
          <MakeForm />
        </section>

        <nav
          aria-label="On this page"
          className="mt-[clamp(28px,3vw,40px)] flex flex-wrap items-center gap-x-6 border-t-2 border-b border-text border-b-border text-[14px]"
        >
          {SECTIONS.map(([letter, title, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className="inline-flex min-h-11 items-center font-semibold hover:text-link-hover"
            >
              <span
                aria-hidden="true"
                className="mr-1.5 font-extrabold text-muted"
              >
                {letter}
              </span>
              {title}
            </a>
          ))}
        </nav>

        <div className="mt-[clamp(40px,4.4vw,64px)] flex max-w-[960px] flex-col gap-[clamp(40px,5vw,72px)]">
          <Section id="where">
            <div className={`${prose} text-text-2`}>
              <p>
                Put it at the root of the repository, named{" "}
                <Code>robotheca.yaml</Code> in lower case. Robotheca does not
                look for it in a folder, or under another name such as{" "}
                <Code>robotheca.yml</Code>.
              </p>
              <p>
                Its first name was <Code>robot.yaml</Code>. A file with that
                name is still read, the same way, and always will be. When a
                repository has both, Robotheca reads <Code>robotheca.yaml</Code>
                . Another tool, Robocorp, also uses the name{" "}
                <Code>robot.yaml</Code> for software robots: such a file does
                not describe a robot, and Robotheca leaves it out.
              </p>
              <p>
                It is a YAML file of at most {MAX_BYTES / 1024} KB. Your files
                stay in the repository: robotheca.yaml only says where they are,
                by their paths.
              </p>
              <p>
                <Code>category</Code> and <Code>difficulty</Code> take fixed
                English values, so that tools can filter and compare robots.
                Only the fields on this page are allowed: an unknown field, or a
                typo such as <Code>summery</Code>, makes the file invalid.
              </p>
              <p>
                The format is versioned: <Code>format_version</Code> is
                required. The current version is 1.0. Files written for 0.1 stay
                valid, forever; the fields marked &ldquo;New in 1.0&rdquo; need{" "}
                <Code>format_version: &quot;1.0&quot;</Code>.
              </p>
              <p>
                You don&apos;t need a robotheca.yaml to import a robot: without
                one, Robotheca reads the files and the README (
                <a href="#importer" className={inlineLink}>
                  section F
                </a>
                ). And you don&apos;t have to write it by hand: once you have
                published your own robot, the import&apos;s last step offers its
                robotheca.yaml to download and add to your repository.
              </p>
            </div>
          </Section>

          <Section id="required">
            <p className="text-[16px] leading-relaxed text-text-2">
              Every robotheca.yaml has these {REQUIRED_FIELDS.length} fields.
            </p>
            <FieldList fields={REQUIRED_FIELDS} />
            <h3 className={subHeading}>Licenses</h3>
            <div className={`${prose} text-text-2`}>
              <p>
                Licenses are SPDX identifiers or expressions, such as{" "}
                <Code>MIT</Code>, <Code>CERN-OHL-S-2.0</Code>,{" "}
                <Code>MIT OR Apache-2.0</Code> or{" "}
                <Code>GPL-2.0-only WITH Classpath-exception-2.0</Code>: see the{" "}
                <External href={SPDX_LIST_URL} className={inlineLink}>
                  SPDX license list
                </External>
                . Hardware and software are separate because they are usually
                under different licenses. A non-commercial license (CC-BY-NC…)
                means that kits and parts cannot be sold.
              </p>
              <p>
                When you import your own robot, the robot card checks that each
                license is a valid SPDX expression.
              </p>
            </div>
          </Section>

          <Section id="optional">
            <p className="text-[16px] leading-relaxed text-text-2">
              Fill in what applies to your robot. Paths and web addresses follow
              the rules of{" "}
              <a href="#rules" className={inlineLink}>
                section D
              </a>
              .
            </p>
            <FieldList fields={OPTIONAL_FIELDS} />
          </Section>

          <Section id="rules">
            <h3 className="text-[17px] font-bold">Web addresses</h3>
            <p className="max-w-[72ch] text-[16px] leading-relaxed text-text-2">
              <Code>source.repository</Code>, <Code>ai_models[].url</Code>,{" "}
              <Code>external_links[].url</Code> and{" "}
              <Code>build_steps[].url</Code> are full web addresses that start
              with <Code>http://</Code> or <Code>https://</Code>. Other kinds (
              <Code>javascript:</Code>, <Code>data:</Code>, <Code>file:</Code>
              …) are refused.
            </p>
            <h3 className={subHeading}>File paths</h3>
            <p className="max-w-[72ch] text-[16px] leading-relaxed text-text-2">
              <Code>files.*</Code>, <Code>files.images[]</Code> and{" "}
              <Code>build_steps[].doc</Code> are paths from the
              repository&apos;s root, with <Code>/</Code> between folders, that
              stay inside the repository: no <Code>/</Code> or <Code>~</Code> at
              the start, no <Code>..</Code> folder, no backslash, no scheme or
              drive (<Code>https:</Code>, <Code>C:</Code>), no control
              characters. End a folder&apos;s path with <Code>/</Code>, as in{" "}
              <Code>stl/</Code>. A path points to a file in the repository,
              never to a copy kept elsewhere.
            </p>
            <h3 className={subHeading}>Free keys</h3>
            <p className="max-w-[72ch] text-[16px] leading-relaxed text-text-2">
              The keys of <Code>specs</Code> and <Code>part_links</Code> can be
              any text except <Code>__proto__</Code>.
            </p>
            <h3 className={subHeading}>Reading the file</h3>
            <p className="max-w-[72ch] text-[16px] leading-relaxed text-text-2">
              A schema cannot describe the file itself, so Robotheca also
              applies these limits:
            </p>
            <ul className={`${list} max-w-[72ch] text-[16px] text-text-2`}>
              <li>UTF-8 text, at most {MAX_BYTES / 1024} KB.</li>
              <li>One YAML 1.2 document, whose top level is a mapping.</li>
              <li>No key twice, at any level.</li>
              <li>
                Only plain YAML values: text, numbers, true or false, null,
                lists and mappings. No tags such as <Code>!!binary</Code> or{" "}
                <Code>!!python/…</Code>, and merge keys (<Code>{"<<"}</Code>)
                are not applied.
              </li>
              <li>At most {MAX_DEPTH} levels of nested lists and mappings.</li>
              <li>
                Aliases (<Code>*name</Code>) are allowed; Robotheca expands at
                most {MAX_ALIAS_COUNT}.
              </li>
            </ul>
          </Section>

          <Section id="example">
            <p className="max-w-[72ch] text-[16px] leading-relaxed text-text-2">
              An example only: Example Hexapod H6 is a fictional robot, and its
              repository and links do not exist. The file uses every field of
              version 1.0 and is valid. Copy it, then keep only what applies to
              your robot.
            </p>
            <CodeFile name="robotheca.yaml">{EXAMPLE_ROBOT_YAML}</CodeFile>
          </Section>

          <Section id="importer">
            <h3 className="text-[17px] font-bold">With a robotheca.yaml</h3>
            <div className={`${prose} text-text-2`}>
              <p>
                When you import a public GitHub repository, Robotheca reads it
                at its latest commit (or at the branch of a <Code>/tree/…</Code>{" "}
                link) and looks for robotheca.yaml at the root. It reads every
                file as data, and never runs anything from the repository.
              </p>
              <ul className={list}>
                <li>
                  A valid robotheca.yaml fills in the robot card as you wrote
                  it, with no automatic fill-in.
                </li>
                <li>
                  Its <Code>files.bom</Code> is the first parts list Robotheca
                  tries.
                </li>
                <li>
                  The robot is pinned to the commit Robotheca read, and its
                  source is the repository you imported: <Code>source.ref</Code>{" "}
                  is not used for that.
                </li>
                <li>
                  When someone else suggests your robot, its licenses come only
                  from the repository&apos;s license files. If robotheca.yaml
                  gives other licenses than those files, the suggestion cannot
                  be sent: only you can publish it.
                </li>
                <li>
                  A robotheca.yaml that is not valid is shown under &ldquo;Files
                  we found&rdquo; with its first problems, and the card is
                  filled in as if there were none.
                </li>
              </ul>
            </div>

            <h3 className={subHeading}>What Robotheca finds by itself</h3>
            <div className={`${prose} text-text-2`}>
              <p>
                With or without robotheca.yaml, Robotheca looks through the
                whole repository, by the names of files and folders:
              </p>
              <ul className={list}>
                <li>
                  <strong className="text-text">Robot description:</strong>{" "}
                  every <Code>.urdf</Code> file, in any folder, read with its
                  meshes; the most complete first. A mesh written as{" "}
                  <Code>package://my_robot_description/meshes/base.stl</Code> is
                  found by its path after the package name, so the package
                  folder can have any name. The 3D view needs STL meshes: other
                  mesh files count as missing. <Code>.xacro</Code> files are
                  found but never expanded (xacro can run code): add the
                  generated <Code>.urdf</Code> to the repository.
                </li>
                <li>
                  <strong className="text-text">Parts to print:</strong> STL,
                  3MF and OBJ files, in the folder that holds most of them. The
                  URDF&apos;s meshes are not counted, nor files in simulation or
                  robot description folders (<Code>sim</Code>,{" "}
                  <Code>simulation</Code>, <Code>mujoco</Code>,{" "}
                  <Code>mjcf</Code>, <Code>gazebo</Code>, <Code>isaac…</Code>,{" "}
                  <Code>maniskill</Code>, and every folder whose name ends in{" "}
                  <Code>description</Code>, such as{" "}
                  <Code>my_robot_description</Code>).
                </li>
                <li>
                  <strong className="text-text">CAD files:</strong> STEP, IGES,
                  Fusion 360, SolidWorks, FreeCAD and OpenSCAD files, in any
                  folder.
                </li>
                <li>
                  <strong className="text-text">Electronics:</strong> KiCad,{" "}
                  <Code>.brd</Code> and Gerber files, in any folder.
                </li>
                <li>
                  <strong className="text-text">Parts list:</strong> files named
                  like <Code>bom.csv</Code>, <Code>parts_list.md</Code> or{" "}
                  <Code>bill_of_materials.tsv</Code>, then a README in a parts,
                  hardware or design folder, then the main README; the first
                  with a parts table is used.
                </li>
                <li>
                  <strong className="text-text">Documentation:</strong> a{" "}
                  <Code>docs</Code>, <Code>doc</Code> or{" "}
                  <Code>documentation</Code> folder at the root.
                </li>
                <li>
                  <strong className="text-text">Photo:</strong> the
                  repository&apos;s pictures, those the README shows first;
                  pictures whose names say they are not a photo (a logo, a
                  diagram, a schematic…) are left out.
                </li>
                <li>
                  <strong className="text-text">Licenses:</strong> read from the
                  license files (<Code>LICENSE</Code>, <Code>COPYING</Code>,
                  files such as <Code>HARDWARE-LICENSE.txt</Code>, or a{" "}
                  <Code>LICENSES/</Code> folder), never from GitHub&apos;s
                  license label.
                </li>
              </ul>
              <p>
                Without robotheca.yaml, the rest of the card (name, summary,
                type, level…) is filled in from the README when automatic
                fill-in is available, and every field filled in that way is
                marked &ldquo;Please check&rdquo;.
              </p>
            </div>

            <h3 className={subHeading}>Files in folders with other names</h3>
            <div className={`${prose} text-text-2`}>
              <p>
                Your files can be in any folder, for example a ROS package
                called <Code>my_robot_description</Code>. To say exactly which
                file or folder you mean, name it in <Code>files</Code>:
              </p>
            </div>
            <div className="max-w-[72ch]">
              <CodeFile name="robotheca.yaml (part of it)">
                {OTHER_FOLDERS_YAML}
              </CodeFile>
            </div>
            <div className={`${prose} text-text-2`}>
              <p>
                On the robot card you check before publishing, the URDF, the
                folder of parts to print, the parts list and the photo are
                chosen from what Robotheca found; your robotheca.yaml&apos;s
                choice is selected when it is one of them. A URDF is offered
                when Robotheca can read it and at least one of its meshes is an
                STL file in the repository. The other paths (<Code>cad</Code>,{" "}
                <Code>electronics</Code>, <Code>docs</Code>,{" "}
                <Code>simulation</Code>) are kept as you wrote them.
              </p>
            </div>

            <h3 className={subHeading}>When you publish</h3>
            <div className={`${prose} text-text-2`}>
              <p>
                The card becomes the robotheca.yaml that will be published,
                shown at the review step. It goes through the same checks as
                every robot on Robotheca: each path must be in the repository at
                the pinned commit, the parts list is read, the 3D view is
                prepared, and each <Code>part_links</Code> entry must point to a
                line of the parts list and to a link or mesh of the 3D model. If
                a check fails, its problems are listed and nothing is published.
              </p>
              <p>
                Some fields count in the buildability score:{" "}
                <Code>build_steps</Code> (from {BUILD_STEPS} steps),{" "}
                <Code>software.framework</Code>, a folder named in{" "}
                <Code>files.parts_3d</Code>, <Code>files.cad</Code> or{" "}
                <Code>files.simulation</Code>, <Code>external_links</Code> of
                type <Code>bom</Code> or <Code>cad</Code>, and{" "}
                <Code>closed_parts</Code>, which take points off. See{" "}
                <Link href="/score" className={inlineLink}>
                  how we score
                </Link>
                .
              </p>
            </div>
            <div>
              <Link
                href="/import"
                className="inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110"
              >
                Import a robot from GitHub
              </Link>
            </div>
          </Section>

          <Section id="check">
            <div className={`${prose} text-text-2`}>
              <p>
                <Link href={CHECK_PATH} className={inlineLink}>
                  Check your file on Robotheca
                </Link>
                : paste it or choose it on your computer, and each problem is
                shown in plain words, with its line. It is checked in your
                browser: nothing is sent or kept.
              </p>
              <p>
                To check it on every change, add a GitHub Action to your
                repository.{" "}
                <External href={VALIDATOR_URL} className={inlineLink}>
                  robotheca/validate-robot-yaml
                </External>{" "}
                is a GitHub Action that checks robotheca.yaml against the same
                schema robotheca.org uses. Each problem appears as an annotation
                on its line, and it runs free in public repositories. Add this
                file to your robot&apos;s repository:
              </p>
            </div>
            <div className="max-w-[72ch]">
              <CodeFile name=".github/workflows/robotheca-yaml.yml">
                {VALIDATOR_WORKFLOW_YAML}
              </CodeFile>
            </div>
            <div className={`${prose} text-text-2`}>
              <p>
                For a file still named <Code>robot.yaml</Code>, leave out the
                two lines <Code>with:</Code> and <Code>path:</Code>. It checks
                the required fields, their types and allowed values, and that
                there are no unknown fields. It does not check that your paths
                exist, nor the limits of section D: Robotheca checks those when
                you import and publish.
              </p>
              <p>
                The schema itself, <Code>robot.schema.json</Code> (JSON Schema
                2020-12), is published in the same repository under the
                Apache-2.0 license, for tools that read robotheca.yaml files.
              </p>
            </div>
          </Section>
        </div>
      </Container>
    </div>
  );
}
