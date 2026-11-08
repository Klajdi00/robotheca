# LibreRover: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

**First step: the pull request as drafted** (an independent maker or a community project).

- Repository: https://github.com/buchbergerd/LibreRover
- Robotheca page: https://robotheca.org/robots/librerover
- Why: A beginner rover for workshops (score 79 at publishing): the kind of robot a first-time builder looks for.
- Facts from: docs/batches/batch-06-report.md; docs/batches/batch-06-report-dry.md; docs/batches/batch-06.json. Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's parser).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: LibreRover
summary: A small 3D-printed educational robot for Arduino workshops, built from cheap breakout boards and gear motors.
category: rover
difficulty: beginner
license:
  hardware: CERN-OHL-P-2.0
  software: MIT
source:
  repository: https://github.com/buchbergerd/LibreRover
tools:
  - 3D printer
```

## The pull request

**Title:** Add robotheca.yaml, a one-file description of LibreRover

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. LibreRover is listed there: https://robotheca.org/robots/librerover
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
> Thank you for publishing LibreRover openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and today's sends
   stay at 5 at most (issues and pull requests together).
1. Open https://robotheca.org/robots/librerover and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request or issue from Robotheca about it.
4. The owner's yes on this exact file and message, then send.
