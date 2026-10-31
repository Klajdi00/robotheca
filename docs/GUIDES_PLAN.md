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

## Built (2026-10-31, waiting for a deploy go)

- **The spec**: docs/guides/<robot>.json names each source file (repo, a
  full commit SHA, path; the robot's own repository only at the page's
  pinned commit) and its sections (from heading, to heading, and
  `partsTable` where the page's "What to buy" replaces the table).
- **The job**: `npm run guides:write -- docs/guides/<robot>.json`
  (`--dry`: sources, licences and sections, no AI call). On the server:
  `docker compose exec worker npm run guides:write -- docs/guides/so-101.json`.
  It reads through the GitHub API at the pinned commits, refuses any
  licence that does not allow adaptations (src/lib/guides/licence.ts),
  makes relative links full, writes one section at a time with Claude
  Sonnet 5.5 (`GUIDE_MODEL`), checks it in code and with a second model
  pass, rewrites what changes a fact or a strength (two rounds at most),
  records the cost in LlmSpend (batch budget, kinds guide.write and
  guide.check) and stores a DRAFT in RobotGuide.
- **The code check** (src/lib/guides/check.ts): every number, size, ID and
  port of the original and nothing else (list and heading numbering
  ignored); commands, sample output and table cells copied exactly;
  pictures and videos neither lost nor added; and a strength level the
  steps use that the original does not ("not required" → "do not" is
  caught; "required" ↔ "needed" is the same level). The second check's
  confirmations (same words on both sides) are dropped.
- **/admin/guides**: every guide; one guide shows each section's
  differences (what the owner approves), the code check, the original
  beside the steps, Publish (impossible while a problem is left) and
  Reject with a reason. Admins only.
- **The robot page**: "Step by step" under "Build it", with the credit
  (the sources, "License of the original: …" or the share-alike
  sentence, the day a person published it), the steps (numbers, "You
  need", actions, tables, commands, example output, notes, video links,
  "In the original" for each). A creator's opt-out hides it.
- **SO-101**: written locally with the corrections (34 steps, $0.75):
  every bottom-horn line reads "No screws are required for the bottom
  horn." as the creator wrote it, no added counts, the motor table and
  the print-file lists kept as tables, nothing blocking, 39 differences.
  On the server it is written again after the deploy, and the owner
  publishes it on /admin/guides.

## Batch 2: proposed 2026-10-31, waiting for the owner's OK

The owner, 2026-10-31: "the Ready to build robots whose guide licence
allows a rewrite, 10 at a time, with the cost before you start; each one
comes to me on /admin/guides with its list of differences."

- **Who qualifies:** 36 robots are Ready to build (live, 2026-10-31);
  besides SO-101, 30 have licences that allow a rewrite. Left out: three
  non-commercial (Microban, RAPID Hand, ToddlerBot) and two with two
  different share-alike licences (Poppy Humanoid: CC BY-SA and GPL;
  Roboto Origin: CERN-OHL-W and GPL).
- **The 10 with the most usable guide** (the guide's text in a GitHub
  repository, real build steps), checked with the pipeline's own dry run
  (sources read at the pinned commits, licences read from their files,
  every section cut; no AI call). Cost estimated from SO-101's six runs
  ($0.54 a run for 24,084 characters, about $0.0225 per 1,000):

| Robot | Sources (at the pinned commit) | Sections | Characters | Licence | One run |
|---|---|---|---|---|---|
| Sesame (quadruped) | its printing, parts, wiring, build and firmware guides | 16 | 40,528 | Apache-2.0 | $0.91 |
| Open Duck Mini v2 (biped) | print guide, motor setup, assembly guide | 15 | 14,634 | Apache-2.0 | $0.33 |
| LeKiwi (mobile arm) | parts, printing, assembly + LeRobot's lekiwi.mdx | 13 | 25,847 | Apache-2.0 | $0.58 |
| DigiArm (prosthetic hand) | assembly manual, controller guide | 12 | 32,685 | Apache-2.0 | $0.74 |
| JetRacer (AI car) | LaTrax hardware, software setup, first examples | 10 | 27,013 | MIT | $0.61 |
| Sawppy (rover) | 24 build pages (tools, printing, assembly, wiring) | 25 | 80,823 | MIT | $1.82 |
| MARPY (ROS 2 robot) | requirements, parts, assembly, wiring, firmware, ROS 2 | 14 | 22,640 | MIT | $0.51 |
| SO-ARM-102 (arm) | known issues, printing, assembly | 10 | 16,343 | CERN-OHL-P-2.0 and Apache-2.0 | $0.37 |
| Koch v1.1 (arm) | sourcing, printing, assembly + LeRobot's koch.mdx | 8 | 15,087 | Apache-2.0 | $0.34 |
| JPL Open Source Rover | build guide (wiring, PCB, wheels, body, rocker-bogie) + its software setup | 43 | 121,513 | Apache-2.0 | $2.73 |

- **Cost:** $8.94 if every guide is clean the first time; about $12 with
  a second run for one guide in three (SO-101 needed reruns); $18 at
  most if every guide needs two. The batch budget has $16.39 left
  ($4.41 of $20.80 spent); the job checks it before each guide and
  stops when it is spent: raising it is the owner's decision.
- **Order:** smallest first, the JPL rover last (the largest: 43
  sections, the heaviest list to review).
- **Known gaps, said on review:** Sesame's build guide asks to gather
  parts after the wiring pages (the creator's file order); Open Duck's
  software is in a repository without a licence (left out); SO-ARM-102's
  servo setup and Koch's assembly are not in text (a website, a video);
  JetRacer: the LaTrax version only; MARPY's print files are on
  MakerWorld.
- **The other 20, not in this batch:** guides that are a PDF, a website or
  a video (AmazingHand, Giraffe, Thor, Watney, Manuel 1.0, Physical Ant);
  too short or unfinished (ArmSync, Yertle, HACK-FLY-32, Just1, LazyBot,
  R.O.B.I.N., KorioBots, Venus-1, Hand exoskeleton); in reserve for
  batch 3 (AM-ARM200, Hexapod, PingTi Arm, JAT car); Agrofelis is too
  big for one batch (over 200,000 characters).

## The owner's answer on the example (2026-10-31, later)

SO-101's differences approved, with three corrections, and a go to build
the real version (SO-101 first, after the corrections):

1. Keep the creator's wording: "No screws are needed for the bottom
   horn", never "Do not use screws". **The rule is the creator's meaning,
   never stronger or weaker.**
2. A count the steps add ("(1)" after "M3x6mm screw") stays only if the
   original gives it somewhere; otherwise it goes.
3. A table of the original (motor to joint) stays a table: builders
   check it while assembling.
4. The checker flags as a difference any change in how strong an
   instruction is (required, optional, must, never, recommended).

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
