# NVIDIA JetRacer: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

- Repository: https://github.com/NVIDIA-AI-IOT/jetracer
- Robotheca page: https://robotheca.org/robots/jetracer
- Why: NVIDIA's Jetson racecar: built on a commercial RC chassis, which closed_parts can say plainly.
- Facts from: docs/batches/batch-01-report.md; docs/batches/batch-01-report-dry.md; docs/batches/batch-01.json. Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Valid robotheca.yaml 1.0 (checked with Robotheca's parser).

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: NVIDIA JetRacer
summary: An autonomous racecar run by a Jetson Nano, built on a commercial RC chassis, with parts lists, setup guides and printed mounts.
category: self_driving_scale
difficulty: intermediate
license:
  hardware: MIT
  software: MIT
source:
  repository: https://github.com/NVIDIA-AI-IOT/jetracer
```

## Notes

- The RC chassis is a bought product (batch-01.json): the creators may list it under closed_parts. Its exact names are theirs to give.

## The pull request

**Title:** Add robotheca.yaml, a one-file description of NVIDIA JetRacer

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. NVIDIA JetRacer is listed there: https://robotheca.org/robots/jetracer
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
> Thank you for publishing NVIDIA JetRacer openly.
> Klajdi, Robotheca

## Before sending (the lead)

1. Open https://robotheca.org/robots/jetracer and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request from Robotheca.
4. The owner's yes on this exact file and message, then send.
