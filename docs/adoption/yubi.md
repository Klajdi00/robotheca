# YUBI: adoption draft

**Status: draft. Nothing is opened or sent.** The owner approves this
pull request; the lead sends it (at most 5 a day), after the checks
below.

**First step: an issue, not a pull request** (a company or an institution: the owner's rule of 2026-11-08). The issue below asks whether they would welcome the pull request; the pull request is opened only after they say yes.

- Repository: https://github.com/Toyota/yubi-hw
- Robotheca page: https://robotheca.org/robots/yubi
- Why: Published from the scout's first list (2026-11-08), from Toyota's research centre; its software is in another repository, which external_links of type code can say.
- Facts from: docs/batches/scout-1108-report.md; docs/batches/scout-1108.json. Nothing was read from outside
  the repository: each fact is as Robotheca recorded it at publishing,
  and may have changed since.

## The proposed file

Not valid yet: our records do not hold difficulty, left empty with a comment. Fill it from the live page before sending.

```yaml
# Proposed by Robotheca for this repository. Every line is yours to
# change: check it before merging.

format_version: "1.0"
name: YUBI
summary: "A finger-driven dexterous manipulation system: a teleoperation glove and a gripper, with their hardware files."
category: arm
difficulty: # take the level shown on its Robotheca page
license:
  hardware: CERN-OHL-W-2.0
  software: Apache-2.0
source:
  repository: https://github.com/Toyota/yubi-hw
external_links:
  - type: code
    url: https://github.com/airoa-org/yubi-sw
    label: Operator-side ROS 2 software
```

## Notes

- scout-1108.json: this repository holds no software; the ROS 2 software is airoa-org/yubi-sw, Apache-2.0. The draft gives that licence for software, and the code link; main's commit 5a73dc2 links it on the page the same way. Check both on the live page.
- scout-1108.json: COMMERCIAL.md allows making and selling with the licence notice, attribution and the source location.

## The issue (first)

**Title:** Would you welcome a pull request adding robotheca.yaml?

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. YUBI is listed there: https://robotheca.org/robots/yubi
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
> Thank you for publishing YUBI openly.
> Klajdi, Robotheca

## The pull request (only after they say yes in the issue)

**Title:** Add robotheca.yaml, a one-file description of YUBI

**Message:**

> Hi! I run Robotheca (robotheca.org), a library of open-source robots
> people can rebuild. YUBI is listed there: https://robotheca.org/robots/yubi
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
> This repository holds the hardware; the file points to airoa-org/yubi-sw
> for the software and gives its licence (Apache-2.0). Please change it if
> that is not how you want it described.
>
> The format is open (CC BY 4.0):
> https://robotheca.org/robotheca-yaml/spec, and there is a checker at
> https://robotheca.org/robotheca-yaml/check.
>
> Thank you for publishing YUBI openly.
> Klajdi, Robotheca

## Before sending (the lead)

0. 1.0 and the generator are live on robotheca.org, and today's sends
   stay at 5 at most (issues and pull requests together).
1. Open https://robotheca.org/robots/yubi and the repository: compare every
   line of the file with the live page (type, level, licences) and fix
   any difference in this file first.
2. Run the generator on https://robotheca.org/robotheca-yaml with the repository and
   add the `files` paths it finds at the newest commit (our records
   rarely hold them), then check the whole file in the checker.
3. Check the repository has no robotheca.yaml or robot.yaml already,
   and no open pull request or issue from Robotheca about it.
4. The owner's yes on this exact issue, file and message; open the issue; open the pull request only after their yes in it.
