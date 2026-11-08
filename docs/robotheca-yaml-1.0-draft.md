# robotheca.yaml 1.0: the draft, for the owner

> **Approved by the owner on 2026-11-08, all of it:** (1) every change,
> the three new proposals included; (2) the new fields only in files that
> say "1.0"; (3) the spec's files renamed, 0.1's kept where they are;
> (4) the licence notice names "Robotheca". Built in spec/
> (robotheca-yaml-v1.0.md, robotheca.schema.json) on track A's branch.

A proposal, written on 2026-11-08 (track A, item 2). **Nothing here is
built or published.** The standard is public, so each change waits for
your yes. After your answers, the lead tells me, and I build the schema,
the parser for both versions and the /robotheca-yaml/spec page.

Your answers go at the end ("Questions for you"). Each has my
recommendation.

## In short

- The file is called `robotheca.yaml`. `robot.yaml` stays accepted
  forever (your decision of 2026-11-06).
- Version 1.0 keeps **every field** of 0.1. Nothing is removed and
  nothing new becomes required.
- **Every 0.1 file stays valid, forever.** A creator never has to
  change a file that works today.
- 1.0 adds a few optional fields. Most of them you already approved on
  2026-10-07 and were never built: two link types (`code`, `dataset`),
  a field naming the robot's MuJoCo model, and licences for AI model
  weights and closed software.
- Three small changes are new proposals: an "end of life" status, a cost
  that can be a range with a short note, and a clearer meaning for the
  cost.
- The text of the standard is under CC BY 4.0, the schema and the
  checker under Apache-2.0 (your decision; ARCHITECTURE.md).

## How 0.1 and 1.0 live together

- A file says its version on its first line: `format_version: "0.1"` or
  `format_version: "1.0"`.
- A file that says "0.1" is checked against 0.1, exactly as today. A
  file that says "1.0" is checked against 1.0.
- The new fields are allowed only in a "1.0" file. Why: a tool written
  for 0.1 (the public GitHub Action today) would reject a "0.1" file
  with fields it does not know. A file that says "1.0" tells every tool
  what it is.
- Robotheca reads both versions, on the import, in the checker and in
  the GitHub Action.
- Later versions (1.1, 1.2…) only add optional fields. A field is never
  removed and its meaning never changes inside 1.x. Anything that would
  break a file waits for a 2.0, which nobody plans.

## Each field: kept, changed or added

"Kept" means: same name, same meaning, same rules as 0.1.

### What the robot is

| Field | In 1.0 | Why |
|---|---|---|
| `format_version` | **Changed**: "0.1" or "1.0" | So both versions are valid. |
| `name` | Kept | |
| `summary` | Kept (at most 200 characters) | |
| `category` | Kept: arm, rover, humanoid, quadruped, hexapod, drone, self_driving_scale, home, other | No new type has enough robots yet. A hand, a gripper or a module stays "other" for now; modules are a separate change later (CATALOGUE_PLAN.md). |
| `difficulty` | Kept: beginner, intermediate, advanced | |
| `status` | **Changed**: adds `end_of_life` | Robotheca already labels a robot "End of life" when its GitHub repository is archived (your request of 2026-10-30). A creator who stops a project without archiving it could not say so. Now the file can, and the page shows the same label. The robot can still be built, so its score label does not change. |
| `tested` | Kept: on_hardware, date | |

### Licences

| Field | In 1.0 | Why |
|---|---|---|
| `license.hardware` | Kept (required) | |
| `license.software` | Kept (required) | |
| `license.documentation` | Kept | |
| `ai_models[].license` | **Added**, optional: the licence of the model's weights, an SPDX expression | Approved 2026-10-07. A model's weights often have a licence of their own, different from the code (the software catalogue stores it already: weightsLicense). |
| `closed_parts[].kind` | **Added**, optional: `part` (the default) or `software` | Approved 2026-10-07 ("licences for closed runtimes"). Today a closed part is always read as hardware, such as a board that is only sold. A robot can also need closed software: a binary-only SDK, a vendor's driver. The page can then say which is which. |

Robotheca's own decisions stay out of the file: whether commercial use
is allowed (read from the licences, or set by an editor) and an editor's
note. The creator's file states facts; Robotheca's page decides labels.

### Where the robot comes from

| Field | In 1.0 | Why |
|---|---|---|
| `source.repository` | Kept (required): a web address | It already allows a home outside GitHub (OSHWHub, MakerWorld). |
| `source.ref` | Kept | |
| `maintainers` | Kept: name, github | |

### Cost and time

| Field | In 1.0 | Why |
|---|---|---|
| `estimated_cost.amount` and `.currency` | Kept; **meaning made clearer** | The 0.1 text says "total parts cost as the creator states it". The live site found five costs that priced something else (one finger, a reprinted frame, a total without its servos; lessons, 2026-10-25). 1.0 says plainly: the price of the parts to build the whole robot once, with the cheapest option where there is a choice, without tools, optional parts or shipping. Old files stay valid; the words only guide new ones. |
| `estimated_cost.amount_max` | **Added**, optional: a number, at least `amount` | Many creators give a range ("$50-60"). Robotheca already reads ranges from READMEs and filters by the high end. Now the file can say it too. |
| `estimated_cost.note` | **Added**, optional: at most 200 characters | What the figure covers, in the creator's words: "without the Jetson", "for the 6-servo version". Shown beside the cost. |
| `build_time_hours` | Kept | |
| `print_time_hours` | Kept | |
| `tools` | Kept: a list of words | The spec will suggest Robotheca's seven words ("3D printer", "Soldering iron", "Multimeter", "Oscilloscope", "CNC machine", "Laser cutter", "Microcontroller programmer"), so tools can match them. Any other word stays allowed. |

### Files and links

| Field | In 1.0 | Why |
|---|---|---|
| `files.urdf`, `parts_3d`, `cad`, `electronics`, `bom`, `docs`, `simulation`, `images` | Kept | |
| `files.mujoco` | **Added**, optional: the path to the robot's main MuJoCo file (an `.xml`) | Approved 2026-10-07 ("a field naming a robot's MuJoCo model"). Today Robotheca guesses it from file and folder names (a `scene*.xml` near the URDF). With it, "Try it in the browser" and Sim-ready (track B) use the creator's own choice. `files.simulation` stays, for a whole folder. |
| `external_links[].type` | **Changed**: adds `code` and `dataset` to bom, docs, video, forum, cad, shop | Approved 2026-10-07. Code kept in another repository (firmware, a ROS package), and recorded datasets (LeRobot), are common. |
| `software` | Kept: framework, ros_version | |
| `ai_models` | Kept: name, url (plus `license`, above) | |
| `specs` | Kept: free keys | The spec will suggest common keys (height_cm, weight_kg, dof, payload_kg, battery_wh) so pages can compare robots. Any key stays allowed. |
| `build_steps` | Kept: title, hours, doc or url | |
| `part_links` | Kept | |
| `closed_parts` | Kept: name, note (plus `kind`, above) | |

### Rules that do not change

- The file's limits: 64 KB, one YAML document, no key twice, plain
  values only, 32 levels, 50 aliases.
- Web addresses start with http:// or https://. File paths stay inside
  the repository. Free keys cannot be `__proto__`.
- Licences are SPDX identifiers or expressions.

## Considered, and left out

- **Country or region of the creator.** Robotheca never guesses it for a
  person (lessons), and in a public file it would be personal data.
  Robotheca keeps reading it from organisations' public pages.
- **A "Sim-ready" field.** Sim-ready is the result of Robotheca's check,
  not something a creator declares. The checker will show it (item 3,
  after track B's work).
- **A currency for the parts list file.** The parts reader already needs
  the currency in the file's own columns. A separate field could
  disagree with the file. Left for later, if creators ask.
- **Modules and parts made to fit other robots.** A separate change,
  later (CATALOGUE_PLAN.md).

## The changelog (to publish with 1.0)

> **1.0 (date of publication)**
> - The file's name is `robotheca.yaml`; `robot.yaml` is still read.
> - `format_version` can be "1.0". Files that say "0.1" stay valid and
>   are read as before.
> - New, all optional: `status: end_of_life`; `estimated_cost.amount_max`
>   and `estimated_cost.note`; `files.mujoco`; `ai_models[].license`;
>   `closed_parts[].kind`; `code` and `dataset` link types.
> - `estimated_cost` now says exactly what it covers.
> - Suggested words for `tools` and suggested keys for `specs`.
>
> **0.1 (2026-10)** – the first version. `license.documentation` and
> `status` added on 2026-10-10, `hexapod` on 2026-11-04.

## The licence notice (to publish with the spec)

> The robotheca.yaml specification is published by Robotheca under the
> Creative Commons Attribution 4.0 International licence (CC BY 4.0):
> https://creativecommons.org/licenses/by/4.0/. You may copy, share and
> adapt it, also commercially, if you credit Robotheca and link to the
> licence. The JSON schema and the checker are under the Apache License
> 2.0. Using the format in your own files needs no permission and no
> credit.

The last sentence matters: creators should never wonder whether adding
the file to their repository obliges them to anything.

## How the standard changes after 1.0

Robotheca decides each version. Anyone can propose a change on a public
issue list. Opening that list is a public step: your OK first (the plan
of 2026-11-06).

## What I build after your yes (about 2 days)

1. The schema for 1.0 next to 0.1's, and the parser choosing by
   `format_version` (both files kept and tested).
2. The import and the robot page reading the new fields (cost range and
   note, end of life, the MuJoCo file, the link types, weights licences,
   closed software).
3. /robotheca-yaml/spec: the spec, the changelog and the licence notice;
   the guide and the checker updated to 1.0.
4. The GitHub Action's files updated for both versions and both names,
   **proposed only**: publishing them, and renaming its public
   repository, wait for your OK.

## Questions for you

1. **Do you approve the changes above?** You can say yes to all, or
   name the ones to drop.
   - Already approved on 2026-10-07: `code` and `dataset` links,
     `files.mujoco`, `ai_models[].license`, `closed_parts[].kind`.
   - New: `status: end_of_life`; `estimated_cost.amount_max` and
     `.note`; the clearer meaning of the cost.
   - *My recommendation: yes to all.*
2. **Should the new fields be allowed only in files that say "1.0"?**
   (a) Yes: old tools keep working. (b) No: allow them in "0.1" files
   too. *My recommendation: (a).*
3. **The spec's file names** (part b): (a) rename them to
   `spec/robotheca-yaml-v1.0.md` and `spec/robotheca.schema.json`,
   keeping 0.1's files where they are, so links to them keep working;
   (b) keep the current names. *My recommendation: (a).*
4. **Whose name in the licence notice?** (a) "Robotheca", as written
   above; (b) your own name. *My recommendation: (a). The site publishes
   no personal name as publisher today, and a lawyer will look at the
   legal pages before the launch anyway.*
