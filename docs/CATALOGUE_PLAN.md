# Plan: 5,000 good entries (2026-10-21)

The owner's goal (2026-10-21): 5,000+ published entries, good quality only.
The home page stays curated ("Ready to build" first); the 5,000 are the
library. Quality comes first: four mission tests run every week, and what
blocks a mission becomes the next week's priority. This plan waits for the
owner's go before anything starts.

Research notes behind it (lead's scratchpad, 2026-10-21):
`plan-5000/research/robots.md`, `software-models-datasets.md`,
`parts-and-hosting.md`; mission reports in `missions/2026-10-21/`.

## 0. The honest answer first

Live today: **1,126** (409 robots, 646 software, 71 AI models).

With the owner's strict bar and only sources Robotheca may read today
(GitHub, Hugging Face, ROS's rosdistro, OSHWA), about **1,300–1,650** new
entries meet the bar: **2,400–2,800 in all**, reachable by about
2026-12-21. Reaching **5,000** needs one or two big platforms (Printables,
Instructables) to say yes, and the owner to accept their license field and
link to their guide (decision 4). Lowering the bar to reach the number is
not proposed.

| Type | Live | New, strict bar | How sure | Main source |
|---|---|---|---|---|
| Robots | 409 | 280–460 | medium | GitHub (~280), OSHWA (5–15), ROBOTIS (4–8, if they answer) |
| Software | 646 | 600–650 | medium | rosdistro (~120–200), GitHub topics (~450–500), lists (~40) |
| AI models | 71 | 60–150 families | medium | Hugging Face (37,168 "robotics" models; ~104 checkpoints pass) |
| Datasets (new) | 0 | ~200 | medium | Hugging Face (89,104 tagged; 278 pass, grouped) |
| Parts & modules (new) | 0 | 150–200 first, 300–400 in all | medium | GitHub (~270–320), open vendor boards (60–80) |
| **Total** | **1,126** | **~1,300–1,650** | | **2,400–2,800** |

With permission (counts are rough, from search snippets only; no page of
these sites was opened): Instructables 1,000–3,000, Thingiverse 500–2,000,
Printables 300–1,000, OSHWHub 300–1,500 (mostly boards), Hackaday.io
200–500, Gitee 50–150, ProtoPedia 20–100.

## 1. The first mission tests (2026-10-21, baseline)

Four fresh agents used the live site as visitors (about 25 pages each).

| Mission | Verdict | Biggest blocker |
|---|---|---|
| 1. Beginner, 3D printer, €200 | **would not start** | no beginner robot with a confirmed cost ≤ €200; Sesame Robot's parts list merges three alternative builds and has no prices |
| 2. Teacher, 10 robots < €100 each | would start one pilot (Sesame Robot) | no parts list you can order ×10 from (no prices, merged options, no "build N" quantities) |
| 3. AI builder: arm + software + model | would start (SO-101 + LeRobot), **despite the site** | SO-101 ↔ LeRobot not linked; no AI model linked to any robot |
| 4. Maker: humanoid or robot dog | would start (Microban), **only after checking GitHub** | parts totals wrong on the best walkers (Microban $7,442 shown, the README says $600) |

"I would start this build": 3 of 4, but two only by checking the source
themselves. Checked by the lead on the live site: Microban's $7,442.20
against the README's $600; Roboto Origin's quantities are the row numbers;
SO-101 "Framework LeRobot" with no software linked; VLA-0-Smol's text is
LeRobot's README; Sesame's README states "$50-60" but the site shows no
cost; "classroom" and "smolvla" find 0 results.

**Monday numbers, baseline 2026-10-21** (the site's own rules):
Ready to build **25**; ready and under €200 **1** (robotic-arm, ≈ €64);
robots with a photo shown **53%** (217 of 409); with a cost shown **15%**
(60 of 409); missions "I would start" **3 of 4**.

### Next week's priorities (from the missions)
1. **Costs you can trust** (missions 1, 2, 4):
   - read cost ranges ("$50-60"), and show a partial total when most lines
     are priced;
   - quantities: when a table has unit and line prices, the quantity is the
     one that makes them agree (Roboto Origin); a row-number column never
     wins;
   - "price per line" columns: check the sum against the creator's stated
     total, and show the creator's figure, with a note, when they differ a
     lot (Microban, MARPY: the owner's item 3);
   - re-read every published parts list after the fix (backup first).
2. **Option groups in parts lists** ("Wiring option A/B/C", "pick one"):
   keep the creator's headings instead of merging them (Sesame).
3. **Links robot ↔ software ↔ model**: a robot whose robot.yaml or README
   names a framework (LeRobot) links to its software page; fix VLA-0-Smol;
   the "Start here" text that promises a model trained for the SO-101 only
   when one is linked.
4. **Search**: words and synonyms visitors use (classroom, school, robot
   dog, SO-100/SO-101, SmolVLA); "beginner" finds the 24 beginner robots.
5. Smaller: hexapods out of "Quadrupeds"; the 3D-printable tag follows the
   STL/3MF files; a parts list with no price never gets the parts list's
   full points ("Ready to build" with 0 of 32 lines priced); simulation
   found when MuJoCo files exist; "build N robots" quantities on the parts
   list and its CSV.

## 2. The bar (who gets in)

Every type:
- a real README or card (not a template), read at a pinned commit/revision;
- licenses read from license files (Hugging Face: the card's license,
  checked against the base model's terms), never from a badge;
- maintained (a change in the last 12 months) **or** used by a robot on
  Robotheca;
- not a fork, mirror or duplicate (Hugging Face fine-tunes are grouped into
  one family page);
- **no thin page**: an automatic check before publishing (Robotheca's
  description written, license shown, at least one real link out, and per
  type below); a page that fails waits for review, never goes out.

Per type:
- **Robots**: build files (CAD/STL/STEP, URDF, PCB, parts list or assembly
  guide), a real photo or a clean render of the whole robot, the checks of
  the /import-batch skill. Never "Ready to build" without a priced parts
  list (new, priority 5).
- **Software**: what it is for, install or docs link, at least 1,500
  characters of README, not plumbing (build tools, message packages).
- **AI models**: what robot or task it was trained for (dataset or card),
  license compatible with its base model, a filled card; Hugging Face
  download counts are used to choose, never shown.
- **Datasets**: robot type mapped to a Robotheca robot or a named arm, a
  license, episodes and size, a card beyond the LeRobot template.
- **Parts & modules**: design files (KiCad/CAD), license file, used by at
  least one robot on Robotheca or a well-known open board.

## 3. Capacity of the server (measured 2026-10-21)

Server robotheca-1: Hetzner CAX21 (4 Arm cores, 7.7 GB memory, 75 GB disk).

**Disk: 77% used (55 of 75 GB): urgent, but easy.**

| What | Size | Note |
|---|---|---|
| Docker build cache | **47 GB** | 45 GB are leftovers of past deploys; grows ~3 GB per deploy |
| Docker images | 3.2 GB | 0.4 GB unused (postgres:17, before pgvector) |
| Local backups | 2.2 GB | 21 dumps (pre-deploy, pre-batch); 0.15 GB each now |
| Database volume | 0.39 GB | + the old pre-pgvector volume, 0.29 GB, unused |
| System, app copies | ~2.5 GB | |

At this pace about five more deploys fill the disk, and a full disk can
stop the database. Proposal (deletions: the owner's go):
1. Once: delete the build cache's leftovers, the old database volume and
   the unused postgres:17 image (frees ~46 GB: disk to ~15%).
2. Every deploy: `update.sh` keeps at most 5 GB of build cache after a
   successful deploy.
3. Local dumps: keep the newest 5 plus the nightly working copy; Scaleway
   keeps 30 days (its lifecycle rule).

**Database**: 217 MB today, of which 188 MB are stored 3D previews (314
robots, ~0.6 MB each); every other table together ~30 MB. At 5,000 entries:
about 0.8–1 GB (previews again the largest part).

**Nightly backup** (Scaleway, Paris, 30 days kept): 137 MB a night today,
≈ 4 GB stored, about €0.07 a month. At 5,000 entries: 0.6–0.8 GB a night,
≈ 20 GB stored, about **€0.35 a month** (Multi-AZ €0.01606 per GB-month,
read 2026-10-21).

**Memory**: 4.5 GB free (site 1.2 GB, worker 0.2 GB, database 0.2 GB).
Enough for 5,000 entries; the peak is building the site during a deploy.

**GitHub API** (5,000 calls an hour with the token): daily star counts
(one call per entry) and the weekly re-check (three calls per unchanged
entry). At 5,000 entries (~4,000 on GitHub): about 6,000 calls a day, ~5%
of the limit. One setting to raise later: the weekly re-check runs 25
entries an hour (4,200 a week); raise it to 40 when software passes 4,000.
Hugging Face (models, datasets): 500 calls per 5 minutes without an
account; a weekly re-check of ~500 entries is far below it.

**A bigger server?** Not for 5,000 entries. Move up when, for a week, free
memory stays under 1.5 GB at the busiest hour, or the disk passes 70% after
the clean-up, or pages take over a second. Next size: CAX31 (8 cores,
16 GB, 160 GB) at €20.99 a month excl. VAT (€24.98 incl.) against €10.49
today; Hetzner shows the CAX types as "not available" today, a resize is
billed at the June 2026 prices, and keeping the disk size allows going back.

## 4. Where each type comes from (order)

1. **GitHub robots**: 3–4 more batches, plus the weekly discovery routine
   (100–200 new robots a year). A file check before reading any README
   removes ~70% of candidates. Pass rate measured: about 1 in 25 searched
   repositories becomes a robot worth publishing.
2. **Software**: ROS 2 from `ros/rosdistro` (humble, jazzy, kilted,
   rolling; 1,004 GitHub repositories, 412 already in the seed), then
   GitHub topics; first the ~13 libraries the published robots' package.xml
   files use.
3. **AI models**: Hugging Face, grouped by family; the bar above. Watch
   the license conflicts (105 of 149 fine-tunes of pi05_base say Apache-2.0,
   but the base model is under Gemma terms).
4. **OSHWA** top-up; **ROBOTIS** when they answer (follow-up 2026-11-04).
5. **Platforms**, each only after a written yes: Printables and
   Instructables (letters ready; the owner sends them), then Hackaday.io and
   Thingiverse (letters to write; both have an API), then Gitee and OSHWHub,
   ProtoPedia last.

## 5. Two new types

**Datasets** (robot demonstrations with clear licenses, e.g. LeRobot on
Hugging Face). They are the missing bridge of mission 3:
- dataset → robot: `robot_type` in the dataset's `meta/info.json`
  (`so101_follower`, `koch_follower`, `lekiwi`…) through a small mapping
  table to Robotheca's robots;
- model → dataset: the card's `datasets:` field (55% of sampled models) or
  the training config; model → robot then follows through the dataset;
- dataset → software: the format (LeRobot) links to /software/lerobot;
- the robot page gets "Datasets for this robot" and "AI models trained on
  it"; the model page "Trained on <dataset> for <robot>".

**Parts & modules** (open grippers, motor drivers, sensor boards):
- module → robot, automatic only when a parts-list line links to the
  module's repository or official page, or names a distinctive model
  ("moteus r4.11", "SimpleFOC Mini"); a brand alone, "gripper" or a chip
  name (PCA9685) goes to review;
- the module page says "Named in the parts lists of N robots on
  Robotheca", with the evidence; AI models only through robots;
- false matches to avoid: closed products under an open brand (ODrive S1),
  unrelated repositories with the same name, robots' own printed parts.

Kept for the Datasets phase (the owner, 2026-10-23): Unitree Robotics'
205 datasets on Hugging Face. Their robots (Go2, G1, H1, H2) are closed
products and are not listed as robots; neither is any other closed product
(KingKong Robotics' Jumper, 2026-10-23: left out as software too, the
owner's choice); the open software that runs them can be.

Both are a data-format change (new tables and pages: the owner's go). A
robot.yaml field for modules is a separate spec change, later.
Recommended order: Datasets first (it answers mission 3), then Parts &
modules.

## 6. AI cost and timeline

Measured costs (the ledger, Claude Haiku): a robot's card ≈ $0.0006, its
description ≈ $0.0009, a translation ≈ $0.0014, a software or model summary
≈ $0.0006. Robots cost more per published entry because many candidates are
read for each one kept.

| Work | AI estimate |
|---|---|
| ~300 robots (≈ 2,000 candidates read) | $2–3 |
| ~650 software + 150 models + 200 datasets + 200 modules | $1–2 |
| Re-reads, translations, second tries | $2–4 |
| **Total for stage 1** | **≈ $5–10** |

The batch budget is $20.80 with $1.70 spent: no raise needed. The weekly
missions would run as a cloud routine on the owner's Claude subscription
(no API cost; they count toward its usage).

| Weeks (Mondays) | Work | Entries |
|---|---|---|
| 26 Oct | disk clean-up and guard; mission fixes 1–2 (costs, option groups); deploy | 1,126 |
| 2 Nov | mission fixes 3–5 (links, search, tags); missions again | 1,126 |
| 9 and 16 Nov | software wave (rosdistro, GitHub); robot batches 7–8; AI models | ~2,000 |
| 23 and 30 Nov | Datasets type built and filled; robot batch 9 | ~2,250 |
| 7 and 14 Dec | Parts & modules type built and filled; robot batch 10 | ~2,550 |
| 21 Dec | stage 1 done | 2,400–2,800 |
| 2027 | platforms, when they say yes | toward 5,000 |

Every deploy waits for the owner's go, with the full local test run and a
backup first; every batch keeps the 10% sample for the owner.

## 7. The weekly mission tests and the Monday report

- The four missions keep the same wording every week
  (`docs/routines/weekly-missions.md`), so weeks compare.
- They run on Monday morning as a cloud routine (computer off), with
  network access to GitHub and robotheca.org, and open a pull request that
  adds `docs/missions/<date>.md`: each mission's path, where it got stuck,
  its verdict, and next week's priorities.
- The Monday numbers (Ready to build, ready under €200, share with a photo,
  share with a cost, missions "I would start") come from the database. The
  routine cannot read it. Either a small public page shows them (real
  numbers with their date: the routine reads it), or the lead computes them
  in the Monday session (a metrics script run on the server, measured first on 2026-10-21).

## 8. Decisions for the owner

1. **Disk**: delete the build cache's leftovers, the old database volume and
   image, and the local dumps older than the newest 5; add the automatic
   build-cache limit to every deploy. *Recommended: yes, now.*
2. **Quality first**: two weeks of mission fixes (section 1) before adding
   entries. *Recommended: yes.*
3. **The target**: stage 1 at 2,400–2,800 good entries by about 21 December,
   with 5,000 when platforms agree, rather than a lower bar.
   *Recommended: yes.*
4. **Platforms' license**: for Printables/Instructables-type sources, accept
   the license the creator chose on the platform (shown as "as stated on
   <platform>") and link to the guide there. Without this they add almost
   nothing. *Recommended: yes, decided when the first one agrees.*
5. **Datasets, then Parts & modules** as new types (data-format change).
   *Recommended: yes, in that order.*
6. **Monday numbers**: a small public page with them, or the lead computes
   them each Monday. *Recommended: the public page (real numbers, honest).*
7. **Letters**: the lead writes the Hackaday.io and Thingiverse letters.
   *Recommended: yes.*
8. **GitHub robots with 0–2 stars, changed in the last year**: count them as
   maintained when every other check passes (stars are a signal only).
   *Recommended: yes, with the 10% sample.*
