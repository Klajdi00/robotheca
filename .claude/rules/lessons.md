# Lessons (loaded every session)

One line per rule, merged from 2026-10-04 to 2026-11-08; the stories
behind them, dated, are in docs/LESSONS_HISTORY.md. Add a line the same
day a mistake happens or the owner corrects something.

## Files and commands on this computer

- Text with a backslash (a regex, `\n`, `\u`): only the Edit or Write tools;
  never a heredoc, sed, `node -e` or a Python one-liner (seven breakages).
  In `String.replace`, pass a function (`$'` and `` $` `` insert text).
- Edit text with Edit, not a Python read/write (it turns LF into CRLF);
  read `git diff --stat` and `git status --short` before each commit; stage
  named files only.
- schema.prisma keeps CRLF: never `prisma format`; edit by hand, `prisma
  validate`, and check a hand-written migration with `prisma migrate diff
  --from-config-datasource --to-schema` on a test database (empty = it
  matches). `npx prisma migrate dev --name x < /dev/null`, then `npx prisma
  generate`; never work around a refused `migrate reset`.
- A pipe returns its last command's code (`tsc | head`): read a check's
  own result, or the log's EXIT line, before committing or pushing.
- Commit messages from PowerShell go in a file (`git commit -F`); never
  `--no-verify`.
- `cd` is followed by `&&`; scratch scripts write to absolute scratchpad
  paths only; outside the repository they need `NODE_PATH`, `npx tsx
  --tsconfig tsconfig.json`, a `.ts` file with `main()`, and ESM packages
  through `createRequire`.
- Never `npx` a name missing from node_modules/.bin; format with `npx
  prettier --write <named files>`; `npm audit fix` never with
  `--omit=dev`, then `npm install`.
- Command output goes to the scratchpad too, by its absolute path, never
  `> ../x.log` (a lint log landed in projets/, 2026-11-09).
- Before writing a file, check its name is free; a wrong file not used yet
  is rewritten, never deleted (deleting is refused even in the scratchpad).
- Read the clock (`date`) before writing a date.
- The lead's scripts and data files live in
  C:\Users\klajd\projets\robotheca-lead (outside git), never only in the
  Temp scratchpad or the server's /tmp: Windows' cleanup and the server's
  restart of 15 November emptied both, and the approved Asimov parts file
  was lost. Main moves with `git push origin page-fixes-1104:main`
  (fast-forward only) when the main worktree is gone.
- Windows: Python needs `cygpath -w` paths; cmd needs `set "NAME=value"`;
  the owner's `!` commands run in Git Bash (`cmd //c`, forward slashes).

## The server

- `ssh` and `scp` from PowerShell only, to `robotheca@5.75.255.4` with `-o
  BatchMode=yes -o ConnectTimeout=15`. Any command with a quote, a pipe or
  a `--format` template goes in a script (LF endings, read with `-Encoding
  UTF8`), copied to /tmp/<dir> and run with `sh`. Only the app's tar,
  update.sh, compose.yaml and the Caddyfile go in /srv/robotheca.
- `git archive -o <absolute path>`; check `git get-tar-commit-id` and paste
  that id, never retype it.
- Before a deploy, compare `ls -t backups/*.dump` with the backups the
  owner asked to keep (the rotation keeps 5).
- A container on robotheca_default never takes a live service's name;
  after starting anything there, `sh web-check.sh`.
- A server job is tried on the server before it is switched on; a
  compose.yaml change is copied there, backed up first.
- New keys: check their shape first (length, pattern, never the value); a
  tiny test request with each before a paid batch (a budget in code is not
  the account's balance); lines piped from PowerShell start with a BOM:
  check by name that each arrived.
- A wait loop waits for the run's own end line; read the server's clock
  before judging progress.
- A nightly job's failure reaches the owner's alerts; a job reading logs
  streams them. A retention promise is checked against every place the
  data lands.

- After pushing main, read main's commit on GitHub (`gh api
  repos/Klajdi00/robotheca/git/ref/heads/main`) before dispatching the
  full check, and check the run's commit (a check dispatched right after
  a push ran on the old main, 2026-11-11).
- After a scripted loop of merges or commits, read `git log` before
  going on: a wrong flag fails silently behind `| tail` (a merge loop left
  every merge uncommitted, 2026-11-08).

## Browser tests and checks

- Before local browser tests: ports 3100, 3199, 3110 and 3120 free (end
  leftover dev.mjs or next trees with `taskkill /T`), about 4 GB free,
  nothing else heavy running; after moving a page file, `npm run
  dev:clean`.
- One spec: `npm run test:e2e -- <file> --workers=1`; an import test with
  `--project=import --no-deps`; a new test passes alone before its commit.
- Tests run in parallel: never change a seed robot others use; a spec that
  creates and deletes rows names them per project and uses `mode:
  "default"` (`beforeAll` runs per worker); after a SQL change, call
  refreshPages() and poll the ready copy; a published test robot stays out
  of the seed's named lists.
- A new test first checks what the test database holds (it publishes no
  software); never rely on the database's text order; reseed the browser
  tests' database after a reader changes.
- Scope locators to their section (strict mode); the route announcer is a
  role="alert"; a menu handles Escape on its own element.
- A browser test written where it cannot run: each expected value checked
  against the seed file before GitHub's full check (LeKiwi "Beginner",
  2026-11-09); a value the seed reads from a repository (a parts list) is
  checked in a failed run's error-context page snapshot, not guessed
  (LeKiwi has no STS3215 line in the test database, 2026-11-10).
- A test doing real work gets its own timeout; a test failing only in full
  runs on `next dev` is checked on a build.
- A browser test that inserts a published GitHub robot gives it a score
  measured at its own commit (/explore's order test reads every card); a
  change to a page with its own browser test (the Thingiverse pilot's
  "only Thingiverse links") runs that test's rule before the commit (the
  full check of e07134c, 2026-11-11).
- A stand-in a test inserts (a score, a parts list) copies every field of
  its type from the code, never only the ones the test reads (the ID card
  test's score had no closedParts and the page broke: the full check of
  f4ee882, 2026-11-19).
- Code a test runs with its own clock (`now`) writes that clock, never the
  database's `now()` (the weekly look's test, written for 9 November,
  failed from 11 November).
- After a merge moves a route folder, the type check fails on stale route
  types: refresh them with `next typegen` and a short `next dev` for each
  build folder (.next, `NEXT_DIST_DIR=.next-e2e`); deleting .next/dev is
  refused. A merge that changes schema.prisma needs `npx prisma generate`
  before its commit (the pre-commit type check refuses it otherwise).

## Pages

- Ready copies: nothing that reads the database is made at build time
  (build with no database and read the route table); ready-copy pages use
  the *ForCopy loaders, never `connection()`; the site's actions call
  revalidatePath.
- A new build folder goes into .gitignore, .prettierignore and eslint's
  ignores before the build; tsconfig.json is restored after it.
- Nothing in the root layout adds a role or a landmark to every page.
- Code the browser or the tests import keeps its pure parts out of files
  that load lib/db.
- A box that scrolls sideways is `position: relative`; every page is swept
  at phone width for sideways scroll; a page showing repository text is
  screenshot with real data at 390 px (long unbroken addresses included).
- An effect's cleanup never closes a dialog; "seen" is written when shown;
  a form sent by JavaScript has method="post"; a loading state ends with
  its navigation (tested with Back) and never dims the page.
- A fallback image is `loading="lazy"`; a before/after on one build waits 5
  minutes between runs.
- Never check a new robot's address on the live site before publishing:
  the visit caches "not found", and the published page then kept the title
  "Page not found"; the batch's dry run says whether a page exists. Fixed
  with the site's own signed refresh (peers.ts) sent from inside the web
  container (2026-11-11).

## Data, readers and licences

- Licences from the licence files, never the badge; no root licence =
  NONE (folder licences as notes); a library's licence never covers the
  robot; a robot without a licence is never "Ready to build".
- Origin is the platform's or the organisation's region, never guessed.
- Match a robot by its repository (sourceRepo), never by a slug; before
  calling a find "new", look its repository up on Robotheca (RP1, live
  since 16 October, was proposed as new on 10 November).
- Before a robot's hardware licence is read from its repository, check
  that the repository holds the hardware (CAD, print or board files): a
  creator may keep it in another one (Upkie's is upkie/upkie_parts, its
  creator said on 16 November; the page read upkie/upkie).
- Before a render, a 3D viewer or Sim-ready is trusted, check the model's
  folder is the robot itself, not a bundled other robot, an older
  generation or a test bench (Bambot, AlohaMini2, MiniLoong and CocoNuts,
  2026-11-08).
- A hold has two lists: src/lib/model/held.ts hides the 3D viewer only;
  Sim-ready reads src/lib/simulate/held.ts. Check each rule a "held" note
  promises before writing it (2026-11-09).
- Photos chosen by content and looked at by eye; respect the photo
  report's "chosen by hand" flags; a section picking photos by itself uses
  robots scored 80 or more, never one twice, checked by eye on live data; a
  photo Robotheca does not show counts as proof only after a check by eye.
- Cards: judgements (level, category) are always chosen, numbers only when
  stated; the batch file's type wins; before showing a dry run, check every
  card's type and name and every photo.
- Costs: a price only from a column whose currency is known; each new
  table shape gets a unit test; read the source line behind each changed
  figure; a cost only when its sentence prices the whole robot as built;
  hand corrections in cost-corrections.ts; a computed total far from the
  stated one is never shown alone.
- A reader or file-picking rule is run read-only on the live data, each
  pick read, both sides compared, before it is committed; a check that
  blocks publishing is tried on two or three real runs; a re-read takes its
  files from the new reading (reread.ts), and an accessory's file is never
  the robot's (bom-files.ts).
- Matching two tables by time: check which row is written first (a
  question is saved before its LlmSpend rows) and that each match is one
  to one, before trusting a count (2026-11-09).
- A text built from a value is read for every value it takes; a yes/no
  fact read from two places takes the explicit one first.
- Before promising a result: a dry run, the script's flags read, the page
  checked.
- An external API: its current reference and changelog first.

## Sources and outside sites

- robots.txt first, on its own (redirects followed); a block on AI
  crawlers is a no; marketplaces whose terms forbid robots are never read;
  helpers use WebFetch or RobothecaBot (src/lib/bot.ts), never a browser's
  user agent; a research brief starts from the topic's earlier study in
  docs/ and carries these rules.
- Before RobothecaBot reads a new source, even once: /bot's promises read,
  the source added to /bot and asked first.
- A public claim about what the code does reads its value from the code
  and has a test.
- The live database is read or written only with the owner's go; public
  facts come from the live pages.

## The owner, letters and helpers

- Read the owner's answers in OWNER_QUEUE before building a step of a
  plan; check a file the owner names exists before building on it.
- When the owner asks for something, build it, or say plainly it is only a
  plan; a preview shows finished pages only; before judging a layout
  report, read the screen's scaling.
- Letters and issues: numbers only from a source, never an example; what
  the files state or what is unclear, never a legal claim; the owner's
  situation as true today, never a lasting promise.
- A command shown on a page is copied from the creator's own page, never
  composed.
- An assistant change is tested on multi-turn conversations, small talk
  and a typical question, its facts checked by someone else; no model text
  reaches a page without the strict reading.
- A figure the assistant gives comes from the same function as the page
  and is read when it answers, never from text stored before a rule or a
  correction changed it (LeKiwi's €537.65 against the page's €545.80,
  2026-11-10).
- Check what a project's licence actually is before proposing it; a fact
  about an outside file (even from the owner's message) is read again in
  that file the day it is written (GR00T's Hugging Face LICENSE had
  changed the day before the note said it had not, 2026-11-11).
- Every issue or pull request sent to a creator has its comments read in
  each daily report, bots included (Arrow Air's request to sign its
  contributor agreement on Quiver's pull request sat unseen from 10 to 13
  November).
- Helpers get disjoint files; "no git commands" means none, not even to
  read; nobody starts Docker Desktop or an unrelated container.
- A helper's brief says "never delete a file, your own temporary files
  included" in those words ("no file edits" was read as allowing `rm -f`
  on a helper's own scratch file, 2026-11-10).
- Certificates: one agreed retry, then another approach.
- Session crons die with the Claude process: on any resume, check the
  transcript's last activity and the live site before saying a scheduled
  step ran (the 22:07 deploy of 21 November never fired, unseen until 25).
- A lead script for the worker builds its import deps as
  scripts/batch-import.ts does, never from src/lib/import/deps.ts
  ("server-only": tsx refuses it); every new script gets its dry run the
  day it is written, not on deploy night (jp-publish, 25 November).
- After the server restarts, recopy every file a night's step reads
  (scripts and their JSON inputs), and grep live pages with React's
  `<!-- -->` markers removed.
- Deploy archives: `git archive --prefix=app/`, and before the scp
  `tar -tf <archive> | head -1` must print `app/`; the commit id and the
  size don't show a missing prefix (the 27 November try unpacked into
  /srv/robotheca and stopped at the build).
