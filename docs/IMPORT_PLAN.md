# 1,000 entries: the plan (a proposal, 2026-10-14)

**Status: approved by the owner on 2026-10-15 (the plan and batch 1;
items 1–4 of §3 built the same day). Batch 1 runs on the server after
the deployment (§4b).** The owner's goal (2026-10-14): about 1,000 entries, robots and
software, quality first: "if it's here, you can rebuild it". The beta is
not blocked: it opens with the robots already published, and batches
continue after it.

Today: 196 published robots, 39 software drafts (Phase 10 step 1).
Aim: about 700 robots and 300 software entries. At the yield expected from
the filter (60–80% of candidates pass), that is about six batches of 100
robot candidates, and software in batches once the catalogue's pipeline
exists (Phase 10 steps 2–8).

## 1. Sources, checked first (2026-10-14)

Each source's terms and robots.txt were read on 2026-10-14
(the notes: scratchpad `p3/sources-terms.md`; the decisive sentences are
quoted there).

| Source | Use | Conditions |
|---|---|---|
| GitHub | robots and software, through the API only | a read-only token, one request at a time, conditional requests, `retry-after` respected; the HTML search pages and raw files are closed to crawlers by robots.txt. Search: 30 requests a minute, 1,000 results per query (split by stars or dates). Facts and links only; each repository's license decides the rest |
| Awesome lists (GitHub) | discovery only | every project verified at its own repository; lists themselves never copied (one popular ROS 2 list is CC BY-NC-SA, another has no license) |
| OSHWA certified directory | robots | data under CC BY-SA 4.0, credit OSHWA; an API token needs a sign-up with a name and an email, valid 100 days (**the owner signs up**); store facts and the OSHWA UID, never `publicContact`; descriptions not copied |
| ROS Index | software | read `ros/rosdistro` on GitHub instead (BSD-3-Clause, current); ROS Index was last generated 2026-05-21; licenses come from each package's files; ros.org blocks bots |
| ProtoPedia (Japan) | only with permission | its terms (8th edition, 2025-07-05) forbid crawling, storing and commercial use without MA's approval: the request below |
| Gitee, AtomGit, OSHWHub, Printables, Thingiverse, Hackaday.io | not used | permission first; not accessed |

GDPR: owners' logins and names are personal data when they belong to
individuals: store the minimum (no emails, no contact fields), as /privacy
says, with the removal route it gives.

## 2. Order of sources

**Robots**
1. Well-known open robots on GitHub (NASA JPL Open Source Rover, Crazyflie,
   Reachy, Otto DIY, TurtleBot3, Donkey Car, Petoi…): the clearest licenses
   and documentation. Batch 1 (`docs/batches/batch-01.md`: 89 robots,
   among them 11 from Japan and South Korea whose origin the repository
   states, all with licenses that allow commercial use, as read by the
   import's own reader on 2026-10-14; about $0.30 of AI at the measured
   rate).
2. South Korea: ROBOTIS's open robots (TurtleBot3, OpenManipulator, OP3) and
   Korean university and lab robots. Japan: Stack-chan and Japanese makers'
   and labs' robots on GitHub. Batch 2 (guides translated into English with
   the rules used for Chinese).
3. GitHub topics, awesome lists and lab robots worldwide. Batches 3–5.
4. The OSHWA directory, once the owner has the API token. Batch 6.
5. ProtoPedia, if MA agrees.

**Software** (after Phase 10 steps 2–8 with the first 39)
1. Reference projects not yet in the 39 (PyBullet, and the survey's
   licensed and maintained entries).
2. Asia: Autoware, OpenRTM-aist, Choreonoid, the JSK lab's software,
   Stack-chan's firmware, ROBOTIS's DYNAMIXEL SDK and TurtleBot3 packages,
   Apollo, robot makers' open SDKs, OpenLoong (AtomGit entries written by
   hand from GitHub mirrors and announcements).
3. ROS packages from rosdistro, then GitHub by theme (SLAM, motion planning,
   simulation, robot learning, computer vision, motor control firmware).
Autoware, Apollo and the other full-size stacks carry "Reference stack:
not buildable at home". Every entry: a license read from its files (AI
model weights' licenses from the model card, by hand), recent activity or
"(end of life)", real documentation, and its links to the robots that use
it.

## 3. What has to be built first (routine work, once approved)

1. **`npm run batch:import`**: loads `docs/batches/<id>.json`, queues the
   imports as Robotheca, waits for the worker, **publishes automatically the
   robots that pass every check** (`/import-batch` §3), leaves the doubtful
   ones in the owner's review list with the reason, and writes the report:
   published, review, rejected and why, cost, and a random 10% sample
   (seeded, at least 5) for the owner. Automatic publishing goes live only
   after the terms page says so (§5).
   **Built 2026-10-15**: `npm run batch:import -- docs/batches/<id>.json
   [--publish] [--seed N]` (`src/lib/import/batch.ts`); without `--publish`
   a dry run whose report lists what would be published. Besides the skill's
   checks it sends to review a README that names another license than the
   files, programs to install (`.exe`, `.apk`…) and a work in progress.
2. **Robots, not modules**: a check that sends boards and modules (no
   mechanical parts, a PCB alone) to "Parts and modules" (kept as drafts
   with the label `module`, like the five set aside on 2026-10-11); a public
   "Parts and modules" section later.
   **Built 2026-10-15** (`src/lib/import/module-check.ts`): from the file
   names and the README's title, never downloaded; a board or module goes to
   review with the label `module`, never published by the batch; when
   unsure (only electronics but a robot's name, a board word beside printed
   parts, an "archive"), review without the label. The public section is
   still to come.
3. **Featured rows**: Featured keeps its rule (a photo and a score of 70 or
   more); the other home rows get a floor of 50. Built 2026-10-15 (a type
   row needs 4 robots at 50 or more).
4. **Collections by origin**: `/collections/from-japan` and
   `/collections/from-south-korea` beside `from-china`, for organisations
   and labs (origin is never guessed for individuals). Built 2026-10-15:
   one per country `origin.ts` can name, plus "Guides in Chinese",
   "Guides in Japanese" and "Guides in Korean" (shown, machine-translated
   guides); each linked only from 4 robots.
5. A list of every repository Robotheca knows (`data/known-repos.txt`),
   refreshed after each batch, so the weekly routine can leave them out
   without the database.

## 4. Pace, /loop and the weekly routine

- **Batches** of 100 candidates, one at a time. The first two wait for the
  owner's look at the report and the sample; after that, up to one batch a
  day, continuing on its own unless a stop condition is met.
- **/loop**, self-paced (`/loop /import-batch <id>`): each round checks the
  worker's queue and the batch's progress, then waits 15–30 minutes; when
  the batch is done it writes the report and stops. It stops early and
  reports when: the AI budget is reached, more than 20% of the batch fails
  or goes to review, GitHub's limit keeps failing, or a license or terms
  question comes up. A /loop runs only while the Claude Code session stays
  open and expires after 7 days.
- **A weekly routine** (a cloud routine, made with `/schedule`; it runs with
  the computer off, on the owner's Claude subscription, at no extra cost):
  every Monday morning, it searches GitHub (topics, the awesome lists,
  rosdistro) for new open robots and software, leaves out
  `data/known-repos.txt`, reads the licenses through the API, and opens a
  pull request with `docs/batches/proposed-<date>.md` (at most 100
  candidates with their reasons). Nothing is imported until the owner or
  the lead runs the batch. It cannot reach the database on the owner's
  computer, hence the known-repositories file.

## 4b. Where imports run once the beta is live (proposed 2026-10-15)

Since 2026-10-15 the server's database is the real one: it was restored
from the last release copy, and nothing from the development database is
ever copied over it again. To keep the two from drifting apart:

- **Imports run on the server**, never on the owner's computer: the batch
  command runs in the app's container
  (`docker compose run --rm web npm run batch:import -- docs/batches/<id>.json --publish`)
  and the server's worker does the jobs, with the server's keys. Visitors'
  suggestions and admin decisions happen on the live site anyway.
- **Code goes one way**: commit, CI, then the `/deploy` skill (archive,
  build, migrations run by the `migrate` service). Database changes are
  Prisma migrations, never edits by hand.
- **Data fixes are committed scripts with a reviewed input file**, run on
  the server (as `npm run robots:photo-fix -- docs/photos/<file>.json`, or
  the software seed, which never overwrites an editor's change). A dry run
  first; the output goes in the batch or fix report.
- **The development database becomes a sandbox**: tests and local work
  only. When it needs real data, a new command (`npm run db:pull`, to
  build) copies the server's database down without personal data (no
  accounts' emails, sessions, reports or sign-in links). Nothing flows the
  other way: `release:db` was for the first restore only, and /deploy
  forbids restoring a development copy over production.
- **The weekly routine** reads `data/known-repos.txt`, exported on the
  server after each batch (`npm run known:export`) and committed.

## 5. Needs the owner

- **The terms of use** (a legal page): the "Publishing" paragraph changes
  for Robotheca's own imports (wording proposed in the reply of
  2026-10-14). Automatic publishing waits for it.
- **ProtoPedia**: the permission request (Japanese and English), sent by
  the owner through MA's contact form.
- **OSHWA**: the API token (a sign-up with a name and an email).
- **AI budget**: `BATCH_BUDGET_USD` caps all batch spend so far at $5;
  $0.66 was spent on 2026-10-14 for about 190 robots (about $0.0035 each
  with translations by Haiku). 800 more robots and 300 software summaries
  should fit under $5; if Japanese and Korean guides cost more, the batch
  stops at the cap and asks.
- **Origin of individuals**: makers who are individuals get no country (the
  rule), so the Japan and Korea collections will hold organisations and
  labs only, unless the owner prefers a collection by guide language
  ("Guides in Japanese").
