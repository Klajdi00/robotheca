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

## Status

(Write here: done today, tomorrow, blocked by, questions for the owner,
"Ready for the check: <commit>".)
