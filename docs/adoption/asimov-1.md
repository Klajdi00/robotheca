# Asimov 1: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

- Repository: https://github.com/menloresearch/asimov-1
- Robotheca page: https://robotheca.org/robots/asimov-1
- Why: An open humanoid from Menlo Research (1.3k GitHub stars when batch 1 read it); its software licence file and GitHub's label disagreed, which a file from the creators settles.
- Facts from: docs/batches/batch-01-report.md; docs/batches/batch-01-report-dry.md; docs/batches/batch-01.json. Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's parser).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: Asimov 1
summary: An open-source humanoid robot, with mechanical CAD, electronics files and a simulation model.
category: humanoid
difficulty: advanced
license:
  hardware: CERN-OHL-S-2.0
  software: GPL-2.0-only
source:
  repository: https://github.com/menloresearch/asimov-1
```

## Notes

- batch-01.json: SOFTWARE-LICENSE.txt holds the text of the GNU GPL v2 while GitHub's label said otherwise. The draft follows the file (GPL-2.0-only); the message asks the creators to change it if they meant another licence, and says nothing about what the law says.

## The pull request

**Title:** Add robotheca.yaml, a one-file description of Asimov 1

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. Asimov 1 is listed there: https://robotheca.org/robots/asimov-1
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
> One question: SOFTWARE-LICENSE.txt holds the text of the GNU GPL version
> 2, so the file says GPL-2.0-only for the software. If you meant another
> licence, please change that line.
>
> The format is open (CC BY 4.0):
> https://robotheca.org/robotheca-yaml/spec, and there is a checker at
> https://robotheca.org/robotheca-yaml/check.
>
> Thank you for publishing Asimov 1 openly.
> Klajdi, Robotheca

## Before sending (the lead)

1. Open https://robotheca.org/robots/asimov-1 and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request from Robotheca.
4. The owner's yes on this exact file and message, then send.
