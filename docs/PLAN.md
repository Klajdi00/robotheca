# Robotheca — MVP plan

## MVP scope
**In the MVP**
- Home page (hero, search, type chips, featured robots, categories, how it works,
  import call-to-action). See `mockups/catalogue/home.html`.
- Explore page: catalogue with filters (type, budget, level, tools, license) and sort.
- Robot page (`mockups/robot.html`): header, tags, both licenses, Star, Fork
  (link to GitHub fork), Download (link to repo archive at pinned commit),
  3D viewer, click-a-part card, specs, parts list (category filter, search, CSV
  export), build guide with time per step, project info, buildability score,
  quick links, community block (links to the repo's GitHub issues/discussions).
- Import from GitHub (`mockups/import.html`).
- Dashboard, light version (`mockups/dashboard.html`): my robots, drafts,
  my builds with step progress, stars, quick actions. Stats only from real data.
- GitHub login.
- robot.yaml v0.1: spec, JSON schema, parser, validator, generator.
- Buildability score v1.
- i18n: en (default), fr, zh for the interface.
- SEO basics, accessibility, deploy.

**Not in the MVP** (do not build yet)
Marketplace and checkout, Pro plans and payments, cloud simulation, AR view,
our own discussion forum, re-hosting creators' source files (previews only, see
Phase 4), STEP rendering if it slows the MVP
(STL + URDF first), light theme toggle (the dark/light mix of the mockups is
enough), automatic pull requests to creators' repos, imports from Gitee/OSHWHub.

## Phases

**Order changed by the owner on 2026-10-16** (docs/AI_ASSISTANT.md, §4):
after Phase 10 (with "AI models" and the first 50 flagship entries) comes
the build assistant (Phase 14, brought forward), then the Workbench's
levels 1 and 2 (level 2 merged with Phase 12), then uploads (Phase 11) and
launch (Phase 13), photo diagnosis, and the Workbench's level 3 last. The
phase numbers stay as they are.

### Phase 0: Setup
- Next.js + TypeScript + Tailwind + ESLint/Prettier, Prisma + Postgres,
  Vitest, Playwright, GitHub Actions CI (lint, typecheck, tests).
- Design tokens from `docs/DESIGN.md` in the Tailwind config. Fonts loaded.
- Layout shell: top navigation, footer, dark and light sections.
**Done when:** `npm run dev` shows the shell; CI is green; tokens match DESIGN.md.

### Phase 1: robot.yaml standard
- `spec/robot.schema.json` wired into a validator (Ajv). YAML parser.
- License classifier (SPDX id → commercial use: yes / no / unknown).
- Unit tests with the example file and broken files.
**Done when:** the valid example passes; missing required fields and bad enums
fail with readable messages; the license classifier is tested.

### Phase 2: Data model and seed data
- Prisma models from `docs/ARCHITECTURE.md`. Migrations.
- Seed script that loads robots from `seed/*.robot.yaml`.
- Write seed files for real robots from `docs/SEED_CANDIDATES.md`. **Verify each
  repository's license and content first**; skip any robot whose license is unclear.
**Done when:** `npm run seed` loads at least 5 real robots with correct licenses.

### Phase 3: Public pages
- Home, Explore (filters + sort), Robot page, following the mockups.
- Empty states wherever data can be missing, including a robot without a
  photo (Open Duck Mini v2 is the first).
- Robot page: show the cost with its currency, the closed parts
  ("Parts whose design is not open") and the commercial-use note when an
  override is set.
- Server-rendered robot pages with OpenGraph tags and a sitemap.
**Done when:** pages match the mockups at 1440px and work at 390px;
Lighthouse accessibility ≥ 95, performance ≥ 90 and SEO ≥ 90.

### Phase 4: 3D viewer
Rule: We never re-host creators' source files. We may store a 3D preview converted from them when the license allows modification and redistribution. Downloads always point to GitHub.
- At seed/import time, when the license allows it (effective commercial use
  YES; an editor override counts) and the creator has not opted out: convert the URDF (or
  the printable parts) into one compressed glTF preview (meshopt) and store it.
  Otherwise the viewer loads the original files from GitHub (A), capped at 80 MB.
- three.js viewer loaded only when the visitor clicks "View in 3D (size)".
  Tools: rotate, pan, zoom, exploded view, hide part, reset, full screen.
- Click a part (or pick it in the parts list) → card with link name, mesh
  file(s) on GitHub, and BOM data if mapped (`part_links` in robot.yaml).
- Under every preview: source, commit, license, and "View the original files
  from GitHub (size)". Per-robot opt-out: `npm run preview:opt-out -- <slug>`.
**Done when:** works on 3 seed robots with URDF and 2 without; no crash on bad
files; Lighthouse stays at or above the Phase 3 thresholds.

### Phase 5: GitHub login and import
- Better Auth with GitHub and the Prisma adapter. Import flow (see ARCHITECTURE.md): analyse repo, classify
  files, read robot.yaml if present, otherwise LLM pre-fill (Mistral), review
  form, hardware license required, publish, download the generated robot.yaml.
- Import rights (decided 2026-10-05): the repository's owner, or a public
  member of the owning organisation, imports and publishes directly and may
  choose the hardware license. Anyone else can **suggest** a public
  repository: licenses then come only from the repository's license files, a
  suggestion with an unclear license cannot be submitted, and suggestions go
  to an admin review list before publishing. The page then says "Suggested by
  @user, created by @owner". The creator can claim, edit or remove the robot.
- `IMPORT_ANY_OWNER=1` treats everyone as an owner for local tests; refused
  when NODE_ENV is production.
- Test repository: github.com/Klajdi00/robotheca-import-test (test data, with
  a robot.yaml).
**Done when:** import works end to end on 5 test repos; AI-guessed fields are
flagged "please check"; nothing is published without user review; suggestions
reach the admin review list; Lighthouse thresholds hold.

Security additions (docs/SECURITY.md, approved 2026-10-05): a warning on
robot pages whose repository contains programs, scripts or firmware; a note
in every robot's Software section ("Robotheca doesn't review code. Read it
before running it."); no DTDs or external entities in any XML; parsing and 3D
conversion in a separate worker with time and memory limits, never in the web
server; SVG never served. Link checking (Web Risk) moves to Phase 11.

Build guides (decided 2026-10-05): a robot's build guide is its ordered steps,
each opening the creator's own instructions (repository file or, since
robot.yaml `build_steps[].url`, a page outside the repository). Recommended
for imports, not required; every seed has one.

### Phase 6: More ways to sign in
- Google sign-in with Better Auth, no passwords; accounts linked through a
  verified email (docs/SECURITY.md §2). Browsing never needs an account.
- Publishing your own repository still needs GitHub (ownership is proven by
  the GitHub ID).
- Email magic links (Brevo, approved in principle), added at the end of the
  phase once robotheca.org was bought: DNS records in docs/EMAIL_DNS.md;
  real sending starts when the Brevo account exists (created only after the
  owner agrees).
- GDPR (added 2026-10-05): "Download my data" (a JSON export) and "Delete my
  account" (removes the user, sessions and linked accounts; published robots
  stay under their source creator), both on the account page and explained
  on the privacy page.
**Done when:** Google sign-in works end to end, accounts link by verified
email, people can download their data and delete their account, and browser
tests cover it.

### Phase 7: Open projects from China, complete on Robotheca (approved 2026-10-06, done 2026-10-07)
The aim: someone who finds a robot on Robotheca builds it without leaving the
page. Everything they need is there: what the robot can do, the parts, the
3D model, the build guide in English, the wiring, the code and the files.
- Source: `docs/surveys/china-2026-10-05.json`. The 185 projects on GitHub
  are imported now (no letters needed). Gitee-only and OSHWHub projects are
  left out: their rules forbid automated access (they may come later by
  upload, Phase 11). Japan and South Korea come later, same pipeline.
- Licenses: the root `LICENSE` applies to the robot; a sub-folder's own
  license is a note for that folder. The full build guide (text and images)
  is shown, in English, for every robot (the owner's rule since 2026-10-10,
  replacing "only where the license allows reuse": readers who understand
  the guide can then ask the creator for permission). Where the license
  does not let everyone reuse it (no license, non-commercial, no
  derivatives), the credit says so, the translation is there to be read,
  with "Ask the creator on GitHub", and creators can have it removed
  (`npm run guide:opt-out`). Credit and license always shown, in one
  compact block.
- Labels in Robotheca's database (no robot.yaml change): "Work in progress",
  "Competition robot" (RoboMaster, combat sport), "No license".
- The robot page: "What it can do"; the build guide as steps with text and
  images; downloads as buttons on the page (files come straight from GitHub
  at the pinned commit, never copied); wiring and electronics (schematics,
  wiring diagrams, cables from the parts list); software (languages, the
  code's folders, how to flash or run it).
- Project files: browse the repository at the pinned commit like on GitHub:
  folders, code with highlighting, Markdown, images, PDFs, a 3D view of each
  STL/STEP, schematics and PCBs. Shown from GitHub in the visitor's browser,
  never stored, never executed; Markdown sanitised, HTML and SVG shown as
  text.
- 3D: STEP files converted to our preview in the worker's sandbox, so
  STEP-only robots get a 3D view.
- The reader understands Chinese: units and prices (毫米, 公斤, ¥/CNY) and
  parts-list columns (名称, 数量, 单价).
- Translation with Mistral (Claude since 2026-10-10, docs/ARCHITECTURE.md
  §1): a 10-project trial first (Roboto Origin,
  ElectronBot, ESP-Drone, MiniLoong, EDULITE A3, Enterprise-E, Dummy-Robot,
  Micro-Wheeled-Leg, Unitree Qmini, Combat-Robot) to measure the cost; the
  full run within a budget the owner sets.
- Imports come as suggestions from Robotheca, through a bulk review list.
**Done when:** the trial is reviewed and its cost known; the GitHub projects
of the survey are imported through the review list with complete pages
(guide where allowed, 3D, files, wiring, code, labels, credits); Lighthouse
thresholds hold.

### Phase 8: Plan, try, see (approved 2026-10-07, done 2026-10-07)
Three things no robot site offers, built on what Robotheca already reads.
The phases after it moved down by one (buildability 9, uploads 10, after
the owner chose on 2026-10-07; dashboard 11, launch 12); "Ask this robot"
(AI) is Phase 14.
- **What can I build with my parts?** A visitor lists the parts they own,
  picked from the parts that appear in Robotheca's parts lists and named by
  model number ("STS3215", "ESP32-S3", "MG996R"), with quantities, and
  their tools (3D printer, soldering iron). Robotheca shows the robots they
  can build now, and the robots missing only a few parts with the missing
  lines, quantities, prices and supplier links from the creator's own
  list. Parts are matched by the model numbers read from the parts lists
  (Chinese lists too); generic items (screws, cables, filament) are not
  matched, and the result says "plus N generic parts" instead of guessing.
  Kept in the browser without an account; saved to the account when signed
  in (in "Download my data", deleted with the account).
- **Try it in the browser.** Robots with a robot description (URDF, or the
  creator's own MuJoCo model when the repository has one) open in a "Try
  it" view: the robot runs in MuJoCo in the visitor's browser; each joint
  moves within its real limits, gravity can be switched on and off,
  collisions show. When the creator's MuJoCo model has motors, the robot is
  driven by them. Files come from GitHub at the pinned commit in the
  browser, like the 3D viewer: nothing runs on our servers, no repository
  code runs anywhere. Library: MuJoCo's official browser build
  `@mujoco/mujoco` (Google DeepMind, Apache-2.0), loaded only when "Try it"
  is opened. Not in this phase: walking or balancing controllers (they need
  the creators' trained policies).
- **See it on your desk.** On a phone, "View in your room" places the stored
  3D preview at real size: Android through WebXR in Chrome, iPhone through
  Quick Look with a USDZ made in the browser from our preview (three.js,
  already in the viewer). No new library, no third-party service. Only
  where the real size is known: robots with a URDF (metres) and STEP
  assemblies (millimetres). Sets of loose STL parts get no AR button (their
  size and assembly are unknown): never a wrong size. Only robots with a
  stored preview (license allows it, creator not opted out).
**Done when:** listing parts shows buildable and almost-buildable robots
with the right missing lines, tested against all published parts lists;
SO-101 and a quadruped open in "Try it" on desktop and phone with joint
limits respected; AR opens at the right size on an Android phone and an
iPhone; Lighthouse thresholds hold (simulator and AR load only on demand).
Approved 2026-10-07: `@mujoco/mujoco` added; parts lists saved to accounts
(personal data); this order, Phase 8 now and the others after.

### Phase 9: Buildability score (approved 2026-10-07, done 2026-10-07)
Moved ahead of uploads by the owner (2026-10-07): no paid service needed.
A score from 0 to 100 on every robot: how complete its files are for someone
who wants to rebuild it, with what would raise it. v1 exactly as in
ARCHITECTURE.md §5, measured from what Robotheca already reads:
- 3D and CAD (20): printable parts (STL, 3MF) in the repository (10); CAD
  source (STEP, Fusion, FreeCAD, SolidWorks, Onshape link) (10).
- Robot description (15): a URDF that was read at publish (15; 10 when some
  of its mesh files are missing).
- Parts list (20): present (5) + share of lines with a quantity and a price
  (× 10) + share with a shop link (× 5).
- Software (15): code in the repository (5) + instructions to install or
  run it in the documents (5, from the facts Robotheca reads) + framework
  declared (5).
- Documentation (15): README of at least 1,500 characters (5), at least 3
  build steps (5), pictures in the README (5). The README is read at the
  pinned commit.
- Simulation (5): simulation files (MuJoCo, Gazebo, Isaac).
- Licenses (10): a hardware license (5) and a software license (5); "No
  license" scores 0.
- Closed parts: −10 each, at most −20. Never below 0.
Each component keeps its reason ("12 of 20 parts-list lines have a price")
and a hint when points are missing ("Add shop links to the parts list").
Stored per robot with the commit it was measured at (Robot.buildability and
a number column for sorting), recomputed by the worker after every publish
and after the robot is described; `npm run robots:score` for all robots.
Shown:
- Cards: the score (e.g. "Buildability 64").
- Robot page: the score in "Project information", and a "Buildability"
  panel with one bar per component, the weakest highlighted, and the hints
  (written for the creator: "What would make it easier to rebuild").
- Import review: the score the robot will get and what's missing, before
  publishing.
- Explore: sort by "Most buildable".
**Done when:** the score is deterministic and unit-tested (each rule, the
caps, closed parts), computed for every published robot, shown on cards,
robot pages, the import review and in Explore's sort; hints shown; Lighthouse
thresholds hold.

Phases renumbered on 2026-10-11: the software catalogue is Phase 10;
uploads 11, dashboard 12, launch 13, Ask this robot 14, Community and
ecosystem 15. Records dated before 2026-10-11 (docs/OPEN_QUESTIONS.md)
keep the numbers of their day.

### Before Phase 10: robotheca.org online (decided 2026-10-07, changed 2026-10-09)
- The static pages in site/ (coming soon, /bot, privacy, legal notice) go
  online at robotheca.org on GitHub Pages, for free (deploy/README.md), so
  the outreach letters can be sent and Google sign-in published. The
  Hetzner server is postponed until the app or uploads need it; its
  account, SSH key and firewall are ready.
- A public beta checklist (docs/BETA.md), so the owner can decide whether
  to open the site before uploads. Decided 2026-10-11: yes, before Phase
  10 (the section below).
- Then: "Well documented, no license" for robots without a license (done
  2026-10-10, with "Well documented, not finished yet" for an idea or a
  project in progress); the approved robot.yaml changes (done 2026-10-10:
  `license.documentation` and `status`; still to do: the `code` and
  `dataset` link types, the MuJoCo model field, licenses for AI model
  weights and closed runtimes) and the freeze of spec v0.1; why three STEP
  conversions failed.

### Before Phase 10: public beta (decided 2026-10-11; steps approved 2026-10-11)
The owner's order of 2026-10-11: robotheca.org opens to everyone as a beta
before the software catalogue (Phase 10) and uploads (Phase 11), which come
after it. First what docs/BETA.md lists as required, then the Hetzner
server and the deployment. Days are building estimates, the owner's review
not counted.

The owner's decisions with the approval (2026-10-11): "Order this board"
only for a project the creator shared themselves, never one shared by
someone else; the uptime check is a scheduled GitHub Actions workflow;
and guides without a license show facts only: no guide text and no translation on Robotheca (done
2026-10-11; translations made earlier stay stored, unshown, in case a
license or permission comes). A limited fixed-price lawyer review was
first planned; the owner dropped it from the beta on 2026-10-14: its scope
(docs/LAWYER_REVIEW.md) is kept, and a legal review is reconsidered before
any revenue (docs/OPEN_QUESTIONS.md).

1. **Legal pages in the app, and the contact points** (1 day; done
   2026-10-11). `/terms`
   (DSA Art. 14: what is allowed; how moderation works: an admin, a human,
   reviews every report and every suggestion, no automated decisions; how
   to complain), `/legal` (the legal notice of site/legal/, with the
   contact point for authorities, Art. 11, and for users, Art. 12:
   contact@robotheca.org, English and French, answered by a person),
   `/privacy` brought in line with site/privacy/ (Hetzner as host,
   Anthropic, Brevo, Scaleway; guide pictures and withheld photos load
   from GitHub since 2026-10-11, which sees the visitor's IP address).
   Footer links on every page. Written by me (no legal review before the
   beta: the owner's decision, 2026-10-14).
2. **"Report" on every robot page** (1.5 days; done 2026-10-11). A form anyone can use,
   signed in or not, with the elements of DSA Art. 16(2): what and where
   (the page's address filled in, plus a part or file if needed), why (a
   reason category and an explanation), who (name and email; optional
   only for child sexual abuse material, as Art. 16(2)(c) allows), and the
   good-faith statement. An email confirms receipt (Art. 16(4)); reports go
   to a new admin queue, /admin/reports; rate-limited, no tracking.
3. **Decisions and statements of reasons** (1 day; done 2026-10-14). From /admin/reports
   (and when an admin unpublishes a robot for another reason): the admin
   chooses the action (unpublish, hide a file, a label, nothing) and the
   ground (illegal content and which law, or which term), and writes the
   facts. The person who reported is told the outcome (Art. 16(5)); the
   creator, when Robotheca knows their email (an account), gets the
   statement of reasons of Art. 17(3): what was done, the facts, that a
   person decided, the ground, and how to contest it (reply to the email,
   or the courts). Every decision is kept; a report is deleted two years
   after its decision (as /privacy says).
3b. **"Works with AI"** (1.5–2 days; asked by the owner and approved
   2026-10-11; done 2026-10-14). A label on robots whose repository proves they work with
   AI, with the proof shown and linked: runs LeRobot (or `software.framework`
   says so), ships a trained model file, uses AI code (vision, voice, a
   language model). Taken only from the files and Robotheca's notes, never
   guessed; an admin can correct it. An Explore filter and a collection.
   On 2026-10-11, 29 of 196 published robots show such evidence in their
   files. Links between robots and the AI software they run come with
   Phase 10 (the software catalogue stays after the beta). Done 2026-10-14:
   taken from the files at the pinned commit, robot.yaml and Robotheca's
   notes (src/lib/robots/ai.ts), each proof linked on the robot page;
   Explore filter `label=works_with_ai`, collection /collections/works-with-ai;
   an admin hides a wrong label with the label `not_ai`. 29 of 196
   published robots qualify (three only from Robotheca's notes, to check:
   6-dof-robotic-arm, nodehexa, mini-pupper).
4. **Internal procedures** (half a day). In docs/ADMIN.md: telling the
   authorities about a threat to life or safety (Art. 18), the data-breach
   procedure (GDPR Art. 33–34, 72 hours to the CNIL), the record of
   processing activities (Art. 30). The owner accepts the data processing
   agreements of Hetzner, Brevo, Anthropic and Scaleway in their consoles.
   Written 2026-10-14: docs/ADMIN.md (the procedures and the record of
   processing) and docs/DPA.md (per provider: only Hetzner's agreement needs
   the owner's click, at server creation; the others come with the terms).
   Open: France's Art. 18 contact point (ask Arcom); Brevo's and Anthropic's
   terms are written for professionals (for a later legal review).
5. **security.txt** (an hour; done 2026-10-14, without a policy link: the
   repository is private). `/.well-known/security.txt` (RFC 9116:
   contact, expiry date, languages, canonical address, a link to the
   security policy) in the app and on the GitHub Pages site until the move.
6. **"Order this board"** (1–2 days; done 2026-10-14; the simple version of Phase 15's
   priority-1 item). On a robot page, when the creator shares the board on
   PCBWay (Shared Projects) or Elecrow (Project Community), a button links
   to that project page; the maker pays the creator directly (PCBWay: 10%
   of the PCB order and of the assembly fee; Elecrow: 10% of PCB, 3D,
   acrylic and CNC orders, 5% of assembled boards). The link carries no
   affiliate code and the page says Robotheca earns nothing from it.
   Where the links come from: found in the creator's own repository (README
   or robot.yaml `external_links`, any type; no robot.yaml change), or
   added by an admin who checked that the project's author on PCBWay or
   Elecrow is the robot's creator; never a project shared by someone else
   (the 10% would go to them). Only exact project addresses are
   accepted (docs/surveys/creator-rewards-2026-10-11.md §3); Elecrow's `?r=`
   parameter is removed. On 2026-10-11 none of the 183 published robots
   links to one in its README, so the button starts on few robots. Done
   2026-10-14: `Robot.orderLinks`, found at import and by
   `npm run robots:order-links` (dry run: 0 links in 190 READMEs), added or
   refused by an admin on the robot's manage page. Shown whatever the
   robot's license (the owner's decision: only the creator's own projects);
   a fork's README gives none (it is usually the upstream's); an admin's
   refusal sticks through refreshes; at most 5 links per robot.
7. **Beta label and feedback** (half a day; done 2026-10-14). "Beta" next to the logo, a
   feedback link (contact@robotheca.org), English only until Phase 13.
8. **Ready to open** (half a day). `npm run data:check` passes (the 6 local
   test robots stay out: done 2026-10-14 with the release copy,
   `npm run release:db`, deploy/README.md); the browser tests and Lighthouse pass on a
   production build (done 2026-10-14, CI); no legal review before the beta
   (the owner's decision, 2026-10-14); spending caps: the Claude Console's
   monthly spending limit for the import AI is set (since 2026-10-11), and
   the owner checks Brevo's free-plan limits for sign-in emails.
9. **The Hetzner server** (1–2 days, deploy/README.md steps 4–8; the
   image, `compose.yaml` services and `.env` list ready and rehearsed
   locally on 2026-10-14). The owner created robotheca-1 on 2026-10-15: a
   CAX21 (Arm64, 8 GB) in Falkenstein, without Hetzner backups (the
   nightly dump to Scaleway is the backup); CX33 had been out of stock.
   Phase 10 started meanwhile (2026-10-14). The
   owner creates the server (CX33, or CAX21 if still out of stock), adds
   ICMP and UDP 443 to the firewall; cloud-init, then `compose.yaml` (app,
   worker, PostgreSQL, Caddy), secrets in one file on the server only;
   GitHub and Google sign-in pointed at robotheca.org; Brevo's sending
   domain checked; Hetzner backups on, a nightly encrypted database dump to
   Scaleway, and one real restore tested; server logs (Caddy) kept 7 days,
   as /privacy says; an uptime check by a scheduled GitHub Actions workflow
   (a failed run emails the owner), and disk and memory alerts.
10. **The move** (half a day). The static pages of site/ (coming soon, /bot,
   legal notice, privacy) become pages of the app; robotheca.org's DNS
   records at OVHcloud move from GitHub Pages to the server (the CAA
   record stays; Caddy gets the certificates for robotheca.org and www);
   the coming-soon page gives way to the beta.
**Done when:** the owner opens robotheca.org on a phone and a computer;
every robot page has Report; a test report goes through receipt, decision
and statement of reasons by email; /terms, /legal, /privacy and
/.well-known/security.txt answer; a database restore from Scaleway has
worked once; the uptime alert has been seen once.

### Phase 10: Software catalogue (approved 2026-10-11, as recommended; started 2026-10-14 while the beta waits for a server)
The open software robots run on, listed with the same honesty as robots:
the real license read from the license file (code, AI model weights,
assets), what is closed, whether it is still maintained, and which robots
on Robotheca use it. A reference, not a download site: every entry links
to its source; nothing is re-hosted, no code is ever run. Full plan:
docs/SOFTWARE_PLAN.md. The owner's decisions (all as recommended):
1. Scope: the survey report's 258 projects; the 161 licensed and maintained
   first, then the 97 others with their labels; notes-only projects later.
2. Before uploads (Phase 11): it costs nothing to build or run.
3. Full-size self-driving stacks (openpilot and forks, Autoware, Apollo,
   ADORe, drive-by-wire) are included as "Reference stack: not buildable
   at home" (docs/BRIEF.md says so); robots stay small-scale.
4. GitHub stars shown with "on GitHub, <date>", never summed, not the
   default sort.
5. Summaries written by Robotheca with Claude, reviewed by an admin before
   publishing (estimated $0.07–0.19).
6. A robot's commercial-use verdict is unchanged by the software it uses:
   linked software is shown, not counted.
7. AI model weights licenses entered by hand from the model card, with its
   link and date.
8. Eight categories; PLC, EtherCAT, CNC and motor control under "Robot arms
   and industry". Changed on 2026-10-14: a ninth, "Microcontrollers and
   firmware tools".
9. Gitee and AtomGit entries written by hand, marked "checked by hand on
   <date>"; never fetched automatically.
The owner's answers on the first-import list (docs/software/first-import.md,
2026-10-14): the 39 entries there are imported first, including six
outside the survey (Arduino IDE, PlatformIO, the Arduino core for ESP32,
ESP-IDF and MicroPython, in the ninth category; and "ROS 1 (end of life)",
with a note recommending ROS 2 for new projects). The phase starts before
the beta is online, while no 8 GB server is in stock; the build order is in
docs/SOFTWARE_PLAN.md.
It needs the robot.yaml license changes still in the pre-Phase 10 items
(licenses for AI model weights and closed runtimes).
**Done when:** the checklist of docs/SOFTWARE_PLAN.md is met.

### Phase 11: Uploading a robot without GitHub (approved 2026-10-07)
A creator without GitHub publishes a robot by uploading its files. Nothing
uploaded is public before every check has passed and an admin has approved
it. The security design is docs/SECURITY.md §3 (approved 2026-10-05); the
steps follow its build plan (§4, steps 8–16).
1. Storage: Scaleway Object Storage (Paris), two private buckets,
   quarantine and published, through the S3 protocol (the code does not
   depend on the provider). Until robotheca-files.org is bought (before
   uploads go live), user files are served from a separate local origin
   (port 3101), so the isolation is built and tested from the start.
2. Types recognised by content (layer 1) and limits (layer 2): STL, 3MF,
   STEP, URDF, CSV, PNG/JPEG, PDF, KiCad, Markdown/text; everything else
   refused (executables, Office files, archives other than 3MF). 100 MB per
   file, 500 MB and 200 files per robot; ZIP and pixel bombs refused. Unit
   tests with crafted files.
3. The sandbox (layer 4): each check runs in a short-lived Docker container
   with no network, a read-only system, 1 GB of memory, no privileges; the
   worker only moves files in and out.
4. Antivirus (layer 3): ClamAV and YARA rules in their own containers, free;
   tested with the EICAR test file.
5. Rebuilt files (layer 5): photos re-encoded without metadata (GPS
   removed), 3D shown only as our preview (STEP included), PDFs checked and
   offered as downloads only, SVG turned into PNG.
6. The files origin (layer 6): every response as an attachment, nosniff, a
   sandbox CSP, no cookies; quarantined files only through short signed
   links for admins.
7. The upload flow: /upload for anyone signed in (GitHub, Google or email):
   the robot card (the same fields as an import), the files (several at
   once, folders kept), the license chosen by the uploader and the box "I
   have the right to share these files under this license"; a progress
   page; then the admin review queue (layer 7).
8. The robot page of an uploaded robot: every section as for GitHub robots
   (files browser, 3D, parts list, buildability score, Try it when there is
   a URDF), "Uploaded by @name" instead of a commit, and a version number
   (a new upload makes a new version; the page shows one version).
9. Reports and takedown (layer 7): a "Report" button on every robot page
   (the EU Digital Services Act notice form), the admin queue for uploads,
   reports and scan hits, weekly re-scans, takedown with reasons and an
   appeal. The legal pages' wording waits for Phase 13 (legal review).
10. Links in uploaded robot cards checked with Google Web Risk (the owner
    sets a €1 budget alert on Google Cloud first; steps given then).
11. Account data: uploads are in "Download my data". When an account is
    deleted, the uploader chooses: delete their uploaded robots, or keep
    them under their license without their name.
**Done when:** test robots upload end to end and appear after admin
approval; a set of malicious files (EICAR, a ZIP bomb, a macro document, an
SVG with a script, an executable renamed .stl) is refused with the reason
shown; the files origin's headers are tested on every response; Lighthouse
thresholds hold.
**Decided 2026-10-07:** Scaleway storage; robotheca-files.org bought before
uploads go live (port 3101 until then); the Web Risk budget alert; Docker,
ClamAV and YARA; the uploader's choice at account deletion.

### Phase 12: Dashboard, stars, builds
- Stars (bookmarks), "I'm building this" with step checklist and progress,
  my robots and drafts, quick actions.
- "This is my robot": a creator claims a seeded robot. The claim is accepted
  when the logged-in GitHub user owns the repository (or is a public member of
  the owning organisation, as for imports since Phase 5); it then sets
  Robot.ownerId. Until then the page says "Added from github.com/owner/repo,
  created by @owner". (Phase 5 already lets creators claim suggested robots
  with the same check.)
**Done when:** a logged-in user can star, track a build, and edit a draft.

### Phase 13: i18n, polish, launch
- next-intl with en/fr/zh interface strings. Robot content stays in its
  language, except projects imported with an English translation
  (docs/OPEN_QUESTIONS.md, projects from China).
- Error pages, legal pages (license notice, takedown contact, privacy/GDPR).
  The license page states: "We never re-host creators' source files. We may store a 3D preview converted from them when the license allows modification and redistribution. Downloads always point to GitHub." and how a creator can
  ask us to remove a preview.
- Deploy on the Hetzner server (deploy/README.md) at robotheca.org: the
  app, the worker and PostgreSQL join Caddy, with the nightly encrypted
  database dump to Scaleway. Before the first deploy and
  after any database restore, `npm run data:check` against the production
  database: robots from local tests (stand-in owner or admin) must not be
  there. The site hides them in production anyway.
**Done when:** production deploy works, all three languages switch, legal pages exist.

### Phase 14 (planned 2026-10-07, details when it starts): Ask this robot
An assistant on each robot page that answers builders' questions ("why does
my servo jitter?") from that robot's own documents only, showing where each
answer comes from, and saying so when the documents do not answer.

### Phase 15 (planned 2026-10-10, after launch): Community and ecosystem
What makes OSHWHub, PCBWay and Elecrow (China), ProtoPedia and Switch
Science (Japan) and ROBOTIS (South Korea) lively, done Robotheca's way:
real data only, the creator credited, every license respected, nothing
tracking visitors without their consent. Research with sources:
docs/surveys/community-ecosystem-2026-10-10.md. Not built yet.

Effort is an estimate in days of building, owner's review not counted.

Priorities changed by the owner on 2026-10-10: part pages and their "buy"
links, and the links to makers' shared projects, are priority 1.

| Priority | Item | Effort | Needs first |
|---|---|---|---|
| 1 | Part pages, with "buy" links | 4–6 days | nothing to build; affiliate links go live only with the micro-entreprise |
| 1 | "Order the board" links to the creator's PCBWay or Elecrow shared project | 1–2 days | nothing (no money passes through Robotheca); the simple version moved to the public beta on 2026-10-11 |
| 1 | Embeddable robot cards | 2 days | nothing |
| 1 | Video embeds: YouTube and Bilibili | 2 days | nothing |
| 1 | Variants: a robot's forks as a family tree | 3–4 days | nothing (a first link exists: Microduck Replica, 2026-10-10) |
| 2 | "I built it" | 6–8 days | Phase 11 (uploads) and Phase 12 (builds) |
| 2 | Monthly challenges | 4–5 days, then owner's time each month | "I built it", partners, the owner's micro-entreprise, written rules |
| 3 | A share of Robotheca's affiliate commission for creators | 6–10 days plus legal and tax work | the micro-entreprise, written answers from the makers |

- **Embeddable robot cards.** A card and a badge for creators' READMEs and
  blogs: Markdown and HTML snippets on the robot page ("Show on your
  README"). The card shows the name, photo, licenses and buildability
  label, all real; served by Robotheca (our own generated SVG, every text
  escaped; never an SVG from a repository), no script, no cookie.
- **Video embeds.** Videos from robot.yaml `external_links` (type video)
  play on the page: YouTube (youtube-nocookie.com) and Bilibili
  (player.bilibili.com, `bvid`, `autoplay=0`). Nothing loads until the
  visitor clicks: Bilibili's player sets a device-ID cookie and sends
  telemetry, and the CNIL requires consent first, so the placeholder says
  so and the click is the consent. CSP `frame-src` for the two players;
  the privacy page names them.
- **Variants.** "Variant of …" and a family tree: GitHub's fork links
  (`parent`, forks list) for robots on Robotheca or forks with a
  robot.yaml, plus links an editor adds. Refreshed weekly by the worker
  within the GitHub API budget; a fork with no change of its own is not
  shown.
- **Part pages.** One page per component (a servo, a board, a sensor)
  listing every robot that uses it, with where to buy it from the
  creators' parts lists. Parts are merged only when the match is certain
  (manufacturer part number, LCSC C-number, an exact model name such as
  STS3215); an editor merges the rest. Each part page has "buy" links:
  the creators' own supplier links first, then affiliate links once the
  micro-entreprise exists, each programme's rules respected (Amazon and
  JLC: the commission is never passed on to anyone). Shop links follow §6
  (ARCHITECTURE.md): never a kit for a non-commercial robot.
- **"I built it".** A signed-in user posts photos of their build of a
  robot, through the upload checks of Phase 11 (image types, location data
  removed), shown after moderation, with a report button; one build per
  account and robot, deleted with the account. Approved builds count in
  the buildability score as a capped "built by others" part, and the page
  shows the real count. Photos may show people: the privacy page says so.
- **Monthly challenges.** Two tracks: "original" (a new robot published
  that month) and "replication" (a build of an existing robot posted that
  month). Judged by the owner and partners; prizes sponsored by partner
  makers. Before the first one: the micro-entreprise, written rules (free
  to enter, no purchase, how winners are chosen) checked by a lawyer,
  partner agreements.
- **Creator revenue share** (only for robots whose license allows
  commercial use, never NC; research 2026-10-10):
  - First (priority 1, the owner's choice): where a creator shares the
    board on a maker's own programme, the robot page links to it ("Order
    the board"), and the maker pays the creator directly: PCBWay Shared
    Projects (10% of each order of the project), Elecrow Project
    Community (10% of PCB, 3D and acrylic, 5% of PCBA). No money passes
    through Robotheca.
  - Then, a split of Robotheca's affiliate commission, only where the
    programme allows it in writing: AliExpress (sub-participants allowed
    if declared, clause 6.7), Elecrow and PCBWay (no clause found either
    way: ask). Not possible: Amazon France (no benefit to anyone for using
    the links), the JLC referral (links not lent, coupons only), the
    NextPCB referral (not transferable). No affiliate programme found for
    LCSC, DigiKey or Mouser. Paying creators worldwide needs a payment
    provider, invoices and tax advice (and a check of the DAC7 platform
    reporting rules).

**Languages and sources.** For now, projects from China only, as planned.
Later, Japanese and Korean: `ja` and `ko` join the interface languages
(next-intl, Phase 13 has en, fr, zh), and the translation pipeline, which
already detects both, is tested on samples first. Possible sources,
nothing collected yet, each platform's terms respected and permission
asked before any automated collection:
- ProtoPedia (Japan): a public API v2 with a personal token, but its terms
  (art. 6.6 and 6.4, 2025-07-05) forbid automated collection and
  commercial use without the operator's approval: ask the operator (一般
  社団法人MA) first. Works are CC BY by default unless the creator turned
  it off (per-work `licenseType`).
- ROBOTIS (South Korea): on GitHub, Apache-2.0 (license files read) for
  OpenMANIPULATOR, TurtleBot3, OP3, AI Worker, the hands and the MuJoCo
  models, with STL meshes and URDF: imported like any GitHub project.
  OpenCR-Hardware and the OP series data have no license file ("No
  license"); their Onshape CAD states no license (link only).
- Switch Science (Japan) is a shop with a consignment marketplace: a
  possible partner, not a source.
- Japanese and Korean projects on GitHub: a survey like China's, when
  scheduled.

**Done when** (per item, when scheduled): each item works at phone and
desktop width, keyboard-usable, with its numbers real and sourced; videos
load only after a click; nothing commercial goes live before the
micro-entreprise; the privacy page lists every new processor.

### Planned (2026-10-10, not scheduled): electronics like OSHWHub
The owner's wish after seeing OSHWHub: a robot's electronics as easy to
explore on Robotheca as a project there. Not built yet; scheduled with the
owner. (OSHWHub itself is never accessed by Robotheca: this list comes from
what is publicly known about such platforms, not from reading the site.)
- **Interactive schematic and PCB in the robot page's Electronics tab, for
  KiCad projects.** KiCanvas (MIT, maintained, last commit 2026-04-28) is
  already vendored for the project files browser
  (`src/components/robots/files/kicad-view.tsx`, docs/THIRD_PARTY.md); the
  tab would embed it for the robot's main `.kicad_sch` and `.kicad_pcb`,
  with a switch between the boards when there are several, pan and zoom,
  layers, and a "Open in the project files" link. Checked on 2026-10-10:
  it runs only in the visitor's browser (JavaScript and WebGL), so the
  server's processor (the Hetzner Arm64 option included) does not matter,
  and Arm phones and computers run it like any page. Limits to handle:
  KiCad 6 and later files only (older `.sch` files get the file link), and
  a fallback text for browsers without WebGL. Loaded only when the tab is
  opened (Lighthouse thresholds unchanged).
- **"Open in EasyEDA" for EasyEDA projects.** Where a robot links to its
  EasyEDA or OSHWHub project page (robot.yaml external links), a button
  opens it there. For EasyEDA files kept in the repository (`.epro`,
  EasyEDA JSON), to be checked before building: whether EasyEDA can open a
  file from a link; if not, the button downloads the file from GitHub and
  says how to import it in EasyEDA.
- **Also worth having, as on such platforms:** a Gerber viewer for boards
  shared only as Gerber files (an open-source library, license checked
  first); a 3D view of the board when the repository has its STEP (the
  STEP preview pipeline exists); the parts list with each part's
  manufacturer number, and the supplier link only where commercial use is
  allowed (docs/ARCHITECTURE.md §6). One-click PCB or parts ordering is
  commercial: it waits for the owner's micro-entreprise (docs/OPEN_QUESTIONS.md)
  and never applies to non-commercial projects.
**Done when** (when scheduled): a KiCad robot shows its schematic and PCB in
the Electronics tab at phone and desktop width, keyboard-usable, with the
KiCanvas license credited; EasyEDA projects show the right "Open in
EasyEDA" action; no file is stored or executed by Robotheca.
