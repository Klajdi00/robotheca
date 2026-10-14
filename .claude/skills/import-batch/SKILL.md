---
name: import-batch
description: Import a batch of up to 100 open robots into Robotheca with every quality and license check, then write the batch report (published, sent to review, rejected and why, cost, a random 10% sample for the owner). Use when the owner asks for a batch, or when a /loop or a proposed batch (docs/batches/) says to run one.
argument-hint: <batch id, e.g. 2026-10-20-a> [candidates file]
---

# Import a batch of robots

The promise: if a robot is on Robotheca, you can rebuild it. Quality first:
a batch with 60 good robots beats one with 100 doubtful ones. Batches of 100 at
most, one at a time. Files: `docs/batches/<id>.json` (candidates),
`docs/batches/<id>-report.md` (the report).

## 0. Before
- The worker runs (`npm run dev`, or `npm run worker`); check port 3199.
- Budget: `npm run robots:describe -- --report` shows the batch spend against
  `BATCH_BUDGET_USD`, a cap on **all** batch spend so far (not per batch), and
  `ROBOTHECA_BATCH_PER_DAY` (200 a day). If the batch would pass the cap, ask the
  owner before raising it: that is spending money. Measured so far: describing a
  robot about $0.0025 (Haiku); a Sonnet translation model costs about 20 times
  more than Haiku.
- GitHub: about 5 API calls per robot (5,000 an hour with the token). A 403 or
  429 fails the import with `rate_limited`: wait, then "Read again".

## 1. Candidates (quality filter)
For each repository:
- **Source allowed** (CLAUDE.md "Sources"): GitHub through the API. Gitee,
  AtomGit, OSHWHub and permission-only sites are never fetched.
- **Not already known**: no robot or `Candidate` with the same repository
  (compare owner/repo without case).
- **A real robot you can build**: hardware files (CAD, STL/STEP, URDF, PCB,
  BOM, assembly guide). Software only, a simulation, a course: not a robot.
  Boards and modules go to `docs/surveys/parts-and-modules.md` ("Parts and
  modules"), not into the batch.
- **Licenses**: `/check-licenses` (`npm run licenses:check -- <repo>`). Clear
  licenses first. No license file: only when the robot is notable (widely
  built, well known), and it will show "Well documented, no license".
  Non-commercial: allowed, labelled; never kits.
- Write `docs/batches/<id>.json` in the survey format: `name`, `url`
  (`https://github.com/<owner>/<repo>` exactly), `platform: "github"`,
  `category`, `license` (as read), `stars` (a signal only), `status`
  (`finished` | `wip` | `unclear`), `summary`, `notes` (why it is in, doubts).
  Without `platform: "github"` an entry is silently left out.

## 2. Load and import
1. `npm run survey:load -- docs/batches/<id>.json`: the candidates (status NEW).
2. Queue them: /admin/survey "Import selected" (at most 200 per submit), as
   Robotheca. Each becomes an ImportJob; the worker reads the repository in
   the sandbox, reads the licenses from the files, builds the card from
   robot.yaml or the README (AI, numbers checked against the README), and
   ranks the photos.
3. Results: card complete and no blocker = SUBMITTED ("Waiting for you");
   incomplete card or unclear license = ANALYSED ("Needs attention"); errors =
   FAILED (`not_found`, `tree_too_large`, `rate_limited`, `worker_timeout`…).
4. Publish what passes **every** check (below); everything else stays for
   the owner's review list. Today a person clicks Publish on /admin/survey;
   automatic publishing for Robotheca's own imports is part of the Part 3
   plan and is used only once built and approved.
5. After publishing, the worker describes each robot (notes, translations of
   zh/ja/ko guides when licensed) and scores it; STEP previews come later.

## 3. The checks a robot must pass to be published
- Both licenses read from files at the pinned commit; no `license_unclear`
  blocker; folder licenses only as notes.
- A real robot (above); the category fits (arm, rover, humanoid, quadruped,
  drone, self_driving_scale, home, other).
- The card: name, summary, category, difficulty; no number that the README
  does not state.
- The photo is a real photo of the assembled robot, or a clean render of the
  whole robot, never a logo, diagram, lone board, screenshot or single part;
  shown only when commercial use is YES.
- No duplicate of a robot already published (a fork of a published robot
  goes to review).
- Anything else doubtful (a custom license, conflicting license statements,
  an archived repository, a work in progress, a project that may not be its
  maker's): the review list, with the reason.

## 4. After the batch
- `npm run robots:origin` (origin is not set at import; never guessed for
  individuals), then `npm run robots:describe -- --missing` (descriptions
  stopped by a limit are not retried by themselves).
- `npm run robots:score -- --report`, `npm run robots:photos`,
  `npm run robots:ai`, `npm run robots:order-links`: read each for surprises.
- Look by eye at the photos of a sample (lessons.md), and at every robot the
  photo report flags.

## 5. The report: `docs/batches/<id>-report.md`
- Counts: candidates, published, sent to review, rejected, failed.
- Published: slug, licenses, score label, photo shown or withheld.
- Review list: slug or repository, the reason, what would unblock it.
- Rejected: repository and why (not a robot, module, no license and not
  notable, duplicate, unavailable…).
- Cost: the ledger's batch spend before and after (`--report`), GitHub calls.
- **The owner's sample**: a random 10% of the published robots (at least 5),
  drawn with a stated seed, with links, for the owner to check.
- What went wrong, and lessons added to `.claude/rules/lessons.md`.
Then update `docs/STATUS.md`, commit, and give the owner the short version.

## Stop and ask the owner when
- the batch would pass the AI budget, or GitHub's limit keeps failing;
- more than 20% of a batch fails or goes to review (the filter is wrong);
- a source's terms are unclear, or a project's maker asks to be left out.
