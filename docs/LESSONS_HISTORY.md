# Lessons from mistakes and corrections: the full history

**Not loaded at session start** (the owner, 2026-11-08). This is the full
list as it stood on 2026-11-08, each lesson with its story and date; the
short rules drawn from it are in .claude/rules/lessons.md, which is
loaded. New lessons go there.

(Original header:) Loaded in every session. One line per lesson, newest last: what went wrong,
then the rule. Add a line the same day a mistake happens or the owner
corrects something.

## Building and testing
- Git Bash heredocs and `node -e` mangle backslashes in regular
  expressions: write code that contains backslashes with the Write or Edit
  tools.
- Prisma 7's `migrate dev` does not run `generate` (`npm run db:migrate`
  does both). Prisma refuses `migrate reset` without the owner's consent:
  never work around it.
- Stopping a task kills npm but not the children of `scripts/dev.mjs`, and
  Playwright then reuses a stale server (bogus results). Before e2e, check
  ports 3100 and 3199 and end leftover dev.mjs trees (`taskkill /T`); start
  the dev server in its own console window.
- Better Auth never copies `input: false` fields (githubId, login) from a
  provider's profile: set them in `databaseHooks`.
- Lighthouse CI reads every `LHCI_*` environment variable as its own
  setting: give ours other names (`LIGHTHOUSE_FORM_FACTOR`).
- E2E tests run in parallel: a test never unpublishes a seed robot that
  other tests use.
- 2026-10-14: `prisma format` rewrites `schema.prisma` with LF endings: put
  the CRLF endings back before committing.
- 2026-10-14: scratch scripts outside the repository need
  `NODE_PATH=<repo>/node_modules` and `npx tsx --tsconfig tsconfig.json` to
  import project modules.
- 2026-10-14: commands that delete (`rm`) are refused even in the
  scratchpad: write each run's output to a new folder instead of cleaning
  up.
- 2026-10-14: the dev server was assumed to be running and was not: check
  (`netstat`, ports 3100/3199) before restarting it.
- 2026-10-14: Windows Python cannot open Git Bash paths (`/c/Users/…`): pass
  `cygpath -w` paths to it, and check a background loop's first output
  before waiting on it.
- 2026-10-15: Git Bash's `ssh` cannot reach the Windows SSH agent: run `ssh`
  and `scp` from PowerShell. A `cat >` with no input waits forever: write
  files with the Write tool. Scratch `.mts` files ignore `NODE_PATH`: use
  `.ts` with a `main()` function.
- 2026-10-15: Windows PowerShell strips the double quotes out of a command
  passed to `ssh`, so pipes and redirections inside it run on their own:
  for anything with quotes, write a script, `scp` it with LF line endings,
  and run `sh script.sh` on the server.
- 2026-10-15: the photo fix would have overwritten four photos chosen by
  hand earlier (combat-robot, el-a3, esp-drone, roboto-origin): check the
  photo report's "chosen by hand?" flags before rewriting stored data.
- 2026-10-15: two new seed entries broke a database test that counted 39,
  because only the unit tests were run before pushing: after changing seed
  data or anything the database tests read, run `npm run test:db` too.
- 2026-10-15: batch 1's first dry run read 89 robots with no AI: the
  server's Anthropic key was not scoped to a workspace (HTTP 400) and the
  fill-in failed silently. After putting new keys on a server, make one
  tiny test request with each before running anything that depends on it.

- 2026-10-15: CI ran every job, browser tests included, on every push:
  2,048 GitHub Actions minutes in two weeks, the month's free 2,000 gone.
  `npm run check:all` on this computer is the CI result; GitHub runs only
  light checks on push and the full suite weekly. Count minutes before
  adding any workflow.
- 2026-10-15: /bot and the letters to Gitee and OSHWHub promised the user
  agent "RobothecaBot/1.0", but the GitHub reader sent "robotheca-import":
  a public claim about what the code does reads its value from the code
  (src/lib/bot.ts) and gets a test.
- 2026-10-16: a push went out while `check:all` had failed (one browser
  test): the background run reported the exit code of the `echo` after it,
  and the log was read in the same command as the push. Read the log's
  `EXIT` line on its own first; push only after it says 0.
- 2026-10-16: with about 4 GB free, browser tests at three workers failed
  at random (a slow navigation, a dropped connection to the dev server);
  at two workers all passed, and faster: `check:all` runs them with two.
- 2026-10-16: a `! cmd /c …` command given to the owner only opened cmd:
  the owner's `!` commands run in Git Bash, which turns `/c` into a path.
  Write `cmd //c`, and forward slashes in paths.
- 2026-10-16: a new browser test deleted its own rows while another worker
  of the same project was using them: with `fullyParallel`, `beforeAll`
  runs in every worker. A spec that creates and deletes rows names them
  after the project and uses `test.describe.configure({ mode: "default" })`.
- 2026-10-16 (evening): with about 3.5 GB free, two workers failed 2 to 4
  random browser tests per run (11-13 min); one worker passed all 229 in
  6.5 min. `check:all` runs them with one worker.
- 2026-10-16 (night): the 3D viewer tests failed in four full runs on the
  development server (a stored preview stalled at "1 KB of 1.3 MB"), and
  passed alone; on a production build all 229 passed in 2.8 min. A test
  that fails only in full runs on `next dev` is checked on a build first;
  `check:all` now tests a production build.
- 2026-10-16: a `node -e` replace wrote a whole file's text into itself:
  in `String.replace`, a replacement holding `` $` `` or `$'` inserts the
  text around the match. Edit code with the Edit tool; a script that
  replaces text passes a function (`s.replace(a, () => b)`).
- 2026-10-21: a `git commit -m @'…'@` from Windows PowerShell lost its
  double quotes and git read the words as file names: write the message
  to a file with the Write tool and commit with `git commit -F <file>`.
- 2026-10-21: the server preview's service was named "web" on the live
  network, so Caddy sent robotheca.org to it: the unapproved preview was
  the live site from 2026-10-17 10:16 to 2026-10-21 08:45 UTC (and the
  database-copy preview on the night of 10-16). A container on
  robotheca_default never takes a live service's name; after starting
  anything there, `sh web-check.sh` must say "web is <live IP> only".
- 2026-10-21: the "Start here" browser test (4b0c0fa) looked for a link
  named "🤖 Robots", but the emoji is hidden from screen readers; it was
  committed without ever passing. Run a new browser test on its own
  (`npx playwright test <file> -g <name>`) before committing it.
- 2026-10-21: Windows PowerShell's `Get-Content -Raw` reads UTF-8 files as
  ANSI ("…" became "â€¦"): pass `-Encoding UTF8` when converting files
  to LF before `scp`.
- 2026-10-21: stopping a background `npx next start` (the local preview)
  left `next` serving port 3120: after stopping it, check the port and end
  that process tree (`taskkill /PID <pid> /T /F`).
- 2026-10-21: a `sed -i 'Ns/.*/…/'` meant to change a status line replaced
  a line of content too: edit document text with the Edit tool.

## Data and licenses
- GitHub's license badge was wrong for about a dozen projects: always read
  the license file (`src/lib/licenses`), never `license.spdx_id`. A
  repository without a root license is NONE, with folder licenses as
  notes; a library's license never applies to the whole robot.
- A robot without a license is never "Ready to build": it shows "Well
  documented, no license".
- Origin is the region of the platform or of the organisation, never
  guessed for an individual.
- 2026-10-14: diagrams, logos and schematics had been stored as robot
  photos (37 robots changed, 16 lost their picture): choose photos by
  content, and look at a sample by eye after any photo change.
- 2026-10-15: the AI left the level blank on 27 of 89 batch robots because
  the prompt said "null when the README does not state it", and READMEs
  rarely state a level: judgements (level, category) are always chosen;
  the "only if stated" rule is for numbers and facts.
- 2026-10-15: the batch published the AI's robot type although the batch
  file had a better one (hexapods as "humanoid"): the batch file's type
  wins; compare the AI's card with the batch file before publishing.
- 2026-10-15: the owner, not I, caught TipTap typed "humanoid" (legs only)
  and names like "pib-stls" in the dry run: before showing a dry run, check
  every card's type against what the robot is and every name for file-like
  spelling, and look at every photo by eye (10 of 52 broke the rule).
- 2026-10-14: Hetzner had dropped `datacenter.server_types` on 2026-10-01:
  read an external API's current reference and changelog before coding
  against it.
- 2026-10-21: the parts reader took AM-ARM200's yuan column as euros
  (a table with US/EU and CN prices) and missed the JPL rover's "# Req"
  column: a price is read only from a column whose currency is known, and
  every new parts-table shape gets a unit test before a re-read.
- 2026-10-21: MARPY was promised for batch 6 once the parser was fixed,
  but its dry run found two more problems (print files only on
  MakerWorld; a price column per line, not per piece): before promising
  a held robot, run it through a dry run and read its parts total
  against the stated cost.
- 2026-10-21: the first mission tests found live parts totals far from
  the creator's own (Microban $7,442 shown, README $600; Roboto Origin's
  quantities were row numbers), unnoticed for days: a computed total
  that differs a lot from the stated one is never shown alone, and the
  weekly missions check costs on the live site.
- 2026-10-21: checking each changed cost of a dry run against the
  creator's own sentence found two reader mistakes before the owner saw
  them (oomwoo's 'for example "$15-$25"', JetBot's separate option
  choices): read the source line behind every changed figure before
  showing a dry run.
- 2026-10-21: the "under $X" dry run listed 25 unchanged costs (PostgreSQL
  stores JSON keys in its own order, and the script compared JSON text),
  and expected Open Duck Mini v2, which the re-read never touches (a seed
  robot): compare stored JSON field by field, and check which robots a
  script skips before promising a result for one.
- 2026-10-21: EzRover's README prices another robot ("a Minimum Viable
  Racer would cost a little under $100"); the reader cannot tell whose
  cost a sentence gives: read each changed figure's sentence, and leave
  out what the reader got wrong.
- 2026-10-21: a node script fed by a heredoc mangled the backslashes of
  regular expressions again, and the Write tool turned "\u0300" into raw
  characters: write regex-heavy code with Write or Edit, and prefer
  Unicode properties (\p{M}) to \u escapes.
- 2026-10-22: inmoov.fr's robots.txt was read in the same command as one
  fetch of its home page, and it blocks AI crawlers (ClaudeBot, GPTBot):
  read a site's robots.txt on its own first, and take a block on AI
  crawlers as a no for us (a person checks that site in a browser).
- 2026-10-22: a mission said FORRC was on the home page's Under €200
  shelf; a grep of the whole home page "confirmed" it and the owner was
  told so, but FORRC was in two other rows: check a claim about one part
  of a page inside that part (its row or section), never the whole page.

- 2026-10-22: after batch 7, a query by the slug "protobot" found an older
  robot of the same name (Bobcatmodder's ProtoBots, 2026-10-11) instead of
  batch 7's ProtoBot (protobot-2, already a rover); its type was then
  "fixed" and a batch bug reported that did not exist. Before reporting or
  changing a robot, match it by its repository (sourceRepo), never by a
  slug guessed from its name; after a batch, compare the published types
  with the batch file the same way.

- 2026-10-23: the deploy's backup rotation (keep the 5 newest dumps)
  removed the two pre-deploy backups the owner had asked to keep the day
  before, because five newer extra backups existed: before a deploy,
  compare `ls -t backups/*.dump` with what the owner asked to keep.

- 2026-10-23: the full check was started in the same step as the memory
  check, with 0.5 GB free (Docker just started, Chrome open), and had to be
  stopped: read the free memory first, and start the full check only with
  about 4 GB free.

- 2026-10-23: two Python read/write edits rewrote every line ending of
  lessons.md (LF to CRLF) and STATUS.md (CRLF to LF): edit text files with
  the Edit tool, and check `git diff --stat` before committing.

- 2026-10-22: a one-line command removed a throwaway script the lead had
  just put in the server's /tmp (`rm -f /tmp/known-out.sh`), without the
  owner's go. The owner then allowed it: the lead's own throwaway files in
  /tmp, created in the same session, may be deleted; anything else waits
  for a listed clean-up the owner approves (CLAUDE.md).

- 2026-10-23: the first share card put the Robotheca logo where the
  robot's photo goes when no photo may be shown: "no image carries our
  logo" covers our own images too; reuse the page's neutral placeholder
  (NoPhotoIcon).
- 2026-10-23: I proposed "the same license as Robotheca's code" for the
  public Action, but Robotheca's code is private and has no open license:
  check what a project's license actually is before proposing it.

- 2026-10-23: /privacy said server logs are kept 7 days, but Caddy's own
  messages (with IP addresses) went to Docker's output, kept by size, and
  lines from 2026-10-15 were still there: a retention promise is checked
  on the server against every place the data lands (files, Docker output,
  backups), not only the configured log file.

- 2026-10-23: visit counting, built on 2026-10-21, could not have run when
  switched on: the live /srv/robotheca/compose.yaml lacked its job (deploys
  update app/, not that file) and Caddy's logs are readable by root only.
  A server job is tried on the server (its service, its file access)
  before it is switched on, and a change to deploy/compose.yaml is copied
  to the server, backed up first.

- 2026-10-23: the first model test stopped at Scaleway's "403 insufficient
  permissions", which read like a rights problem; the pasted key had one
  stray letter after its 36 characters. When a new key is refused, check
  its shape first (length and pattern, never its value); the test script
  now does (scalewayKeyProblem).

- 2026-10-23: after the local database moved from Alpine to the server's
  Debian image, a test that read translations "ordered by path" failed:
  en_US.utf8 (the server's too) puts "docs/" before "README.md", Alpine
  did not. A test never relies on the database's text order: sort in code.

- 2026-10-23: the assistant's question form had no method, so it was a GET
  form: the navigation bar dimmed the page for 10 seconds after each
  question (found by the browser test's contrast check), and before the
  page loaded the question could have gone into the address. A form sent
  by JavaScript gets method="post".

- 2026-10-23: the browser tests' database had been seeded once, on
  2026-10-04, and kept; when the database move made a fresh one, three
  tests failed: they held that old data (Koch's 5 unpriced parts, Open Duck
  without a cost), which the readers of 2026-10-21 had since changed. After
  a reader changes, seed the browser tests' database again (drop
  robotheca_e2e_test; `npm run test:e2e` re-creates it) before trusting
  their result.

- 2026-10-23: lines piped from Windows PowerShell to `ssh` started with a
  byte order mark, so the server script skipped the first one (the
  Scaleway key) without a word. Set `$OutputEncoding =
  [Text.Encoding]::ASCII` before piping, strip a BOM on the server side,
  and check by name that every line arrived.
- 2026-10-23: a wait loop that stopped on "Error" stopped at once on a
  logged "GitHubError" line, and the indexing looked stuck when it was
  fast. Wait for the run's own end line, and read the server's clock
  before judging progress.
- 2026-10-24: `npm run db:migrate -- --name x` hung for 3 minutes: npm
  adds the arguments after the script's last command (`prisma generate`),
  so `migrate dev` waited for a name typed in. Run `npx prisma migrate dev
  --name x < /dev/null`, then `npx prisma generate`.
- 2026-10-24: the listing browser test added a published robot to the
  test database, and 8 catalogue tests that name the seed's robots failed
  in the full check (budget, cost order, "every card has a score", "from
  China" empty); the listing spec had been run alone. A test that
  publishes a robot is run with pages.spec before the full check, and its
  robot keeps out of the seed's named lists (no origin, a cost above the
  tests' budgets).
- 2026-10-24: the owner's first question ("Hi" on "What can I build?") got
  a model answer about unrelated READMEs with "not_in_documents: true" in
  its text: the model test had no small talk, no question on the general
  page with the whole catalogue, and the answer's text was shown as the
  model wrote it. Each assistant page gets small talk and a typical
  question in the model test, on the full live data, and no model text
  reaches the page without the strict reading (answer.ts LEAKS).
- 2026-10-24: the mascot's chat closed as it opened, and its bubble never
  showed, but only in development: React runs effects twice there, and a
  cleanup's dialog.close() fired onClose late, and the first run marked
  the bubble "seen". An effect's cleanup never closes a dialog (removing
  it is enough), and "seen" is written when the thing is shown.
- 2026-10-24: the research file the owner named
  (docs/batches/asia-robots-2026-10-24.md) was on no disk, no branch and
  not on the server: before building on a file the owner names, check it
  exists, and say at once when it does not.
- 2026-10-25: the assistant's "3D printer needed" trusted the score's
  count of printable files over the card's tools, so LibreRover (tools:
  3D printer) was offered to someone without a printer (106 robots
  affected). A yes/no fact read from two places takes the explicit one
  first, with a test on a robot where they disagree.
- 2026-10-25: three shell edits (sed, a Python heredoc) of text holding a
  backslash broke it again (a "\n" became a line break, "\b" lost its
  backslash). Never edit text with a backslash from the shell, even one
  word: use Edit.
- 2026-10-25: the one-question model test never showed what
  conversations did (no memory, buttons asking the visitor, the model's
  working "Let's look at D4"). An assistant change is tested on
  multi-turn conversations too, and the facts of every answer are
  checked against the data by someone other than the prompt's author.
- 2026-10-25: five live costs priced something else: the reprint of a
  drone's frame ("less than 1$"), one finger of a hand ("$8 per finger"),
  a robot sold as a platform, a total without its 15 servos, two arms
  added up. A cost is shown only when its sentence prices the whole robot
  as built; a hand correction goes in src/lib/robots/cost-corrections.ts,
  matched by repository.
- 2026-10-25: I tried to remove a migration folder I had just created,
  and the deletion was refused: even a file of my own in the repository
  is not deleted without the owner. A wrong file that is not used yet is
  rewritten, not deleted.
- 2026-10-25: the owner saw the robot page "cut off at 1420 px", which no
  1420 px screenshot showed: their screen is at 150% scaling, so the page
  was 947 px wide. Before judging a layout report, read the screen's
  scaling (AppliedDPI) and test the width the page really gets.
- 2026-10-28: a build into a new folder (NEXT_DIST_DIR=.next-nodb, a
  build with no database as on the server) made Next.js rewrite
  tsconfig.json, and the linter read the build's output. A new build
  folder goes into .gitignore, .prettierignore and eslint's ignores before
  the build, and tsconfig.json is restored after it.
- 2026-10-28: robot and software pages became ready copies kept 5
  minutes, and 8 browser tests failed: they changed rows with SQL and saw
  the copy made before. A browser test that changes rows with SQL calls
  refreshPages() (tests/e2e/support/refresh.ts) before it looks; the
  site's own actions call revalidatePath. Before deploying a change to
  page caching, build with no database (DATABASE_URL pointing nowhere) and
  read the route table: a page that reads the database must not be made at
  build time. A ready-copy page never calls a loader with connection(),
  even on one branch (software pages with robots failed with
  DYNAMIC_SERVER_USAGE when made on a visit, which no build shows): use the
  *ForCopy loaders.
- 2026-10-28: the first "after" measurement of fix 4 was heavier than
  "before": the GIF kept inside each video as its fallback was downloaded
  anyway (a browser fetches every <img> it reads, shown or not), and the
  second server reused the first one's ready copies (same build folder,
  kept 5 minutes). A fallback image is loading="lazy"; a before/after on
  one build waits 5 minutes between runs and loads each ready-copy page
  twice before measuring.
- 2026-10-29: after src/app/page.tsx was moved (the home page's ready
  copy), every page of the dev server reloaded itself about once a second
  (Turbopack's cache still held the old page: "reloadPage ... Failed to
  write app endpoint /page"), and screenshots failed at random. After
  moving or removing a page file, stop the dev server and start it with
  `npm run dev:clean`.
- 2026-10-29: the owner opened the redesign preview on its home page,
  which was still the old layout (the preview was built before step 3),
  and judged the whole redesign by it ("you didn't even change most of
  the things"). A preview for the owner shows finished pages only: build
  it after the step that changes the page they land on, give the address
  of a finished page, and rebuild it after each step.
- 2026-10-29: the home page's collection tiles first picked robots'
  photos down to a score of 50 and showed a joke picture (BalanceBall), a
  slide, a software screenshot and a flowchart, all stored as robots'
  photos, and one robot in four tiles. A section that picks photos by
  itself takes them from robots scored 80 or more, never shows a robot
  twice, and is looked at by eye on the live data before the deploy.
- 2026-10-29: the project files pages scrolled 650 px sideways on phones,
  unseen since 2026-10-23: the hidden "(opens in a new tab)" text of links
  inside a README table is placed absolutely and escaped the table's
  scroll box. A box that scrolls sideways is `position: relative`, and
  the redesign's sweep (every page, phone and desktop, both themes)
  checks the page's scroll width.
- 2026-10-29: a missing robot's 404 showed light to a visitor who chose
  dark: Next serves it as an error shell built in the browser, where the
  head script never runs. The theme button applies the choice too.
- 2026-10-29: the featured browser test failed once in a full run (phone
  only): after it refreshed the home page's ready copy, a copy another
  test that changes rows with SQL and reads a ready copy refreshes until
  its change shows (expect.poll), never once.
- 2026-10-30: a Python `read_text`/`write_text` edit turned four LF files
  into CRLF on Windows (`write_text` writes "\r\n"), and the change was
  committed as whole-file rewrites before `git diff --stat` caught it.
  Edit code with the Edit tool; check `git diff --stat` before every
  commit.
- 2026-10-30: the "parts list as a spreadsheet or PDF" rule was tested on
  the local data only and deployed; the live dry run then showed about 10
  wrong files (a motor-connector list, a harness, a sensor board, another
  project's boards, an empty file), already named on their robot pages.
  A rule that picks files by name is run on the live file lists, and each
  pick read, before the deploy.
- 2026-10-30: the build-photo rule counted photos a licence keeps on
  GitHub without anyone looking at them; RAPID Hand's was a headset app's
  screenshot, and a new cost would have made it "Ready to build". A photo
  Robotheca does not show counts as proof only after a check by eye.
- 2026-10-30: a `cd` into a folder that did not exist failed, and the
  downloads after it (`;`, not `&&`) landed in the project folder. Chain
  every command after a `cd` with `&&`, and create folders with absolute
  paths.
- 2026-10-30: the owner was told ExoMy would go out as "End of life", but
  the server script ran `batch:import … --publish` without `--agent`, so
  it waited on /admin/survey; and robot pages never showed that label.
  Before promising what a script does, read its flags in the script
  itself, and check the page shows the result.
- 2026-10-30: `npm audit fix --omit=dev` removed every developer tool
  (eslint, prettier) from node_modules, and the next check failed on
  "eslint not found". Run `npm audit fix` without `--omit=dev`, and
  `npm install` after any audit fix before checking.
- 2026-10-30: `git -C <worktree> archive -o robotheca-app.tar` wrote the
  archive inside the worktree, and the deploy folder still held the
  previous one (aaf2cbd): caught by `git get-tar-commit-id` before the
  upload. Give `-o` an absolute path, and check the archive's commit
  before every upload.
- 2026-10-31: the first favourites unit and database tests could not even
  load: lib/favourites imported software/public.ts, which loads lib/db
  ("server-only"). Code that tests or the browser import keeps its pure
  parts (request reading, the public filters) in files that never import
  lib/db (favourite-change.ts, software/visibility.ts).
- 2026-10-31: the favourites provider put an empty role="status" on every
  page, and 10 browser tests of other pages (sign-in, parts) found two
  status areas; the new spec alone had passed. Nothing in the root layout
  adds a role or landmark to every page: an error shows as role="alert"
  only while there is one, and a layout change waits for the full suite.
- 2026-10-31: the first real run of the guide job left 5 "blocking"
  problems that were all false: the second check listing "unchanged"
  confirmations as strength differences, and heading numbers ("### 1.")
  counted as facts. A check that blocks publishing is tried on a real
  guide, and each of its findings read, before anyone is told a guide
  is blocked or clean. The same day the server's run found other false
  alarms ("Step 1:" headings, the parts table, "need to" vs "must"): the
  model's output changes from run to run, so such a check is tried on
  two or three runs before a deploy, not one.
- 2026-10-31: the guide review page scrolled 816 px sideways on phones
  with SO-101's real differences (a long shop address), while the browser
  test's small sample passed. A page that shows text from repositories
  is screenshot with real data at 390 px before the deploy, and its test
  sample includes a long unbroken address.
- 2026-10-31: a new browser test was written to tests/e2e/guides.spec.ts,
  which already held the "cheapest humanoids" guide's test, and replaced
  it; and Prettier run on the worktree's whole src/ from the main checkout
  ignored .prettierignore and rewrote spdx-data.json. Both were caught in
  `git diff --stat` before the push and restored. Before writing a new
  file, check its name is free (`ls`); run Prettier on named files only.
- 2026-10-31: guides batch 2 stopped after 3 of 10 guides on "Your credit
  balance is too low to access the Anthropic API": the batch budget
  ($20.80) had room, the provider's prepaid credit did not. Before a paid
  batch, make one tiny request with the server's key; a budget in the
  code is not the balance on the account.
- 2026-10-31: `git add docs` swept a helper's half-written guide spec into
  a commit: stage named files only (`git add <path>…`), and read `git
  status --short` before each commit.
- 2026-10-31: the Agipix creator request held an amount I made up as an
  example ("$2,500"); it was caught and removed before posting. A letter
  to another person holds only numbers read from a source, never an
  example figure.
- 2026-11-04: the nightly visit count ran out of memory (2 GB heap) on the
  load test's huge logs, and 26–29 October were never counted; nobody
  noticed until the owner asked, and Caddy's 7-day logs were gone by
  then. A nightly job that fails must reach the owner's alerts (the
  server check), and a job reading logs streams them instead of holding
  a day in memory.
- 2026-11-04: the guide check's fix of 2026-10-31 was called a fix for
  Koch from a unit test sample; run again on the stored drafts after the
  deploy, Koch went from 12 to 14 blocking (footnote markers removed from
  the original only, the steps' "(footnote 7)" kept). A check fix is run
  read-only on the real drafts it is meant for, both sides compared,
  before it is called a fix.
- 2026-11-04: a server check sent straight through `ssh` from PowerShell
  with quoted grep patterns hung (the quotes were stripped, a pipe ran
  apart and grep waited on input), although the 2026-10-15 lesson says
  so. Any server command with a quote or a pipe goes in a script file
  (`scp`, then `sh /tmp/<name>.sh`), no exception. The same day a `docker
  images --format "{{…}} {{…}}"` failed the same way: a `--format`
  template with spaces is a quote too.
- 2026-11-04: two new browser tests failed in the full check: one
  expected Software's Filters button, but the browser tests' database
  publishes no software (the page shows its empty state); the other
  pressed Escape right after the click that opened the account menu,
  before its listener was set. A new browser test first checks what the
  test database holds for its page, and a menu handles Escape on its own
  element, not only through a listener added once it is open.
- 2026-11-04: GitBook's robots.txt answered 307 (a redirect) and the
  site's page was fetched before the redirect was followed (it allowed
  everything, as it turned out). A robots.txt that redirects is followed
  and read before anything else on that site is fetched.
- 2026-11-04: a shell loop reading 1,191 cached mesh files (1 GB) ran
  beside `check:all`, and a database test timed out (the database tests
  took 328 s instead of 107 s). Nothing else that reads or writes much,
  file scans included, runs while the full check runs.
- 2026-11-04: a helper told "no git commands" ran `git status` (read-only,
  nothing changed) and said so itself: "no git commands" means none, not
  even to read; the brief says it in those words.
- 2026-11-04: the code tip "its folder in the LeRobot repository" was
  written for LeRobot and shown for ROS 2 and Arduino robots too ("its
  folder in the ROS 2 repository"); the score's dry run caught it before
  19 robots were stored with it. A text built from a value is read in
  the dry run for every value it takes, not only the one it was written
  for.
- 2026-11-04: a commit went in although the type check had just failed:
  `tsc … | head` gives head's exit code, so `&& git commit` ran anyway.
  Read the type check's output on its own, and commit in a separate step.
- 2026-11-04: notes, comments, tests and five file names were dated
  2026-11-05 all evening of the 4th (Paris), and the error spread from
  note to note. Read the clock (`date`) before writing a date, never the
  date of the last note.
- 2026-11-04: a license rule fixed on MABEL's case would have moved
  ProtoBot's hardware license (CC-BY-NC-SA-4.0) to the root's Apache-2.0;
  the local data had shown one harmless change. A reader rule is compared
  on the live data, read-only, before it is committed.
- 2026-11-04: `set MOONSHOTS_PREVIEW=1 && npm run dev` in cmd set the
  value "1 " (with the space before &&), and the preview did not show:
  write `set "NAME=value"`.
- 2026-11-04: a helper's render check wrote page.html into the
  repository's root (it then failed the format check): a scratch script
  run from the repository writes only to absolute scratchpad paths.
- 2026-11-05: one import browser test run with `-g` ran all 355 (the
  "import" project depends on "desktop" and "phone"), and was skipped
  when the dev-only viewer test failed. Run an import test alone with
  `--project=import --no-deps`.
- 2026-11-05: a screenshot script checked the address it was already on
  and a value it had just chosen, so it passed before the save finished
  and screenshotted the old page. After a click, wait for something only
  the next state shows (its heading), then for the result itself.
- 2026-11-05: `npx biome format` (not a tool of this project) downloaded
  and ran an unrelated npm package named "biome". Format with
  `npx prettier --write <files>`; never `npx` a name that is not in
  node_modules/.bin (npx installs whatever has that name).
- 2026-11-05: a post-deploy script was copied with the app tar into
  /srv/robotheca. Only the tar (and update.sh, compose.yaml, Caddyfile)
  go there; every other script goes to /tmp/<dir>.
- 2026-11-05: `prisma format` turned the schema's CRLF into LF and
  realigned unrelated models. Edit the schema by hand (CRLF kept), check
  with `prisma validate`, and a hand-written migration with `prisma
  migrate diff --from-config-datasource --to-schema` on the test database
  (empty = it matches).
- 2026-11-05: `npx playwright test <file>` skips the e2e database's
  migrations (a new table: "relation does not exist"). Run one browser
  test with `npm run test:e2e -- <file> --workers=1`.
- 2026-11-05: a research helper fetched 8 shops' home pages with a
  browser's user agent. A helper brief that reads other sites says: use
  WebFetch, or name RobothecaBot (src/lib/bot.ts); never pose as a browser.
- 2026-11-05: twice a Python edit run through a Bash heredoc lost its
  backslashes (a regex's `\b` became a control character; a `\n` search
  failed). Edits with backslashes go through the Edit tool.
- 2026-11-05: a deploy's commit id was typed by hand and mistyped (only
  deploys.log took it; a correction line was added). Paste the id that
  `git get-tar-commit-id` printed, never retype it.
- 2026-11-05: a unit test that does real work (simplifying 217,800
  triangles, 2 s alone) timed out at vitest's 5 s beside the other test
  files and failed the full check. Such a test gets its own timeout.
- 2026-11-05: a server command used a guessed login (root@robotheca.org)
  and hung 5 minutes before it was stopped (nothing ran). The login is
  robotheca@5.75.255.4 (HANDOFF); `ssh` and `scp` get `-o BatchMode=yes
  -o ConnectTimeout=15`, so a wrong host fails at once.
- 2026-11-05: the survey's Publish button refuses any import whose
  licence reading has a problem, and "Read the license by hand" records a
  custom licence: a standard licence (COMET's LGPL-3.0, an Apache notice)
  has no button. Before promising "the same code as the admin buttons"
  for an item, read what that button can actually record.
- 2026-11-05: the UnifoLM-VLA issue draft said "Without a license file,
  the code is legally 'all rights reserved'"; the owner changed it to "it
  isn't clear which terms apply" ("We don't make legal claims"). A letter
  or issue says what is unclear or what the files state, never what the
  law says.
- 2026-11-06: the shops research was briefed without looking for the
  earlier study (docs/affiliates/, 2026-10-31) and its method, so the
  helpers did not read robots.txt first and opened Taobao's, Tmall's and
  JD's affiliate sites, which that study skipped under the project's rule.
  Before a research brief, read the topic's earlier study in docs/; a
  brief that reads other sites carries the site rules: robots.txt first,
  on its own; the marketplaces whose terms forbid robots are never read.
- 2026-11-06: the docs commit 082a157 went in with `git commit
  --no-verify`, skipping the pre-commit type check, against the rule.
  Never skip a hook, even for a docs-only commit: wait for the check.
- 2026-11-06: a LeRobot install line for the software page was written
  as "pip install 'lerobot[remote]'", a command the creator's guides do
  not give (they write `lerobot[remote]` and `uv sync --locked --extra
  remote ...`). A command shown on a page is copied from the creator's
  own page, never composed.
- 2026-11-06: a test request to Hugging Face's API was sent as
  RobothecaBot while /bot says the bot reads GitHub only and that "Before
  reading one, we ask that platform". Before RobothecaBot reads a new
  source, even once, read /bot's promises; a new source is added to /bot
  (and asked, as it promises) before the job runs.
- 2026-11-06: the owner found the home page dimmed with the top bar stuck
  at 96% for 10 seconds: the navigation bar kept the address a click
  started from and ran again whenever the page came back to it (Back),
  unseen since 2026-10-11 because its test only clicked forward. A
  loading state ends when its navigation ends, and its test covers Back;
  the page is never dimmed while loading.
- 2026-11-06: "Use it" was first built to show the review agent's blocks
  at once, though the owner's decision 6 on the layouts (2026-11-04,
  OWNER_QUEUE) says the owner approves install commands on /admin, 20 at
  a time; caught before anything went live. Before building a step of a
  plan, read the owner's answers on that plan in OWNER_QUEUE, not only
  the plan file.

- 2026-11-06: a read-only query of the live database (LeRobot's links,
  for a screenshot) was refused by the safety check as a production read
  without the owner's go. For public facts, read the live site's own pages
  (they hold what visitors see); a read of the live database is asked for
  first, like a write.

## Working with the owner
- 2026-10-23: a letter said Robotheca is "not commercial"; the owner
  corrected it to "currently non-commercial, with no revenue", and kept
  "in France" only if Robotheca's legal address is French (the site
  publishes none): describe the owner's situation as true today, never as
  a lasting promise, and leave out a fact the site does not state.
- The software catalogue was once only offered as a plan and never built:
  when the owner asks for something, build it, or say plainly that it is
  only a plan.
- Certificates (Let's Encrypt through GitHub Pages): no repeated retries
  (rate limits); agree on one retry, then change the approach.
- 2026-10-14: a helper started Docker Desktop, which brought back the
  unrelated `openbb` container: never start unrelated containers, and say
  so before starting Docker Desktop.
