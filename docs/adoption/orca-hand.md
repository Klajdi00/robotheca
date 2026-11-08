# ORCA Hand: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

**First step: the pull request as drafted** (an independent maker or a community project).

- Repository: https://github.com/orcahand/orcahand_hardware
- Robotheca page: https://robotheca.org/robots/orca-hand
- Why: A tendon-driven dexterous hand that other robots build on (the MABEL robot in batch 8's held list uses ORCA hands).
- Facts from: docs/batches/batch-02-report.md; docs/batches/batch-02-report-dry.md; docs/batches/batch-02.json; docs/batches/batch-08-held.md. Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's parser).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: ORCA Hand
summary: A tendon-driven dexterous robot hand, with CAD and print files for its versions, including a touch hand with fingertip sensors.
category: other
difficulty: advanced
license:
  hardware: CC-BY-4.0
  software: CC-BY-4.0
source:
  repository: https://github.com/orcahand/orcahand_hardware
```

## The pull request

**Title:** Add robotheca.yaml, a one-file description of ORCA Hand

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. ORCA Hand is listed there: https://robotheca.org/robots/orca-hand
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
> Thank you for publishing ORCA Hand openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and today's sends
   stay at 5 at most (issues and pull requests together).
1. Open https://robotheca.org/robots/orca-hand and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request or issue from Robotheca about it.
4. The owner's yes on this exact file and message, then send.
