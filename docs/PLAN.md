# Robotheca — MVP plan

## MVP scope
**In the MVP**
- Home page (hero, search, type chips, featured robots, categories, how it works,
  import call-to-action). See `mockups/home.html`.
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
server; SVG never served. Link checking (Web Risk) moves to Phase 8.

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

### Phase 7: Open projects from China, in English (decided 2026-10-05)
- Source list: `docs/surveys/china-2026-10-05.json` (291 projects, survey of
  2026-10-05). GitHub first (185 projects), through the import pipeline
  (worker, pinned commit, license files, executable warning, 3D model).
  Gitee: the author's GitHub copy where one exists; the rest only if Gitee
  agrees to API use (its robots.txt forbids its API). OSHWHub only with
  written permission from JLC/LCSC. AtomGit: the GitHub copies (OpenLoong).
  Permission requests: `docs/outreach/`.
- Robotheca brings them in as suggestions, through a bulk review list for the
  admin. Every page says who created the robot; creators can claim, edit or
  remove it.
- English for every project: a page written by Robotheca (summary, specs,
  part names, build step titles: facts in our words). The full README
  translation is shown where the license allows adaptations, labelled
  "Machine translation" with a link to the original; otherwise an "Ask the
  creator" button and a link to read the original. A creator's recorded
  permission unlocks the full translation.
- Listed whatever the license: non-commercial and unlicensed projects link to
  their source, with no kit and no stored preview ("No license: all rights
  reserved by the creator").
- Labels: "Work in progress" for unfinished projects; "Competition robot" for
  RoboMaster and combat-sport robots (their launchers fire the sport's
  plastic balls). Nothing else that is weaponised.
- Translation with Mistral (the approved provider): measured on 10 projects
  first; the full run within a budget the owner of Robotheca sets.
- Changes to robot.yaml, if any (labels, translations), are proposed at the
  start of the phase.
**Done when:** the 10-project trial is reviewed and its cost known; the
GitHub projects of the survey are imported through the review list with
English pages, translations where allowed, labels and "Ask the creator";
Lighthouse thresholds hold.

### Phase 8: Uploading a robot without GitHub
- The seven layers of docs/SECURITY.md §3: types checked by content, size and
  time limits, ClamAV and YARA, sandboxed processing with no network, rebuilt
  images and 3D, a separate origin for user files (another local port until
  the domains are bought), quarantine, reports and DSA takedown.
- Original files downloadable after every check, from the files origin, as
  attachments, only for allowed types, and only if the uploader confirms they
  may share them under the license they chose.
- Link checking with Google Cloud Web Risk (approved). Before enabling it:
  set a €1 budget alert on the Google Cloud billing account.
- Storage: Scaleway or Hetzner, decided when this phase starts (paid service).
**Done when:** test robots upload end to end, and a set of malicious files
(EICAR, ZIP bomb, macro document, SVG with script, executable renamed .stl)
is refused; Lighthouse thresholds hold.

### Phase 9: Buildability score
- Score v1 from ARCHITECTURE.md, stored per robot, recomputed on publish/update.
  Closed parts lower the score (−10 each, at most −20).
- Shown on cards, robot page (with breakdown) and import page (what's missing).
**Done when:** the score is deterministic and unit-tested; improvement hints shown.

### Phase 10: Dashboard, stars, builds
- Stars (bookmarks), "I'm building this" with step checklist and progress,
  my robots and drafts, quick actions.
- "This is my robot": a creator claims a seeded robot. The claim is accepted
  when the logged-in GitHub user owns the repository (or is a public member of
  the owning organisation, as for imports since Phase 5); it then sets
  Robot.ownerId. Until then the page says "Added from github.com/owner/repo,
  created by @owner". (Phase 5 already lets creators claim suggested robots
  with the same check.)
**Done when:** a logged-in user can star, track a build, and edit a draft.

### Phase 11: i18n, polish, launch
- next-intl with en/fr/zh interface strings. Robot content stays in its
  language, except projects imported with an English translation
  (docs/OPEN_QUESTIONS.md, projects from China).
- Error pages, legal pages (license notice, takedown contact, privacy/GDPR).
  The license page states: "We never re-host creators' source files. We may store a 3D preview converted from them when the license allows modification and redistribution. Downloads always point to GitHub." and how a creator can
  ask us to remove a preview.
- Deploy (see ARCHITECTURE.md) on robotheca.org. Before the first deploy and
  after any database restore, `npm run data:check` against the production
  database: robots from local tests (stand-in owner or admin) must not be
  there. The site hides them in production anyway.
**Done when:** production deploy works, all three languages switch, legal pages exist.
