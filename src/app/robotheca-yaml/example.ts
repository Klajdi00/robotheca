// The texts the robotheca.yaml guide shows (src/app/robotheca-yaml/page.tsx).
// EXAMPLE_ROBOT_YAML is a fictional robot that uses every field of
// robotheca.yaml 1.0; it must stay valid against spec/robotheca.schema.json
// (tests/unit/robot-yaml/guide.test.ts).

export const EXAMPLE_ROBOT_YAML = `# An example only: Example Hexapod H6 is a fictional robot.
# Its repository and its links do not exist.
format_version: "1.0"
name: Example Hexapod H6
summary: A six-legged walking robot with 18 servos, printed in PLA and run by a Raspberry Pi, that walks and turns on flat ground.
category: hexapod
difficulty: intermediate
status: tested
license:
  hardware: CERN-OHL-S-2.0
  software: Apache-2.0
  documentation: CC-BY-SA-4.0
source:
  repository: https://github.com/example/hexapod-h6
  ref: v1.2.0
estimated_cost:
  amount: 320
  amount_max: 380
  currency: EUR
  note: The higher figure is with metal-gear servos.
build_time_hours: 12
print_time_hours: 40
tools: ["3D printer", "Soldering iron", "hex keys"]
files:
  urdf: hexapod_h6_description/urdf/hexapod_h6.urdf
  parts_3d: stl/
  cad: hexapod_h6_description/cad/
  electronics: electronics/
  bom: bom.csv
  docs: docs/
  simulation: simulation/
  mujoco: simulation/mjcf/scene.xml
  images: ["docs/img/hexapod-h6.jpg"]
software:
  framework: ros2
  ros_version: jazzy
ai_models:
  - name: Hexapod H6 walking policy
    url: https://huggingface.co/example/hexapod-h6-walk
    license: Apache-2.0
specs:
  legs: 6
  dof: 18
  weight_kg: 1.6
  battery: 2S LiPo
build_steps:
  - { title: Print the parts, hours: 40, doc: docs/01-print.md }
  - { title: Assemble the legs, hours: 5, doc: docs/02-legs.md }
  - { title: Wire the servo board, hours: 3, doc: docs/03-wiring.md }
  - { title: Install the software, hours: 1, doc: docs/04-software.md }
  - { title: Calibrate the legs, hours: 1, url: https://example.org/hexapod-h6/calibrate }
part_links:
  coxa_link: 1
  femur_link: 2
  tibia_link: 3
tested:
  on_hardware: true
  date: "2026-09-15"
maintainers:
  - { name: Example Maker, github: example }
external_links:
  - { type: video, url: https://example.org/hexapod-h6/build-video, label: Build video }
  - { type: forum, url: https://example.org/hexapod-h6/forum, label: Questions and answers }
  - { type: code, url: https://example.org/hexapod-h6/firmware, label: Servo board firmware }
  - { type: dataset, url: https://example.org/hexapod-h6/walking-data, label: Recorded walks }
closed_parts:
  - name: Servo driver board
    note: Bought ready-made; its design is not published.
  - name: Servo board configuration tool
    note: Published as a program only, without its source.
    kind: software
`;

/** Files kept in a folder with another name (the importer section). */
export const OTHER_FOLDERS_YAML = `files:
  urdf: my_robot_description/urdf/my_robot.urdf
  cad: my_robot_description/cad/
`;

/**
 * The workflow from the validator's README
 * (tools/validate-robot-yaml/README.md, published as
 * robotheca/validate-robot-yaml). The published Action looks for robot.yaml
 * by default: `path` points it at robotheca.yaml (its input since v1).
 */
export const VALIDATOR_WORKFLOW_YAML = `name: robotheca.yaml
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: robotheca/validate-robot-yaml@v1
        with:
          path: robotheca.yaml
`;
