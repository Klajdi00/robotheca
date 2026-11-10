# MABEL: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

**First step: the pull request as drafted** (an independent maker or a community project).

- Repository: https://github.com/robotmabel/open_mabel
- Robotheca page: https://robotheca.org/robots/mabel-2
- Why: The highest score in the batch reports (81 at publishing): a mobile two-armed robot whose card needed many corrections by hand, which a file from its creators would have given at once.
- Facts from: docs/batches/mabel-1104-report.md; docs/batches/mabel-1104.json; docs/batches/mabel-1104-card.json (the card's corrections). Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

The level was not in our records: filled on 2026-11-10 from the live page
(https://robotheca.org/robots/open-mabel, where /robots/mabel-2 now
redirects: "Level: Advanced").

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: MABEL
summary: An open-source mobile robot with a swerve base, a lift and two arms with hands, for household tasks.
category: home
difficulty: advanced
license:
  hardware: CERN-OHL-S-2.0
  software: Apache-2.0
  documentation: CC-BY-4.0
source:
  repository: https://github.com/robotmabel/open_mabel
tools:
  - 3D printer
  - Soldering iron
files:
  cad: hardware/cad/
```

## Notes

- Not raspibotics/MABEL (another robot named MABEL, also on Robotheca as /robots/mabel): this draft is for robotmabel/open_mabel only.
- The card's photo and parts folder were set by hand: the README's photos are in .github/media/ and the custom parts are inside hardware/cad/MABEL_full_assembly.step.zip (mabel-1104-card.json). The creators may want files.images and files.parts_3d of their own.

## The pull request

**Title:** Add robotheca.yaml, a one-file description of MABEL

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. MABEL is listed there: https://robotheca.org/robots/mabel-2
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
> Thank you for publishing MABEL openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and today's sends
   stay at 5 at most (issues and pull requests together).
1. Open https://robotheca.org/robots/mabel-2 and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request or issue from Robotheca about it.
4. The owner's yes on this exact file and message, then send.
