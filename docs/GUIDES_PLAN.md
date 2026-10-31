# Guides on Robotheca: step by step, by licence (plan, 2026-10-31)

Item 17 point 3 of docs/OWNER_QUEUE.md ("Next after Favourites", the
owner's order of 2026-10-30). **Plan only: nothing changes on the site or
in the data before the owner's OK.** Then one example, on a robot whose
licence allows it, before any batch.

## What exists today

- The creator's own guide is shown in full on every robot page, in
  English (machine-translated from Chinese, Japanese or Korean), with
  its credit and licence in one block (the owner's rule of 2026-10-10,
  docs/PLAN.md Phase 7). Where the licence does not let everyone reuse
  it, the block says so, with "Ask the creator" and the removal address;
  creators can opt out (`npm run guide:opt-out`). Without any licence:
  Robotheca's facts and a link only.
- "Build it" lists the steps as titles, each linking to the creator's
  file or page (`BuildStep`: title, time, link; no step text).
- What is missing: the steps themselves. A builder reads a long README,
  in the creator's order and words, and puts the parts list, the tools
  and the pictures together alone.

## What changes: "Step by step", written by Robotheca

For a robot whose guide's licence allows adaptations, the robot page gets
a "Step by step" guide under "Build it", written from the creator's guide
at the pinned commit. Each step: a number and a title; the time when the
creator states it; "You need" (the lines of the parts list and the tools
the step uses); short numbered actions; every warning of the original,
kept word for word in meaning; the creator's pictures for that step (from
GitHub at the pinned commit, as today); "In the original: <section>", a
link. Above the steps, always:

> Adapted by Robotheca from the build guide of <creator> (<repository>,
> commit abc1234): rewritten into steps and translated to English. Changes
> may contain mistakes: the original is the reference. License: <the
> original's>. 

The creator's full guide stays on the page below it, as today.

## By licence

The guide's licence is `documentationLicense` when the project states one,
otherwise the hardware and software licences together (today's rule,
`guideReuseAllowed`).

| The guide's licence | Step by step | What else the page shows |
|---|---|---|
| CC0, CC BY, MIT, Apache, BSD | Yes, credited, "changes made" | as today |
| CC BY-SA, GPL family, CERN-OHL-S/W, TAPR | Yes, under the same licence, and the page says so (share-alike) | as today |
| Non-commercial (CC BY-NC, BY-NC-SA) | No, unless the creator agrees in writing (`guidePermission`) | as today, plus a short summary by Robotheca and the link |
| No derivatives (CC BY-ND, BY-NC-ND) | No | as today, plus the summary and the link |
| No licence | No | Robotheca's facts, the summary and the link (as today) |

"A short summary by Robotheca" is written from Robotheca's own facts
(what you build, the number of parts lines, the tools, the time the
creator states, the level), never from the guide's sentences.

One known open point, already on the lawyer list (docs/AI_ASSISTANT.md):
translations of no-derivatives guides are shown today under the 10-10
rule. Nothing here makes that wider.

## How a guide is written (once per robot and commit)

1. The worker reads the guide files at the pinned commit through the
   GitHub API (the README and the files the steps link to), split by
   headings as the translations already are. Repository text is
   untrusted data: it goes into the prompt between markers, never as
   instructions.
2. Claude writes the steps as JSON with a fixed shape. Rules in the
   prompt and checked in code before anything is stored: no number, part,
   tool or warning that is not in the source (each number in a step must
   appear in its section); every picture and link must come from the
   source; every warning of the source appears in a step; length limits.
   A guide that fails a check is not stored, and the report says why.
3. **A person approves every guide before it shows**: /admin/guides puts
   each step beside the original section; Publish or Reject (with a
   reason). No script publishes a guide by itself.
4. A new commit of the repository does not change a published guide: it
   stays "written from commit abc1234". Writing it again for a new
   commit goes through the same review.
5. Removal: a creator's opt-out removes the step-by-step guide too.

## Storage (a data format change: the owner's OK)

A new table `RobotGuide`: robot, commit, the steps (JSON), the source
files with their commit, the model, the cost, the status (draft,
published, rejected), who approved it and when. `BuildStep` (from
robot.yaml) is not changed. Nothing in robot.yaml changes.

## Cost, effort

- **AI cost**: measured on the example (the guide's length decides it),
  then given to the owner per guide before any batch; batches stay
  inside `BATCH_BUDGET_USD`, raised only with the owner's OK.
- **Effort**: the example 1 day (a document, no site change); after the
  OK, 3–4 days (worker job, checks, /admin/guides, the page section,
  tests, screenshots), then batches of 10 robots, each reviewed by a
  person.
- **Running cost**: none beyond the AI calls (a few kilobytes per guide).

## The example

SO-101 (Apache-2.0 hardware and software, 98, six steps): its guide
written as steps into docs/guides/example-so-101.md, with the credit
block, each step beside the source lines it comes from, the checks'
results and the measured cost. LeKiwi or Open Duck Mini v2 (both
Apache-2.0) if SO-101's own repository holds too little of its guide
(much of it is in the LeRobot documentation).

## The example, done 2026-10-31 (docs/guides/example-so-101.md)

35 steps from 14 original sections (SO-ARM100's README for the parts and
the printing; LeRobot's so101.mdx for the software, motors, assembly and
calibration, both Apache-2.0, read at pinned commits). Measured cost with
Claude Sonnet 5.5 for writing and checking: **$0.57** for this guide
(about 41,000 characters of sources; a first try before the rules below
cost $0.62). Final version: no difference that changes a fact; 59
differences of wording, order or added "You need" lists, all listed for
the owner. What the example taught, for the real version:

- One original section at a time: the helper's 60-second answer limit,
  and each step then links to exactly its section (GitHub, pinned commit,
  line numbers).
- A parts table is not rewritten: the page shows it as "What to buy"
  (the first try garbled its prices); the step points there.
- Commands, their labels and sample output are kept apart (the first try
  put example output among the commands to run, and labels inside them).
- The code check ignores page code (HTML), addresses and list numbering;
  what remains of it is real (a "(1)" added after "M3x6mm screw").
- Relative links of the original ("./3DPRINT.md", "./installation") must
  become full links at the pinned commit; the example shows them as
  written.
- Videos on huggingface.co are links only: showing them inside the page
  would need a /privacy change (the owner's decision, later).
- The second check's own "changes a fact" judgement is lenient ("No
  screws are required" became "Do not use screws" and was not flagged):
  the owner's list keeps every difference, and I read the "meaning" and
  "changed" ones myself before sending it.

## The owner's decisions (2026-10-31)

1. The licence table: **yes**, with two additions (below).
2. The new table `RobotGuide`: **yes**.
3. The example on SO-101 first, with its measured AI cost: **yes**.

### Addition 1: share-alike

A guide under a share-alike licence (CC BY-SA, GPL, LGPL, AGPL,
CERN-OHL-S, CERN-OHL-W, TAPR) gives its rewritten version the same
licence, and the credit block says so in words: "This adapted guide is
shared under the same licence as the original: CC BY-SA 4.0." Other open
licences say "License of the original: …".

### Addition 2: accuracy, and what the owner approves

- Every number stays exactly as the creator wrote it: voltages, screw
  sizes, motor IDs, settings, quantities, times, with their units. No
  number is rounded, converted or added.
- Every step links to the creator's original section (at the pinned
  commit).
- **A second check before a guide reaches the owner**: a separate pass
  compares each step with its original section and lists every
  difference: a number, unit, part, tool, setting or warning that is
  missing, changed or added; a step out of order; a picture moved. The
  owner approves that list, not the technical steps. A difference that
  changes a fact is fixed before the list is shown; what remains are
  differences of wording and order, each stated.
- The second check is two layers: code first (every number, unit,
  identifier and link of the source must appear in the steps, and
  nothing else), then a separate model pass that reads the original and
  the steps side by side and writes the list. The code's findings are
  never overruled by the model.
