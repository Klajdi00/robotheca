# Track A: the standard (robotheca.yaml)

Branch: `track/a-standard`. Read docs/tracks/README.md first (the rules),
then docs/ROBOTHECA_YAML_PLAN.md (the plan and the owner's decisions),
spec/robot-yaml-v0.1.md, src/lib/robot-yaml/, src/app/robot-yaml/.

## Goal

robotheca.yaml becomes Robotheca's own open standard: defined, checked,
generated and used here. The name is the owner's decision: `robotheca.yaml`;
`robot.yaml` stays accepted forever.

## Items, in this order

1. **The validator, with part a** (live before 1 December, the owner's
   NLnet application; target **13 November**).
   - /robotheca-yaml/check: paste or upload a file; each error in plain
     words with its line; checked in the browser with src/lib/robot-yaml
     (nothing sent, nothing stored); both file names accepted.
   - The guide moves from /robot-yaml to /robotheca-yaml, with a permanent
     redirect (next.config.ts) and the sitemap updated; every text on the
     site says robotheca.yaml.
   - The import reads `robotheca.yaml` first, then `robot.yaml`
     (src/lib/import/classify.ts and analyse.ts, those lines only); a
     Robocorp robot.yaml still fails the schema and is left out.
   - Each robot's own file at /robots/<slug>/robotheca.yaml, the old
     address redirecting.
   - Tests: unit tests of the errors' wording, a browser test of the page
     (a good file, a broken file, a robot.yaml), the redirects.
   - Not now: renaming spec/ files (part b, the owner's approval).
2. **Spec 1.0, as a proposal** (part b): write docs/robotheca-yaml-1.0-draft.md
   (each field kept, changed or added, and why; the changelog; the CC BY
   4.0 notice) for the owner. Build the schema, the parser for both
   versions and the /robotheca-yaml/spec page only after the owner
   approves the draft (the lead tells you).
3. **The generator and the cost** (part d): paste a repository on
   /robotheca-yaml, Robotheca proposes its file from the import's
   analysis, read through the fixtures in tests; the checker shows the
   total its parts list gives, as robot pages do. The Sim-ready line in
   the checker waits for track B's Sim-ready (say so in your status).
4. **What creators get** (part c, without the file search, which is
   track B's): the weekly look at a repository's newest commit that
   updates the page (a licence change waits for a person), the "Listed on
   Robotheca" badge offered (it exists: /robots/<slug>/badge.svg), the
   visits per week on the robot's manage page (from VisitDay, real
   figures only).
5. **Adoption, drafts only** (part e): the list of 20 projects and, for
   each, a robotheca.yaml made with the generator from the fixtures or the
   repository's facts already in the database seed, and a short plain
   message, in docs/adoption/. Nothing is opened on GitHub: the owner
   approves each one, the lead sends them (at most 5 a day).

Target end: **28 November**.

## Your files

src/lib/robot-yaml/, src/app/robot-yaml/ (becoming src/app/robotheca-yaml/),
src/app/robots/[slug]/robot.yaml/ (and its robotheca.yaml twin),
tools/validate-robot-yaml/ (the public Action's files: changes are
proposed, never published by you), spec/ (only after the owner's
approval), docs/adoption/, docs/robotheca-yaml-1.0-draft.md, the
robot.yaml lines of src/lib/import/classify.ts and analyse.ts,
next.config.ts (the redirects).

Not yours: src/lib/simulate/, src/lib/scout/, the worker's schedule
(track B); the home page, catalogue, prices, header, 3D viewer (track C).

## Owner's decisions

- 2026-11-08: https://robotheca.org/robot-yaml must keep working after the
  move: a permanent redirect to the new guide (/robotheca-yaml), because the
  owner links to it on the Open Robotics forum. Keep any deeper /robot-yaml
  addresses redirecting the same way, and cover it with a browser test.

## Status

(Write here: done today, tomorrow, blocked by, questions for the owner,
"Ready for the check: <commit>".)
