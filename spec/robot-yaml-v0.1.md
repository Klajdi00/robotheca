# robot.yaml — format v0.1

> The current version is 1.0 (`robotheca-yaml-v1.0.md`): the file is now
> named `robotheca.yaml`. Files written for 0.1 stay valid, and this page
> stays here unchanged.

`robot.yaml` is a small file placed at the root of a robot's repository. It
describes the robot in a standard way so that any website or tool (starting
with Robotheca) can understand it: what it is, what it costs, how hard it is,
under which licenses, and where its files are.

Machine-readable schema: `robot.schema.json` (JSON Schema 2020-12).
Example: `examples/desk-arm-01.robot.yaml`.

## Principles
- **Small first.** Version 0.1 has about twenty fields. A field nobody fills in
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
| category | yes | enum | arm, rover, humanoid, quadruped, hexapod, drone, self_driving_scale, home, other (hexapod, six legs: added 2026-11-04 with the owner's yes; files written before stay valid) |
| difficulty | yes | enum | beginner, intermediate, advanced |
| status | no | enum | idea, in_progress, built, tested: where the project stands. `tested` goes with `tested.date` |
| license.hardware | yes | SPDX expression | e.g. CERN-OHL-S-2.0, CC-BY-NC-SA-4.0 |
| license.software | yes | SPDX expression | e.g. Apache-2.0, MIT OR Apache-2.0 |
| license.documentation | no | SPDX expression | The documentation: guide text and pictures, e.g. CC-BY-SA-4.0. When absent, the hardware and software licenses apply to it |
| source.repository | yes | web address | Repository home, http(s) only |
| source.ref | no | string | Tag or commit the description refers to |
| estimated_cost | no | object | amount (number) + currency (ISO 4217 code, e.g. EUR, USD): total parts cost as the creator states it, shipping excluded. Never converted. |
| build_time_hours | no | number | Hands-on time |
| print_time_hours | no | number | 3D printer time |
| tools | no | string[] | e.g. "3D printer", "soldering iron" |
| files | no | object | urdf, parts_3d, cad, electronics, bom, docs, simulation, images[]: repository paths |
| software | no | object | framework (e.g. lerobot, ros2), ros_version |
| ai_models | no | object[] | name + url, http(s) only (e.g. Hugging Face) |
| specs | no | object | free key/values: height_cm, weight_kg, dof, power… |
| build_steps | no | object[] | title, hours, and where the step's instructions are: doc (repository path) or url (http(s), for instructions outside the repository such as a docs site or a video), not both |
| part_links | no | object | 3D link or mesh name → BOM line number (1-based) |
| tested | no | object | on_hardware (bool), date (YYYY-MM-DD) |
| maintainers | no | object[] | name, github |
| external_links | no | object[] | type (bom, docs, video, forum, cad, shop) + url (http(s)) + optional label (≤ 80 chars): resources kept outside the repository, e.g. a parts spreadsheet or a build video |
| closed_parts | no | object[] | name + note (≤ 200 chars): parts the robot needs whose design is not open, e.g. a control board that is only sold |

## Web addresses and file paths
robot.yaml files come from repositories that tools do not control, so every
tool must be able to show their links and paths safely.

- **Web addresses** (`source.repository`, `ai_models[].url`,
  `external_links[].url`, `build_steps[].url`) are absolute
  URLs that start with `http://` or `https://`. Other schemes
  (`javascript:`, `data:`, `file:`…) are invalid.
- **File paths** (`files.*`, `files.images[]`, `build_steps[].doc`) are
  relative to the repository root, use `/` as separator and stay inside the
  repository: no leading `/` or `~`, no `..` segment, no backslash, no scheme
  or drive prefix (`https:`, `C:`), no control characters. A trailing `/`
  marks a folder (`stl/`). Paths point to files in the repository, never to
  copies hosted elsewhere.
- **Free-form keys** (`specs`, `part_links`) can be any text except
  `__proto__`.

These three rules are part of `robot.schema.json` (`$defs`: `webUrl`,
`repoPath`, `freeKey`). Currency codes (`estimated_cost.currency`) are three
capital letters from ISO 4217 (`$defs.currencyCode`).

## Reading a robot.yaml file
A JSON schema cannot describe the file itself, so tools should also apply these
limits before validating. Robotheca applies all of them.

- UTF-8 text, at most **64 KB**.
- One YAML 1.2 document whose top level is a mapping.
- No duplicate keys at any level.
- Only the plain YAML types: text, numbers, booleans, null, lists and
  mappings. No custom tags (`!!binary`, `!!python/…`, `!thing`). Merge keys
  (`<<`) are not applied.
- At most **32 levels** of nested lists and mappings.
- Aliases (`*name`) are allowed, but tools may limit how far they expand;
  Robotheca allows 50 expansions.

## Licenses
Use SPDX identifiers or SPDX expressions (`MIT OR Apache-2.0`,
`GPL-2.0-only WITH Classpath-exception-2.0`). Hardware and software are
separate because they are usually under different licenses. Non-commercial
licenses (CC-BY-NC*) mean kits and parts cannot be sold. A guide often has a
license of its own (`license.documentation`, e.g. CC-BY-SA-4.0); it decides
whether others may reuse or adapt the guide, translations included.

A project's `status` says where it stands: `idea` (designed, not built),
`in_progress` (being built), `built` (it works) or `tested` (tested on real
hardware, with `tested.date`). An idea or a project in progress is never
labelled "Ready to build".
