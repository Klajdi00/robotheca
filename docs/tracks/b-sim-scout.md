# Track B: simulation and discovery (Sim-ready, the scout)

Branch: `track/b-sim-scout`. Read docs/tracks/README.md first (the rules),
then docs/SIM_REPLAY_PLAN.md (part b), docs/SCOUT_PLAN.md (with the
owner's answers at its top), docs/SIM_LOAD_TIME.md, src/lib/simulate/,
src/components/simulate/, src/app/robots/[slug]/try/.

## Items, in this order

1. **Sim-ready** (BUILD_PLAN 2b; target **15 November**).
   - The badge: a robot is "Sim-ready" when the worker's check shows its
     model loads, holds together and passes the physics checks
     (src/lib/simulate/, RobotModel.simulation); the rule written once, in
     a pure function with unit tests; shown on the robot page's
     Simulation section and the Try page (not on cards: track C owns the
     card).
   - Copy-paste commands for LeRobot, MuJoCo and Isaac Lab, and the free
     command that trains on the user's own Hugging Face account: **copied
     word for word from the creators' own documentation**, each with a
     link to the lines it comes from, as "Use it" does
     (src/lib/software/use-it.ts, its guard findInSource); never a command
     written by you (lessons.md, 2026-11-06). The source files are read
     through fixtures in tests; the real commands are saved on the server
     by the lead, after a review.
2. **The scout** (BUILD_PLAN 2c; target **26 November**), as
   docs/SCOUT_PLAN.md says:
   - GitHub search through the GitHubReader interface (repositories with
     robot topics, files named *.urdf, MJCF scenes, and robotheca.yaml
     files: ROBOTHECA_YAML_PLAN.md part c's search), arXiv cs.RO once a
     day, both tested with fixtures only;
   - each candidate matched by its repository against the catalogue, the
     survey queue and the robots turned down; at most 20 a day; into the
     survey queue with what was found (files, licence from the licence
     files, photo, parts list), non-commercial ones labelled;
   - the daily job in the worker, its alert when it fails, the AI cap
     `SCOUT_BUDGET_USD=5` (the owner's yes);
   - the owner's paste box on /admin/scout: several links at once, each
     read like a scout find; an x.com or twitter.com link is set aside
     with a note, never opened;
   - "Suggest a robot" beside "Import from GitHub" and on Explore, opening
     the signed-in suggestion flow that exists (/import).
   - The real daily run starts on the server only after a deploy and the
     owner's go.

Target end: **26 November**.

## Your files

src/lib/simulate/, src/components/simulate/, src/app/robots/[slug]/try/,
the robot page's Simulation section (as a component of your own),
src/lib/scout/ and src/app/admin/scout/ (new), the worker's jobs and
schedule (src/worker/, src/lib/jobs/), the survey's candidate source
(src/lib/import/survey.ts), docs/SCOUT_PLAN.md and SIM_REPLAY_PLAN.md
(status lines only).

Not yours: src/lib/robot-yaml/, the import's file reading, the guide
(track A); the home page, catalogue, prices, header, cards, 3D viewer
(track C). The header's "Suggest a robot" link: one line in
src/components/layout/site-header.tsx, nothing else there (track C owns
the header; say so in your status when you add it).

## Owner's decisions

- 2026-11-08: a robot that loads only after Robotheca adjusted its
  physics is **not** Sim-ready (as built).
- 2026-11-08: a command with an example path is shown exactly as
  written, with one line saying which of the robot's files goes there
  (as built).
- 2026-11-08: the Sim-ready label shows on no live page until the owner
  has seen a dry run: the lead runs its physics check on the live robots
  (the owner's go to read the live database for this) and shows how many
  pass and fail, with examples. Keep the label off live pages until the
  lead tells you.
- 2026-11-08: track C changed three lines in your files, now on main (the
  Try page, simulator.tsx, src/lib/data/robots.ts: the walking note on
  legged robots only, be743bd). Keep them when you merge main.

## Status

### 2026-11-08 (later)

**Ready for the check: item 1, Sim-ready** (commits up to the one
named "Sim-ready: phone fixes after the screenshots").

What to look at: the robot page's Simulation section and the Try page of
a robot that loaded in MuJoCo, and /sim-ready. Screenshots in
docs/tracks/b-screens/ (390 px and 1440 px, light and dark), taken on a
local server with sample rows (a robot with a passed check, a LeRobot
link, three approved commands from the fixture, and a long unbroken file
path); no page scrolls sideways.

Fixed after looking:
- The Try page scrolled 726 px sideways on a phone: the URDF's path in
  "Files come from GitHub…" never broke. It may now break anywhere.
- The Try page's start box cut its own text at the top and bottom on a
  phone (a fixed 300 px height; it was so before my changes): before the
  simulation starts, the box now grows with its text; once it runs, the
  stage keeps its size. Not checked with a running simulation here (that
  downloads from GitHub): the lead's check should press "Start the
  simulation" once on a phone.
- Two wordings: Hugging Face Jobs no longer says "the same training"
  (LeRobot's own commands may not be above it), and the commands'
  introduction is a full sentence.

For the lead's merge: track C also changed src/components/simulate/
simulator.tsx (the robot's type, for the walking note); my change there
is the start box's classes and one `[overflow-wrap:anywhere]`, near but
not on the same lines.

GitHub refused this session for part of the afternoon ("repository not
found"); access came back, everything is pushed, and main is merged
(b4f1f5e).

**Item 2, the scout: first step done** (478f0bf). Searches GitHub
(robot topics pushed in the last three days; robotheca.yaml, URDF and
MuJoCo files), merges the finds by repository, leaves out forks and
archives, ranks them (robotheca.yaml first, then robot files, then topics
alone), matches each by repository against the catalogue, the survey
queue and the imports turned down, and puts at most 20 new ones a day in
/admin/survey (survey "scout-YYYY-MM-DD") with where and when it found
them. It never publishes and never starts an import. Search has its own
small interface (src/lib/scout/search.ts), so the import's GitHubReader
(src/lib/github, shared) is unchanged. Fixtures only.

**Proposal for the owner (/bot, a public page): needed before the
scout's first real run.** /bot says RobothecaBot reads "only the projects
someone suggests or imports, or that Robotheca adds to its library". The
daily search reads more than that (search results: names, descriptions,
file paths), and arXiv isn't on /bot at all. A suggested line under
"What it reads": "Once a day, GitHub's search (through its API) for new
public robot projects, and arXiv's official API for new robotics papers
that link to hardware; what it finds waits for a person, who decides
whether it is added." I recommend adding it with the deploy that carries
the scout; I won't change /bot without your OK.

**Next**: what the scout found for each candidate (the import's dry-run
reader: files, licence from the licence files, photo, parts list; the
non-commercial label), then arXiv, then the daily job and its alert, the
paste box on /admin/scout, and "Suggest a robot".

### 2026-11-08

**Done today** (item 1, Sim-ready):
- The physics check, in the worker's sandboxed child, right after the
  model loads in MuJoCo (src/lib/simulate/physics.ts): the robot runs
  3 seconds with gravity, held where it starts by the same controls as
  "Try it in the browser" (now shared in control.ts). It records whether
  numbers stay valid, whether MuJoCo had to reset it, how far any part
  moved, how fast parts still move at the end, the masses and inertias,
  joint limits, and motors or effort limits. Kept with the load check
  (RobotModel.simulation.physics, no new column).
- The rule, written once (src/lib/simulate/sim-ready.ts, unit tests):
  Sim-ready = loaded at the pinned commit, as the creator wrote it (a
  simplified detailed mesh is allowed, other physics changes are not),
  not held back after a check by eye, and the physics check passed.
- The label on the robot page's Simulation section (now its own
  component, src/components/simulate/simulation-section.tsx) and on the
  Try page, with the commit and the day of the check, and a new page,
  /sim-ready, that says what it means (added at the end of the sitemap).
- The commands: a table of my own, SimCommand (migration
  20261108124013_b_sim_commands, checked with `prisma migrate diff`: no
  difference). A command is saved only when its code is word for word in
  the project's documentation at a pinned commit (the same guard as "Use
  it"), saved "pending", shown only once a person approved it.
  `npm run sim:commands -- <batch.json>`: a dry run by default; `--apply`
  saves; `--approved-by "<name>"` records who read each one. The
  Simulation section shows the approved ones of a Sim-ready robot
  (LeRobot's and Hugging Face Jobs' only for robots linked to LeRobot),
  each with a link to its lines and, when the command holds an example
  path, which of the robot's files to put there.
- Checks run here: lint, type check, unit tests (1,757 passed), database
  tests (186 passed; the 17 of tests/db/assistant.test.ts cannot run in
  this session, see "Blocked by").

**Commits**: f854684 (physics check, rule, label), cc98c1c (commands).

**For the lead**:
- Shared files touched, small: src/lib/data/robots.ts (three fields:
  simReady, simulationFiles, and simReady in getSimulation), the robot
  page (one import, my section's lines), package.json (one script at the
  end), the sitemap (one line at the end), prisma/schema.prisma (one
  model at the end, CRLF kept). The header is not touched.
- After the deploy, the simulate job checks again every robot that loaded
  before (their stored check has no physics yet), so each gets a
  Sim-ready answer; it downloads their files again. Then the thresholds
  (PHYSICS_LIMITS in physics.ts) should be read against the live results,
  each failure looked at, before the label is trusted.
- No real command is saved yet: I may not read outside sites. The
  sources to read are in docs/SIM_REPLAY_PLAN.md (LeRobot v0.7.0's docs,
  the `lerobot-train --job.target=<flavor>` line), plus MuJoCo's and Isaac
  Lab's own pages on viewing and converting a model. A batch is a JSON
  list of { tool, label, code, sourceUrl, placeholder? }.
- Not done, on purpose: Sim-ready as a catalogue filter (the catalogue is
  track C's).

**Tomorrow**: look at the Simulation section and /sim-ready at 390 px and
on desktop with sample data, then write "Ready for the check"; then start
item 2 (the scout): the GitHub search through GitHubReader, with fixtures.

**Blocked by** (this session's environment, not the code):
- pgvector here is 0.6.0; the assistant's migration needs `halfvec`
  (0.7 or newer), and apt.postgresql.org is refused by the network. I
  applied that one migration to my own test database with `vector` in its
  place (nothing committed), so the other database tests run; the 17
  assistant tests fail here for that reason only. Fix: install pgvector
  0.7+ in the environment's setup script.
- The environment sets ROBOTHECA_TEST_MODE=1, which makes one unit test
  fail (tests/unit/robots/visibility.test.ts, on main too); it passes
  without it. I run the tests with `env -u ROBOTHECA_TEST_MODE`.

**Questions for the owner**:
1. A robot that loads in MuJoCo only after Robotheca changed its masses
   or inertias ("Physics adjusted to run in the browser"): Sim-ready or
   not? Options: (a) not Sim-ready, the creator's own physics fails;
   (b) Sim-ready with a note. **I recommend (a)**: it is built that way;
   one line in sim-ready.ts changes it.
2. Some documentation commands hold an example path ("/path/to/model.xml").
   Options: (a) show the command word for word with one line under it,
   "Replace /path/to/model.xml with where this file is on your computer:
   <the robot's file>"; (b) show only a link to the documentation.
   **I recommend (a)**: it is built that way, and the command stays
   exactly the creator's.
