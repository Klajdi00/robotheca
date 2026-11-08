# Track C: the site (home, collections, speed, mascot, 3D, workshop)

Branch: `track/c-site`. Read docs/tracks/README.md first (the rules),
then docs/DESIGN.md, docs/REDESIGN_PLAN.md, the owner's design taste
(.claude/rules/lessons.md and docs/DESIGN.md: no "AI-looking" UI, no
chip clouds or stat boxes), docs/load-tests/2026-10-28.md and
docs/ACCOUNTS_PLAN.md (b).

## Items, in this order

1. **Small fixes** (BUILD_PLAN 4): "built on arduino" shows the
   framework's own name; Try it's "Walking and balancing…" line not on
   wheeled robots.
2. **The home page and collections** (item 22.10; target **17
   November**): a numbers band on the home page (real figures only, as
   /numbers counts them), photos on collection cards (robots scored 80 or
   more, never one robot twice: lessons.md), a search box on Collections,
   a currency picker (the visitor's choice kept in the browser, the ECB
   rate and its date always shown; prices stay as the creator states
   them, the converted figure marked approximate). **Proposals first**:
   two or three options for each, as screenshots at 390 px and desktop in
   your status file; build after the owner chooses (the lead tells you).
3. **Ready for a traffic spike** (item 9's code; target **19 November**;
   the owner contacts the press right after): the public pages still made
   at each visit (Explore and its filters, the catalogues, Software, AI
   models, /whats-new, /press, /numbers) served from cached copies where
   their data allows, as robot pages are (revalidate, *ForCopy loaders;
   lessons.md 2026-10-28: nothing that reads the database is made at
   build time, check with a build with no database); cache headers for
   static files; a repeatable load-test script with no new tool
   (scripts/, the method of docs/load-tests/2026-10-28.md), which the lead
   runs on the live site at night after the deploy.
4. **The mascot, design B** (item 6; the design is chosen: see
   docs/OWNER_QUEUE.md item 24 through the lead if unclear).
5. **3D viewer steps 2–3** (item 7): joints that move, "Where the guide
   names it"; the prototype is on branch `viewer-joints` (merge it into
   your branch first).
6. **"My workshop"** (item 8, docs/ACCOUNTS_PLAN.md b): what a person
   owns (tools, budget, parts). It stores new data about people: write
   the /privacy line it needs as a proposal in your status file; the
   owner decides before it goes live.

Target end: **29 November**.

## Your files

src/app/home/, src/components/home/, src/app/collections/,
src/components/catalogue/, src/app/explore/, src/app/software/page.tsx and
src/app/ai-models/ (the catalogue pages), src/lib/money/,
src/components/robots/price.tsx, src/components/robots/robot-card.tsx,
src/components/layout/ (header, footer), the mascot's components,
src/components/robots/model-viewer/, src/app/account/, scripts/load-test*.

Not yours: src/lib/robot-yaml/ and the import (track A);
src/lib/simulate/, src/app/robots/[slug]/try/, src/lib/scout/, the
worker (track B). Track B adds one "Suggest a robot" line in the header:
keep it when you merge main.

## Owner's decisions

- 2026-11-08: "Suggest a robot" goes on the Import page and on Explore
  (track B's), not in the header.
- 2026-11-08: item 3 (f0b0174) checked and merged. The lead updated
  tests/e2e/pages.spec.ts: robots.txt now has four Disallow lines (yours
  adds /ready/latest/), the test counted three (10cc2b2). After the
  deploy the lead runs `npm run load-test -- --base https://robotheca.org`
  at night and puts the output here.

## Status

### 2026-11-08

**Done today**
- Branch `track/c-site` made from main (b68a36f).
- Item 1, small fixes:
  - The score's Software line now says "Built on Arduino" (and "ROS 2",
    "LeRobot"), the name the site uses elsewhere, not robot.yaml's key
    "arduino". Unit test added.
  - Try it's "Walking and balancing need the creators' own controllers…"
    now shows only for robots on legs (humanoids, quadrupeds, hexapods),
    not for wheeled robots, arms or drones (src/lib/robots/legged.ts,
    unit test).

**For the lead**
- Scores are stored, so live robot pages keep "built on arduino" until
  they are scored again: after the deploy, `npm run robots:score -- --all
  --dry` first, then `--all`. Only the Software line's text should change,
  not any number.
- To pass the robot's category to the simulator I touched three lines
  outside my files: `src/app/robots/[slug]/try/page.tsx` (track B's: one
  import and one prop), `src/components/simulate/simulator.tsx` (an
  optional `legged` prop) and `src/lib/data/robots.ts` (`category` added to
  getSimulation's select). Track B may want to know before they merge.
- Cloud setup, two things that made tests fail here, not code problems:
  1. The environment sets `ROBOTHECA_TEST_MODE`, so one unit test
     (visibility) and one database test (import, local-only robots) fail.
     I run `env -u ROBOTHECA_TEST_MODE npm test` and `… npm run test:db`.
     Removing it from the environment's variables would fix it for every
     track.
  2. Ubuntu's pgvector is 0.6.0; the migrations need `halfvec` (0.7 or
     later). I built pgvector 0.8.0 from its source for this session. The
     setup script should install a newer pgvector (the PostgreSQL apt
     repository's `postgresql-16-pgvector`, or a build of v0.8.0).

**Checks**: lint, type check, 1,732 unit tests, 196 database tests pass.

**Ready for the check: be743bd** (item 1). To look at:
a robot page's score (Software line) for an Arduino robot; Try it on a
wheeled robot (no walking line) and on a humanoid (the line shows).

**Tomorrow**: item 2, proposals for the home page's numbers band,
collection card photos, the Collections search box and the currency
picker, with screenshots at 390 px and desktop.

**Blocked by**: nothing.

**Questions for the owner**: none yet.
