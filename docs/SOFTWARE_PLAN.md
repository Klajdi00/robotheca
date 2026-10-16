# The Software catalogue: Phase 10 (approved 2026-10-11, as recommended; started 2026-10-14)

Approved by the owner on 2026-10-11 with every recommendation below; the
phase is in docs/PLAN.md (Phase 10). The section below went into
PLAN.md, and BRIEF.md, ARCHITECTURE.md and DESIGN.md get the matching
changes. Source material: `reports/Open source robotics software survey.md`
and its notes in `research_notes/Open source robotics software survey/`
(figures read on 2026-10-07; both folders are git-ignored, kept on the
owner's computer).

## The counts behind the scope options

Counted on 2026-10-10 with a script
over the report and its notes, not estimated:
- **Notes and report together: 420 different repository links**
  (github.com, gitee.com, gitlab.com; owner/repo, organisation pages not
  counted). Some of these are documentation or citation repositories
  (for example `ros2/ros2_documentation`), not catalogue entries, so the
  real number of entries in option A is lower. It can only be known
  after a cleaning pass.
- **The report's tables: 258 repositories** (251 GitHub, 6 Gitee, 1
  GitLab). This is the curated set: each row has a license read from the
  LICENSE file and a status from one rule (below).
- Of those 258, classified by the words in each row (a first pass that
  the import re-checks: a row naming two repositories gives both the same
  class, and a row with two licenses can be misread):
  - license: 213 licensed, 31 no license file, 14 non-commercial;
  - status: 143 active, 42 maintained, 48 stale, 10 archived, 2
    discontinued, 1 superseded, 1 dead, 11 not stated;
  - **licensed and active or maintained: 161.**
- Robots already on Robotheca (local database, 165 published): 69 state a
  software framework in robot.yaml (arduino 33, ros2 16, ros 12, lerobot
  5, micropython 2, openframeworks 1). 47 have at least one dependency
  file in their stored file list (package.xml 22, Python requirements or
  pyproject 22, platformio.ini 13, other manifests 15). That is a lower
  bound: stored file lists are capped for big repositories.

## Phase 10: Software catalogue

Robotheca's promise is "if a robot is on Robotheca, you can actually
rebuild it". A robot is rebuilt with its software as much as with its
parts: ROS 2 or LeRobot on an arm, PX4 on a drone, Donkeycar on a 1:10
car. This phase adds the open robot software those robots run on, with
the same honesty as robots: the real license read from the license file,
whether it is still maintained, what is closed, and which robots on
Robotheca use it. It is a reference, not a download site: every entry
links to its source; nothing is re-hosted and no code is ever run.

### What is listed
- **Scope (decision 1).** Option A: every project in the survey notes and
  report (up to 420 links before cleaning). Option B, recommended: start
  with the report's curated 258. Publish first the 161 that are licensed
  and active or maintained; then the other 97 with their labels (no
  license, non-commercial, stale, archived, discontinued: those labels are
  the most useful warnings for builders). Notes-only projects come later,
  on request, after the same checks. Changed on 2026-10-14 (the owner's
  answers on docs/software/first-import.md): the 39 entries of that list
  are imported first, six of them outside the survey (Arduino IDE,
  PlatformIO, the Arduino core for ESP32, ESP-IDF, MicroPython, and ROS 1
  as "end of life", with a note recommending ROS 2 for new projects). Why B: every entry needs its license
  read from the file (GitHub's badge was wrong for about a dozen permissive
  projects and missed two non-commercial ones), and 161 entries prove the
  pipeline and the labels before the harder cases.
- **Full-size self-driving (decision 3).** The owner asked for car
  software on 2026-10-07, while the brief keeps real cars out of scope
  ("only small-scale for now"). Recommended: include openpilot and its
  forks, Autoware, Apollo, ADORe and the drive-by-wire projects (the 13
  projects of the notes' "Full stacks and ADAS" table) as "Reference stack:
  not buildable at home", with one line added to the brief; robots stay
  small-scale. The Cars category also holds small-scale stacks (Donkeycar,
  F1TENTH, DeepRacer for existing owners), driving simulators and modules.
- **Categories.** Nine, one per entry: Middleware; Navigation and mapping;
  Perception; Simulators; Cars; Robot arms and industry; Humanoids and
  robot learning; Drones and boats; Microcontrollers and firmware tools
  (the ninth, added by the owner on 2026-10-14). Rule: software made for one kind of
  robot goes to that domain (CARLA → Cars, PX4 → Drones and boats,
  MoveIt 2 → Robot arms and industry, LeRobot → Humanoids and robot
  learning); general-purpose software goes to its kind (ROS 2 →
  Middleware, OpenCV → Perception, MuJoCo → Simulators). PLC, EtherCAT,
  CNC and motor-control firmware (OpenPLC, SOEM, LinuxCNC, SimpleFOC,
  ODrive) go to Robot arms and industry. Tools and runtimes for
  programming microcontrollers in general (Arduino IDE, PlatformIO, the
  Arduino core for ESP32, ESP-IDF, MicroPython) go to Microcontrollers and
  firmware tools; firmware made for one kind of robot stays in its domain
  (PX4 and Betaflight in Drones and boats). A second, filterable tag gives
  the type: framework, library, firmware, simulator, driver or SDK, AI
  model, tool. An editor can change both.
- **Roles, from the report.** Optional, shown when set: "Runs on hardware
  you can build" (Donkeycar, LeRobot on SO-101), "Reference stack" (needs
  industrial or drive-by-wire hardware), "Module" (plugs into a robot).

### Data
- **Software** (new model): slug, name (as the project writes it, with
  the original-script name beside it when different), summary (≤ 200
  characters, written by Robotheca), about (JSON: what it does, what it
  runs on and needs, as stated in its documents, with the document and
  commit), category, type, role?, organisation, country? (only when
  checked on a page, else empty), sourceUrl, platform (GitHub, Gitee,
  GitLab, AtomGit, other), relatedRepos? (a second repository that goes
  with it, as micro-ROS's Agent), sourceRef (the commit the facts were read
  at), status (DRAFT | PUBLISHED), note? (an editorial note shown on the
  entry, as ROS 1's), survey? (the survey's or the first-import list's
  license and status with their date, for the admin's comparison only,
  never shown as a fact), checkedByHandAt? (Gitee and AtomGit).
- **Licenses**: codeLicense (SPDX expression, from the license file at
  sourceRef, "NONE" when there is none), weightsLicense? and weightsSource?
  (the model card), assetsLicense? (AWSIM's assets are CC BY-NC while its
  code is Apache-2.0), closedParts? (name + note, as robot.yaml
  closed_parts: "Isaac Sim's NVIDIA components", "DJI's prebuilt
  libpayloadsdk"), licenseSources (JSON: where each license was read;
  `conflict` when the README and the license file disagree, as for
  Crazyflie, DJI PSDK, BlueOS), commercialUse (YES | NO | UNKNOWN) with
  the editorial override and note, as for robots. These fields mirror the
  robot.yaml additions already approved (licenses for AI model weights and
  closed runtimes), so the spec changes come first (they are a pre-Phase
  10 item).
- **Maintenance**: lastCommitAt (newest commit on the default branch),
  defaultBranch, latestRelease (name + date), archived (GitHub's flag),
  discontinued? (note + source link + date, set by an editor: LGSVL and
  microsoft/AirSim are discontinued but not archived), movedTo?
  (successor or new home), stars? + starsAt? (decision 4), checkedAt,
  checkError?. The status shown is derived by the report's rule: active
  (commit within 90 days), maintained (within 12 months), stale (older),
  archived, discontinued.
- **RobotSoftware** (new link table): robotId, softwareId, how the link
  was found (CREATOR: robot.yaml; FOUND: a dependency file; EDITORIAL: an
  admin), evidence (file and line at the robot's pinned commit).
- **Aliases** on Software (string list): the names that identify it in
  dependency files, kept by editors: pip name (`lerobot`, `mujoco`), ROS
  package prefixes (`rclcpp`, `moveit_`, `nav2_`), PlatformIO and Arduino
  library names (`Simple FOC`), ESP-IDF components.

### Where the data comes from, and how it stays right
- **Seed**: a reviewed JSON file in the repository, made from the report's
  tables (name, link, category, role, notes), loaded as drafts. The admin
  page /admin/software publishes, edits and flags entries (discontinued,
  moved, closed parts, weights license), like /admin/survey.
- **GitHub (automatic)**: a worker job `software.check` per entry, weekly,
  through the GitHub API with the server token: repository facts
  (archived, default branch, stars), the newest default-branch commit, the
  latest release, and, when that commit changed, the license file read by
  Robotheca's own license reader (`src/lib/licenses`, the same as imports:
  never GitHub's `license.spdx_id`). A Mulan PSL v2 header maps to
  MulanPSL-2.0. About 4 calls per entry: about 1,000 a week for 258
  entries, against GitHub's 5,000 an hour for a token; conditional
  requests (ETag) make unchanged answers free. A failed check keeps the
  last good facts with their date and shows the error in the admin page,
  never a guessed value.
- **Gitee (by hand only)**: an editor reads the project's public home
  page and enters the facts with "checked by hand on <date>"; stars "as
  shown on Gitee". No API, raw, tree or clone. No automatic refresh.
- **AtomGit (by hand only, no fetching at all)**: entries written from
  official announcements and GitHub mirrors (OpenLoong, openEuler's ROS
  SIG); the license shows "not verified" until read from a mirror.
  OSHWHub is never accessed.
- **Model weights (decision 7)**: the license from the model card, entered
  by an editor with its link and date, until Hugging Face's terms are read
  and automation decided.
- **Summaries (decision 5)**: written by Robotheca from the README at
  sourceRef with Claude (the README is untrusted text, as in the describe
  job; numbers next to units are checked), reviewed in the admin page
  before publishing. Credited "Written by Robotheca from the project's
  README at commit abc1234". The README itself is linked, never copied.

### Labels
Shown on cards and entry pages, each from data, each with its reason:
- **No license**: no license file ("Source available, no license: all
  rights reserved"). Never called open source.
- **Non-commercial**: code or assets under CC BY-NC*, a non-commercial
  agreement or academic-use terms.
- **Non-commercial weights**: the code is open but the trained model is
  not (GR00T N1.6, the pi0 ports under Gemma terms, GO-1, G0, InternVLA-M1).
- **Closed core**: a proprietary part the software needs, named.
- **Conflicting license statements**: the README and the license file
  disagree.
- **Archived**, **Discontinued** (with the successor when known),
  **Stale** (no commit in 12 months), **Moved** (with the new home).

Commercial use reuses ARCHITECTURE §6 unchanged: the code, weights and
assets licenses are combined with AND (any NO makes it NO); a closed core
makes it UNKNOWN with the closed part named; "No license" is UNKNOWN.
Copyleft (GPL, AGPL) stays YES under the rules, with the note "Modified
source must be published" (and, for AGPL, "also when it runs as a
service"). Software pages never show buy or affiliate actions.

### Software and robots
- **Found without running anything**: robot.yaml `software.framework`
  and `ai_models`; the approved `code` link type; and dependency files
  read as text at the robot's pinned commit: package.xml (XML parser
  with DTDs off, as for URDF), requirements*.txt, pyproject.toml,
  environment.yml, platformio.ini, library.json, library.properties,
  idf_component.yml, package.json, Cargo.toml. setup.py and other files
  that are programs are not read. A dependency becomes a link only when
  it matches an alias exactly; anything else is ignored, never guessed.
- **On the robot page**: the Software section gets "Uses", one line per
  linked entry with its license chip, its labels and how it was found
  ("Stated by the creator in robot.yaml", "Found by Robotheca in
  ros2_ws/src/arm/package.xml", "Linked by Robotheca").
- **On the software page**: "Robots on Robotheca that use it", as robot
  cards, with the same "how it was found".
- **The robot's own commercial-use verdict (decision 6)**: unchanged in
  this phase. Linked software is shown, not counted, because a found
  dependency can be optional or wrong.

### Pages
- **/software**: cards (name, summary, category pill, code-license chip,
  labels, last update, platform; stars if decision 4 says so); search
  (name, summary, organisation); filters (category, type, license: open,
  copyleft, non-commercial, no license; "maintained only": active and
  maintained) in a sheet on phones with the "Filters on" chips, 24 at a
  time with "Show more", exactly as /explore after the phone test. Sort:
  recently updated (default) or name. Empty state: dashed box, one
  sentence, "Clear filters".
- **/software/[slug]**: name, organisation, platform and source link;
  the licenses (code, weights, assets) each with where they were read,
  and the commercial-use note and closed core right under them as warning
  notes (as on robot pages); maintenance (last commit, latest release,
  archived or discontinued with the source, successor); what it does
  (Robotheca's words, credited); "Robots on Robotheca that use it";
  forks and successors.
- "Software" joins the menu when the pages exist (DESIGN: never link to a
  404). Sitemap and page metadata as for robots.
- Interface text in English like the rest of the site; French and Chinese
  come with Phase 13's next-intl for all pages. Accessibility as
  everywhere: real links and buttons, 44px targets, visible focus, labels
  in words, not colour only.
- No fake numbers: every number has its source and date; stars, if shown,
  carry "on GitHub, <date>" and are never added across platforms; no
  download counts, no popularity score.

### What it does not change
- **Brief**: yes, one line: Robotheca also lists the open software robots
  run on, including full-size self-driving stacks as references (decision
  3).
- **robot.yaml**: nothing beyond the changes already approved on
  2026-10-07 (`code` and `dataset` link types, the MuJoCo model field,
  licenses for weights and closed runtimes).
- **Paid services**: none. **Stack**: none (Next.js, Prisma, the worker,
  Octokit, Claude, all already there).

### Cost
- AI (estimate, not measured): about 3,000 input and 300 output tokens per
  summary at Claude Haiku 5.5's $0.10 and $0.50 per million tokens (since
  2026-10-10), about $0.00045 per entry: about $0.07 for 161 entries, $0.12
  for 258, $0.19 for 420. Recorded in the LlmSpend ledger under the batch budget. The weekly
  check uses no AI. For comparison, describing a robot measured about
  $0.0025.
- GitHub API: about 1,000 calls a week for 258 entries (above), free.

**Done when:**
- [ ] The Software and RobotSoftware models exist, with the license,
      maintenance and link fields above; the seed list loads as drafts.
- [ ] Every published entry's code license comes from its license file at
      a pinned commit, never from GitHub's badge; unit tests cover the
      report's cases: Zenoh (EPL-2.0 OR Apache-2.0 under NOASSERTION),
      AimRT (MulanPSL-2.0), Crazyflie (conflict), DJI Payload SDK (closed
      core), AWSIM (non-commercial assets), GR00T N1.6 (non-commercial
      weights), a project with no license file.
- [ ] Commercial use for code + weights + assets + closed core is computed
      by the §6 rules and unit-tested, with its reason.
- [ ] The status rule is unit-tested; LGSVL and microsoft/AirSim show
      "Discontinued" with their successors; archived entries show
      "Archived".
- [ ] The weekly `software.check` job runs within its call budget, keeps
      the last good facts on failure, and shows errors only in the admin
      page.
- [ ] /admin/software lets an admin review, publish, edit and flag
      entries; Gitee and AtomGit entries carry "checked by hand on
      <date>".
- [ ] /software and /software/[slug] match DESIGN.md, work at phone width
      (filters sheet, Show more), have empty states, pass keyboard and
      screen-reader checks, and hold the Lighthouse thresholds.
- [ ] Robot pages show "Uses" with how each link was found; links come
      only from robot.yaml and dependency files read as text (tested on
      the published robots, at least the 47 with a dependency file); no
      repository file is executed.
- [ ] Every number on these pages has its source and date; nothing is
      summed across platforms.
- [ ] AI spend is in the ledger; BRIEF, PLAN, ARCHITECTURE and DESIGN are
      updated.

## Where it goes (decision 2)

Recommended: **right after the pre-Phase 10 items, before uploads.** The
catalogue becomes Phase 10 and uploads move to 11 (dashboard 12, launch
13, Ask this robot 14, Community and ecosystem 15; renumbered 2026-10-11:
13, Ask this robot 14), as when Phase 8 was inserted. Why:
- It costs nothing to build or run (the owner's rule since 2026-10-09:
  monthly costs as low as possible). Uploads need Scaleway storage,
  robotheca-files.org and the server before they can go live.
- It uses the robot.yaml license changes that are already a pre-Phase 10
  item, so it follows them naturally.
- It adds launch content that no other robot site has, without waiting for
  the server.
The other way round (uploads first) makes sense only if the owner wants
uploads open soon after the server is created.

## Build order (2026-10-14)

Each step is committed with its tests; nothing is public before step 8.
1. **Data and seed** (done 2026-10-14). The Software and RobotSoftware models with the
   fields under "Data" (nine categories); `seed/software.json`, the 39
   entries of docs/software/first-import.md (name, repository, category,
   type, role, aliases, the survey's license and status kept only for the
   admin's comparison); `npm run software:seed` loads them as drafts and
   never overwrites an editor's change (an entry whose slug is already
   there is kept as it is). The 39 drafts are in the development database.
1b. **The owner's additions of 2026-10-16** (docs/AI_ASSISTANT.md, Part 3,
   decisions 12, 13, 14, 15, 16). Data: `kind` (SOFTWARE | AI_MODEL, the
   two tabs; existing entries take it from their type), `difficulty`
   (beginner, intermediate, advanced, reference stack, always chosen by an
   editor or the reviewed seed), and a link's relation (USES, found or
   stated; CAN_RUN, linked by an editor with its reason). The seed may also
   carry the organisation, the country with the page it was checked on,
   and the weights license with its source; loading fills only empty
   fields, never an editor's. Labels: "Custom weights terms" (weights under
   terms that allow commercial use with conditions; pi0 and pi0.5 move
   there from "Non-commercial weights"). Space software gets a collection,
   not a category.
   Done 2026-10-16 (24b129e): two migrations, the seed's new fields
   (also the assets license, closed parts and an editor's commercial-use
   reading with its note), loading that fills only empty fields.
1c. **The flagship wave**: the 50 entries of AI_ASSISTANT.md §3.8 (37 new,
   13 already in the seed) as drafts, before the survey's 161. Done
   2026-10-16 (252726d): 78 entries in the seed, 26 software and 11 AI
   models among the new ones; countries only where GitHub's organisation
   profile or a file states one.
2. **Licenses and commercial use.** The code license read by
   `src/lib/licenses` at a pinned commit; weights, assets and closed-core
   fields; commercial use by ARCHITECTURE §6; the report's test cases
   (Zenoh, AimRT, Crazyflie, DJI Payload SDK, AWSIM, GR00T N1.6, no
   license file).
3. **The weekly check.** The `software.check` worker job: repository
   facts, newest commit, latest release, the status rule, ETags, the call
   budget, the last good facts kept on failure.
   Steps 2 and 3 done 2026-10-16 (ac6fef7): one job, queued hourly by the
   worker for the entries due (25 an hour at most), `npm run
   software:check` by hand; license files read only when the newest commit
   changed (an unchanged repository costs three calls, so no ETags yet);
   several licenses or an unknown text left for an editor, whose license
   is kept; the README compared. A local run on 2026-10-16 over the 77
   GitHub entries: 64 code licenses read, 4 without a root license (ROS 2,
   ROS 1, Space ROS: per-package licenses; UnifoLM-VLA's code), 9 left for
   an editor, 9 README conflicts flagged (Zenoh's "EPL-2.0 OR Apache-2.0"
   among them), no failure. These 21 are the admin page's first list.
4. **robot.yaml.** The approved additions (licenses for AI model weights
   and closed runtimes; the `code` and `dataset` link types; the MuJoCo
   model field): the exact fields are shown to the owner before the spec
   changes, since the standard is public.
5. **Robot links.** robot.yaml's framework and the dependency files read
   as text at the robot's pinned commit, matched to aliases; "Uses" on
   robot pages with how each link was found.
6. **/admin/software.** Review, publish, edit and flag; "checked by hand on
   <date>" for Gitee and AtomGit.
7. **Summaries.** Written with Claude from the README at sourceRef,
   reviewed by an admin, in the spend ledger.
8. **/software and /software/[slug]** (ROS 1 shown as "ROS 1 (end of
   life)" with its note), then "Software" in the menu, the
   sitemap, browser tests and Lighthouse; BRIEF, ARCHITECTURE and DESIGN
   updated. Then the rest of the 161, then the 97 others.

## Decisions (approved as recommended on 2026-10-11)

1. **Scope**: B (recommended): the report's 258, the 161 licensed and
   maintained first, then the 97 others with labels; notes-only projects
   later. Or A: everything (up to 420 links before cleaning).
2. **Phase order**: before uploads (recommended), or after.
3. **Full-size self-driving** (openpilot and forks, Autoware, Apollo,
   ADORe, drive-by-wire): included as "Reference stack: not buildable at
   home", with one line added to the brief (recommended, since the owner
   asked for car software); or left out, as the brief says today.
4. **GitHub stars**: shown with "on GitHub, <date>", never summed, not
   used for the default sort (recommended); or not shown at all.
5. **Summaries**: written by Robotheca with Claude and reviewed by an
   admin (recommended, about $0.07–0.19 estimated); or written by hand.
6. **Robots' commercial-use verdict**: unchanged, linked software shown
   only (recommended); or lowered automatically by linked software.
7. **Weights licenses**: entered by hand from the model card with link
   and date (recommended) until Hugging Face's terms are read; or read
   automatically once they are.
8. **Categories**: the eight above, with PLC, EtherCAT, CNC and motor
   control under "Robot arms and industry" (recommended); or a ninth
   category for motors and industrial control.
9. **Gitee and AtomGit entries**: included, written by hand and marked
   "checked by hand on <date>" (recommended); or GitHub only.

Changed on 2026-10-14 (the owner's answers on the first-import list):
decision 1 gains six entries outside the survey (above); decision 8 gains
a ninth category, "Microcontrollers and firmware tools"; ROS 1 gets an
"(end of life)" entry recommending ROS 2 for new projects. The phase
starts before the beta is online, while the beta waits for a server.
