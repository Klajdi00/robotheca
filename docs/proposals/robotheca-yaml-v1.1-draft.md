# robotheca.yaml 1.1: the spec's draft, with the words for the lawyer

For the owner, 2026-11-11 (track A). **A draft: nothing here is
published, and spec/ is not changed.** It follows your answers of 11
November (docs/proposals/robotheca-yaml-1.1.md, section 14). Version 1.1
is built after the press week and released on 14–15 December.

Two parts:

- **Part A, for the lawyer:** the five texts in 1.1 that carry legal
  weight, each with its exact words, where it would appear, and the
  questions I would ask. Three you asked for (the creator's-texts
  sentence, the safety line, the classroom line); two more I found while
  writing (install commands, kit prices).
- **Part B, the standard's text** as it would be published at
  /robotheca-yaml/spec (spec/robotheca-yaml-v1.1.md), complete. Lines
  marked **1.1** are new. The rest is 1.0's text, unchanged.

Not a legal opinion: I wrote what the texts are meant to do and what I
am unsure of. The lawyer decides the words.

---

## Part A: for the lawyer

Context in three lines. robotheca.yaml is a small text file that the
creator of an open-source robot puts in their public repository. It
describes the robot (name, cost, licences, files). Robotheca
(robotheca.org, published by HAKA Klajdi, EI, France) defines the format,
publishes it under CC BY 4.0, and shows the files' contents on its
pages; other websites and tools may read the files too.

### A1. The texts a creator writes in the file

**Where:** in the standard (Part B, "The texts in the file"). It is
read by creators and by anyone who builds a tool.

**What it is for:** version 1.1 adds longer texts written by the creator
(a description, a list of what the robot can do, safety notes). Tools
show them. Today nothing says a tool may. The repository's own licences
cover the robot's design and documents, and they often do not allow a
text to be shortened or shown on a commercial site (for example CC
BY-NC-ND).

**The exact words proposed (version 1, an agreement):**

> **The texts in the file.** The texts a creator writes in
> robotheca.yaml (the name, the summary, the description, the
> capabilities, the safety notes, and the notes on the cost, the kits
> and the closed parts) are written to be shown. By putting them in the
> file, the creator agrees that any tool that reads the file may display
> them, as written, shortened, or translated and marked as a
> translation, next to the robot's name and a link to
> `source.repository`. The safety notes are always shown whole and as
> written. This covers these texts only. It gives no right
> over the robot's design, files, photos or documentation: those stay
> under the licences the file names.

**An alternative (version 2, a statement of purpose, no agreement):**

> **The texts in the file.** The texts in robotheca.yaml (the name, the
> summary, the description, the capabilities, the safety notes, and the
> notes on the cost, the kits and the closed parts) exist to be shown by
> the tools that read the file, next to the robot's name and a link to
> `source.repository`. A creator who does not want a text shown leaves it
> out of the file. The robot's design, files, photos and documentation
> stay under the licences the file names.

**My questions:**

1. Can a sentence in a format's specification make "putting text in a
   file" an agreement (version 1), or is that too weak to rely on, so
   that version 2 is the honest one?
2. Does either version clash with a repository whose licence forbids
   changes or commercial use, when a tool shortens or translates the
   summary?
3. The person who adds the file is sometimes a contributor, not the
   rights holder. Does that change the answer?
4. Robotheca already shows the name and the 200-character summary of
   every file. Is anything needed for those two, which are closer to
   facts than to works?

**My recommendation, for the owner:** version 2 unless the lawyer says
version 1 holds. It promises less and cannot be wrong.

**The owner (25 November):** both versions stay in the draft; the owner
chooses after the lawyer, leaning towards version 2.

### A2. The safety line

**Where:** on Robotheca's robot pages and on the back of the Robot ID
card, directly above the creator's safety notes. Not in the standard.

**What it is for:** 1.1 lets a creator list safety notes
(`safety_notes`: up to 8 short lines, for example "The gripper can pinch
fingers"). Robotheca shows them exactly as written and never writes,
completes or rewords one. A reader must not take them for Robotheca's
own advice, nor for a complete list.

**The exact words proposed:**

> Safety notes from the creator. Robotheca has not checked them, and the
> list may not be complete.

**The rule that goes with it:** when a file has no safety notes, the
page shows **nothing** in their place. No "no safety notes", which
would read as "safe".

**What already exists:** /terms, "Building robots": "Robots involve
electricity, batteries, motors and moving parts. The projects on
Robotheca are designed by their creators, not by Robotheca: Robotheca
does not test them or review their code, and the buildability score
measures their documentation, not their safety. Follow the creator's
instructions and safety rules, and check a project's license before you
use it."

**My questions:**

1. Does showing a creator's safety notes on Robotheca's own page create
   a duty that not showing them would not (for instance, to check them,
   or to warn when they are plainly incomplete)?
2. Is the line enough, or should it link to the "Building robots"
   paragraph of /terms?
3. Is "nothing at all when a file has none" right, or should every robot
   page carry one general sentence on the risks, whatever the file says?
4. The notes are also read by the build assistant (an AI). May it repeat
   them, if it always says they are the creator's?

### A3. The classroom line

**Where:** on Robotheca's "For the classroom" collection page (built by
track C), above the list. Not in the standard.

**What it is for:** the collection lists robots a teacher can build with
a class. The owner decided (11 November) that robots under a
non-commercial licence stay in it, each with its licence and
commercial-use line exactly as on its own page.

**The exact words proposed:**

> Some of these robots are under a non-commercial licence: read it
> before using one in a paid course.

**My questions:**

1. The line says what the files state and makes no promise about what a
   school may do. Is that right, or does naming "a paid course" already
   suggest that an unpaid one is fine?
2. Would "read each robot's licence before you use it in a course" be
   safer, with no mention of payment?

### A4. Install commands (found while writing)

**Where:** in the standard (Part B, "Software"), and on robot pages.

**What it is for:** 1.1 lets a creator list the commands that install
the robot's software. They come from repositories nobody controls.
Robotheca shows a command only after a person has reviewed it
(docs/REVIEW_RULES.md, rule 8: standard tools only, a download piped
into a shell never shown).

**The exact words proposed, in the standard:**

> These lines are text. A tool that reads the file never runs them. A
> tool that shows them should say that they come from the creator.

**My question:** is there anything Robotheca must say beside a command
it shows, beyond "from the creator's own instructions" and its link?

### A5. A kit's price (found while writing)

**Where:** on robot pages and the card's back, only when Robotheca reads
the robot's licences as allowing commercial use, and only after a person
at Robotheca has opened the kit's order link.

**The exact words proposed, beside a price taken from the file:**

> As the creator lists it, on <date of the commit the file was read at>.

**My question:** a price shown this way is not Robotheca's offer and
Robotheca earns nothing from the link (no Robotheca code is ever added
to it). Is the line enough to make that clear, or should it also say
that Robotheca does not sell the kit?

---

## Part B: the standard's text (draft of spec/robotheca-yaml-v1.1.md)

# robotheca.yaml — format 1.1

`robotheca.yaml` is a small file placed in a robot's repository. It
describes the robot in a standard way so that any website or tool
(starting with Robotheca) can understand it: what it is, what it costs,
how hard it is, under which licenses, and where its files are.

Machine-readable schema: `1.1/robotheca.schema.json` (JSON Schema
2020-12). For editors, one address checks every version:
`https://robotheca.org/robotheca-yaml/schema.json`.
Example: `examples/desk-arm-01.robotheca.yaml`.
Earlier versions: `robotheca-yaml-v1.0.md` and `robot-yaml-v0.1.md`,
with their schemas, unchanged.

## The file's name and place

- Name it `robotheca.yaml`, in lower case, at the root of the
  repository.
- **1.1.** A repository that holds several robots has one
  `robotheca.yaml` in each robot's own folder. Each file describes one
  robot and says where it lives with `source.path`. Tools look for files
  named `robotheca.yaml` at most three folders deep and read at most 20
  in one repository.
- Its first name was `robot.yaml`. Tools should read a file with that
  name the same way, forever. When a folder has both, `robotheca.yaml`
  is read.
- Another tool (Robocorp) also uses the name `robot.yaml`, for software
  robots. Such a file does not follow this format, fails the schema and
  should be left out.

## For editors

**1.1.** Put this comment on the file's first line and an editor that
understands YAML schemas checks the file as you type:

```yaml
# yaml-language-server: $schema=https://robotheca.org/robotheca-yaml/schema.json
```

It is a comment, not a field: a `$schema:` key is not part of the
format. The address checks a file against the version it says, so it
never changes when a file moves to a newer version.

## Principles

- **Small first.** A field nobody fills in is worse than no field.
- **Paths, not copies.** Files stay in the repository; robotheca.yaml
  points to them.
- **Stable vocabulary.** Enums (category, difficulty, status) use fixed
  English values so tools can filter and compare. Interfaces translate
  them.
- **Facts, not labels.** The file states what the creator knows. Labels
  a website derives from it (such as "Ready to build", or whether
  commercial use is allowed) are that website's decisions.
- **The creator's words stay the creator's.** **1.1.** What a creator
  says the robot can do, and the safety notes, are shown as the
  creator's. No tool writes them in a creator's place.
- **Versioned.** `format_version` is required.

## Versions

- A file says its version, in quotes: `format_version: "0.1"`,
  `"1.0"` or `"1.1"`.
- A file is checked against the version it says. Every 0.1 file and
  every 1.0 file stays valid, forever, and is read as before.
- The fields new in a version (marked **1.0** and **1.1** below) are
  allowed only in files that say that version or a later one, so a tool
  written for an older version never meets a field it does not know in a
  file of that version.
- Versions 1.x only add optional fields and allowed values. Within 1.x a
  field is never removed or renamed and its meaning never changes.

## Fields

Required: `format_version`, `name`, `summary`, `category`, `difficulty`,
`license` (hardware and software) and `source.repository`. Everything
else is optional.

### What it is

| Field | Type | Notes |
|---|---|---|
| format_version | "0.1", "1.0" or "1.1" | Required, in quotes |
| name | text, at most 80 characters | Required. Display name |
| summary | text, at most 200 | Required. One or two sentences |
| description | Markdown, at most 2,000 | **1.1.** A longer text. Plain Markdown: no HTML, no pictures (link to them) |
| capabilities | list of at most 8 texts, each at most 120 | **1.1.** What the robot can do, in the creator's words |
| language | language code | **1.1.** The language the file's texts are written in (`en`, `ja`, `pt-BR`). Absent means English |
| translations | for each language code: `summary` (at most 200), `name` (at most 80) | **1.1.** The summary, and the name when it differs, in other languages |
| category | enum | Required. arm, rover, humanoid, quadruped, hexapod, drone, self_driving_scale, home, other |
| difficulty | enum | Required. beginner, intermediate, advanced |
| status | enum | idea, in_progress, built, tested, **1.0:** end_of_life. See "Status" |
| version | text, at most 40, in quotes | **1.1.** The robot's own version, as the creator writes it: `"2.1"` |
| version_date | date, YYYY-MM-DD | **1.1.** The day of that version |
| tested | object | on_hardware (true or false), date (YYYY-MM-DD) |

### Licences and source

| Field | Type | Notes |
|---|---|---|
| license.hardware | SPDX expression | Required. e.g. CERN-OHL-S-2.0, CC-BY-NC-SA-4.0 |
| license.software | SPDX expression | Required. e.g. Apache-2.0, MIT OR Apache-2.0 |
| license.documentation | SPDX expression | The guide's text and pictures. When absent, the hardware and software licenses apply to it |
| source.repository | web address | Required. The project's home, http(s) only. It can be outside GitHub |
| source.ref | text | Tag or commit the description refers to |
| source.path | repository path ending with `/` | **1.1.** The robot's own folder, in a repository that holds several robots |
| based_on | list of at most 10 | **1.1.** Each: name (required, at most 80), repository (required, web address), relation (`variant`, `remix` or `includes`), note (at most 200). See "Based on" |

### Who and where

| Field | Type | Notes |
|---|---|---|
| authors | list of at most 20 | **1.1.** Who designed it. Each: name (required, at most 80), github, url |
| maintainers | list | Who answers today. Each: name (required), github, **1.1:** url |
| countries | list of at most 5 codes | **1.1.** Where the project is made: two-letter ISO 3166-1 codes in capitals (`["JP"]`, `["US", "CA"]`). Write them in quotes: `NO` (Norway) without quotes is read as "false" by some readers. `XK` (Kosovo) is accepted |

### Cost and kits

| Field | Type | Notes |
|---|---|---|
| estimated_cost.amount | number, 0 or more | See "Cost". Required when `estimated_cost` is given |
| estimated_cost.currency | ISO 4217 code | e.g. EUR, USD, CNY. Never converted. Required with `amount` |
| estimated_cost.amount_max | number, at least amount | **1.0.** The high end when the creator gives a range |
| estimated_cost.note | text, at most 200 | **1.0.** What the figure covers, in the creator's words |
| kits | list of at most 5 | **1.1.** The robot sold as a kit. Each: seller (required, at most 80), url (required, the order page), name (at most 80), price (amount and currency), note (at most 200). See "Kits" |

### The build

| Field | Type | Notes |
|---|---|---|
| build_time_hours | number | Hands-on time |
| print_time_hours | number | 3D printer time |
| print_filament_g | number, 0 or more | **1.1.** Filament for all printed parts, in grams |
| print_bed_mm | x, y and optional z, in millimetres | **1.1.** The smallest printer bed the largest part fits on |
| materials | list of at most 12 words, each at most 40 | **1.1.** Suggested: "PLA", "PETG", "ABS", "TPU", "Aluminium extrusion", "Plywood", "Acrylic", "Carbon fibre". Any other word is allowed |
| tools | list of words | Suggested: "3D printer", "Soldering iron", "Multimeter", "Oscilloscope", "CNC machine", "Laser cutter", "Microcontroller programmer". Any other word is allowed |
| skills | list of at most 12 words, each at most 40 | **1.1.** Suggested: "3D printing", "Soldering", "Crimping connectors", "Python", "Linux command line", "CAD". Any other word is allowed |
| build_steps | list | title, hours, and where the step's instructions are: doc (repository path) or url (http(s)), not both |
| safety_notes | list of at most 8 texts, each at most 200 | **1.1.** The creator's own safety notes. See "Safety notes" |

### Specs

`specs` is a free list of keys and values (text, numbers, true or
false). Any key is allowed. **1.1:** thirteen keys have a meaning, a
type and a unit; in a file that says "1.1" they are checked.

| Key | Type | Meaning |
|---|---|---|
| dof | whole number, 1 or more | Degrees of freedom |
| height_cm, width_cm, length_cm | number above 0 | The robot's outer size, in centimetres |
| reach_mm | number above 0 | Reach, in millimetres |
| weight_kg | number above 0 | Weight, in kilograms |
| payload_kg | number, 0 or more | Payload, in kilograms |
| speed_m_s | number, 0 or more | Top speed of a robot that moves, in metres per second |
| battery_wh | number above 0 | Battery, in watt-hours |
| power | text, at most 120 | The power supply or battery, in words |
| actuators | text, at most 200 | The motors or servos |
| compute | text, at most 200 | The computer or controller |
| sensors | text, at most 200 | The sensors |

A robot's outer size is in centimetres and a reach is in millimetres,
as arm makers state it. The unit is always in the key's name, and the
value is a number without its unit: `weight_kg: 1.4`, not `"1.4 kg"`.

### Files, software and links

| Field | Type | Notes |
|---|---|---|
| files | object | Repository paths: urdf, parts_3d, cad, electronics, bom, docs, simulation, images (a list), **1.0:** mujoco, **1.1:** changelog |
| files.mujoco | repository path | **1.0.** The robot's main MuJoCo file (MJCF, an `.xml`). `files.simulation` stays, for a whole folder |
| files.changelog | repository path | **1.1.** The changelog. It is pointed to, not copied into the file |
| media.hero | repository path to a picture | **1.1.** The one picture that shows the robot best (.jpg, .jpeg, .png, .webp or .gif) |
| media.hero_alt | text, at most 160 | **1.1.** What the picture shows, for people who cannot see it |
| media.video | web address | **1.1.** One demo video. Tools link to it |
| software | object | framework (e.g. lerobot, ros2), ros_version, **1.1:** stack, install, install_doc. See "Software" |
| ai_models | list | name + url (http(s), e.g. Hugging Face), **1.0:** license, the weights' licence as an SPDX expression |
| part_links | object | 3D link or mesh name → BOM line number (1-based) |
| external_links | list | type + url (http(s)) + optional label (at most 80). Types: bom, docs, video, forum, cad, shop, **1.0:** code, dataset |
| closed_parts | list | name + note (at most 200): what the robot needs whose design is not open. **1.0:** kind, `part` (the default) or `software` |

_Three more file fields (`files.xacro`, `files.sdf`, `files.usd`) are
decided after a count of the robots that have such files; they are not
in this draft._

## Status

- `idea`: designed, not built.
- `in_progress`: being built.
- `built`: it works.
- `tested`: tested on real hardware, with `tested.date`.
- **1.0:** `end_of_life`: the creator stopped the project. It can still
  be built from its files, but nobody updates it.

## Cost

`estimated_cost` is the price of the parts to build the whole robot
once: the parts it needs, with the cheapest option where there is a
choice; without tools, optional parts or shipping. It is the creator's
figure, in the creator's currency, and tools never convert it in the
file.

A creator who gives a range writes the low end in `amount` and the high
end in `amount_max` (1.0). `note` (1.0) says what the figure covers when
it is not obvious: "without the Jetson", "for the 6-servo version".

## Kits

**1.1.** `kits` lists the robot sold as a kit, by the creator or by a
seller the creator names. `url` is the kit's own order page. A `price`
is the creator's statement on the day the file was written; tools show
it with the file's date and never convert it in the file.

Whether a kit is shown is each tool's decision. Robotheca shows one
only when the robot's licences allow commercial use, after a person has
checked its link, and adds no code of its own to the link.

`external_links` of type `shop` stays for other shop pages, such as a
parts store.

## Safety notes

**1.1.** `safety_notes` are the creator's own words about the risks of
building or running the robot: "The gripper can pinch fingers. Keep
hands clear while it moves."

A tool shows them as the creator's, never as its own advice. It does
not add to them, shorten them or reword them. When a file has none, a
tool shows nothing in their place: an empty list does not mean a robot
is safe.

## Software

`software.framework` and `software.ros_version` name the main framework.
**1.1** adds:

- `software.stack`: a list of at most 10 names (each at most 60
  characters), the main software the robot runs on, as the creator names
  it: `["LeRobot", "PyTorch"]`.
- `software.install`: a list of at most 10 lines, each one command of at
  most 200 characters, exactly as the creator's own instructions give
  them.
- `software.install_doc`: a repository path to the install instructions.

These lines are text. A tool that reads the file never runs them. A
tool that shows them should say that they come from the creator.

## Based on

**1.1.** `based_on` names the open designs a robot comes from.
`relation` says how: `variant` (another version of the same robot),
`remix` (a different robot derived from it), `includes` (it uses that
design as one of its parts). Absent, the creator did not say.

The original's licence is never taken from this field. A tool that
needs it reads it from the original's own files.

## Languages

**1.1.** `language` says which language the file's texts are in.
`translations` gives the summary, and the name when it differs, in other
languages:

```yaml
language: ja
translations:
  en:
    summary: A six-axis desk arm you print and assemble yourself.
```

Language codes follow BCP 47 (`en`, `ja`, `zh-Hans`, `pt-BR`). The code
for Norwegian, `no`, is written in quotes (see "Values to write in
quotes").

## Values to write in quotes

**1.1.** Some YAML readers change a value that is written without
quotes: `no` becomes false, `2.10` becomes the number 2.1. So that a
file means the same to every reader, a file that says "1.1" follows
three rules, and the checker says which one is broken:

- `format_version` and `version` are always in quotes: `"1.1"`,
  `"2.10"`.
- A word that some readers take for yes or no (`yes`, `no`, `on`, `off`,
  `y`, `n`, `true`, `false`, in small or capital letters) is in quotes
  wherever a text is expected: `language: "no"`, `countries: ["NO"]`.
  Where the format expects true or false, write `true` or `false`.
- Dates (`version_date`, `tested.date`) may be in quotes or not. A tool
  whose reader turns a date into a date-and-time turns it back into
  YYYY-MM-DD.

## Web addresses and file paths

robotheca.yaml files come from repositories that tools do not control,
so every tool must be able to show their links and paths safely.

- **Web addresses** (`source.repository`, `ai_models[].url`,
  `external_links[].url`, `build_steps[].url`, **1.1:**
  `based_on[].repository`, `kits[].url`, `media.video`, `authors[].url`,
  `maintainers[].url`) are absolute URLs that start with `http://` or
  `https://`. Other schemes (`javascript:`, `data:`, `file:`…) are
  invalid.
- **File paths** (`files.*`, `files.images[]`, `build_steps[].doc`,
  **1.1:** `source.path`, `media.hero`, `software.install_doc`) are
  relative to the repository root, use `/` as separator and stay inside
  the repository: no leading `/` or `~`, no `..` segment, no backslash,
  no scheme or drive prefix (`https:`, `C:`), no control characters. A
  trailing `/` marks a folder (`stl/`). Paths point to files in the
  repository, never to copies hosted elsewhere. **1.1:** in a repository
  that holds several robots, every path is still written from the
  repository's root, in every file.
- **Free-form keys** (`specs`, `part_links`, **1.1:** `translations`)
  can be any text except `__proto__`; the keys of `translations` are
  language codes.
- **Markdown** (**1.1:** `description`) is plain Markdown. A tool shows
  it without running anything in it: no HTML, no pictures loaded from
  other sites.

These rules are part of the schema (`$defs`: `webUrl`, `repoPath`,
`freeKey`). Currency codes are three capital letters from ISO 4217
(`$defs.currencyCode`). One rule is not in the schema, because a schema
cannot compare two fields: `estimated_cost.amount_max` is at least
`estimated_cost.amount`.

## Reading a robotheca.yaml file

A JSON schema cannot describe the file itself, so tools should also
apply these limits before validating. Robotheca applies all of them.

- UTF-8 text, at most **64 KB**.
- One YAML 1.2 document whose top level is a mapping.
- No duplicate keys at any level.
- Only the plain YAML types: text, numbers, booleans, null, lists and
  mappings. No custom tags (`!!binary`, `!!python/…`, `!thing`). Merge
  keys (`<<`) are not applied.
- At most **32 levels** of nested lists and mappings.
- Aliases (`*name`) are allowed, but tools may limit how far they
  expand; Robotheca allows 50 expansions.

## Checking and reading

**1.1.**

**Checking.** A checker (Robotheca's checker and form, the GitHub
Action, and Robotheca's import when it makes a page) refuses a file that
has a field its stated version does not have. A misspelt field is
caught, and no field sits in a file doing nothing.

**Reading.** A tool that only shows or indexes files reads the fields it
knows and ignores the others without failing, when the file says a newer
1.x than the tool knows. It says so ("written for 1.2; this tool reads
1.1"). It never guesses what an unknown field means, never shows it as
checked, and never takes a reserved name from a file. A file of another
main version (2.0) is not read as 1.x.

## Where a file's facts come from

**1.1.** `source.repository` is the creator's statement of the project's
home. A tool that reads the file from a repository treats that
repository as where the file's facts come from: a copy of the file in
another repository (a fork) does not make that repository the robot's
home. A repository that was renamed or moved is the same repository.

## Reserved names

**1.1.** These names will never be fields. A website gives them; a file
cannot: `rbt`, `rbt_number`, `id`, `score`, `buildability`, `seal`,
`verified`, `checked`, `ready_to_build`, `commercial_use`, `sim_ready`,
`featured`, `rank`.

## Licenses

Use SPDX identifiers or SPDX expressions (`MIT OR Apache-2.0`,
`GPL-2.0-only WITH Classpath-exception-2.0`). Hardware and software are
separate because they are usually under different licenses.
Non-commercial licenses (CC-BY-NC*) mean kits and parts cannot be sold.
A guide often has a license of its own (`license.documentation`); it
decides whether others may reuse or adapt the guide, translations
included. An AI model's weights can have a license of their own too
(`ai_models[].license`, 1.0).

## The texts in the file

**1.1.** _The exact words are with the lawyer (Part A, A1). Version 2,
the one I recommend:_

The texts in robotheca.yaml (the name, the summary, the description,
the capabilities, the safety notes, and the notes on the cost, the kits
and the closed parts) exist to be shown by the tools that read the file,
next to the robot's name and a link to `source.repository`. A creator
who does not want a text shown leaves it out of the file. The robot's
design, files, photos and documentation stay under the licences the
file names.

## How the format changes

Robotheca decides each version. Anyone can propose a change.

## Changelog

**1.1** (published: the date it goes live on robotheca.org)

- `format_version` can be "1.1". Files that say "0.1" or "1.0" stay
  valid and are read as before.
- New, all optional: `description`, `capabilities`, `language`,
  `translations`; `version`, `version_date`, `files.changelog`;
  `authors`, `maintainers[].url`, `countries`; `based_on`;
  `source.path` and one file per robot folder; `kits`;
  `print_filament_g`, `print_bed_mm`, `materials`, `skills`;
  `safety_notes`; `software.stack`, `software.install`,
  `software.install_doc`; `media.hero`, `media.hero_alt`, `media.video`.
- Thirteen `specs` keys have a meaning, a type and a unit.
- For editors: a comment line and one schema address for every version.
- Values to write in quotes; checking against reading; where a file's
  facts come from; reserved names; the texts in the file.

**1.0** (published: the date it went live on robotheca.org; the lead
writes it in when 1.1's text is published)

- The file's name is `robotheca.yaml`; `robot.yaml` is still read.
- `format_version` can be "1.0". Files that say "0.1" stay valid and are
  read as before.
- New, all optional: `status: end_of_life`; `estimated_cost.amount_max`
  and `estimated_cost.note`; `files.mujoco`; `ai_models[].license`;
  `closed_parts[].kind`; the `code` and `dataset` link types.
- `estimated_cost` now says exactly what it covers.
- Suggested words for `tools` and suggested keys for `specs`.

**0.1** (October 2026): the first version. `license.documentation` and
`status` added on 2026-10-10, `hexapod` on 2026-11-04.

## License of this specification

The robotheca.yaml specification is published by Robotheca under the
Creative Commons Attribution 4.0 International licence (CC BY 4.0):
https://creativecommons.org/licenses/by/4.0/. You may copy, share and
adapt it, also commercially, if you credit Robotheca and link to the
licence. The JSON schema and the checker are under the Apache License
2.0. Using the format in your own files needs no permission and no
credit.
