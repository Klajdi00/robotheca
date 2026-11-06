# robotheca.yaml: Robotheca's own standard (the owner, 2026-11-06)

A plan with days. Only the validator (BUILD_PLAN item 2) is built now;
every other part waits for the owner's placement and go.

The idea: the robot description file becomes Robotheca's standard, open
(so creators adopt it and NLnet can fund it) with Robotheca as its home,
where it is defined, checked, generated and used.

## a. The name: robotheca.yaml (the owner's decision)

robot.yaml is already the configuration file of Robocorp / Sema4.ai's
software robots: confusing, and never ours. The file is `robotheca.yaml`;
`robot.yaml` stays accepted forever, so nothing breaks for anyone who
uses it.

- The import reads `robotheca.yaml` first, then `robot.yaml`
  (src/lib/import/classify.ts reads `robot.yaml` only today); a
  Robocorp `robot.yaml` fails the schema and is left out, as now.
- Every text on the site says robotheca.yaml; the guide moves from
  /robot-yaml to /robotheca-yaml with a permanent redirect (the sitemap
  too); each robot's own file is served at /robots/<slug>/robotheca.yaml,
  the old address redirecting.
- The validator is built under the new name from the start
  (/robotheca-yaml/check).
- **Days: 1.5.** Recommended in the same deploy as the validator, so a
  creator who names the file robotheca.yaml after checking it is also read
  by the import (the validator alone: 1 day; with this part: 2.5).

## b. The specification, version 1.0

- From 0.1 (about twenty fields, spec/robot-yaml-v0.1.md) to 1.0: the
  fields reviewed one by one, a changelog, `format_version: "1.0"`, 0.1
  files still valid. Each field change is a change to the standard: the
  owner approves the draft before anything is published.
- The spec under CC BY 4.0, the validator and the GitHub Action under
  Apache-2.0 (the Action, robotheca/validate-robot-yaml, already is). On
  the site: /robotheca-yaml/spec, with the licence named.
- How it changes: Robotheca decides each version; anyone proposes changes
  (a public issue list; publishing it is the owner's OK).
- The Action: the new name, both file names, 1.0; renaming its public
  repository is the owner's OK (GitHub redirects the old name).
- **Days: 3** (draft 1, schema and parser for both versions 1, the spec
  page, changelog and the Action 1).

## c. What a creator gets the moment they add the file

| Part | Days |
|---|---|
| An automatic page: the scout's GitHub search also looks for `robotheca.yaml` files, and a repository with a valid file goes to the survey queue first, its card filled from the file (published as today: by Robotheca's checks, or by a person when a check holds it) | 1.5 (after the scout) |
| The page updates itself: a weekly look at the repository's newest commit; a changed file or new files update the page and its pinned commit; a licence change still waits for a person (as for software) | 2 |
| "Listed on Robotheca" badge for the README: built (/robots/<slug>/badge.svg, text only, no logo); offered on the page and in the generator | 0.5 |
| Visits counted: the page's visits per week on the robot's manage page, from the nightly visit count that exists (real figures only) | 1.5 |
| "I built this" from builders: BUILD_PLAN item 17 (6–8 days, after the lawyer) | not counted again |

**Days: 5.5.**

## d. Tools only Robotheca offers around it

| Tool | Days |
|---|---|
| The validator on the site (BUILD_PLAN item 2) and the GitHub Action (exists) | 1 (item 2) |
| The generator: paste a repository, Robotheca reads it (the import's analysis, its code never run) and proposes its robotheca.yaml to copy, nothing published. Each listed robot already has Robotheca's own file at /robots/<slug>/robot.yaml | 2 |
| The cost from the parts list: the validator shows the total its parts list gives, with the currency and the rate's date, as robot pages do | 1 |
| The Sim-ready check: BUILD_PLAN item 2b (5–6 days), its result written into the file's checker output | 0.5 on top of 2b |

**Days: 3.5** (besides item 2 and item 2b).

## e. Adoption

- A list of the 20 projects where the file matters most (SO-101,
  LeKiwi, MABEL, OpenArm, ORCA Hand, Asimov 1 and the like), each with why.
- For each, a drafted pull request adding its robotheca.yaml (made with the
  generator, checked by hand against the repository, valid in the
  validator) and a short, plain message. Nothing is sent without the
  owner's approval of that pull request; at most 5 a day.
- **Days: 3.5** (the list 0.5; 20 files and messages 2.5; answering the
  creators' comments 0.5, then as they come).

## Days and where it fits

| Part | Days | Where |
|---|---|---|
| Item 2: the validator, as robotheca.yaml | 1 | Now, live before 1 December |
| a. The name in the import, the guide's move, the redirects | 1.5 | Recommended with item 2 |
| b. Spec 1.0, licence, the Action | 3 | Right after the scout (item 2c), before the pull requests |
| d. Generator, cost, Sim-ready output | 3.5 | After b |
| c. Automatic page, updates, badge, visits | 5.5 | After d (needs the scout's GitHub search) |
| e. Adoption pull requests | 3.5 | Last, once 1.0 and the generator exist |
| **In all** | **18** (with item 2) | |

So the order would be: item 2 (+a) → 2b Sim-ready → 2c scout → 2d
robotheca.yaml 1.0 (b, d, c, e, about 15.5 days) → item 3 onwards.
