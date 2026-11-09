# Handoff for a new session (2026-11-04)

Read this, then docs/OWNER_QUEUE.md ("Now" at the top). Details live in
the files named here.

## Robotheca in 3 lines

An open-source robot library (robotheca.org): each robot's files, parts
with prices, licences, 3D view and build guide, imported from GitHub. One
promise: if a robot is on Robotheca, you can rebuild it. One owner
(Klajdi, not a developer, they/them); currently non-commercial, no revenue.

## Rules and how to work

- Standing rules: **CLAUDE.md** and **.claude/rules/lessons.md** (read
  both; not repeated here). Reports: plain and short, decisions with a
  recommendation, always ending with the next 3 queue items.
- Deploys: one go per batch, backup first, the full check passed on
  GitHub Actions for that commit (since 2026-11-06; `npm run check:all`
  here only when the free minutes are used up, and the owner is told;
  docs/CI_ON_GITHUB.md), screenshots at 390 px and desktop before a UI deploy; steps in
  the `/deploy` skill and deploy/README.md (server 5.75.255.4, user
  `robotheca`, /srv/robotheca; ssh and scp from PowerShell only, scripts
  with LF endings).
- Push as Klajdi00: `gh auth switch --user Klajdi00`, `git -c
  credential.helper= -c "credential.helper=!gh auth git-credential" push
  origin main`, then `gh auth switch --user Nexoryx-business`.
- Git: `main` is checked out in an old worktree of the previous session
  (its scratchpad's main-wt), so the main checkout
  (C:\Users\klajd\projets\robotheca) uses a branch of its own (since
  2026-11-04 `page-fixes-1104`: main plus the software batches 1c56e13,
  not pushed until their full check); main moves with `git -C <main-wt>
  merge --ff-only <branch>`. Removing that worktree is
  a deletion: ask first.

## Live now

- **d51241e, the layouts**, deployed 2026-11-06 17:54:50 UTC on the
  owner's go (GitHub's full check run 42261149875 passed; backups
  pre-layouts-20261106-1748, pre-deploy-20261106-1749 and, before the
  data, pre-data-layouts-20261106-1755): robot, software and AI model
  pages in the new layout with the owner's six fixes, WebSite data and
  og:site_name. Then 109 "Use it" blocks saved (20 + 89, none refused;
  Betaflight's left out, docs/use-it/README.md) and the one-time check of
  the 1,073 GitHub software entries started in the worker (log
  /tmp/check-all.log in the worker container). Rollback: `sh rollback.sh`
  on the server. main = d51241e + docs (merge 62c8888).
- Built, not live: the theme following the device (branch theme-device,
  6bfaa8c, its browser tests passed here), out with the next deploy.
- **df0ae31**, deployed 2026-11-05 10:35 UTC (backups
  pre-1105-20261105-1002 and pre-deploy-20261105-1029): item 15 (the
  card's file choices, a second reading, a preview before publishing),
  "Last checked on GitHub" on robot pages, the guides' "Tip:" labels.
  **MABEL at /robots/open-mabel**; /robots/mabel-2 redirects for good
  (src/lib/robots/slug-moves.ts, next.config.ts; `npm run
  robots:slug-move`). MABEL's page: "Includes: OpenArm, ORCA Hand", each
  license from its own repository, and "Based on" links
  (src/lib/robots/based-on.ts).
- Before it, **11df7c1**, deployed 2026-11-05 04:38 UTC (backup
  pre-deploy-20261105-0438): the robot.yaml guide (/robot-yaml), About
  with "Mentioned in", the xacro note on the import page, the guides'
  figure captions, the description queue fix, the Moonshots row and
  /collections/moonshots **hidden until the owner says publish**
  (MOONSHOTS_PUBLISHED in src/lib/moonshots.ts; MOONSHOTS_PREVIEW=1 for a
  local preview), Try it's size and wait before loading, six robots'
  licences frozen (src/lib/import/frozen-licenses.ts,
  docs/LICENSE_FREEZE.md). **MABEL** at /robots/mabel-2 (robotmabel/
  open_mabel at 2f9229f; /robots/mabel is raspibotics/MABEL, another
  robot): 86 "Ready to build", $8,056.03, Try it works (about 67 MB).
  Corrections by repository: src/lib/robots/cost-corrections.ts,
  photo-licenses.ts, src/lib/score/tree-corrections.ts,
  src/lib/import/bom-files.ts.
- Before it, **6e2c87a**, deployed 2026-11-04 19:39 UTC (backup
  pre-deploy-20261104-1939): Try it in the browser with "Physics adjusted
  to run in the browser" (held back: CamBot, K2, by repository in
  src/lib/simulate/held.ts), meshes over 200,000 triangles simplified in
  memory, "Non-commercial" when the code licence forbids it
  (src/lib/software/license-readings.ts), the weekly check never replacing
  a reviewed licence ("Licence changed: check again" on /admin/software,
  alert in watch.sh), the code tip for every framework, /admin/featured's
  address field. Local only, never pushed: branches layouts-1104 (item 21
  prototype), moonshots-1105 (the Moonshots row prototype), in the
  scratchpad worktree mujoco-wt (a copy of .env inside, ignored by git;
  removing the worktree is a deletion: ask).
- Before it, **1d4e7a8**, deployed 2026-11-04 16:47 UTC (backup
  pre-deploy-20261104-1647): the software batches as 25 drafts (the
  owner's 10 reviews saved, none published), LeKiwi's page fixes (shop
  names from links, the creator's total first, Robotheca's summaries),
  the filament note on 82 robots, the code tip for LeRobot robots.
  Not deployed: 3f18f63 (the tip for ROS and Arduino robots; then score
  the 19 robots of docs/STATUS.md 2026-11-04 evening).
- Before it, **772f5c5** (2026-11-04 11:39 UTC, backup
  pre-deploy-20261104-1134): 479 robots, 36 "Ready to build", Favourites,
  sign-up protections, step-by-step guides (SO-101's published by the
  owner), "View the robot" only for a whole robot, "Try it in the
  browser" only for robots the worker loaded in MuJoCo (`npm run
  robots:simulate -- --report`), the visit count streamed with its alert,
  the phone and menu fixes, READMEs' centring kept, "hexapod" as a type
  (21 robots), Berkeley and Doggo's card fixes.
- Server disk 35% (48 GB free): update.sh now removes untagged images
  after each good deploy (the owner's yes). The credit alert is on: watch.sh emails
  when under $5 of Anthropic credit is left by the site's own count
  (anthropic-credit.conf on the server, set by hand after each top-up).
- 2026-11-04: 14 accounts (4 new on 3 Nov), no favourites used, no new
  report; visits in docs/STATUS.md (2026-11-04). Weekly Robotics #383
  (2 Nov) featured Robotheca: nothing on the site before the owner's OK.

## Built, not live

- **Local branch `viewer-joints`** (0a582d1, not pushed): the 3D viewer
  prototype; converter version 2, so the 51 URDF previews are rebuilt
  before it goes live (docs/VIEWER_PLAN.md). Plan OK'd 2026-11-04.
- **Server**: 5 guide drafts (2 old SO-101 ones the owner may reject; 3
  of batch 2, blocked, to be written again).

## The owner's decisions

Every decision, with its date, is recorded in docs/OWNER_QUEUE.md (each
item says what was decided and when) and in docs/STATUS.md's dated log.
Those that shape daily work: 2026-10-14 routine work without waiting;
2026-10-15 GitHub Actions $0, the local check is the CI; 2026-10-16 a
person decides every report; 2026-10-22 the lead may delete its own /tmp
files only; 2026-10-23 "currently non-commercial, with no revenue";
2026-10-29 100 "Ready to build" by the end of 2026, quality first, the
top priority; 2026-10-30 "Ready to build" needs a real photo or video of
the built robot, creator requests at most 5 a day (active in the last 12
months, never archived, a personal sentence, each after the owner's OK);
2026-10-31 guides only from open licences, every number exact, every step
linked, the creator's wording and strength, no added counts, tables stay
tables, the second check's list is what the owner approves, share-alike
keeps its licence; letters signed "Klajdi, Robotheca
(contact@robotheca.org)"; batch 2 OK (budget may go to $20, say so);
small changes go out together, one go per batch.

## The owner's message of 2026-11-04

Eleven items, all in OWNER_QUEUE.md item 22, with the order of work in
"Now". The six questions of 2026-10-31 are answered there. Waiting for the
owner: the Anthropic top-up (22.3), the licence checks of LoCO and
OpenExo on /admin/survey (22.4), the Weekly Robotics author's answer
(22.11). The owner's screenshots for 22.9 and 22.10 are in
C:\Users\klajd\robotheca-screens: look at each before 22.9, never copy
them into the repository (private chats, the owner's account name).

Older steps that are the owner's: OWNER_QUEUE.md "Now".

## Now (8 November)

**4c54629 is live** (2026-11-08 ~12:56 UTC, backup
pre-1108b-20261108-1254: the /privacy line and the MABEL reel; a8d79a4
earlier that day) and Asimov 1 was re-read on the server (43aa368).
CLAUDE.md and lessons.md were slimmed on the owner's yes (old lessons in
docs/LESSONS_HISTORY.md, local setup in docs/LOCAL_ENV.md). The daily
report runs from a session-only schedule on this computer (~18:47 Paris;
renew it before 15 November). The
**parallel tracks** are approved (docs/PARALLEL_TRACKS.md, briefs in
docs/tracks/): three cloud sessions on track/a-standard,
track/b-sim-scout, track/c-site; this computer reviews, runs GitHub's
full check when a track's status says "Ready for the check", merges and
deploys on the owner's go, and sends one daily report (decisions first).

## Earlier (6 November, 20:35 UTC)

The layouts are live (d51241e). The next deploy is branch **next-1106**
(main checkout; OWNER_QUEUE 22.47): theme, Asimov 1, What's new, /press;
GitHub's check run 42288627833; deploy only on the owner's go, the exact
commit that passed. After that deploy, on the server: `docker compose
exec worker npm run robots:reread -- asimov-1 --ref
43aa368adebcce099c3d80d33b37df68b6d48bf1` (dry run first, then
`--publish`). Then the robotheca.yaml validator with part a
(docs/ROBOTHECA_YAML_PLAN.md), live before 1 December.

## Earlier (6 November, 17:25 UTC)

The owner's message of the evening (OWNER_QUEUE 22.44): a search
engine check (done, read-only; WebSite data and og:site_name added on
layouts-v3, d51241e), six layout fixes before the deploy (done on
layouts-v3: d083229 and d51241e; screenshots in the session's
scratchpad layouts-shots-2/out), then the deploy on the owner's go, then
Asimov 1, then items 4a and 4b (built after the deploy, shown locally
first), 4c as a plan, then the robot.yaml validator. GitHub's full check
on d51241e: run 42261149875. Deploy exactly the commit whose run passed.
Betaflight's command stays out (the owner, 2026-11-06). Rollback is
`sh rollback.sh` on the server (update.sh keeps the previous image and
code).

## Earlier (6 November, 14:20 UTC)

The layouts branch layouts-v3 is pushed to the private repository.
GitHub's full check on 234d7f4 (run 42231364867) failed 2 browser tests
(try.spec: two "Try it in the browser" links on the layouts' robot page);
the test was fixed in 89f919f, and its run 42233480101 passed (unit 1,692,
database 194, browser 386; 17 skipped). The deploy then needs: the 4 migrations (hub
figures, useIt, readme; affiliates is live already), `npm run
software:use-it -- docs/use-it/batch-1.json --apply` and batch-2 on the
server (106 commands and 3 links shown, Betaflight's left for the owner),
and `npm run software:check -- --due 1000` once (the owner's yes, about
3,600 GitHub reads) for the READMEs. HUB_FIGURES stays unset. This
computer's own database already has those migrations and the batches
(for the screenshots).

## Earlier (6 November, 14:00 UTC)

Live: 3e80250 (13:27 UTC; backup pre-1106e-20261106-1325): the band fix
(the navigation bar never runs on Back; the page never dimmed). The
layouts branch layouts-v3 (scratchpad layouts-wt, 6fe9137) has all five
steps: robot page, software pages, Hugging Face figures (off), "Use it"
(the owner's approval queue /admin/use-it; batches 1–2 reviewed under the
owner's rules: 101 approved, 9 left for the owner, docs/use-it/README.md)
and the creator's README (step 5). Next: get it ready to deploy (merge
main in, push the branch, GitHub's full check on it, screenshots at
390 px and desktop), then the owner's go; after the deploy, `npm run
software:use-it` on both batches and a software check for the READMEs.
Hugging Face: the owner wrote to them on 6 November; **no answer by 20
November: tell the owner**.

## Earlier (6 November, 12:40 UTC)

Live: 273e795 (12:25 UTC; backup pre-1106d-20261106-1223). Waiting for
others: the message to Hugging Face (docs/outreach/requests/
2026-11-06-hugging-face-api.md), sent by the owner; the figures stay off
until the answer; **with no answer two weeks after it is sent (20
November if sent on the 6th), tell the owner**. Simulation: item 2b of
docs/BUILD_PLAN.md after the validator; the replay after 1.0. Layouts
step 4 in progress on layouts-v3 (docs/use-it/: batch 1 done, entries
26–100 next).

## Earlier (6 November, 12:00 UTC)

Live: f5243f5 (11:20 UTC; backup pre-1106c-20261106-1118), then the data
of OWNER_QUEUE 22.39 (the three guides published; LeRobot v0.7.0's note,
check and links; PingTi's line). main is at 273e795 (the phone header's
avatar fix and docs), not live; the full check now runs on GitHub before
each deploy (docs/CI_ON_GITHUB.md). Layouts: layouts-v3 (worktree in the
session's scratchpad layouts-wt) has steps 1–3, main merged in (383a885);
step 3, the Hugging Face figures, is switched off (HUB_FIGURES) until the
owner decides about /bot's promise. Its browser tests run from the main
checkout with the branch's commit checked out (Turbopack does not follow
the worktree's node_modules junction), then `git checkout
page-fixes-1104` and `npx prisma generate`. Next: layouts step 4 (install
commands, LeRobot v0.7.0's first; docs/LAYOUTS_PLAN.md).

## Earlier (6 November, 06:10 UTC)

Live: 1479b5b (05:35 UTC). Built, waiting for the owner's deploy go:
7e4ed07, Robotheca as a professional site (docs/OWNER_QUEUE.md 22.37;
migration 20261106060000_affiliates_and_clicks; every shop code empty, so
nothing changes on links until the owner sets one on /admin/affiliates).
Layouts steps 1–2 on the local branch layouts-v3 (worktree in the
session's scratchpad layouts-wt); next: layouts step 3 (the Hugging Face
figures: its API terms and robots.txt first). The layouts branch is behind
7e4ed07 and must take its robot page changes (the parts list's lines).

## Earlier (5 November, 22:20 UTC)

Live: f7a3108 (21:55 UTC): the survey's standard-licence button and
PolyForm Noncommercial as non-commercial; the 9 survey imports, Primo and
23 + 3 software entries published (docs/reviews/2026-11-05.md; review
rules in docs/REVIEW_RULES.md). Built, waiting for the owner's deploy go:
4ff42ff (the guide checker fix, guide text, Aero Hand's note, "Either
license, your choice"); after it, in the session's scratchpad reviews/:
guides-fix7.ts (all drafts counted again, the JPL rover's and DigiArm's
fixes, publish at 0) and aero.ts. The layouts: worktree layouts-v3 (the
session's scratchpad layouts-wt), the prototype replayed onto f7a3108,
the robot page's conflicts being carried over by hand.
**The build plan is docs/BUILD_PLAN.md**: every report says where we are
in it; next is item 1, the layouts (branch layouts-v2). New robots wait:
docs/batches/LATER.md. Thingiverse: nothing until their key and terms.

## Earlier the same day (13:55; the owner's answers of 13:36)

Live: f8d5d15 (deployed 12:50 UTC; deploys.log has a mistyped id and a
correction line): the link check with Crawl-delay and the second batch of
sites. On main, not live: 6f245fa (the "NVIDIA Jetson" compute tag and
the "Runs on NVIDIA Jetson" collection; "Source available" for Isaac ROS's
core licence; ROBOTIS EN checked, Shopee never; the GR00T issue draft,
docs/outreach/nvidia-gr00t-licence-issue.md, not posted). The owner is on
a call 14:30-15:00: nothing heavy on the computer before 15:00.

After 15:00 (all approved by the owner at 13:36):
1. NVIDIA catalogue (docs/NVIDIA_STACK.md), each licence exactly as
   written: Isaac Lab, Cosmos 3 and GR00T Whole-Body Control drafts
   finished; Isaac ROS added with its core under
   LicenseRef-NVIDIA-Isaac-ROS-Software-License ("Source available"); the
   non-commercial GR00T models (N1.5, N1.6) and the Cosmos 2.x models as
   entries; links to the robots that use them; GR00T N1.7's note (its card
   says the Open Model License, its weights' LICENSE file non-commercial;
   Robotheca shows the stricter).
2. Full check, backup, deploy (6f245fa and 1), then on the server `npm run
   robots:sensors -- --apply` (the 4 Jetson robots shown, 21 to check).
3. Read the link check's first run (/admin/links) and send the owner the
   list before "may be broken" shows anywhere.
Then OWNER_QUEUE 22.26.8, then Part B.

## The next 10 items (the owner's order of 2026-11-04, night; items 2–3 done)

1. 22.21 layouts (OWNER_QUEUE 22.25.6, docs/LAYOUTS_PLAN.md): a new
   branch from main, from the prototype layouts-1104; key facts in the
   side column only; the creator's README on software pages only under a
   licence that allows copying and commercial use; then install commands
   (top 100, the owner's approve/reject on /admin, 20 at a time). About 2
   days, then 4–5 for the data. Nothing live without the owner's go.
2. The owner's review of guides batch 2 (docs/guides/batch-2-review-
   2026-11-04.md: 7 ready, 3 need a fix of named sections, which waits for
   the owner's word; no API spend).
3. The Moonshots row for real (1–2 days) once the owner OKs the preview;
   nothing from the batches published before.
4. 22.5: the Open Source Leg creator request (text to the owner first).
5. 22.7: the lawyer list in docs/LAWYER_REVIEW.md, sent to the owner.
6. 22.10: the four proposals with screenshots.
7. The mascot, option B, after item 21 is live (item 24).
8. The 3D viewer steps 2–3 (branch `viewer-joints`).
9. "My workshop" (docs/ACCOUNTS_PLAN.md b).
10. Small fix for the next batch: the score's software line says "built
    on arduino" (the framework's id, not its name).

## Where things are in docs/

- What Robotheca is for, and its three numbers each month:
  docs/VISION.md.
- Queue and decisions: OWNER_QUEUE.md; history: STATUS.md; scope:
  BRIEF.md, PLAN.md, ARCHITECTURE.md, DESIGN.md.
- Plans: VIEWER_PLAN.md, UPLOADS_PLAN.md (facts: uploads/),
  ACCOUNTS_PLAN.md, GUIDES_PLAN.md (specs: guides/), REDESIGN_PLAN.md,
  SEARCH_CONSOLE_PLAN.md, SIGNUP_SPAM.md, RELIABILITY_PLAN.md,
  SOFTWARE_PLAN.md, CATALOGUE_PLAN.md, IMPORT_PLAN.md.
- Reports: batches/*-report.md, ready-to-build/, load-tests/, photos/,
  missions/.
- Research: affiliates/, wow/, surveys/, uploads/.
- Outreach: outreach/ (creator-request.md, requests/, replies/, letters).
- Legal: LAWYER_REVIEW.md, LEGAL_MINIMUM.md, DPA.md, THIRD_PARTY.md.
  Admin: ADMIN.md (reports), SECURITY.md; server: deploy/README.md.
