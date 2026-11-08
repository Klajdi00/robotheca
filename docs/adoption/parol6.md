# PAROL6: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

**First step: the pull request as drafted** (an independent maker or a community project).

- Repository: https://github.com/Source-Robotics/PAROL6-Desktop-robot-arm
- Robotheca page: https://robotheca.org/robots/parol6
- Why: A seed robot: an advanced desktop arm. The same creator publishes the PAR6 collaborative arm, also on Robotheca.
- Facts from: seed/parol6.robot.yaml; docs/batches/batch-01-report.md (par6-collaborative-robot-arm). Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's parser).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: PAROL6
summary: A 6-axis 3D-printed desktop robot arm with stepper motors, gearboxes and belts, modelled on industrial arms, with its own control firmware.
category: arm
difficulty: advanced
license:
  hardware: GPL-3.0-only
  software: GPL-3.0-only
source:
  repository: https://github.com/Source-Robotics/PAROL6-Desktop-robot-arm
tools:
  - 3D printer
files:
  urdf: PAROL6_URDF/PAROL6/urdf/PAROL6.urdf
  parts_3d: STL/
  bom: BOM/BOM.md
  docs: Building instructions/
  images:
    - Images/img3.png
build_steps:
  - title: Get the parts
    doc: BOM/BOM.md
  - title: Print the parts in PETG
    doc: Building instructions/PETG_printing.md
  - title: Assemble the robot
    doc: Building instructions/Parol building instructions.pdf
  - title: Set up the software and run the robot
    url: https://source-robotics.github.io/PAROL-docs/
closed_parts:
  - name: PAROL6 control board
    note: Sold by Source Robotics. Its firmware is in the repository, but its circuit board design is not.
```

## Notes

- Where the seed's values come from (seed/parol6.robot.yaml, read on 2026-10-04):

  > README: "Project is under GPLv3 Licence"; no "or later" statement, so
  > recorded as GPL-3.0-only.
  > BOM/BOM.md lists the control board as bought from source-robotics.com; the
  > repository has its firmware but no PCB design files.
  > Build guide: the README's "How to build" (BOM, building instructions, docs).

## The pull request

**Title:** Add robotheca.yaml, a one-file description of PAROL6

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. PAROL6 is listed there: https://robotheca.org/robots/parol6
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
> Thank you for publishing PAROL6 openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and today's sends
   stay at 5 at most (issues and pull requests together).
1. Open https://robotheca.org/robots/parol6 and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request or issue from Robotheca about it.
4. The owner's yes on this exact file and message, then send.
