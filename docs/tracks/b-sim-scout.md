# Track B: simulation and discovery (Sim-ready, the scout)

Branch: `track/b-sim-scout`. Read docs/tracks/README.md first (the rules),
then docs/SIM_REPLAY_PLAN.md (part b), docs/SCOUT_PLAN.md (with the
owner's answers at its top), docs/SIM_LOAD_TIME.md, src/lib/simulate/,
src/components/simulate/, src/app/robots/[slug]/try/.

## Added 2026-11-11 (night): the third trial, and three changes (the owner's yes)

The lead's third trial, read only, of 4d4059d on today's searches:
docs/sim-ready/scout-third-trial-2026-11-11.md (60 read, 6 kept, 54
left out; no real robot dropped by its name). **The owner: "Yes to all
three changes. Track B builds them, then you run one more read-only
trial before the scout goes on."** SCOUT stays off.
1. **"Already known" survives a rename**: compare GitHub's repository
   id, or follow the rename (roboninecom/SO-ARM102 came back as new: our
   page stores roboninecom/SO-ARM-102; mini-pupper's
   QuadrupedRobot → mini_pupper is the other known one). Not a rename,
   but the same effect, for your note: enactic/openarm is OpenArm's main
   repository (its website and docs, a different repository id), while
   /robots/openarm is read from enactic/openarm_hardware; whether a
   robot's other repositories (Robot.relatedRepos) count as known waits
   for the owner (the lead asks).
   **The owner's yes (2026-11-11, later): a robot's other repositories
   count as known too** (Robot.relatedRepos, the GitHub ones; on Robotheca
   since 11 November: OpenArm lists enactic/openarm as its main
   repository, so the third trial's #2 must come back "on Robotheca").
   Same unit test style: the trial's real case.
2. **The name rule softened**: a name or description that says
   simulator or model drops a find only when it has no parts list and
   no CAD source outside model folders; otherwise it stays, marked for
   a person to read.
3. **Print files alone count only when there are several**, never one
   STL beside a URDF (Natty093/RetoRoBorregos-Boboticos,
   Neel7780/ROBOFEST_simulink), and never inside a simulation's resources
   (ihmcrobotics/ihmc-open-robotics-software:
   example-simulations/src/main/resources/models/…). Each with a unit
   test on these real cases; then "Ready for the check: <commit>", and
   the lead runs the fourth trial, read only.

## Added 2026-11-11 (later)

- **The descriptions and licence readings are in** the second trial's
  file (39ea54c on main): each find has `description` (GitHub's, or
  null), `license` (the repository's spdx_id as GitHub gives it,
  NOASSERTION included, or null) and `licenseFile` (the path GitHub read,
  or null). Merge main, then aviz and the licence groups.
- **The exact drift (edf5d36) is on main** (cherry-picked by the lead as
  6d013cc; physics and Sim-ready unit tests pass). It goes in the deploy
  before the press week (the owner); after that deploy the lead runs
  `npm run robots:simulate -- --all` before the next dry run. The label
  stays off.

## Added 2026-11-11 (afternoon)

- **The second trial's file lists are on main**:
  tests/fixtures/scout/second-trial-2026-11-09.json (the 20 finds, paths
  only, files only, read through GitHub's API on the server on 11
  November at each default branch; none truncated; the 3 possibly
  buildable named in `possiblyBuildable`). Use it for item 4's unit
  tests.
- **Sim-ready: compare the exact drift** (the owner: "compare the exact
  drift, not the rounded millimetres. Track B does it after the scout
  rule. The label stays off."). physics.ts rounds endDrift to 1 mm
  before comparing it with the 1 cm limit, so openzero's "10 mm" may be
  9.5 to 10.5 mm. After the scout rule: compare the unrounded value
  (keep the rounded one for display if you like), a unit test at the
  boundary, and say in your status which robots change verdict on the
  stored measures. The Sim-ready label stays off until after the press
  week.

## Brief (the owner, 2026-11-10): the scout's tighter rule: start here

Nothing has reached origin from this track since 9 November (09:10):
push a status line first, then merge main (9868dfc is live since 11
November). The owner's answers on the third dry run, the scout's second
trial and the weekly look (docs/sim-ready/dry-run-2026-11-09-third.md):

- **The two drifting arms keep failing** (the 1 cm rule stays).
- **No Sim-ready label yet.** Before it: the lead's "own model" check by
  eye on the five new passes (armsync, micro-dog, open-mabel, openzero,
  popi) and open-quadruped's doubt; then the owner's go. Nothing for you
  to build for the label now.
- **MuJoCo stays at 3.15.0** (docs/sim-ready/mujoco-4-2026-11-10.md):
  4.0 can move results near the 1 cm limit (openzero passes at 10 mm,
  micro-dog at 9 mm) and changes the URDF import of "continuous" joints.
  No upgrade before the owner's go; the comparison plan is in that note.
- **WEEKLY_UPDATES is on** since 2026-11-11 08:08 UTC (the lead, with
  the deploy of 9868dfc). The lead watches the first ticks and the batch
  budget's first week.
- **SCOUT stays off until its hardware rule is tighter. Your item now:**
  1. Count as hardware only a parts list, CAD source files or print files
     **outside** a model's folder (description/, meshes/, assets/, MJCF
     scenes); a robot's meshes inside its model folder are not hardware.
  2. Leave out simulators and collections of models.
  3. Show the licence beside each find (from the licence file, as
     GitHub's check reports it); a find without one is noted, never
     listed as possibly buildable.
  4. Unit tests on the second trial's real finds: the 17 of 20 that were
     not buildable robots must fall out, the 3 possibly buildable stay
     (OperationSmallKat/Marcos, wzli/SlabRobot,
     kevinmcaleer/modulino_smars).
  5. "Ready for the check: <commit>" in your status; the lead then runs a
     third trial (read-only) for the owner before any go on SCOUT.

## Items, in this order

1. **Sim-ready** (BUILD_PLAN 2b; target **15 November**; the label waits
   for the owner's go, brief above).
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

- 2026-11-08: the Sim-ready label shows on no live page until the owner
  has seen a dry run: the lead runs its physics check on the live robots
  (the owner's go to read the live database for this) and shows how many
  pass and fail, with examples. Keep the label off live pages until the
  lead tells you.
- 2026-11-08: track C changed three lines in your files, now on main (the
  Try page, simulator.tsx, src/lib/data/robots.ts: the walking note on
  legged robots only, be743bd). Keep them when you merge main.
- 2026-11-08: a robot that loads only after Robotheca adjusted its
  physics is **not** Sim-ready (as built).
- 2026-11-08: a command with an example path is shown exactly as
  written, with one line saying which of the robot's files goes there
  (as built).
- 2026-11-08: "Suggest a robot" goes on the Import page and on Explore,
  not in the header.
- 2026-11-08 (the lead): item 1 is live (57513cf), the label off. The dry
  run on the 64 live robots with a URDF: 26 pass, 38 fail, 0 waiting.
  First reasons: still moving after 3 s (13), joints with no motor and
  no effort limit (9), adjusted physics (3), URDF not read (6), the rest
  one each. To look at before the label is trusted: OpenFigure passes
  after moving 0.83 m (did it fall over, under the 1 m floor?); Asimov 1
  fails only on its 10 gripper joints that follow driven ones (mimic or
  coupled joints counted as "no motor").
- 2026-11-08 (the owner): the label stays off. Every result is in
  docs/sim-ready/dry-run-2026-11-08.md. Look at the two doubts above,
  and say whether "still moving after 3 seconds" is too strict: 7 robots
  fail on that alone (3 near the 0.5 m/s limit, 4 clearly unstable; the
  table is in that file). Propose any change before the label goes on.
- 2026-11-08 (the lead): export.arxiv.org's robots.txt is
  "User-agent: * / Disallow: /".
- 2026-11-08 (the owner): **no arXiv**. The scout searches GitHub only (a
  paper counts only when it links a GitHub project with hardware files,
  and the GitHub search should find those anyway). Put arXiv behind its
  own switch, off, and keep /bot naming only what runs (GitHub's search).
  Then the lead tries the scout on the server, copies deploy/watch.sh and
  shows the owner the first finds before SCOUT=on.
- 2026-11-08 (the lead): item 2 and the check's fixes (up to 22a14e2)
  passed the full check and are merged into main, with the two browser
  tests you listed (tests/e2e/scout.spec.ts); live with the next deploy
  (the owner's go). Then the scout's server run and the next dry run.
- 2026-11-08 (the lead): some models are not the robot. MiniLoong passed
  Sim-ready, but its URDF is "tinymal", a quadruped from its training
  code, while the repository is the RL Boy humanoid; AlohaMini2's URDF is
  AlohaMini1's; Bambot's is a Unitree G1 (held, src/lib/model/held.ts).
  A held model should not get a Sim-ready answer either.
- 2026-11-08 (the owner): Sim-ready proposals **A yes** (hold the joints
  only torque or speed motors drive, during the check, as the browser
  already does) and **C yes** (a robot that tips over without its own
  controller does not fail; its page may say it needs its controller to
  stand). **B only if** the next dry run shows robots shaking in place.
  Build A and C now; the lead runs the second dry run once they are merged
  and deployed, and shows the owner. The label stays off until then.
- 2026-11-08 (the owner): a pass on the wrong model does not count. Of the
  26 passes, 3 are not on the robot's own model (miniloong, coconuts: a
  leg test bench, homebot: the SO-101 arm it carries) and open-quadruped
  is doubtful: docs/sim-ready/dry-run-2026-11-08.md. Give no Sim-ready
  answer to a held model (held.ts, now with AlohaMini2 and MiniLoong too).
- 2026-11-08 (the owner): **the weekly look at a repository's newest
  commit** (track A's item 4: it updates the robot's page, a licence change
  waits for a person) moves to you, since you own the worker's schedule.
- 2026-11-08 (the lead): **before you merge main**: track C's item 5 (the
  3D viewer's moving joints, 3a7a40b, now on main) adds a few lines to four
  of your worker files: src/lib/jobs/queue.ts (the job kind
  "robot.urdf-preview"), src/worker/child.ts (the "model.urdf"
  conversion), src/worker/loop.ts (its case) and src/worker/runner.ts (the
  task name). Keep them when you merge main.
- 2026-11-08 (the lead): the scout's trial run on the server (GitHub
  only): 267 found, 3 already on Robotheca, 20 added (the daily cap), 0
  searches failed. But the 20 are mostly not robots one can build:
  coursework, inverse-kinematics libraries, MuJoCo plugins, an objects
  dataset; and they are in alphabetical order (a… to f…), so the cap is
  filled alphabetically inside a tier. Before SCOUT=on: rank inside a tier
  by hardware evidence (print, CAD, board or parts list files) and stars,
  and leave out finds with a URDF or MJCF alone. deploy/watch.sh now
  checks the scout only while SCOUT=on in .env (2b6b0e1, on the server).
- 2026-11-08 (the owner): the scout stays off. Of the trial's 20 finds,
  19 were turned down on /admin/survey; codejeroo/ESP32-Robot (6 STL
  files) waits for the owner. The second trial runs after your ranking
  fix (above). HomeBot and CocoNuts are held too (held.ts): no 3D viewer,
  no Sim-ready answer.
- 2026-11-08 (the lead): fixes A and C (fd65eaf) are merged into
  lead/monday with track C's items, for the deploy before the owner's
  announcement on Monday 9 November (15:00 Paris). After it: the 51
  previews rebuilt (track C), then the second dry run.
- 2026-11-09 (the lead): cf09df0 went live on the night of 8 November
  (the owner moved it forward); the **second dry run** is in
  docs/sim-ready/dry-run-2026-11-09.md: 24 pass, 40 fail (20 on the
  robot's own model, plus open-quadruped). Asimov 1 passes now (fix A);
  giraffe, openfigure and popi fail on "still moving". Four robots shake
  in place (under 1 cm in the last half second): the owner decides on
  proposal B. **Correction of the lead's note above**: src/lib/model/
  held.ts hides only the 3D viewer; sim-ready.ts still passes miniloong,
  coconuts and homebot. Before the label goes on, simReady must answer
  "no" for a robot whose model is held (the doc's "For track B", item 1).
- 2026-11-09 (the owner): **proposal B: yes, with a 1 cm limit, not
  5 cm**: "still moving" judged on `endDrift` over the last half second
  (under 1 cm passes), instead of the fastest instant. **And the held
  models give no Sim-ready result**: a robot whose 3D model is held in
  src/lib/model/held.ts (MiniLoong, CocoNuts and HomeBot; Bambot and
  AlohaMini2 too) gets neither a pass nor a failure reason; the dry run
  prints it apart. **The label stays off** until the owner has seen a
  **third dry run** with both. Write "Ready for the check: <commit>" for
  both (with a unit test each); the lead checks, bundles them in a deploy
  on the owner's go, then runs the third dry run. Also answer items 2 and
  3 of docs/sim-ready/dry-run-2026-11-09.md, "For track B" (why giraffe
  changed; whether nanoloong-bipedal and tinkerv2 are the same model).
  Then, as before: the scout's ranking fix, then the weekly update from a
  repository's newest commit. (The lead, for that update: Thing Tendon
  Hand's repository, SeMinKong/THING, now answers 404 with no redirect,
  and nothing noticed for weeks; the weekly look should tell a person
  when a robot's repository is gone or moved, never change the page by
  itself: docs/reports/lead-readings-2026-11-09.md, part 5.)
- 2026-11-09 (the lead): **your four items are live** (8a64b80, deployed
  at 21:13 UTC). The three runs, in docs/sim-ready/dry-run-2026-11-09-third.md:
  (1) the third dry run: 24 pass, 40 fail; five new passes by the 1 cm
  rule (armsync, micro-dog, open-mabel, openzero, popi), the three held
  models fail with their reason, and **two arms that passed now fail**
  (panther-robot-arm 2.4 cm, so-arm-102 1.9 cm: a slow, steady drift the
  old speed limit let through): the owner decides; (2) the scout's second
  trial: 20 added, 3 possibly buildable robots, 11 simulation models, 6
  software: a robot's meshes inside a model folder still count as
  hardware; the lead recommends counting only a parts list, CAD source or
  print files outside description/, meshes/, assets/ and MJCF scenes,
  leaving out simulators and model collections, and showing each find's
  licence; (3) the weekly look's tick: 40 looked, 38 unchanged, 2
  re-reading and waiting (licence files changed: 400mm-quadcopter-model,
  agipix-quadrotor), no AI spent; every repository: none gone, 2 renamed
  (mini-pupper, so-arm-102). Wait for the owner's answers before the next
  step.

## Status

### 2026-11-11 (late): the third trial's changes, ready for one more trial

**Ready for the check: 676ad42** (main merged at da521c8). The scout
stays off; one more read-only trial before the owner's go.

1. **A renamed or moved repository is known** (e4e8f50). Robotheca
   stores no GitHub repository id for its robots (the Robot table is not
   mine), so the weekly look, which already notices a move, now stores
   where the repository answers (RobotUpdate.movedTo), and the scout
   counts a find at that address as "on Robotheca". **New migration:**
   20261111152856_b_robot_update_moved_to (one column, one index; it
   also fills the column for the moves already recorded, from their
   reason: tried on a sample row; `prisma migrate diff`: no difference).
   It works once the weekly look has seen the move (each robot once a
   week): SO-ARM-102 and mini-pupper were both recorded on 9 November's
   read, **if those two rows were written to the live table** (the lead's
   read of every repository that day was read-only: if they were not,
   they are recognised after their next weekly look).
2. **A robot's other repositories are known** (676ad42, the owner's yes):
   Robot.relatedRepos is read too, so enactic/openarm comes back "on
   Robotheca" beside enactic/openarm_hardware.
3. **The name rule softened** (3661d94): a name or description that says
   simulator, model or software drops a find only when it has no parts
   list and no CAD source (mechanical or a board) outside model folders;
   with either it stays, its notes starting "Read it first: …". A
   collection of models is dropped whatever it holds.
4. **Print files tightened** (3661d94): nothing below a simulation's
   folder counts (a folder named …sim…, …simulation(s)…, pybullet, webots,
   isaac: IHMC's example-simulations/…/resources/models/…); print files
   alone count only when there are several: one printable file beside a
   robot model, with no CAD, board or parts list, is not hardware (the
   two student projects). One print file with no model anywhere still
   counts (Climbing-Robot stays, under "ask the creator").
- **Tested on**: the second trial's 20 real finds (still 17 dropped, 1
  buildable, 2 to ask); for the third trial's cases, **sample file lists
  shaped as the lead's write-up describes them** (its finds came without
  file lists), and the renamed and related repositories on test rows.
  So the next trial is the first run of changes 3 and 4 on the real
  files of IHMC, RetoRoBorregos-Boboticos and ROBOFEST_simulink.
- Checks: lint, type check, unit tests (2,126), database tests (243
  passed; the 17 assistant tests still need pgvector 0.7+ here).

**What the next trial should show**: SO-ARM102 and enactic/openarm as
"on Robotheca"; IHMC and the two student projects left out;
Climbing-Robot still under "ask the creator"; any find kept with "Read
it first".

**Next**: nothing in my brief moves before that trial.

### 2026-11-11 (night): the scout's tighter rule, ready for the check

**Ready for the check: 4d4059d** (the scout's tighter rule; main merged
at 39ea54c's successor, 031b9fe). The scout stays off.

On the second trial's 20 real finds, with their names, descriptions,
GitHub licence readings and file lists
(tests/unit/scout/second-trial.test.ts): **17 dropped, 1 possibly
buildable (OperationSmallKat/Marcos, GPL-3.0 beside it), 2 under "No
licence found: ask the creator" (wzli/SlabRobot,
kevinmcaleer/modulino_smars)**, as the owner expects. No expected
failure is left.

What the rule is now (src/lib/scout/hardware.ts):
1. Hardware: a parts list anywhere; CAD source, a board (the owner: a
   board counts) or print files outside a model's folder. A top-level
   `meshes/` counts as print files when the repository has no separate
   model folder (the owner's (b), modulino_smars).
2. Left out: simulators, models for them and datasets (by name or
   description), collections (more than 8 folders with a URDF), and
   software that describes itself as a library, toolkit, framework,
   plugin or package for visualisation, simulation, kinematics, dynamics,
   control or planning (aviz). A robotheca.yaml still counts.
3. The licence beside each find, as GitHub reads the licence file; no
   licence file: "No licence found: ask the creator", below the buildable
   finds; a licence file GitHub does not recognise (NOASSERTION): with
   the buildable finds, marked "read it".
- Checks: lint, type check, unit tests (2,105), database tests (237
  passed; the 17 assistant tests still need pgvector 0.7+ here).

**For the lead's third trial (read-only):** the rule was fitted on these
20 finds, so the trial is its first test on finds it has not seen. Worth
reading in it: what was left out as "notBuilds" and "noHardware" (a
buildable robot dropped by its name, such as one named "…-model" or
"…_description", would be a miss), and whether "possibly buildable" now
holds mostly robots.

**Also ready, from this afternoon: the exact drift** (edf5d36): after
its deploy every robot needs a new check before a dry run
(PHYSICS_VERSION 5). The label stays off.

**Next**: nothing in my brief moves before the third trial.

### 2026-11-11 (evening): 19 of 20; waiting for the descriptions

Main merged (4a818f8). **The owner's answer (b) on modulino_smars is
built** (6b977d8): when a repository's model files sit at its top level
and its only "model folder" is a top-level `meshes/`, those files count
as print files. A URDF in its own folder, a description folder beside
`meshes/`, or meshes with no model file at all keep the rule.

**On the 20 real file lists: 19 as the owner expects.** Marcos possibly
buildable; SlabRobot and modulino_smars under "No licence found: ask the
creator"; 16 dropped. **aviz stays open** (kept, should drop; an expected
failure in tests/unit/scout/second-trial.test.ts).

**Not ready for the check yet. Waiting for the lead**: each find's
GitHub description and licence reading (spdx_id, NOASSERTION as it is)
added to tests/fixtures/scout/second-trial-2026-11-09.json as
`description` and `license`. Then: the description rule tested on the
real text (aviz), the licence groups on GitHub's own reading, and
"Ready for the check".
- Checks: lint, type check, unit tests (2,099 passed, 1 expected
  failure: aviz).

### 2026-11-11 (afternoon): the real lists (18 of 20), the exact drift

Main merged (52f3433).

**The file lists** (tests/fixtures/scout/second-trial-2026-11-09.json):
all 20 are there with every path, but **each find has only its name,
commit and paths: no description and no licence reading** (I had asked
for both). The test (tests/unit/scout/second-trial.test.ts, 0a4b5a1)
therefore runs the rule on names and files alone.

**Result: 18 of 20 as the owner expects.** Marcos possibly buildable (a
parts list, print files, a LICENSE file); SlabRobot under "No licence
found: ask the creator" (a parts list, no licence file); 16 of the 17
others dropped. **Not ready for the check**: two are open, each an
expected failure in the test (it turns red the day the rule is right):
1. **modulino_smars is dropped; the owner expects it under "ask the
   creator".** Its ten print files (SMARS Chassis.stl, Modulino
   Holder.stl, battery-9v.stl…) are in `meshes/`, beside its `robot.urdf`,
   and it has nothing else (no parts list, no CAD). Rule 1 of the brief
   says meshes in a model's folder are not hardware; step 4 says this
   find stays. Question 1 below.
2. **aviz is kept (under "ask the creator"); it should drop.** It is a
   visualisation program: 9 STL files in `image_src/`, outside any model
   folder, and nothing in its name says what it is. Its description
   probably does. **For the lead**: the 20 descriptions and GitHub's
   licence readings (spdx_id, NOASSERTION as it is), added to the same
   file as `description` and `license` per find; then I test the
   description rule on real text, and the licence groups on GitHub's own
   reading.
- A board counts as hardware (the owner, 2026-11-11), noted in
  hardware.ts.

**Ready for the check: the exact drift** (edf5d36; the label stays off).
The Sim-ready check stored the last half second's drift rounded to the
millimetre, so 10.4 mm read as 10 mm and passed the 1 cm limit. It is now
stored as measured and compared exact; the reason gives millimetres with
one decimal. PHYSICS_VERSION 5: the stored, rounded measures are no
longer judged, so after the deploy every robot is checked again
(`npm run robots:simulate -- --all`) before a dry run; until then every
robot reads "Checked with an older physics check" (nothing shows: the
label is off). openzero ("exactly 10 mm") and micro-dog (9 mm) are the
two that may change.
- Checks: lint, type check, unit tests (2,094 passed, the 2 expected
  failures above), the simulate and scout database tests.

**Questions for the owner:**
1. **modulino_smars**: its print files sit in a folder named `meshes/`.
   Options: (a) keep rule 1 as written: it drops, and the scout misses
   robots that keep their print files in `meshes/`; (b) count `meshes/`
   as print files when the repository has no separate model folder (its
   URDF at the top level, as here): modulino_smars then goes under "ask
   the creator", but a model-only repository built the same way would
   come back too (none of the other 19 is). **I recommend (b)**, tested
   on the 20 before it is called ready.

### 2026-11-11: the scout's tighter rule built; waiting for the 20 file lists

Main merged (120a861). **Built, not ready for the check yet** (5162590;
the scout stays off):
1. **Hardware** is a parts list, CAD source files (mechanical, or a
   circuit board) or print files **outside** a model's folder:
   description/, meshes/, assets/, urdf/, mjcf/, mujoco/, xacro/, sdf/,
   gazebo/, collision/, visual/ (also with a prefix, my_robot_description),
   and any folder that holds a URDF, xacro, SDF or MuJoCo scene file. A
   parts list counts wherever it is.
2. **Simulators and collections are left out**: by the repository's name
   (sim, simulator, simulation, mujoco, mj, gazebo, isaac, webots, gym,
   env, benchmark, dataset, urdf, description, model, learning, tutorial
   as a word of the name) or its description (simulator, physics engine,
   benchmark, dataset, "collection of models"…); a collection is more
   than 8 folders holding a URDF. A robotheca.yaml still counts.
3. **The licence beside each find**, as GitHub's check reads the licence
   file. The owner's answer of 2026-11-11: a find with no licence file is
   never "possibly buildable"; it goes to a separate group, **"No licence
   found: ask the creator"**, below the buildable finds (the run's order
   and /admin/scout; screenshot at 390 px looked at: no sideways scroll).
   A licence file GitHub does not recognise stays with the buildable
   finds, marked "Licence file not recognised (LICENSE): read it".
- The rule is pure (src/lib/scout/hardware.ts), tested on sample file
  lists. Checks: lint, type check, unit tests (2,084), database tests
  (237 passed; the 17 assistant tests still need pgvector 0.7+ here).

**For the lead: the 20 file lists of the second trial** (step 4 of the
brief; I may not read GitHub). For each of the 20 repositories in
docs/sim-ready/dry-run-2026-11-09-third.md, part 2: its name, its
description, GitHub's licence reading (spdx_id, with NOASSERTION as it
is) and its file paths at the default branch (paths only, from the
tree API). A JSON file on main is enough, for example
tests/fixtures/scout/second-trial.json:
`[{ "fullName", "description", "license", "paths": [...] }]`. The test
then expects 17 dropped, 1 possibly buildable (OperationSmallKat/Marcos)
and 2 in "ask the creator" (wzli/SlabRobot, kevinmcaleer/modulino_smars).

**What could go wrong on the real lists** (why I do not mark it ready):
- A boards-only repository counts as hardware (a KiCad board is CAD
  source): say if the owner wants boards left out.
- SlabRobot or modulino_smars may hold a licence file GitHub does not
  recognise: they would then show under "possibly buildable" with "read
  it", not under "ask the creator". The real lists will tell.
- The five finds named "…-control", diffarticulated, AMO and aviz fall
  out only if their meshes sit inside model folders; if not, the rule
  needs one more turn.

**Next**: the test on the real lists when they arrive, any fix they
show, then "Ready for the check".

### 2026-11-09 (later): waiting for the check, the third dry run and the scout's second trial

**The owner's answers, as built:** "Try it in the browser" stays hidden
for held robots; a creator's own robot is only noted by the weekly look
(the creator updates with "Edit it"). **For track A, through the lead:**
the line "Your repository has a newer commit: update the page" on the
creator's manage page; the weekly look records such robots as
RobotUpdate rows with outcome "creator" (the newest commit in
`toCommit`).

**Ready for the check: d688e81** (with everything since 7137dea; main
merged at d7a8d27): the weekly look tells a person when a robot's
repository is **gone** (GitHub answers 404 or private: deleted or made
private, it cannot say which, as for Thing Tendon Hand) or **moved** (it
answers under another address: GitHub follows a rename or a transfer).
Neither re-reads or changes the page. /admin/scout lists them under
"Repositories gone or moved" (screenshot at 390 px with a long name: no
sideways scroll), and deploy/watch.sh emails when any robot's latest look
found one (only while WEEKLY_UPDATES=on; its query tried on a test
database: a robot that recovered is not counted). deploy/watch.sh is to
be copied to the server with the deploy.

**Waiting for:** the lead's check of this branch, the third Sim-ready
dry run, and the scout's second trial on the server. Nothing else in my
brief moves before them.

### 2026-11-09 (Monday morning)

**Ready for the check** (up to 4839a1e; main merged at dd75df4). The
label stays off until the owner has seen a third dry run.
1. **Held models give no Sim-ready answer** (ecd758e): simReady answers
   "no" for every robot in src/lib/model/held.ts, with its held reason
   (miniloong, coconuts, homebot, bambot, alohamini2). "Try it in the
   browser" is hidden for them too: held.ts says such a robot shows no 3D
   viewer, and the simulator would run the wrong model under its name.
2. **Proposal B, 1 cm** (8795a63): "still moving" means a part moved more
   than 1 cm in the last half second; the end speed and spin are recorded,
   not judged. On the second dry run's numbers: popi, armsync, open-mabel
   and micro-dog pass, openzero is on the line (exactly 1 cm: passes),
   nanoloong-bipedal, tinkerv2 and poppy-humanoid still fail. **No new
   check is needed for the third dry run**: simReady judges the stored
   measures again with today's limits (the measures are unchanged,
   version 4). /sim-ready says so.
3. **The scout's ranking** (06e87ee), from the lead's trial: each new
   find's repository is read through the GitHub API (details and file
   list, at most 60 finds a day, 3 calls each; no file downloaded). A
   robotheca.yaml always counts; otherwise it needs parts to print, CAD,
   a board or a parts list: a URDF or MuJoCo scene alone is left out, as
   are forks, archives and unreadable repositories. Ranked: robotheca.yaml
   first, then the number of build kinds, then stars, then the name.
   /admin/scout shows how many were left out. Ready for the second trial.
4. **The weekly look at a repository's newest commit** (4839a1e), moved
   from track A: once a week per published GitHub robot (at most 40 a
   tick). The same files: noted, the pin stays. Changed files start the
   import's re-read at that commit (the card's words kept); once read,
   changed licence files wait for a person, otherwise the batch's own
   checks decide: Robotheca publishes, or it waits on /admin/suggestions
   with the reasons. A creator's own robot: only noted (question 1). Each
   look is a RobotUpdate row (new migration 20261109083901_b_robot_updates,
   checked with `prisma migrate diff`: no difference). Off until
   `WEEKLY_UPDATES=on` (deploy/env.example); the lead tries it on the
   server first.
- Checks: lint, type check, unit tests (1,997), database tests (218
  passed; the 17 assistant tests still need pgvector 0.7+ here).

**The dry run's two other points:**
- **giraffe** (pass in version 1, fail in version 4): version 3 fixed
  the speed measurement (each part's own centre of mass; version 1 read
  it at a point near the robot's base). Its gripper's swing (16 cm in the
  last half second) was there before and was read too slow. With B it
  still fails, rightly: 16 cm is a real swing, not a shake. Why the
  gripper swings needs its model, which I may not read (GitHub is read
  only through the fixtures here): the lead can try it in "Try it in the
  browser" and watch the gripper.
- **nanoloong-bipedal and tinkerv2**: identical numbers twice. Their
  stored checks list the files each loaded (`files` and `source` in
  RobotModel.simulation): the same paths in two repositories would mean
  one is a copy of the other.

**For the lead:**
- The weekly re-read of a Robotheca robot goes through the import, which
  may ask the AI to fill the card (the batch's own daily limit and budget,
  src/lib/llm/spend.ts), as `npm run robots:reread` does. Worth watching
  on the first week.

**Questions for the owner:**
1. **A creator's own robot** (one who signed in and published it): when
   its repository changes, should Robotheca update the page by itself?
   Options: (a) no: the page keeps its commit and Robotheca only notes the
   newer one; the creator updates with "Edit it" (as built); (b) yes, the
   same as Robotheca's robots (re-read, the checks, a licence change waits
   for a person). **I recommend (a)**, plus a line on the creator's manage
   page, "Your repository has a newer commit: update the page" (the
   manage page is track A's), so the creator stays in charge of their
   page.

### 2026-11-08 (A and C built)

**Ready for the check: Sim-ready fixes A and C** (up to 9e26a1f; the
owner's yes of 2026-11-08). The label stays off.
- **A** (9404d63): during the check, joints that only torque or speed
  motors drive are held by Robotheca's own joint targets, as the browser
  holds a model without motors; position servos keep their own targets.
  The torque-motor arm that swung at 1 m/s now settles and passes.
  `heldJoints` records how many were held.
- **C** (9e26a1f): a free-standing robot that tips over (more than 45°)
  still passes. The rule's answer carries `fallsOver`, and the label then
  says "It falls over in the simulation: standing needs its creator's own
  controller, which the simulation does not run." The 1 m minimum stays.
  /sim-ready says both. Screenshot with the label switched on locally:
  docs/tracks/b-screens/sim-ready-falls-over-phone.png.
- PHYSICS_VERSION 4: once deployed, the simulate job checks every robot
  again, so the second dry run uses A, C, the mimic-joint rule and the
  corrected speed.

**For the second dry run** (from docs/sim-ready/dry-run-2026-11-08.md):
- The "still moving" robots: armsync, openzero, micro-dog, open-mabel,
  poppy-humanoid, nanoloong-bipedal and tinkerv2 should show `heldJoints`
  above 0 if they load a MuJoCo scene with torque motors (then A should
  pass them, or show they fall over: `tiltDegrees`).
- The small hands (aero-hand-open, bidexhand, aharobot, botzo) and
  LeKiwi moved only 2 to 17 cm but read a high end speed and spin: if
  their `endDrift` is under about 1 cm, they shake in place, and that is
  where proposal B (judge on `endDrift`) applies, if the owner agrees.
- nanoloong-bipedal and tinkerv2 gave identical numbers: their stored
  checks list the files each loaded (`files`, `source`); if both load the
  same scene, the import may have picked the same model for two robots.
- Checks: lint, type check, unit tests (1,972), the simulate database
  tests.

**Next**: the weekly update from a repository's newest commit, once the
lead sends its brief (I own the worker's schedule).

### 2026-11-08 (latest): the dry run's three doubts, and proposed fixes

arXiv was already behind its own switch, off by default (`SCOUT_ARXIV`,
f408ee0, below): the scout searches GitHub only.

**What I changed in the check** (b58c865, 194fe67; PHYSICS_VERSION 3, so
the simulate job checks every robot again; the label stays off):
1. **Asimov 1**: a joint that follows a driven one (a URDF mimic joint)
   now counts as driven. Its 10 gripper joints should pass.
2. **"Still moving" was partly measured wrong.** The speed came from
   MuJoCo's `cvel`, whose linear part is taken at a point near the
   robot's root, not at each part, so a part far from the root read too
   fast or too slow. The speed is now each part's own centre of mass over
   one step. Some of the 13 may pass on that alone.
3. **Recorded for the next dry run, never a reason to fail:**
   `tiltDegrees` (how far a free-standing robot tipped), `unheldJoints`
   (joints only torque or speed motors drive, which nothing holds in the
   check), `endDrift` (how far any part really moved in the last half
   second) and `fastestPart`.

**What I found on small test models:** an arm with torque motors hangs
limp in the check and swings (1 m/s after 3 s, so "still moving"); the
same arm with position servos settles at once. A robot with torque
motors needs its creator's controller to hold still, which the check
does not run. That is the likely cause of many of the 13.

**Proposed fixes, for the lead's approval** (after the next dry run,
which shows each robot's `unheldJoints`, `endDrift` and `tiltDegrees`):
- **A. Torque-driven joints:** during the check only, hold the joints
  that only torque or speed motors drive with Robotheca's own joint
  targets, as the browser already holds a URDF robot's joints. The check
  is about the model holding together, not about the creator's
  controller. **Recommended**, if the dry run shows `unheldJoints` on the
  robots still failing.
- **B. Jitter:** if some robots still fail with a high end speed but an
  `endDrift` under 1 cm (parts touching and shaking in place), judge
  "still moving" on `endDrift` over the last half second (for example
  under 5 cm) instead of the fastest instant. Only if the dry run shows
  such robots.
- **C. OpenFigure (0.83 m):** the next dry run gives its `tiltDegrees`.
  Over about 45°, it fell over. Whether that fails is the owner's
  question 2 below (I recommend it does not: the check is about holding
  together). The 1 m minimum stays: it only matters for robots smaller
  than about 33 cm.

### 2026-11-08 (late night): waiting for the lead's runs

**Done** (all pushed; main merged at 5f5ed45):
- **The scout runs on GitHub only** (f408ee0), after the lead found
  export.arxiv.org's robots.txt says "Disallow: /". arXiv sits behind its
  own switch, `SCOUT_ARXIV=on`, off by default; without it no request
  goes to arXiv. /bot (never live with arXiv) now names GitHub's search
  only, in English and Chinese, and a test checks /bot's text does not
  name arXiv. /admin/scout and deploy/env.example say the same.
- **The Sim-ready check, after the lead's dry run** (b58c865, f85f8f5):
  - A joint that follows a driven one (a URDF `<mimic>`, which MuJoCo
    loads as an active joint equality) now counts as driven, through
    chains. Asimov 1's 10 gripper joints should pass that rule now.
  - A free-standing robot's tilt over the 3 seconds is recorded
    (`tiltDegrees`), never a reason to fail until the owner decides
    (question 2 below). For OpenFigure, the next dry run shows it.
  - PHYSICS_VERSION is 2: the simulate job checks every robot again, so
    the lead's next dry run uses the new rules.
  - /sim-ready says a joint may follow one that is driven.
- "Suggest a robot" on Explore now sits in track C's explore-page.tsx
  (one import, one line), since main moved the page there.
- Checks: lint, type check, unit tests (1,898), database tests (206
  passed; the 17 assistant tests still need pgvector 0.7+ here).

**For the lead:**
- "Still moving after 3 s" was the first reason (13 robots). To tell a
  threshold too strict from a real problem, I need three of them with
  their stored measures (`endSpeed`, `endSpin`, `motors`, and whether
  the robot has a free joint): then I can say whether the end speed limit
  (0.5 m/s) or the holding of motor-driven robots is the cause.
- The scout is ready to try on the server in GitHub-only mode (`SCOUT=on`,
  `SCOUT_ARXIV` unset); deploy/watch.sh is to be copied there.

**Questions for the owner:**
1. **arXiv.** Its robots.txt disallows every robot, so by the rules the
   scout does not read it. Options: (a) leave arXiv off; the scout reads
   GitHub only (as built now); (b) write to arXiv (a letter drafted by
   Claude, sent by you) to ask whether the scout may use their API once
   a day, and switch it on only after a yes, with /bot updated first.
   **I recommend (a)** now; (b) later if GitHub alone misses robots that
   papers publish.
2. **A free-standing robot that falls over** in the 3 seconds (a humanoid
   or a dog cannot stand without its own balance controller, which the
   check does not run): Sim-ready or not? Options: (a) it can still be
   Sim-ready: the check is about the model loading and holding together,
   and /sim-ready says such robots may fall without their creators'
   controllers; (b) not Sim-ready when it tips more than 45°. **I
   recommend (a)**: (b) would leave out nearly every legged robot. The
   tilt is already measured, so either rule is one line.

**Next**: nothing in my brief can move before the lead's runs. Waiting
for the results.

### 2026-11-08 (night)

**Ready for the check: item 2, the scout** (up to 31d6fb8). The whole
item: GitHub search and arXiv, matching against the catalogue, the
queue and the robots turned down, at most 20 a day into /admin/survey,
what each candidate holds (licence from the licence files, the
"Non-commercial" label), the daily job and its alert, the paste box and
"Suggest a robot". It needs the four steps under "For the lead, before
`SCOUT=on`" below before its first real run.

Done since the evening:
- **Main merged** (57513cf, with item 1). Main holds my migration
  `20261108124013_b_sim_commands` as it was: it is unchanged here. The
  scout's ScoutRun table, which I had added to that file before item 1
  was merged, is now its own migration, `20261108150000_b_scout_runs`
  (checked with `prisma migrate diff`: no difference). So track B has two
  migrations; the second is not on main yet.
- **The paste box on /admin/scout** (897f55f): several links at once.
  GitHub repositories go to the survey queue as "paste-YYYY-MM-DD",
  matched like scout finds, and the worker reads them (a new `scout.read`
  job). x.com and twitter.com links are set aside with a note and never
  opened, as are other sites and GitHub's own pages. The page also shows
  the last daily runs and what was found in 7 days. "Scout" is at the end
  of the admin menu.
- **"Suggest a robot"** (31d6fb8), as the owner asked (not in the header):
  on the Import from GitHub page, a section under the link box for
  someone who isn't the creator; on Explore, a band under the robots
  (track C's Catalogue is unchanged: the band sits beside it in
  src/app/explore/page.tsx). Both open the suggestion flow that exists.
- Screenshots in docs/tracks/b-screens/ (admin-scout-*, suggest-*), at
  390 and 1440 px, light and dark, signed in as a test admin on a local
  server with sample rows: no page scrolls sideways. One React warning
  found and fixed (a method on a form whose action is a function).
- Checks: lint, type check, unit tests (1,813), database tests (195
  passed; the 17 assistant tests still need pgvector 0.7+ here).
- Not done: a browser test for /admin/scout and the suggest bands. The
  browser tests' database is seeded from real GitHub, which this session
  may not read, so I could not run one, and a browser test is never
  committed before it has passed alone (lessons). Proposed for the lead's
  full check: /admin/scout is a 404 for a visitor and opens for an admin;
  a paste with an x.com link shows it under "Set aside, not opened".

**Next**: waiting for the check and the lead's dry runs (Sim-ready, the
scout). Then the Sim-ready commands batch once the lead has read the
projects' documentation.

### 2026-11-08 (evening)

**Done** (all pushed, main merged at 5a8571c):
- **The Sim-ready label is off by default** (the owner's decision above):
  it shows only with `SIM_READY_LABEL=on`. While off, the label, the
  commands that need it and /sim-ready (a 404, left out of the sitemap)
  are hidden; the worker's check still runs and stores its results for
  the lead's dry run (fceeef0).
- **/bot** (the owner's yes), in English and Chinese: once a day, GitHub's
  search through its API and arXiv's official API, within their published
  limits, what they find waiting for a person. Two other lines changed to
  stay true: "Projects from GitHub only" and "Beyond that daily search".
  A test checks the search spacing against GitHub's limits (fceeef0).
- **What each candidate holds** (c6efa65): the import's own reader (no
  AI) in the sandboxed child: files, licences from the licence files, a
  photo candidate (not looked at), the parts list, a robotheca.yaml. The
  candidate's licence line on /admin/survey says "Non-commercial" when a
  licence file forbids commercial use; its notes say what was found.
- **arXiv** (ab86693): one request a day for the newest cs.RO papers; a
  paper's GitHub link counts only when that repository's file list holds
  hardware (URDF, print, CAD or board files). Each find links the paper's
  abstract page.
- **The daily job and its alert** (2bb632d): an hourly tick in the worker
  (only with `SCOUT=on`), one run a day, each run recorded (ScoutRun). The
  server check (deploy/watch.sh) alerts when the last run failed or none
  finished well for 30 hours; its query and logic were tried on a test
  database for each state. Both switches are in deploy/env.example, off.
- Checks: lint, type check, unit tests (1,807 passed), database tests (193
  passed; the 17 assistant tests still need pgvector 0.7+ here).

**For the lead, before `SCOUT=on`:**
1. Read export.arxiv.org's robots.txt, on its own (this session may not
   read outside sites).
2. Try the job on the server once before switching it on (lessons:
   "a server job is tried on the server"), and read its first finds. The
   GitHub code search queries (`robot extension:urdf`, `mujoco worldbody
   extension:xml`, `filename:robotheca.yaml`) were never sent to GitHub:
   check each answers, and how many finds are robots.
3. Copy the new deploy/watch.sh to the server (it is not part of the app's
   tar).
- My one migration is renamed `20261108124013_b_sim_and_scout` (it now
  holds ScoutRun too). It was never on main or applied anywhere but my
  test databases.
- The scout spends no AI: SCOUT_BUDGET_USD has nothing to cap yet. The AI
  pre-fill happens only when a person imports a candidate, under the
  import's own budget.

**Proposed lesson** (lessons.md is yours): a dev server leaves route
types in `.next/dev/`; after main moves pages, they fail the pre-commit
type check. I moved the folder aside (nothing deleted). Rule: after a
local dev server, move `.next` aside before the next commit if pages
moved.

**Next**: the owner's paste box on /admin/scout (several links at once,
read like a scout find, x.com and twitter.com links set aside with a
note), then "Suggest a robot" beside "Import from GitHub" and on Explore.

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
