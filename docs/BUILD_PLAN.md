# The build plan: every feature, then robots and partnerships

The owner, 2026-11-05: finish every feature on the plan first, so that
afterwards the only work left is adding robots and partnerships; every
report says where we are in it. The order is the owner's of 2026-11-04
(night; docs/HANDOFF.md) followed by Part B of OWNER_QUEUE item 22.26,
then the features the owner added on 2026-11-05 (night): items 15–19.
Days are days of work, as estimated in each item's plan; a deploy waits
for the owner's go, as always. Robots that wait: docs/batches/LATER.md.

## Done

- Item 22.26 Part A: the RAPID Hand issue, guides batch 2's fixes, the
  Moonshots row (built, hidden until the owner says publish), Try it's
  size and wait, the pre-commit type check, items 14–17 (the robot.yaml
  guide, choosing the files on import, "Last checked", "Report outdated
  info", the weekly link check, sensor tags), "Mentioned in".
- Part B item 16, NVIDIA: the catalogue entries and "Runs on NVIDIA
  Jetson" (21 robots), 12 entries reviewed and published 2026-11-05
  (docs/reviews/2026-11-05.md).
- Earlier: 3D labels, Try it in the browser, the phone and menu fixes,
  Filters kept in view, "hexapod", Favourites, step-by-step guides.

## Left, in order

| # | Feature | Days | Where it stands |
|---|---|---|---|
| 1 | Layouts (item 21, docs/LAYOUTS_PLAN.md): robot page, software and AI model pages, Hugging Face figures, install commands for the first 100, READMEs and model cards under their licence | 6–7 | **Next.** Step 1 started on branch layouts-v2 (the robot page's side column on desktop) |
| 2 | The **robotheca.yaml** validator on the site (the file's new name, the owner's decision of 2026-11-06; robot.yaml stays accepted forever): paste or upload the file, see each error in plain words (the schema and parser exist). **Live before 1 December** (the owner's NLnet application). Recommended with it: the import reading robotheca.yaml and the guide's move to /robotheca-yaml (docs/ROBOTHECA_YAML_PLAN.md a, 1.5) | 1 (2.5 with a) | The public GitHub Action robotheca/validate-robot-yaml and the /robot-yaml guide are live; nothing on the site yet. After Asimov 1, "New on Robotheca" and /press |
| 2b | "Sim-ready" badge (the model loads, holds together, physics checked) and copy-paste commands for LeRobot, MuJoCo and Isaac Lab, with the free command that trains on the user's own Hugging Face account (docs/SIM_REPLAY_PLAN.md b) | 5–6 | The owner's placement of 2026-11-06: right after the validator |
| 2c | The robot scout: GitHub and arXiv once a day, the owner's paste box for links found on X (X itself never read), "Suggest a robot" (signed in), $5 a month AI cap (docs/SCOUT_PLAN.md) | 6.5 | The owner's yes and placement of 2026-11-06 |
| 2d | robotheca.yaml as Robotheca's standard: spec 1.0 (CC BY 4.0), the generator, the cost and Sim-ready in the checker, the automatic self-updating page, badge and visits for creators, 20 adoption pull requests for the owner's approval (docs/ROBOTHECA_YAML_PLAN.md b–e) | 15.5 | Plan for the owner's placement |
| 3 | Moonshots row live: the 5 entries without a description (how and the cost to the owner first) | 0.5 | Built, hidden |
| 4 | Small fixes: "built on arduino" (the framework's name), Try it's "Walking and balancing…" line on wheeled robots | 0.5 | Queued |
| 5 | Item 22.10: numbers band on the home page, photos on collection cards, a search box on Collections, a currency picker | 1 for the proposals, then 3–4 | Queued |
| 6 | The mascot, design B (item 24), after the layouts | 1 | Design chosen |
| 7 | 3D viewer steps 2–3 (branch viewer-joints): joints that move, "Where the guide names it" | 2.5–3 | Prototype built |
| 8 | "My workshop" (docs/ACCOUNTS_PLAN.md b) | 2–3 | Plan written |
| 9 | B9: ready for a traffic spike (a load test on a copy, email limits, scaling) | 2, then fixes | Proposal |
| 10 | B10: the assistant for signed-in users (daily limit, monthly cap) | 0.5 plan, about 2 to build | Proposal |
| 11 | B11: the "Assistive tech" collection and its medical note (its robots join the later list) | 0.5 | Proposal |
| 12 | B12: docs/VISION.md, the "Before you build" card, "Suggest a correction" | 0.5, then 3–4 | Proposal |
| 13 | B13: ideas from robotsguide.com ("Would you build this?", Rankings, a fuller spec sheet with a degrees-of-freedom filter, Related robots, a classroom collection; "I built this" is item 17) | 1 for the proposal, then about 5–6 | Proposal; "Based on" links already exist |
| 14 | B14: the sponsor rule and a media kit (documents, no build) | 1 | Proposal |
| 15 | B15: RoboColosseum (a catalogue entry, "Tested in the real world" links) | 0.5–1 | Research |
| 16 | The rest of the beta checklist (docs/BETA.md): the sign-in email limits counted (what they hold back) and Brevo's quota checked; a restore drill from Scaleway each month, written down; the About page; the lawyer's review of /terms, /privacy and /legal, then their changes | 1, then 1–2 after the lawyer | Email limits live since 2026-10-28; one restore tested 2026-10-16; About live (the operator's name and address are yours to decide); the lawyer waits for your quote (docs/LAWYER_REVIEW.md) |
| 17 | "I built this": a builder's photo and note on the robot page, a builder badge on the profile, and a "Listed on Robotheca" badge creators can put in their README (text only, no logo) | 6–8 | Plan written (docs/ACCOUNTS_PLAN.md d); needs /terms and /privacy changes, so after the lawyer |
| 18 | Publishing without GitHub (docs/UPLOADS_PLAN.md): direct upload, a malware scan of every file (GitHub imports' files too, before the worker reads them), a separate domain for user files (files.robotheca.org or a domain of its own: a few euros a year, your OK) | 16–23 | Plan written; nothing built before the lawyer's answer (your decision of 2026-11-04) |
| 19 | The in-site workspace: open a robot's parts, work on them (notes, status, the 3D view of each part), its wiring | a plan first (1), then about 12–16 | Not planned yet. "My workshop" (item 8) is a smaller first step: what a person owns (tools, budget, parts), not a workspace; the workspace builds on "I'm building this" (docs/ACCOUNTS_PLAN.md c, 3–4 of its days) |

**After the press week** (the owner, 2026-11-09: not before; each with a
short proposal for the owner's OK when its turn comes), in this order:

1. **"I built this"** (item 17): builders' photos, a difficulty rating
   and their notes, moderated by a person, kept separate from the score.
2. **Alternative parts**: a member suggests a replacement part with a
   source; a person checks it, as with "Suggest a correction" (B12).
3. **Variants and remixes**: a `based_on` field in robotheca.yaml (1.1)
   and a "Variants" section on robot pages (SO-100, SO-101, LeKiwi…).
4. **A 3D-print cost estimate** from the STL files and the visitor's own
   filament price, always labelled as an estimate.

Also after the press week (the owner, 2026-11-09): the time a page's
script takes to start on a slowed phone (236 to 308 ms on the home page,
Explore and robot pages; Google's "good" is under 200 ms), as track C's
speed pass suggested (docs/reports/speed-accessibility-2026-11-09.md).

Not planned (the owner, 2026-11-09): a cart across shops, live stock or
shipping (the no-scraping rule), and a public errata tab (builders' notes
go into "I built this").

**The affiliate launch** (the owner, 2026-11-09): one launch, when
AliExpress or the first Awin brands are approved: Prusa's "#" codes, a
preview of what a code changes on /admin/affiliates, the notice checked
on every page, /privacy and /terms read again for the owner's OK, then
each shop's code entered on the owner's go, shop by shop
(docs/affiliates/README.md, "The affiliate launch"). About a day.

**After 1.0** (every item above done; the owner, 2026-11-06): replay a real LeRobot recording beside Try it in the browser, with where simulation and reality differ, SO-101 first (docs/SIM_REPLAY_PLAN.md a; 9–11 days). No training on Robotheca's own GPUs.

About 70–90 days in all if every item is built as proposed (items 1–8:
18–21; Part B, items 9–15: 16–19; items 16–19: 37–51). Items 16–18 wait
for the lawyer's answers at some point; while they wait, the work moves
on to the next item. The owner, 2026-11-05 (night): the robot.yaml
validator right after the layouts, live before 1 December (their NLnet
application).

**Research alongside (not features)**: after the layouts' robot page,
the list of every shop Robotheca links to, for affiliate programmes
(docs/affiliates/SHOPS.md and a spreadsheet; no link changes; no
affiliate link before the lawyer's review and a disclosure on the site).

**Waiting for others, not counted**: the Thingiverse import (5–6 days,
after their API key and terms and the owner's approval of the terms,
docs/THINGIVERSE_PILOT.md). **Not features, done alongside**: the Open
Source Leg creator request, the lawyer list, the reviews left for the
owner. **Done 2026-11-05 (night)**: the survey's "Record the standard
licenses its files state" button and PolyForm Noncommercial as
non-commercial (live, f7a3108); the guide checker's false alarms, style
points never blocking, the creator's "↔" and emphasis on guide pages, a
creator's own terms beside the licenses (built, 4ff42ff, waiting for the
owner's deploy go).
