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
- Deploys: one go per batch, backup first, `npm run check:all` (about
  4 GB free) with its EXIT line read on its own before every push and
  deploy, screenshots at 390 px and desktop before a UI deploy; steps in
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

- **1d4e7a8**, deployed 2026-11-04 16:47 UTC (backup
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

## The next 10 items (the owner's order of 2026-11-04)

1. The software batches (1c56e13, local branch page-fixes-1104): full
   check, the owner's go, deploy, `npm run software:seed`; the owner's
   answers on the 10 waiting entries (OWNER_QUEUE 22.20). LeKiwi featured
   (the owner's save; then check the home page on phone and desktop).
2. The MuJoCo follow-ups (text STL meshes; tolerance settings only with
   "physics adjusted to run in the browser" on the page, each robot
   checked by eye), then 22.21 (page layouts: plan and prototype).
3. 22.3: guides batch 2 (7 new, 3 again, $20 cap) and its total cost.
4. 22.5: the Open Source Leg creator request (text to the owner first).
5. 22.7: the lawyer list in docs/LAWYER_REVIEW.md, upload questions
   first, sent to the owner.
6. 22.10: the four proposals with screenshots (numbers band, collection
   photos, collections search, currency picker).
7. The 3D viewer steps 2–3 (branch `viewer-joints`, with 22.6's perk and
   KiCad research added to docs/VIEWER_PLAN.md).
8. "My workshop" (docs/ACCOUNTS_PLAN.md b).
9. Alongside: Moonshots batch 1 (22.4); follow-ups to Hackaday.io,
   Printables and Instructables around 2026-11-13.
10. Then the older queue: MicroDuck and the topic guides, the visitor
    sources report, the licence numbers for the press.

## Where things are in docs/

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
