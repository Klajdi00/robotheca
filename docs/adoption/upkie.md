# Upkie: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request (the owner, 2026-11-11: "prepare a robotheca.yaml pull
request for Upkie, counted in the day's five, for my OK before it goes");
the lead sends it after the checks below.

**First step: the pull request as drafted** (an independent maker's
project: Stéphane Caron's robot, also the author of the Awesome Open
Source Robots list).

- Repository: https://github.com/upkie/upkie
- Robotheca page: https://robotheca.org/robots/upkie
- Why: the creator keeps the Awesome Open Source Robots list, whose rule
  is close to Robotheca's; a file from him keeps Upkie's page exact.
- Facts from: the live page on 2026-11-11 (type Other, level Advanced,
  Apache-2.0 for hardware and software, the summary), and the repository
  at its newest commit 68bf2c6 (the parts list and the assembly guide's
  folder). Nothing else was read.
- The owner's two changes (2026-11-11): the summary in the owner's words,
  and the closest real category instead of `other`. robotheca.yaml 1.0
  has no biped category (arm, rover, humanoid, quadruped, hexapod, drone,
  self_driving_scale, home, other); `rover` is the one for robots that move
  on wheels, which Robotheca shows as "Wheeled" (/explore/wheeled), as for
  batch 2's hybrid wheeled-legged robot. When Robotheca next reads the
  repository with the file, Upkie's page moves from "Other" to "Wheeled".

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's checker on
2026-11-11).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: Upkie
summary: Open-source wheeled biped that balances on its wheels and uses its legs on uneven terrain. Runs in simulation and on the real robot.
category: rover
difficulty: advanced
license:
  hardware: Apache-2.0
  software: Apache-2.0
source:
  repository: https://github.com/upkie/upkie
files:
  bom: docs/assembly/bill-of-materials.md
  docs: docs/assembly/
```

## The pull request

**Title:** Add robotheca.yaml, a one-file description of Upkie

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. Upkie is listed there: https://robotheca.org/robots/upkie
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
> Thank you for publishing Upkie openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and the day's sends
   stay at 5 at most (issues and pull requests together).
1. Compare every line with https://robotheca.org/robots/upkie and the
   repository (type, level, licences).
2. Every `files` path at the newest commit; the whole file in the checker.
3. No robotheca.yaml or robot.yaml already, no earlier Robotheca issue or
   pull request.
4. The owner's yes on this exact file and message, then send.
