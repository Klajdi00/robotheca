# Clearer page layouts: the plan (item 22.21)

The owner's request of 2026-11-04: robot pages organised the way OSHWHub
organises a project, software and AI model pages the way Hugging Face
organises a model page (their structure, never their look), in the
"Assembly manual" design. Prototype first, nothing live without the
owner's go.

## The prototype (local branch layouts-1104, e0cdbaf, never pushed)

Screenshots at 360 px, 390 px and desktop, light theme, sent 2026-11-04
(no page scrolls sideways at 360 px).

- **Robot page (SO-101)**: a section bar that stays at the top (Overview,
  3D, Build guide, Parts (BOM), Files, Licence and credits, and
  Simulation when Try it in the browser works), the section in view
  underlined; on phones one "Jump to" button opens the list. On desktop a
  column beside the sections stays in view: cost, level, licence,
  commercial use, buildability with the Ready to build stamp; Download,
  Fork on GitHub, Favourite; 5 related robots. The build guide comes
  before the parts; a new "Licence and credits" section. Every section
  stays on one page (Google and visitors without JavaScript keep it all).
- **Software and AI model pages (LeRobot, OpenVLA)**: a header with kind,
  name, maker and source, the tags as one plain line, the summary, every
  label as a ruled notice, the note, Open on GitHub and Favourite; Facts
  and Licenses on the side (under the header on phones); sections
  A Overview, B Files and versions, C Works with, D Use it.
- Real data only. Not stored yet, so shown as a designed empty state:
  Hugging Face parameters, downloads and likes; GPU memory as a figure;
  ROS 2 distributions; the README or model card itself; the install
  command. GitHub stars come from the stored check, with their day.

## Effort to finish (after the owner's go on the structure)

| Step | What | Effort |
|---|---|---|
| 1 | Robot page: the bar, the side column, the new sections, both themes, browser tests updated (the "On this page" tests, the header's key facts) | 1 day |
| 2 | Software and AI model pages: the layout as prototyped, both themes, browser tests ("Robots that can run it" becomes "Works with") | 1 day |
| 3 | Hugging Face figures (parameters, downloads, likes): its API terms and robots.txt read first, a cached job within its limits | 1 day |
| 4 | Install commands and loading snippets: copied word for word from each creator's docs with the page they come from, checked by a person, the most-viewed entries first | 2 days for the first 100 |
| 5 | README or model card in Overview, credited, under its licence (as robot READMEs are), only when the licence allows | 1–2 days |

Steps 1 and 2 can go out together; 3 to 5 follow, one go each.

## Step 3, the Hugging Face figures: what was read first (2026-11-06)

- huggingface.co/robots.txt (read on its own, as RobothecaBot): "User-
  agent: * Allow: /", no rule against bots or AI crawlers.
- Its terms of service (huggingface.co/terms-of-service): nothing against
  reading public pages or the API; content stays under its own licence
  ("Neither party is permitted to remove reference to any such license").
- Its rate limits (huggingface.co/docs/hub/rate-limits): counted per
  5-minute window, per bucket (Hub API, resolvers, pages); a 429 answer
  when one is passed; RateLimit and RateLimit-Policy headers say what is
  left. The tier figures are in a table the page builds with scripts, not
  read here.
- So the job: once a day, one Hub API call per AI model entry with a
  Hugging Face source (its public figures: downloads, likes, and the
  parameter count when the card states it), a few seconds apart, as
  RobothecaBot, stopping at the first 429 and honouring the headers; the
  figures stored with their day and shown with it, never estimated.

### Step 3 built (2026-11-06, layouts-v3), switched off

- One test request (lerobot/smolvla_base) confirmed the answer: downloads
  (the last 30 days), likes, gated, and safetensors.total, the parameter
  count Hugging Face makes from the weight files; header `RateLimit:
  "api";r=499;t=159` and `RateLimit-Policy: "fixed window";"api";q=500;
  w=300`. The fields asked for are the ones huggingface_hub's model_info
  sends (`expand`, huggingface_hub v2.4.0).
- Software.hubFigures and hubReadAt (migration
  20261106120000_software_hub_figures); src/lib/software/hub.ts (reading
  the address and the answer, no database) and hub-job.ts (the run: at
  most 60 published AI models a run, read again after 20 hours, 3 seconds
  apart, stops at a 429, at any Hugging Face error and when fewer than 50
  requests are left in the window); the worker runs it every hour beside
  the job loop, like the link check, only with HUB_FIGURES=on and never in
  test mode; `npm run software:hub -- [--list] [N]` by hand.
- The page's Facts: Parameters (in words, with Hugging Face's exact
  count), Downloads on Hugging Face (in the 30 days before the day read),
  Likes, and "Gated on Hugging Face" when access needs accepting terms;
  "Not read yet" until then.
- **Before HUB_FIGURES=on** (the owner's decision): /bot says RobothecaBot
  reads GitHub only and "Before reading one, we ask that platform". So
  first, Hugging Face is asked (a short message, shown to the owner
  first) and /bot gets a line, in English and Chinese: "Hugging Face:
  once a day, the public figures of the AI models listed on Robotheca
  (downloads, likes, parameter count), through its official API, within
  its limits, a few seconds apart."

## Step 4, how it is built (2026-11-06)

- Stored on the entry: Software.useIt, a list of blocks { label (the
  creator's own heading, "From PyPI"), code, source { repo, path, commit,
  lines } }, with who checked it and when.
- The guard: a block is saved only if its code is in that file at that
  commit, word for word (only spaces at line ends and blank lines may
  differ), read through the GitHub reader; otherwise it is refused with
  the reason. So a command can never be composed (the lesson of
  2026-11-06).
- Filled by a script from each creator's install page (the most-viewed
  entries first, LeRobot's v0.7.0 installation guide the first), every
  block read by a person before it is saved (docs/REVIEW_RULES.md); an
  admin form edits or removes a block, through the same guard.
- The page: "Use it" shows each block with its label, a copy button and
  "From <path> at <commit>, lines a–b" linked; an entry without blocks
  keeps today's empty state.

### Step 4 built so far (2026-11-06, layouts-v3)

- Part 1 (1e9c054, d43aecb): Software.useIt, the guard, the page's "Use
  it", /admin/software/<slug>/use-it; unit, database and browser tests.
- Part 2 (23f3b4b, then batch 2): batch 1 (docs/use-it/batch-1.json): the first 25 of
  the order, 20 blocks for 9 entries, LeRobot's six from v0.7.0; the
  guard takes inline code too; batch 2, entries 26–100: 90 blocks for 43
  entries. The first 100 entries are done: 110 blocks for 52; all are
  applied after the layouts deploy (`npm run software:use-it`).
- The owner's approval (d2bd080; the owner's decision 6, 2026-11-04):
  every batch block waits as pending until the owner approves it on
  /admin/use-it, 20 at a time ("Approve these 20" too); an admin's own
  block on the entry's admin page is approved at once; the page shows
  approved blocks only.

## Step 5 built (2026-11-06, a8e2a84): the creator's README

The owner's decision of 2026-11-04 (OWNER_QUEUE item 6 of that night):
the README only under a licence that allows copying and commercial use,
credited (licence, creator, original, commit), a link otherwise, the
summary first. Software.readme, kept by the weekly check while
readmeAllowed(codeLicense); the page's Overview shows it closed until
opened, its pictures and links on GitHub at that commit. After the
deploy, each entry's README appears with its next weekly check (or at
once with `npm run software:check -- --due 1000`). Model cards on Hugging
Face wait for Hugging Face's answer.

## Step 4, install commands: LeRobot from v0.7.0 (the owner, 2026-11-06)

LeRobot v0.7.0 came out on 5 November (tag v0.7.0, commit 410c095). Its
commands come from docs/source/installation.mdx at that commit, word for
word, with the page linked:
- Python 3.12 (`conda create -y -n lerobot python=3.12`, or `uv python
  install 3.12` and `uv venv --python 3.12`); the guide says Python
  >=3.12.
- From source: `git clone https://github.com/huggingface/lerobot.git`,
  `cd lerobot`, `pip install -e ".[core_scripts]"` (robot workflows);
  `.[training]` and `.[all]` as the guide lists them.
- From PyPI: `pip install lerobot`, with the extras of the guide's table
  (`'lerobot[core_scripts]'`, `'lerobot[training]'`, `'lerobot[feetech]'`).
- Remote inference: the `remote` extra on both computers
  (docs/source/remote_inference.mdx: `uv sync --locked --extra remote
  --extra core_scripts --extra feetech`). The async extra is removed in
  v0.7.0: no page offers it.
Checked on 2026-11-06: no stored text on the live site (software and robot
summaries, How to run it, guides, notes) contains "lerobot[async]"; one
software draft (griffin-alpha-s, not public) says its policies work with
"the async inference server", to fix at its review. The SO-101, Koch and
LeKiwi guides' LeRobot commands come from docs at 3f797de, and those three
docs are the same at v0.7.0.

## Step 1, the robot page: built (2026-11-06, local branch layouts-v3)

Carried by hand onto the robot page of 8cd8a41 (today's live code plus
the deploy waiting for the owner), keeping every feature added since the
prototype: the Thingiverse rule (no GitHub link, no 3D viewer, no
Simulation section for a Thingiverse design), sensors and "Runs on",
"Includes" and "Based on", "Last checked", "Report outdated info", the
licence notes (with their own ids where they show twice).
- The section bar stays in view: Overview, 3D, Build guide, Parts (BOM),
  Files, Licence and credits, Simulation when Try it works; "Jump to" on
  phones.
- The build guide comes before the parts; new "Licence and credits" and
  "Simulation" sections.
- Key facts in the side column only on desktop (the owner's decision 2):
  under the header on phones. One change from the prototype: the side
  column shows the buttons first, then the facts (on LeKiwi, with its long
  cost note, the column is taller than the screen and Download was cut
  off below the facts).
- Checks: the type check; the robot page's browser tests (pages, the
  Thingiverse rule, sensors, outdated info, the assistant, listings) on
  desktop and phone, 116 passed after two tests were updated to the new
  page (the assistant's button, the visible "Sensors" fact); screenshots
  of SO-101 and LeKiwi at 390 px and 1440 px, no sideways scroll. The full
  check runs with step 2, before the owner's go.

## Decisions for the owner

1. The structure itself: robot page as prototyped (recommended: yes).
2. On desktop, the key facts both in the header and in the side column,
   or in the side column only (recommended: side column only, the header
   keeps the photo, name and summary).
3. README or model card text in Overview: docs/SOFTWARE_PLAN.md says
   "linked, never copied"; showing it means copying it under its licence
   (recommended: yes, only under licences that allow it, as for robots).
4. Install commands: copied from the creator's docs and checked by a
   person (recommended: yes, top 100 first).
