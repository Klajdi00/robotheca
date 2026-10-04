# robot.yaml — format v0.1

`robot.yaml` is a small file placed at the root of a robot's repository. It
describes the robot in a standard way so that any website or tool (starting
with Robotheca) can understand it: what it is, what it costs, how hard it is,
under which licenses, and where its files are.

Machine-readable schema: `robot.schema.json` (JSON Schema 2020-12).
Example: `examples/desk-arm-01.robot.yaml`.

## Principles
- **Small first.** Version 0.1 has about fifteen fields. A field nobody fills in
  is worse than no field.
- **Paths, not copies.** Files stay in the repository; robot.yaml points to them.
- **Stable vocabulary.** Enums (category, difficulty) use fixed English values
  so tools can filter and compare. Interfaces translate them.
- **Versioned.** `format_version` is required. New fields are added in later
  versions without breaking 0.1 files.

## Fields
| Field | Required | Type | Notes |
|---|---|---|---|
| format_version | yes | "0.1" | |
| name | yes | string | Display name |
| summary | yes | string ≤ 200 chars | One or two sentences |
| category | yes | enum | arm, rover, humanoid, quadruped, drone, self_driving_scale, home, other |
| difficulty | yes | enum | beginner, intermediate, advanced |
| license.hardware | yes | SPDX id | e.g. CERN-OHL-S-2.0, CC-BY-NC-SA-4.0 |
| license.software | yes | SPDX id | e.g. Apache-2.0, MIT |
| source.repository | yes | URL | Repository home |
| source.ref | no | string | Tag or commit the description refers to |
| estimated_cost_eur | no | number | Total parts cost, shipping excluded |
| build_time_hours | no | number | Hands-on time |
| print_time_hours | no | number | 3D printer time |
| tools | no | string[] | e.g. "3D printer", "soldering iron" |
| files | no | object | urdf, parts_3d, cad, electronics, bom, docs, simulation, images[] |
| software | no | object | framework (e.g. lerobot, ros2), ros_version |
| ai_models | no | object[] | name + url (e.g. Hugging Face) |
| specs | no | object | free key/values: height_cm, weight_kg, dof, power… |
| build_steps | no | object[] | title, hours, doc (path) |
| part_links | no | object | 3D link or mesh name → BOM line number (1-based) |
| tested | no | object | on_hardware (bool), date (YYYY-MM-DD) |
| maintainers | no | object[] | name, github |

## Licenses
Use SPDX identifiers. Hardware and software are separate because they are
usually under different licenses. Non-commercial licenses (CC-BY-NC*) mean kits
and parts cannot be sold.
