# Project Quiver: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

**First step: the pull request as drafted** (an independent maker or a community project).

- Repository: https://github.com/Arrow-air/project-quiver
- Robotheca page: https://robotheca.org/robots/project-quiver
- Why: The best-documented drone in the reports (score 79 at publishing), from an organisation (Arrow Air).
- Facts from: docs/batches/batch-08-report.md; docs/batches/batch-08-report-dry.md; docs/batches/batch-08.json. Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's parser).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: Project Quiver
summary: An open-source modular heavy-lift quadcopter with hot-swappable payload interfaces and its own circuit boards.
category: drone
difficulty: advanced
license:
  hardware: CERN-OHL-S-2.0
  software: CERN-OHL-S-2.0
source:
  repository: https://github.com/Arrow-air/project-quiver
```

## Notes

- The reports read the same licence (CERN-OHL-S-2.0) for hardware and software: the creators may want to name a software licence of its own if the code has one.

## The pull request

**Title:** Add robotheca.yaml, a one-file description of Project Quiver

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. Project Quiver is listed there: https://robotheca.org/robots/project-quiver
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
> One question: Robotheca read CERN-OHL-S-2.0 for both the hardware and
> the software. If the code has a licence of its own, please change the
> software line.
>
> The format is open (CC BY 4.0):
> https://robotheca.org/robotheca-yaml/spec, and there is a checker at
> https://robotheca.org/robotheca-yaml/check.
>
> Thank you for publishing Project Quiver openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and today's sends
   stay at 5 at most (issues and pull requests together).
1. Open https://robotheca.org/robots/project-quiver and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request or issue from Robotheca about it.
4. The owner's yes on this exact file and message, then send.
