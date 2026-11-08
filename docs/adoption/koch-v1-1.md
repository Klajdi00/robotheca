# Koch v1.1: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

**First step: the pull request as drafted** (an independent maker or a community project).

- Repository: https://github.com/jess-moss/koch-v1-1
- Robotheca page: https://robotheca.org/robots/koch-v1-1
- Why: A seed robot: a beginner arm used with LeRobot.
- Facts from: seed/koch-v1-1.robot.yaml. Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's parser).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: Koch v1.1
summary: An improved version of Alexander Koch's low-cost robot arm, a leader and follower pair with Dynamixel servos for LeRobot. The price includes both arms.
category: arm
difficulty: beginner
license:
  hardware: Apache-2.0
  software: Apache-2.0
source:
  repository: https://github.com/jess-moss/koch-v1-1
estimated_cost:
  amount: 673
  currency: EUR
  note: Leader arm and follower arm together.
tools:
  - 3D printer
files:
  parts_3d: hardware/
  cad: hardware/
  electronics: electrical/
  bom: README.md
  images:
    - pictures/Follower_And_Leader_Arm.jpg
software:
  framework: lerobot
build_steps:
  - title: Get the parts for both arms
    doc: README.md
  - title: Print the parts
    doc: README.md
  - title: Assemble the two arms (video)
    url: https://www.youtube.com/watch?v=8nQIg9BwwTk
  - title: Set up the motors and calibrate with LeRobot
    url: https://huggingface.co/docs/lerobot/koch
```

## Notes

- Where the seed's values come from (seed/koch-v1-1.robot.yaml, read on 2026-10-04):

  > The LICENSE file is the Apache-2.0 text copied from LeRobot; it is the only
  > license in the repository and applies to all of it.
  > README totals: leader arm 305€ + follower arm 368€
  > Build guide: the README (parts, printing), its assembly video, and
  > LeRobot's Koch v1.1 page (the README's own LeRobot link is dead today).

## The pull request

**Title:** Add robotheca.yaml, a one-file description of Koch v1.1

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. Koch v1.1 is listed there: https://robotheca.org/robots/koch-v1-1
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
> Thank you for publishing Koch v1.1 openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and today's sends
   stay at 5 at most (issues and pull requests together).
1. Open https://robotheca.org/robots/koch-v1-1 and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request or issue from Robotheca about it.
4. The owner's yes on this exact file and message, then send.
