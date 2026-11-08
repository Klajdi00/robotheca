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

- 2026-11-08: the Sim-ready label shows on no live page until the owner
  has seen a dry run: the lead runs its physics check on the live robots
  (the owner's go to read the live database for this) and shows how many
  pass and fail, with examples. Keep the label off live pages until the
  lead tells you.
- 2026-11-08: track C changed three lines in your files, now on main (the
  Try page, simulator.tsx, src/lib/data/robots.ts: the walking note on
  legged robots only, be743bd). Keep them when you merge main.

## Status

(Write here: done today, tomorrow, blocked by, questions for the owner,
"Ready for the check: <commit>".)
