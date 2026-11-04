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
  (C:\Users\klajd\projets\robotheca) uses `fixes-1030`, kept equal to
  main with `git checkout -B fixes-1030 main`. Removing that worktree is
  a deletion: ask first.

## Live now

- **697dd6e**, deployed 2026-10-31 19:14 UTC (backup
  pre-deploy-20261031-1911): 477 robots, 36 "Ready to build" (2026-10-30),
  Favourites, sign-up protections, step-by-step guides (SO-101's
  published by the owner).
- 2026-11-04: 14 accounts (4 new on 3 Nov), no favourites used, no new
  report; visits in docs/STATUS.md (2026-11-04).

## Built, not live

- **main, pushed, waiting for the owner's go**: 86c8994 (3D: "View the
  robot" only for a whole robot, else "View the parts (N files)"),
  bdca5b7 (the guide check's false alarms), 3065d89 (test). Full check
  passed on 3065d89 (unit 1537, database 165, browser 335); later commits
  are docs only.
- **Local branch `viewer-joints`** (0a582d1, not pushed): the 3D viewer
  prototype; converter version 2, so the 51 URDF previews are rebuilt
  before it goes live (docs/VIEWER_PLAN.md).
- **Server**: 5 guide drafts (2 old SO-101 ones the owner may reject; 3
  of batch 2, blocked, to be written again).
- **Not built**: the visit counter's fix (out of memory after the
  2026-10-28 load test; 26–29 October lost). Stream the logs; alert on
  failure.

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

## Waiting for the owner (asked 2026-10-31, again 2026-11-04)

1. The go for the deploy above (recommended: yes).
2. Topping up the Anthropic credit: guides, AI descriptions and the
   import pre-fill are stopped until then.
3. Moonshots batch 1: leave out Stanford Doggo and Berkeley Humanoid
   Lite, keep LoCO and OpenExo for the owner's licence check (recommended).
4. Open Source Leg: ask them for a licence file? (a website statement is
   not a licence; lawyer line added).
5. The 3D viewer plan, the full viewer for everyone (recommended).
6. Publishing without GitHub: five decisions in docs/UPLOADS_PLAN.md.

Older steps that are the owner's: OWNER_QUEUE.md "Now".

## The next 10 items

1. After the go: deploy main with the visit counter's fix, check live.
2. After the top-up: a tiny API test, then guides batch 2.
3. Creator request 3 to the owner; follow-ups to Hackaday.io, Printables
   and Instructables around 2026-11-13.
4. Moonshots batch 1, on the owner's answer.
5. The 3D viewer steps 2–3 (branch `viewer-joints`), after the OK.
6. "My workshop" (docs/ACCOUNTS_PLAN.md b).
7. Publishing without GitHub: the lawyer first, then an admin-only build.
8. More "Ready to build" robots (docs/ready-to-build/).
9. MicroDuck and the 5 topic guides (OWNER_QUEUE item 5).
10. The visitor sources report and the licence numbers for the press.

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
