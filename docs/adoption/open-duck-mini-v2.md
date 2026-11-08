# Open Duck Mini v2: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

**First step: the pull request as drafted** (an independent maker or a community project).

- Repository: https://github.com/apirrone/Open_Duck_Mini
- Robotheca page: https://robotheca.org/robots/open-duck-mini-v2
- Why: A seed robot: a small open walking robot; its parts list is a Google Sheet linked from the README, already in the draft as an external link.
- Facts from: seed/open-duck-mini-v2.robot.yaml. Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's parser).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: Open Duck Mini v2
summary: A 3D-printed bipedal robot about 42 cm tall, inspired by Disney's BDX droids, that walks with reinforcement-learning policies trained in MuJoCo.
category: other
difficulty: intermediate
license:
  hardware: Apache-2.0
  software: Apache-2.0
source:
  repository: https://github.com/apirrone/Open_Duck_Mini
tools:
  - 3D printer
files:
  urdf: mini_bdx/robots/open_duck_mini_v2/robot.urdf
  parts_3d: print/
  docs: docs/
  simulation: mini_bdx/robots/open_duck_mini_v2/
specs:
  height_cm: 42
build_steps:
  - title: Get the parts
    url: https://docs.google.com/spreadsheets/d/1gq4iWWHEJVgAA_eemkTEsshXqrYlFxXAPwO515KpCJc/edit?usp=sharing
  - title: Print the parts
    doc: docs/print_guide.md
  - title: Assemble the robot
    doc: docs/assembly_guide.md
  - title: Train and run a walking policy
    doc: docs/sim2real.md
external_links:
  - type: bom
    url: https://docs.google.com/spreadsheets/d/1gq4iWWHEJVgAA_eemkTEsshXqrYlFxXAPwO515KpCJc/edit?usp=sharing
    label: Parts spreadsheet (Google Sheets)
```

## Notes

- Where the seed's values come from (seed/open-duck-mini-v2.robot.yaml, read on 2026-10-04):

  > branch v2. No image of the robot in the repository (README images are hosted
  > elsewhere). The BOM is a Google Sheet, linked from the README.
  > README: "about 42 centimeters tall with its legs extended"

## The pull request

**Title:** Add robotheca.yaml, a one-file description of Open Duck Mini v2

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. Open Duck Mini v2 is listed there: https://robotheca.org/robots/open-duck-mini-v2
>
> This pull request adds one small file at the root of the repository,
> robotheca.yaml. It describes the robot in a standard way: its name,
> type, level, licences and where its files are. When Robotheca next
> reads the repository, it uses the file as you wrote it instead of
> guessing from the README, and other tools can read it too. It changes
> nothing else.
>
> I filled it in from what Robotheca read in the repository. Please
> check each line, change anything, or close this if you'd rather not:
> no reply is needed.
>
> The format is open (CC BY 4.0):
> https://robotheca.org/robotheca-yaml/spec, and there is a checker at
> https://robotheca.org/robotheca-yaml/check.
>
> Thank you for publishing Open Duck Mini v2 openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and today's sends
   stay at 5 at most (issues and pull requests together).
1. Open https://robotheca.org/robots/open-duck-mini-v2 and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request or issue from Robotheca about it.
4. The owner's yes on this exact file and message, then send.
