# Koriobots: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

**First step: the pull request as drafted** (an independent maker or a community project).

- Repository: https://github.com/madelinegannon/koriobots
- Robotheca page: https://robotheca.org/robots/koriobots
- Why: A seed robot, entered by hand (the owner's queue): a file from its creator would replace Robotheca's hand-made card.
- Facts from: seed/koriobots.robot.yaml; docs/OWNER_QUEUE.md (Koriobots entered by hand). Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's parser).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: Koriobots
summary: A toolkit for cable-driven robots that move objects through the air, built from 3D-printed cable drums on industrial servo motors, made for art installations.
category: other
difficulty: intermediate
license:
  hardware: MIT
  software: MIT
source:
  repository: https://github.com/madelinegannon/koriobots
estimated_cost:
  amount: 972.06
  currency: USD
  note: Prices in USD for purchases made in 2023.
tools:
  - 3D printer
files:
  parts_3d: hardware/cad_files/
  bom: hardware/BOM.md
  docs: hardware/README.md
  images:
    - assets/readme/atonaton_koriobots_lighting_test.gif
software:
  framework: openframeworks
specs:
  cable_length: over 6 m
  payload_1d_g: 340
  payload_2d_g: 680
build_steps:
  - title: Order the parts
    doc: hardware/BOM.md
  - title: Print the 3D models
    doc: hardware/cad_files/
  - title: Assemble the drum, motor controller, cable and mounts
    doc: hardware/README.md
tested:
  on_hardware: true
```

## Notes

- Where the seed's values come from (seed/koriobots.robot.yaml, read on 2026-10-04):

  > The repository also contains a Windows installer (.exe); Robotheca links to
  > the source files only.
  > hardware/BOM.md: total $972.06, "Prices are based in USD for purchases made
  > in 2023"; one motor plus items shared by several koriobots.
  > Footage of the built robots, not a single part (picture check, 2026-10-30).
  > README
  > Build guide: hardware/README.md "Getting Started". Its link to an assembly
  > tutorial is empty at this commit, so the assembly step opens the
  > component notes in the same README.

## The pull request

**Title:** Add robotheca.yaml, a one-file description of Koriobots

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. Koriobots is listed there: https://robotheca.org/robots/koriobots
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
> Thank you for publishing Koriobots openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and today's sends
   stay at 5 at most (issues and pull requests together).
1. Open https://robotheca.org/robots/koriobots and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request or issue from Robotheca about it.
4. The owner's yes on this exact file and message, then send.
