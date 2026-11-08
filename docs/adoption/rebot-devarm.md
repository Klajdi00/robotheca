# reBot DevArm B601-DM: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

**First step: an issue, not a pull request** (a company or an institution: the owner's rule of 2026-11-08). The issue below asks whether they would welcome the pull request; the pull request is opened only after they say yes.

**Wait:** Seeed has Robotheca's licence issue open: nothing about robotheca.yaml goes to Seeed until they have answered it (the owner, 2026-11-08).

- Repository: https://github.com/Seeed-Projects/reBot-DevArm
- Robotheca page: https://robotheca.org/robots/rebot-devarm-b601-dm
- Why: A seed robot from Seeed Studio, a company that sells parts: a file it maintains keeps the page exact as the design changes.
- Facts from: seed/rebot-devarm.robot.yaml. Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's parser).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: reBot DevArm B601-DM
summary: A 6-axis desktop robot arm with a gripper, made of CNC aluminium and 3D-printed parts and driven by CAN bus motors, for robot learning and research.
category: arm
difficulty: advanced
license:
  hardware: CERN-OHL-W-2.0
  software: Apache-2.0
source:
  repository: https://github.com/Seeed-Projects/reBot-DevArm
files:
  urdf: Rebot_Arm_description/DM/urdf/ReBot_Arm_DM.urdf
  parts_3d: hardware/reBot_B601_DM/3D_Printed_Parts/
  cad: hardware/reBot_B601_DM/
  bom: hardware/reBot_B601_DM/readme.md
  images:
    - media/v1.1.png
software:
  framework: ros2
specs:
  dof: 6
  gripper: true
  payload_kg: 1.5
  reach_mm: 767
  weight_kg: 4.5
build_steps:
  - title: Get the parts
    doc: hardware/reBot_B601_DM/readme.md
  - title: Assemble the arm
    url: https://wiki.seeedstudio.com/rebot_b601_dm_getting_started/
  - title: Reset the motor IDs
    url: https://wiki.seeedstudio.com/rebot_b601_dm_getting_started/
  - title: Calibrate and do the first run
    url: https://wiki.seeedstudio.com/rebot_b601_dm_getting_started/
tested:
  on_hardware: true
```

## Notes

- Where the seed's values come from (seed/rebot-devarm.robot.yaml, read on 2026-10-04):

  > Hardware license: LICENSE file. Software license: README "License" section.
  > The project used a non-commercial license before May 2026; this commit is
  > under CERN-OHL-W-2.0.
  > README, DM version
  > Build guide: the parts list in the repository, then Seeed's getting-started
  > guide linked from the README (step 1 assembly, step 2 motor IDs, step 3
  > calibration and first run). Times are not stated.

## The issue (first)

**Title:** Would you welcome a pull request adding robotheca.yaml?

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. reBot DevArm B601-DM is listed there: https://robotheca.org/robots/rebot-devarm-b601-dm
>
> Would you welcome a pull request adding one small file at the root of
> this repository, robotheca.yaml? It describes the robot in a standard
> way: its name, type, level, licences and where its files are, so that
> Robotheca and other tools read it as you mean it. It would change
> nothing else. I would open it only if you say yes, and a no is
> completely fine.
>
> The format is open (CC BY 4.0): https://robotheca.org/robotheca-yaml/spec
>
> Thank you for publishing reBot DevArm B601-DM openly.
> Klajdi, Robotheca

## The pull request (only after they say yes in the issue)

**Title:** Add robotheca.yaml, a one-file description of reBot DevArm B601-DM

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. reBot DevArm B601-DM is listed there: https://robotheca.org/robots/rebot-devarm-b601-dm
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
> Thank you for publishing reBot DevArm B601-DM openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and today's sends
   stay at 5 at most (issues and pull requests together).
   Seeed has Robotheca's licence issue open: nothing about robotheca.yaml goes to Seeed until they have answered it (the owner, 2026-11-08).
1. Open https://robotheca.org/robots/rebot-devarm-b601-dm and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request or issue from Robotheca about it.
4. The owner's yes on this exact issue, file and message; open the issue; open the pull request only after their yes in it.
