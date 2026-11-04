# Robotheca — Architecture

## 1. Stack
| Area | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router), TypeScript, React Server Components | SEO for robot pages, one codebase |
| Styling | Tailwind CSS with tokens from DESIGN.md | Fast, matches mockups |
| Database | PostgreSQL + Prisma | Relational data (robots, parts, users) |
| Auth | Better Auth, GitHub provider only, Prisma adapter (`@better-auth/prisma-adapter`) | Creators live on GitHub; import needs it. Chosen over Auth.js on 2026-10-04: Auth.js is in security-only maintenance and v5 is still a beta |
| GitHub API | Octokit, server-side token + user token | Repo tree, license, raw files |
| 3D | three.js, `urdf-loader`, STLLoader, OrbitControls | URDF assembly + STL parts |
| YAML / schema | `yaml` + Ajv (JSON Schema 2020-12) | robot.yaml validation |
| LLM (import pre-fill, facts, translations) | Provider-agnostic interface; Mistral first (decided 2026-10-04), Claude since 2026-10-10 (`LLM_PROVIDER=anthropic`, Haiku 5.5 by default) | One provider to start, switchable without touching the import code |
| i18n | next-intl (en default, fr, zh) | Interface translations |
| Tests | Vitest (unit), Playwright (e2e) | |
| Hosting | One Hetzner Cloud server in Germany (CX33), Docker Compose: Caddy (HTTPS), the app, the worker, PostgreSQL; Hetzner backups and a nightly encrypted dump to Scaleway Object Storage (decided 2026-10-07, deploy/). Postponed 2026-10-09: until the app needs it, robotheca.org is the static pages in site/ on GitHub Pages | European, GDPR-friendly; one server that also runs the uploads sandbox |

Check the current versions and APIs of these libraries before using them.

Versions set up in Phase 0 (2026-10-04): Next.js 16.3, React 19.2, Tailwind 4.3
(tokens live in `src/app/globals.css` under `@theme`, there is no
`tailwind.config`), Prisma 7.10 with the `@prisma/adapter-pg` driver adapter
(Prisma 8 was only a release candidate), Vitest 5, Playwright 1.63, Node 24.
Local Postgres 17 runs in Docker (`docker-compose.yml`, port 5433).

### Environment variables
`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GITHUB_CLIENT_ID`,
`GITHUB_CLIENT_SECRET` (GitHub OAuth app for login), `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET` (Google sign-in, optional: hidden when unset),
`BREVO_API_KEY`, `MAIL_FROM`, `MAIL_REPLY_TO` (email sign-in links,
docs/EMAIL_DNS.md),
`GITHUB_TOKEN` (server token for public API calls), `LLM_PROVIDER`
(`anthropic` or `mistral`); for Claude `ANTHROPIC_API_KEY`,
`ANTHROPIC_MODEL` (default `claude-haiku-5-5`) and optionally
`ANTHROPIC_TRANSLATE_MODEL` (another model for translations only, e.g.
`claude-sonnet-5-5`); for Mistral `LLM_API_KEY`, `LLM_MODEL` (pinned model
ID, default `mistral-small-2603`), `ADMIN_GITHUB_IDS` (numeric GitHub IDs of the admins
who review suggestions), `NEXT_PUBLIC_SITE_URL`. Optional:
`IMPORT_ANALYSES_PER_HOUR` (10 per user), `IMPORT_AI_PER_USER_PER_DAY` (30),
`IMPORT_AI_PER_DAY` (300 in total), `WORKER_CONCURRENCY` (2 jobs at a time),
`WORKER_PORT` (3199, the worker's health check). Tests only: `ROBOTHECA_TEST_MODE=1`
(GitHub and the LLM replaced by `tests/fixtures`, with a banner on every
page) and `IMPORT_ANY_OWNER=1` (refused when NODE_ENV is production).

## 2. Data model (Prisma, `prisma/schema.prisma`)
- **User**: Better Auth's `user` table (id, name, email, emailVerified, image,
  createdAt, updatedAt) plus our fields githubId and login. Better Auth also needs
  its `session`, `account` and `verification` tables: generate them with the
  Better Auth CLI so they match the installed version, never by hand.
- **Robot**: id, slug (unique), name, summary, category (enum), difficulty (enum),
  estimatedCost? + estimatedCostCurrency? (ISO 4217, as the creator states it,
  never converted), handsOnHours, printHours?, tools (string[]),
  hardwareLicense, softwareLicense, commercialUse (YES | NO | UNKNOWN: the
  effective value), commercialUseOverride? + commercialUseNote? (editorial,
  database only, see §6), closedParts (JSON, robot.yaml closed_parts),
  sourceRepo (URL), sourceOwner? (GitHub login of the repository owner, shown as
  "created by @owner"), sourceRef (commit SHA), files (JSON: urdf, parts3d, cad,
  electronics, bom, docs, simulation, images), software (JSON), aiModels (JSON),
  specs (JSON), partLinks (JSON, robot.yaml part_links), robothecaPartLinks?
  (JSON { links, evidence }: links added by Robotheca, not by the creator,
  only where the match is certain; database only; the creator's win),
  testedOnHardware (bool), lastTestedAt?,
  buildability (JSON: total + breakdown + hints), status (DRAFT | PUBLISHED),
  robotYaml (text, the source of truth), ownerId? (null until the creator
  claims the robot), createdAt, updatedAt.
- **BomItem**: id, robotId, position, name, category (MOTORS | ELECTRONICS |
  MECHANICAL | SENSORS | OTHER, guessed from the part name), quantity?, unit?,
  unitPrice?, totalPrice?, currency? (ISO 4217), supplier?, supplierUrl?,
  euSupplierUrl?, partFile?. Prices are stored as the BOM writes them, in their
  own currency: never converted, so we never show a computed euro price.
- **BuildStep**: id, robotId, position, title, hours? (only when the creator
  states it), docPath? (robot.yaml `doc`: a file at the pinned commit) or url?
  (robot.yaml `url`: the creator's instructions outside the repository, such as
  a docs site or a video). A build guide is these steps; each opens the
  creator's own instructions (decided 2026-10-05). Recommended, not required,
  to publish; every seed robot has one.
- **Favourite** (was Star until 2026-10-31): userId, and exactly one of
  robotId or softwareId (a CHECK; AI models are software entries),
  createdAt; one row per person and page; at most 1,000 a person. Private:
  read and changed through /api/favourites, shown on /account/favourites,
  in "Download my data", deleted with the account, the robot or the entry
  (docs/ACCOUNTS_PLAN.md a).
- **RobotGuide** (2026-10-31): a step-by-step guide Robotheca wrote from a
  robot's own guide where its licence allows adaptations: robotId, status
  (DRAFT, PUBLISHED, REJECTED, REPLACED), sources (repo, commit, path,
  licence), sections (the original text and lines, the steps, the code
  check, the differences, the rounds), licence, shareAlike, model,
  costUsd, blocking (problems left), who reviewed it and when, a reject
  reason. Written by `npm run guides:write`; shown only once a person
  publishes it on /admin/guides; one PUBLISHED per robot
  (docs/GUIDES_PLAN.md).
- **Build**: id, userId, robotId, completedSteps (int[]: BuildStep positions),
  startedAt, updatedAt.
- **ImportJob**: id, userId, repoUrl, repoOwner, repoName, ref?, commitSha,
  kind (OWNER | SUGGESTION), status (ANALYSED | SUBMITTED | PUBLISHED |
  REJECTED | FAILED), detectedFiles (JSON: the analysis), prefill (JSON: the
  robot card, robot.yaml fields), aiFields (string[]: fields the AI filled and
  the user has not changed), llmUsage (JSON: tokens, for cost tracking),
  errors (JSON: notes on the fill-in and the last publish attempt),
  reviewNote?, reviewedById?, reviewedAt?, robotId? (the robot it created or
  edits).
- **Robot** also keeps how it arrived: addedVia (SEED | OWNER | SUGGESTION),
  suggestedById? ("Suggested by @user"), licenseSources (JSON: each license
  from a license file, robot.yaml, or chosen by the creator on Robotheca).
- **Report** (DSA Art. 16, public beta step 2, 2026-10-11): robotId? (null
  once the robot goes), robotSlug, url, location?, reason (COPYRIGHT |
  PRIVACY | DANGEROUS | MALWARE | FRAUD | CHILD_ABUSE | OTHER_ILLEGAL |
  TERMS), explanation, name?, email? (both required except CHILD_ABUSE,
  Art. 16(2)(c)), userId? (signed in), receiptSentAt? (the confirmation of
  receipt, Art. 16(4)), status (NEW | DECIDED). From "Report this robot"
  (`/robots/<slug>/report`, `src/lib/reports`), read on `/admin/reports`.
  Ten reports an hour per IP address, counted in memory only
  (`src/lib/rate-limit.ts`); the address is never stored.
- **ModerationDecision** (DSA Art. 16(5)-(6), 17; beta step 3): robotId?,
  robotSlug, reportId? (unique; none for an admin's own review),
  decidedById?, action (NO_ACTION | UNPUBLISH | OTHER | RESTORE), change?
  (what OTHER changed), ground? (ILLEGAL | TERMS) and groundDetail? (the law
  or rule, and why), facts, recipientEmail? and statementSentAt? (the
  statement of reasons to the owner, or to whoever suggested the robot; none
  when Robotheca suggested it), reporterNotifiedAt? (the outcome to the
  person who reported). Decided on `/admin/reports` (`src/lib/reports/
  decide.ts`): a person decides, UNPUBLISH sets the robot to DRAFT, "Publish
  it again" (RESTORE) after a review. Reports and decisions are deleted two
  years after the decision by the worker's hourly cleanup.

Rule: `robotYaml` is the source of truth. Other columns are derived from it on
save (so the format stays the standard, not the database):
`src/lib/robots/from-yaml.ts`. After changing `src/lib/auth.ts`, regenerate the
Better Auth tables with `npm run auth:schema` (it keeps the other models).

## 3. GitHub import pipeline
1. **Parse the URL**, accept `github.com/owner/repo` (+ optional branch/path).
2. **Fetch metadata** with Octokit: default branch, latest commit SHA, detected
   license (GitHub license API), README.
3. **Fetch the file tree** (recursive) at that SHA. Enforce limits
   (e.g. max files, max size); skip binaries we don't need.
4. **Classify files** by extension and path:

| Pattern | Meaning |
|---|---|
| `robot.yaml` at root | Our standard: parse and use as truth |
| `*.urdf`, `*.xacro`, `*.mjcf`/MuJoCo `*.xml` | Robot description (3D assembly) |
| `*.stl`, `*.3mf`, `*.obj` | 3D printable parts |
| `*.step`, `*.stp`, `*.f3d`, `*.sldprt`, `*.FCStd` | CAD source |
| `*.kicad_pcb`, `*.kicad_sch`, Gerber files | Electronics |
| `package.xml`, `CMakeLists.txt`, `*.py`, `*.cpp`, LeRobot configs | Software |
| `bom.csv`, `BOM*.csv/xlsx` | Parts list |
| `*.md` in `docs/`, images | Documentation |
| `LICENSE*` | Licenses |

   Checked on 5 real repositories (2026-10-05): meshes in simulator and
   robot-description folders (`sim/`, `simulation/`, `mujoco/`, `gazebo/`,
   `*_description/`…) are not printable parts; a folder is proposed only if
   it holds the files (never the whole repository: Thor splits its parts
   between `stl/` and `mods/stl/`); a `package://` mesh that matches nothing
   is looked for next to the URDF (onshape-to-robot exports, HOPEJr); a URDF
   none of whose meshes are found is never the 3D model.

5. **If robot.yaml exists**: validate it, show errors, go to review.
6. **Else LLM pre-fill**: send README (truncated), the classified file summary
   and detected license. Ask for JSON matching `spec/robot.schema.json`.
   - The README is **untrusted data**: the system prompt says so and the model
     must only extract facts. Validate the output against the schema; drop
     anything invalid.
   - Record which fields were guessed (`aiFields`) and flag them in the UI.
   - Implemented in `src/lib/import/prefill.ts` (Mistral structured output,
     strict JSON schema, `src/lib/llm`): HTML comments are removed from the
     README first (GitHub hides them); every number must be written in the
     README next to its unit or currency ("250 mm", "€120", "9 hours"), or it
     is dropped and counted; licenses and files never come from the model.
     Fields still unchanged need an explicit confirmation before publishing.
   - Licenses come from the license files' text (exact phrases or an
     `SPDX-License-Identifier` line, `src/lib/import/licenses.ts`), with
     GitHub's detection for an unrecognised root license.
7. **Parse the BOM** (CSV or Markdown tables, `src/lib/bom`) into BomItems
   when present. XLSX later.
8. **Review form** (mockups/import.html): user edits fields. Hardware license is
   required to publish. Show the buildability score and what would raise it.
9. **Publish**: store the robot pinned to the commit SHA, generate robot.yaml,
   offer it as a download so the creator can add it to their repo.

**Where it runs (2026-10-05, docs/SECURITY.md §1.3).** The web server only
checks who is asking and queues a job (`ProcessingJob`, in Postgres, claimed
with `FOR UPDATE SKIP LOCKED`); the import pages show "Reading the
repository…" or "Publishing…" and refresh until the job is done. The worker
(`scripts/worker.ts`, `src/lib/import/jobs.ts`) runs steps 2–7 and 9: each
step that reads repository files (`import.analyse`, `robot.check` with the
3D conversion) runs in a new child process (`src/worker/child.ts`) with no
environment, a time limit and a memory limit. The child has no network and
no database: it asks the worker for each file, and the worker checks the
request and applies its own size cap (`src/worker/handlers.ts`). The LLM
call, the rights check and saving stay in the worker. The seed uses the same
child task. A job lost by a stopped worker is queued again once, then the
import shows that it failed.

**After publishing (Phase 7, 2026-10-06): `robot.describe`.** Publishing
queues a `robot.describe` job (`src/lib/describe/job.ts`; seeds and older
robots: `npm run robots:describe -- --missing`). A child task
(`robot.texts`) reads the guide files (the README, an English README beside
it, up to 6 build/wiring documents, `src/lib/robots/guide.ts`), decodes them
(UTF-8, else GB18030), detects Chinese, Japanese or Korean and cuts them into
pieces at headings. In the worker:
- **Facts, every license** (`src/lib/describe/about.ts`): what the robot can
  do, its electronics, its wiring, how to run its software, written in
  English in Robotheca's words (`Robot.about`). A note with a number the
  documents do not state, or with a link, is dropped.
- **The guide in English** (the owner's rules of 2026-10-10 and 2026-10-11,
  `src/lib/robots/guide-rights.ts`), unless the creator opted out
  (`Robot.guideOptOut`, `npm run guide:opt-out`) or the guide has no
  license at all: then the robot page gives the facts only, and earlier
  translations stay stored, unshown, until a license or the creator's
  permission brings them back. Whether the licenses
  (or the creator's permission, `npm run guide:permission`) let anyone
  reuse the guide only changes the credit. Each piece is translated
  (`src/lib/describe/translate.ts`) with its code, HTML tags, link targets
  and web addresses replaced by placeholders the model must keep (2026-10-10);
  a piece whose translation is empty, far longer than the original, loses or
  makes up a placeholder, or links anywhere the original does not, stays in
  the original. Stored in `Translation` for the pinned commit; removed when
  the creator opts out or the file leaves the guide. At most 60,000 characters of original per robot.
  `npm run robots:retranslate` asks again for the pieces left in the
  original, keeping the others; `npm run robots:describe -- --translations`
  translates the guides of robots described before 2026-10-10, keeping
  their facts.
- `DESCRIBE_AI_PER_DAY` (default 40) robots a day; `npm run robots:describe
  -- --report` prints the tokens used.

The robot page shows "What it can do", the build guide (the robot.yaml steps,
then the README in English or as written, from GitHub in the visitor's
browser, with a switch to the original), "Wiring and electronics" (notes,
cables from the parts list, schematics, boards and diagrams from the file
list) and Software (languages and code folders from the file list, how to run
it). Where the license does not let everyone reuse the guide, its credit
says so, with "ask the creator on GitHub" and how creators can have it
removed.

**robot.yaml additions (approved and built 2026-10-10).** `license.documentation`
(SPDX expression, Robot.documentationLicense): the guide's own license; when
present it decides whether the guide and its translation may be reused
(`src/lib/robots/guide-rights.ts`), and the robot page shows it with the
others. `status` (idea, in_progress, built, tested; Robot.projectStatus):
"Ready to build" is never shown for an idea or a project in progress, nor
for a robot without a license (`scoreLabel`, `labelFacts` in
`src/lib/score/buildability.ts`): "Well documented, not finished yet" and
"Well documented, no license" instead.

**Editorial data, database only (2026-10-10).** Robot.customLicenses: licenses
an admin read by hand (`src/lib/import/custom-license.ts`, from
/admin/survey), with an SPDX LicenseRef-… id, the admin's reading of
commercial use (applied as the commercial-use override, with a note), a
note and a link to the text. Robot.relatedRepos: other repositories of a
robot (a variant), set by an admin. An admin corrects the card of a robot
Robotheca suggested while its creator has not claimed it
(`src/lib/robots/admin-edit.ts`, /robots/<slug>/manage).

### 3b. Who may publish (decided 2026-10-05)
- **Owner import:** the signed-in user owns the repository (GitHub user ID
  matches) or is a public member of the owning organisation
  (`GET /orgs/{org}/public_members/{login}`). They review and publish
  directly, and may choose the hardware license. The robot's owner is set.
- **Suggestion:** anyone else. Licenses come only from the repository's
  license files (never from the AI or the form); if they are unclear the
  suggestion cannot be submitted. A submitted suggestion waits in the admin
  review list (`ADMIN_GITHUB_IDS`, numeric GitHub IDs) until an admin
  publishes or rejects it. The page then says "Suggested by @user, created by
  @owner".
- **Creator rights:** the repository's creator (same check) can claim a robot
  suggested by someone else, then edit or remove it.
- `IMPORT_ANY_OWNER=1` makes everyone an owner for local tests; the app
  refuses to run with it when NODE_ENV is production.

Never clone or execute repository code. Fetch raw files via
`raw.githubusercontent.com/{owner}/{repo}/{sha}/{path}` only when needed.

## 4. 3D viewer (decided 2026-10-04: option B with A as fallback)
**Rule:** We never re-host creators' source files. We may store a 3D preview converted from them when the license allows modification and redistribution. Downloads always point to GitHub.

- **Preview (B)**, built at seed/import time (`src/lib/model`), never at
  view time: the URDF is read as data (links, joints, visual meshes, scale,
  colours; size limits), mesh paths are resolved inside the repository
  (relative and `package://`), the STL meshes are assembled into one glTF
  scene with one node per URDF link (or per printable part when there is no
  URDF), then welded, quantized (14-bit) and compressed with meshoptimizer.
  Measured on the 7 seeds: 0.1–1.6 MB per robot instead of 4–61 MB of STL.
  Stored in `RobotModel.previewGlb`, served at
  `/robots/<slug>/preview.glb?v=<commit>-<converter version>` with a
  one-year immutable cache.
- **When a preview is allowed:** the license allows modification and
  redistribution, read as effective commercial use YES (Robotheca is a
  business: non-commercial, no-derivatives and unknown licenses get no
  preview, and an editor override to unknown, like reBot's, counts) and `Robot.previewOptOut` is false. A creator who asks gets the
  preview deleted (`npm run preview:opt-out -- <slug>`); the robot then uses
  the original files.
- **Original files (A)**, the fallback: the viewer loads the URDF and its STL
  meshes from raw.githubusercontent.com at the pinned commit (list and sizes
  from `RobotModel.files`, never from paths read in the browser), capped at
  80 MB per model. urdf-loader reads the URDF, but each mesh name is looked
  up in that list; anything else it would fetch (textures) is blocked, and a
  URDF declaring XML entities is refused.
- Every preview shows its source, commit and license, and a link "View the
  original files from GitHub (size)". Downloads always point to GitHub.
- The viewer (three.js, GLTFLoader with the meshopt decoder, urdf-loader for
  A) is loaded only when the visitor clicks "View in 3D (size)". Code:
  `src/components/robots/model-viewer/` (`panel.tsx` the page part,
  `engine.ts` the three.js scene, `originals.ts` option A); the page data
  comes from `src/lib/model/viewer.ts`.
- Tools: rotate, pan, zoom (OrbitControls), exploded view (move each link away
  from the model's centre), hide part, reset, full screen. A keyboard-usable
  parts list mirrors clicking in the canvas.
- **Click a part:** raycast → link name → card with its mesh file(s) on
  GitHub; if a part_link maps the link or one of its meshes to a BOM line,
  show that line (name, quantity in the list, price, supplier). Links added
  by Robotheca say so: "Linked by Robotheca, not by the creator."
- Errors (bad URDF, missing meshes, no WebGL, failed download): a clear
  message and the link to the originals, never a crash.
- **STEP-only robots (Phase 7, 2026-10-06):** with no URDF and no STL parts,
  the CAD folder's STEP files make the plan (an assembly alone when its name
  says so, otherwise up to 40 parts and 80 MB; 40 MB per file). Publishing
  saves the plan with a "being converted" note and queues `robot.preview`
  (`src/lib/ingest/step-job.ts`): a child task `model.step` converts them
  with occt-import-js (OpenCascade, LGPL-2.1, docs/THIRD_PARTY.md) under
  larger limits (10 min, 2 GB), at most 4 million triangles. Same license
  rule as every preview. Browsers cannot read STEP, so without a preview
  there is no 3D view (the files stay in the project files).
  Since 2026-10-08: the job plans again before converting, with the files'
  real sizes (a Git LFS file is listed with its pointer's size, about 130
  bytes, so each pointer is read, never the file); "configuration" names a
  whole-robot file too (FinsROV); a file too large or with no shapes (a
  SolidWorks assembly that only points to other files) is left out instead
  of failing the preview, and the 3D panel says how many and why; a robot
  without a 3D view says why under its photo (too large, no shapes, too
  detailed, being converted…). The whole-robot assembly is the largest
  file named like one, at any size: when it is too large, no smaller
  assembly or part stands in for it (QingLoong's 1.4 GB master assembly
  had let a "Front Assembly Plate" pass for the robot); parts left out by
  the plan (too large, beyond 40 files or 80 MB) are counted in the note.
- **Storage:** Postgres for the MVP. Move previews to object storage when
  they exceed 1 GB in total or 50 GB of downloads per month, whichever comes
  first. Ask before adding any paid service.

## 5. Buildability score v1 (0–100)
| Component | Points | Rule |
|---|---|---|
| 3D and CAD files | 20 | printable parts present (10) + CAD source present (10) |
| Robot description | 15 | URDF/MJCF present and parses |
| Parts list | 20 | BOM present (5) + share of lines with quantity and price × 10 + share with supplier link × 5 |
| Software | 15 | code present (5) + install instructions found (5) + framework declared (5) |
| Documentation | 15 | README ≥ 1,500 chars (5) + ≥ 3 build steps (5) + images in docs (5) |
| Simulation | 5 | simulation files present |
| Licenses | 10 | hardware license (5) + software license (5) |

| Closed parts | −10 each, at most −20 | parts listed in robot.yaml `closed_parts` (design not open) |

The total never goes below 0. Store total, breakdown and hints (e.g. "Add a
wiring diagram", "Publish the design of the control board"). Later:
parts availability by checking supplier links periodically.

**v2 (the owner's option B, 2026-10-21):** a robot without a URDF, or
without simulation files, is not scored down for it. That part is marked
`counted: false` ("Not counted" on the page, its hint marked optional), the
score is the counted parts' points out of their maximum (`outOf`, 80 with
neither), scaled to 100, then closed parts are taken off. A URDF with
missing meshes still counts (10 of 15). Labels and thresholds are
unchanged. Explained in public at `/score` ("How we score", with the
changes and their dates); change that page with the code.

Built in Phase 9 (`src/lib/score`), measured from what Robotheca reads:
- `facts.ts`: from the file list at the pinned commit, printable parts (STL,
  3MF; not the URDF's meshes), CAD source (STEP, IGES, Fusion, FreeCAD,
  SolidWorks, Inventor, OpenSCAD, Parasolid, Rhino; or a robot.yaml `cad`
  folder, or an external link of type cad), simulation files (MuJoCo,
  Gazebo, Webots, Isaac), code (the languages of the Software section);
  copies of other projects (vendor, third_party) are skipped. The README
  (GitHub's choice of root README): characters a reader sees (no comments,
  tags, image or link addresses; Chinese counted character by character)
  and pictures (from the repository, or attached on GitHub).
- URDF: read at publish; 10 instead of 15 when mesh files are missing.
  Parts list: "with a price" = a unit or total price; a line priced
  without a count ("Several", "-") is one lot (the owner, 2026-10-30; the
  cost shown counts lots only when the creator states no figure). Install and run instructions: the facts read from the documents
  (`Robot.about.howToRun`, Phase 7) for the pinned commit; 0 until read.
- `buildability.ts`: the pure score (same facts, same score), each part with
  its reason and hint; the part with the most points missing is
  highlighted. "No license" (NONE) scores 0.
- Kept outside the repository (decided 2026-10-07): a parts list linked in
  external_links (type bom, e.g. a spreadsheet) counts 10 of 20 when the
  repository has none or a thinner one; code in another repository (a link
  to github.com, gitlab.com, codeberg.org, gitee.com or bitbucket.org, other
  than the robot's own, in a link that is not a shop, video, forum or bom)
  counts 3 of 5. Robotheca can't check either, and the reason says so. With
  neither, the tips ask to link them ("Link to your code").
- Labels (decided 2026-10-07), next to every score: 80 and more "Ready to
  build", 50 to 79 "Buildable with some effort", under 50 "Incomplete
  documentation".
- Home page "Featured robots": robots with a photo and a score of 70 or
  more, the best first (at most eight, `ROW_SIZE` in
  `src/lib/robots/home-rows.ts`). Every other home row has a floor of 50
  (`HOME_FLOOR`, 2026-10-15): no robot under 50 or not scored yet; a type
  row needs 4 robots at 50 or more (`TYPE_ROW_MIN` = `MIN_ROBOTS` in
  `collections.ts`). Explore and collections list every robot.
- Collections (`src/lib/robots/collections.ts`): each has a minimum of
  robots (`Collection.min`) before it is linked anywhere (home band,
  Explore, `/collections`, the sitemap, through `listedCollections`) and
  indexed; its page always answers. 1 for the original collections;
  `MIN_ROBOTS` (4) for those by origin (`from-<country>`, filter
  `origin=XX`, one per country `KNOWN_ORIGINS` of `origin.ts`) and by guide
  language (`guides-in-chinese|japanese|korean`, filter `guide=zh|ja|ko`
  on `RobotSummary.guideFrom`: `guideTranslatedFrom` in `guide-rights.ts`,
  the main guide's `Translation.fromLanguage` for the pinned commit, only
  when the guide is shown), built 2026-10-15.
- Measured when a robot is published: the sandboxed check measures the
  README (`Robot.readmeFacts`) and `saveRobot` stores the score
  (`Robot.buildability`, `Robot.buildabilityScore` for sorting), with the
  commit it was measured at; a score for another commit is never shown.
  Measured again after the robot is described (install instructions).
  Robots whose README was not measured get a `robot.score` worker job (the
  README read in a sandbox). `npm run robots:score -- --all | <slug> |
  --report`.
- Shown on cards, in Explore's "Most buildable" sort, on the robot page
  (Project information and the Buildability panel) and in the import review
  (the score the robot will get, from the analysis and the card).

## 6. Licenses
- One exception to "no buy actions without commercial use" (the owner's
  decision, 2026-10-11): "Order this board" (`Robot.orderLinks`,
  src/lib/robots/order-links.ts) links only to the creator's own shared
  project on PCBWay or Elecrow, where the creator offers their board, so it
  shows whatever the license. No affiliate or referral code, ever.
- Store SPDX identifiers. Classify commercial use by rules (decided
  2026-10-04), checked in this order:
  - NO: any CC-BY-NC* variant.
  - UNKNOWN with a warning: any CC-BY-ND* variant (no derivatives).
  - YES: any license flagged OSI-approved or FSF free/libre in the SPDX
    license list, plus CERN-OHL-*, TAPR-OHL-*, Solderpad (SHL-*), CC0-1.0,
    CC-BY-* and CC-BY-SA-*. The result says why (`basis`: osi_approved,
    fsf_free, open_hardware, creative_commons).
  - UNKNOWN with a warning: anything else, or missing.
- The SPDX data (ids, OSI/FSF flags, deprecated ids, exceptions) is a pinned
  copy of the official list in `src/lib/licenses/spdx-data.json` (3.29.0).
  Refresh it with `npm run spdx:update -- vX.Y.Z`, then run the tests.
- Licenses are SPDX **expressions** (`src/lib/licenses`): ids and operators in
  any capitalisation, `+`, `WITH` exceptions, `LicenseRef-*`. Deprecated ids are
  modernised (GPL-3.0 → GPL-3.0-only). Combining: `AND` is NO if any part is NO;
  `OR` is YES if any part is YES; otherwise UNKNOWN. Custom `LicenseRef-*`,
  unknown ids or exceptions and unreadable expressions are UNKNOWN. A robot
  allows commercial use only if both its hardware and software licenses do.
  Each result carries a reason code for translated explanations.
- **Overrides (database only).** An editor can set `commercialUseOverride`
  with a `commercialUseNote` shown on the page, e.g. reBot DevArm: UNKNOWN,
  "The README asks to contact the creator for commercial use." robot.yaml
  never carries it. The effective `commercialUse` is the override when set,
  otherwise the license result; reseeding keeps an existing override. Seeds
  set it in `seed/seed-options.json`.
- Never show buy/affiliate actions when commercial use is NO or UNKNOWN.
- Always show attribution: creator, source link, license.

## 6b. robot.yaml module (`src/lib/robot-yaml`)
One module, no Node.js APIs: used by the server, the browser (import review
form) and the CLI (`npm run robot:validate <file>`).
- `parseRobotYaml(text)` → robot or errors; `validateRobot(data)` for data from
  forms, JSON or the LLM; `generateRobotYaml(robot)` writes the file (spec field
  order, values quoted so YAML 1.1 readers agree; refuses invalid robots).
- Every error has a stable `code`, a `path` (`build_steps[2].title`), `params`
  and, when known, a `line`. `message` is the English fallback; the interface
  translates by code.
- Untrusted input limits (`limits.ts`, also written in the spec): 64 KB, 32
  levels of nesting, 50 alias expansions, duplicate keys rejected, one YAML
  document, YAML 1.2 core tags only. The schema itself requires http(s) URLs,
  paths inside the repository and no `__proto__` keys (`$defs` webUrl,
  repoPath, freeKey); the validator maps those errors to unsafe_url,
  unsafe_path and unsafe_key.

## 6b2. Costs and currencies (decided 2026-10-04)
- Prices are stored and shown in their own currency, never converted.
- **Displayed cost** (`src/lib/robots/cost.ts`): when the parts list is
  complete (every line priced, one currency), the cost is the parts total; if
  it differs from robot.yaml `estimated_cost`, a note says "The README states
  €545.80". Otherwise the robot.yaml figure, if any; when some parts have no
  price the note says "N parts have no listed price; the real cost may be
  higher". (For imported robots the note should name robot.yaml rather than
  the README: Phase 5.)
- **Revised 2026-10-21** (the first mission tests: Microban showed $7,442
  against its creator's $600): the parts total counts the needed parts and
  the cheapest of the creator's options, never optional parts or tools
  (BomItem.section and .group). A total far from the creator's figure (above
  half again, under two thirds) is not shown: the creator's figure is, with
  the parts total in the note. When three quarters of the needed parts are
  priced, the total of those shows as "from …" (never counted as within a
  budget). Without robot.yaml's figure, the cost the creator writes in prose
  (`Robot.statedCost`: a range in the README, "$50-60", or the parts list's
  stated total, "TOTAL:49713CNY") stands in, with its file; a range filters
  by its high end.
- **Budget filter and cost sort only**: amounts are converted to euros with
  the ECB daily reference rates (`src/lib/money`, fetched from
  ecb.europa.eu, cached 6 h, last good rates kept if the ECB is down). Next to
  any non-euro price the page shows "approx. €X (ECB rate, <date>)", or
  "≈ €X" where space is short (cards, list rows, parts tables; the owner,
  2026-10-28). Robots without
  a known cost are hidden when a budget is set, unless "Include robots
  without a price" is ticked: they then come after the robots within budget.
- Explore filters and sorts in memory after one query: fine for the MVP
  catalogue (tens of robots); move to SQL with stored euro amounts if it grows.
- External resources: robot.yaml `external_links` (type bom, docs, video,
  forum, cad, shop; url; label), stored in `Robot.externalLinks`. A `bom`
  link stands in for a parts list kept outside the repository (Open Duck
  Mini v2: a Google Sheet); all links are listed under "Elsewhere". `shop`
  links are only shown when commercial use is allowed (§6).

## 6c. BOM reader (`src/lib/bom`)
Reads a parts list from a CSV file (comma, semicolon or tab; UTF-8 or UTF-16)
or from the Markdown tables of a BOM.md or README.md. Most open robots keep
their BOM as Markdown tables, often with one price and buy link per region.
- A parts table needs a part-name column and a quantity column.
- Several parts tables are read as sections of one list. A later table that
  mostly repeats earlier parts (names compared without notes in brackets) is
  treated as an alternative kit and skipped, or, when it has prices and the
  table before it has none, as the same list with prices (a cost table after
  a parts table) that replaces it. The caller can name the tables instead
  (`tables`, used by seed options).
- Prices: the EUR column and EU buy link are preferred, then USD, then the
  first one; the currency is kept, ranges ("57-61€") and "n/a" stay empty.
- Sections (2026-10-21): each Markdown table keeps the heading above it
  (`section`), and the heading says what its parts are for (`group`):
  "optional" (optional, extras, spares, upgrades), "tools" (tools,
  consumables) or "option" ("Wiring Option A", "Variant 2"); none: needed.
- Price cells (2026-10-21): "$23.90 each" is per piece, "~$2.50 for 20" a
  pack (whole packs are bought), "~$3 (depends on quantity)" the whole line.
  A generic "Price" column on a line of several pieces is settled by the
  total the document states in prose ("costs approximately $567", "$40-55
  USD"): per piece or per line, whichever adds up closer; without one, per
  piece. When unit price × quantity contradicts the line total on most
  lines but the total is a whole number of unit prices, that number is the
  quantity (row numbers read as quantities).
- Untrusted input: 512 KB, 1000 lines, http(s) links only, no HTML kept.

## 6d. What can I build with my parts? (`src/lib/parts`, Phase 8)
- Model numbers are read from each parts-list line when the page loads
  (`model-number.ts`): a token with letters and at least two digits
  (STS3215, XL330-M077-T, ESP32-C3), or a board named in words (Raspberry
  Pi 5, 树莓派4B, Arduino Uno). Not model numbers: values with units, screws,
  pin headers, passives, designators, buses (I2C), I2C addresses, cable
  lengths, a project's own drawing numbers (five or more lines sharing a
  prefix such as ATOM-01-), and lines about something for a part (a frame,
  a power supply, an adapter between two parts). Those lines are generic:
  counted ("plus N parts without a model number"), never matched.
- Spellings compare without case, spaces, hyphens or dots (ESP32-C3 =
  ESP32C3). No aliases between different names (ST3215 and STS3215 stay
  apart): the page asks people to check each line's details.
- `match.ts`: quantities summed per model number (a line without one counts
  as one, and the page says so); "build now" = every model number in
  quantity and every tool; "missing a few" = one to three model numbers or
  tools, with the creator's lines, prices and shop links, and a total only
  when every missing part has a price in one currency. Tools are read from
  robot.yaml `tools` text for seven known tools (`tools.ts`); optional ones
  never count.
- Storage: signed out, the browser (localStorage, never sent); signed in,
  `OwnedParts` (one row per person, checked by `owned.ts`: 200 parts,
  quantities 1–9999, known tools), in "Download my data", deleted with the
  account or when the list is cleared. A browser list moves to the account
  at the first signed-in visit.

## 6e. Try it in the browser (`src/lib/simulate`, `src/components/simulate`, Phase 8)
- `/robots/<slug>/try`, for robots with a URDF whose meshes are STL or OBJ
  and whose files fit the viewer's limit (80 MB). A page of its own: the
  robot page only links to it. Nothing is downloaded until "Start".
- Only for robots that load (item 22.2, the owner, 2026-11-04): the
  worker's `robot.simulate` job (`job.ts`, after each publish; `npm run
  robots:simulate -- --all | --report`) reads the URDF at the pinned commit,
  lists every mesh it names, visual and collision (`urdf-meshes.ts`),
  matches each to a repository file (letter case aside when nothing matches
  exactly, `resolveMeshRef`), and loads the robot with the browser's own
  loader (`compile.ts`) in a sandboxed child, one check at a time. The
  result is kept in `RobotModel.simulation` ({ commit, files, missing, ok,
  source, error }); the button and the page need `ok` at the pinned commit.
- The loader stores each mesh under a short name of its own and rewrites
  the URDF's references to those names in memory: `package://` paths,
  folders and letter case no longer matter. Robotheca never stores a
  changed copy of a creator's file.
- The browser downloads the files from GitHub at the pinned commit (LFS
  followed, `repoFetcher` shared with the 3D viewer) into MuJoCo's virtual
  file system; MuJoCo (`@mujoco/mujoco`, WebAssembly) compiles and steps
  the model; three.js draws each geometry where MuJoCo puts it. A visit
  runs nothing on our servers (the worker's one check per commit runs the
  same loader in its sandbox); URDF and MJCF are data (no DTD allowed, as
  everywhere).
- The creator's MuJoCo scene comes first: a `scene*.xml` beside the URDF or
  in a sibling `xml`, `mjcf` or `mujoco` folder (`plan.ts`). Its includes,
  meshes and textures are read from the XML (`mjcf.ts`) and must all be in
  the repository (case-insensitive match, `../` allowed, absolute paths
  refused). If it can't be used, the URDF runs and the page says why.
- Controls (`control.ts`): the model's motors when it has some (sliders
  over their control range; degrees for position motors), else a target
  per hinge or slide joint within its limits, held by a spring and damper
  Robotheca adds (scaled by `dof_invweight0`, settles in about half a
  second). URDF robots keep a fixed base. Gravity on/off, contact points,
  pause, reset (keyframe 0 when the model has one).
- Not simulated: walking or balancing (the creators' trained controllers).

## 6f. View in your room (`src/lib/model/ar.ts`, Phase 8)
- A button beside "View in 3D", only on phones that can do it: Quick Look
  (iPhone, iPad: a link with rel="ar" is supported) or WebXR immersive AR
  (Chrome on Android). Detected without loading 3D code (`ar-support.ts`).
- Only where the real size is known: URDF robots (metres) and previews made
  from one STEP file (millimetres, scaled by 0.001). Loose STL parts and
  several STEP parts get no button. Only robots with a stored preview (the
  license allows it, the creator has not opted out).
- The stored preview is loaded at real size, standing on its lowest point,
  centred. iPhone: three.js's USDZExporter makes a USDZ in the browser
  (metres, Y up) opened in Quick Look with scaling off. Android: the session
  starts from the tap (browsers require it), then three.js loads; a ring
  shows the surface the camera finds (hit test), a tap places the robot.
  The page shows the real size (width × depth × height). No other service;
  nothing leaves the phone.

## 7. Security and privacy
- Sanitize all rendered Markdown (no raw HTML from repos).
- Rate-limit import and API routes. Cache GitHub responses.
- Minimal personal data (GitHub profile only). Better Auth's user table
  requires an email: the privacy page must say we store it. EU hosting.
- Takedown/contact: "Report this robot" on every robot page (anyone, DSA
  Art. 16), and contact@robotheca.org for creators who want changes (the
  legal notice's contact points, Art. 11 and 12).

## 8. Open decisions (ask before choosing)
- Decided 2026-10-07: platform code AGPL-3.0 (repository private until
  launch); robot.yaml spec text CC-BY-4.0, schema Apache-2.0; hosting as in
  §1 (deploy/README.md).
