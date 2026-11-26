# Where Robotheca stands

The phase history and the dates, moved here from CLAUDE.md on 2026-10-14
so CLAUDE.md keeps only the rules. The phases themselves, with their
acceptance criteria, are in docs/PLAN.md. Update this file when a phase or
a beta step is done.

## Now (2026-11-25)

- **Live: 226f136** (deployed 2026-11-25 at 21:12 UTC on the owner's go
  of that day; Saturday's 22:07 deploy of 21 November never ran, the
  session had stopped; backup pre-deploy-20261125-2107, 46 tables;
  GitHub's full check passed, run 44550753116; migrations applied): the
  Robot ID card and RBT numbers' column, "I'd build this", /privacy dated
  19 November, track A's and B's work up to 11 November. After it, each
  with a backup first (pre-<label>-20261125-*): Upkie's upkie_parts
  link and the thank-you on upkie/upkie#583; GR00T's note and the
  thank-you on NVIDIA/Isaac-GR00T#803; the licences of Thor (GPL-3.0-or-
  later), ROSMO and OpenArm (Apache-2.0, software); Sense-chan published
  (the Japan batch; ROBO-ONE Beginners auto and the RTOS-book quadruped
  held: their chosen photos are not among the import's); the Sim-ready
  re-run (66 robots queued); the assistant's refresh (219 robots, 380
  pieces, €0.011); the RBT numbers as a dry run (488, nothing written);
  the moved robots read (4, none gone); Related robots tested read only
  (docs/reports/related-dry-run-2026-11-25.md); the scout switched on.
- **Live: 120a861** (deployed 2026-11-11 at 21:14 UTC on the owner's
  go; backup pre-deploy-20261111-2108; GitHub's full check passed, run
  42989733731; no migration): the assistant's cost fix, Asimov's kit
  line and button, AgiPIX's cost correction, the refresh script, the
  weekly look's clock. After it: AgiPIX's re-read published (8ad9c03,
  GPL-3.0; backup pre-weekly-decide-20261111-2116), the 400 mm
  quadcopter's turned down (page at c3170d5); AgiPIX's thank-you posted;
  the assistant's refresh dry run (230 robots, 403 pieces, about €0.01).
- **Was planned tonight: 120a861** exactly. **The deploy
  before the press week** (on main after it, for the owner's go after
  GitHub's full check): Asimov's credit without the emailed sheet link
  (5772c7f); Thor's and ROSMO's firmware repositories (0cc890f); Koch
  v1.1 based on low_cost_robot (52f3433); Solo-8's credit line (e9a8372);
  GR00T N1.7's answer link (209a462); Otto's commercial-use words
  (5278c1c); the exact drift (6d013cc, PHYSICS_VERSION 5); qrcode;
  track C's ID card and RBT numbers (merged at 757ec9f, migration
  c_rbt_number) and /whats-new once ready; track A's origin words and
  /privacy line once ready. **After it**: Asimov's 194 parts-list lines
  (backup first), Thor's and ROSMO's licence writes
  (docs/cards/card-fix-2026-11-11-licences.json), `npm run
  robots:simulate -- --all` before the next dry run; `npm run
  robots:rbt-numbers` as a dry run (a backup first), the first 10 shown to
  the owner (RBT-000001 SO-101), `--write` only on the owner's OK; `npm
  run robots:origin-people -- --write` after a backup, once the /privacy
  line is live; OpenArm's electronics parts list (enactic/openarm,
  website/static/file/hardware/bill-of-materials/electrical/
  bom-for-hub.csv): a proposal of how the page shows it, marked
  "electronics only", for the owner's OK (the owner, 2026-11-11).
- **Live: 9868dfc** (deployed 2026-11-11 at 08:15 UTC on the owner's
  "go"; backup pre-deploy-20261111-0809; GitHub's full check passed, run
  42792491890): track C's brief 3 (the About page, word for word, 21 of
  21 lines; the Moonshots row and /collections/moonshots in the sitemap;
  the parts-list search, /explore?part=; breadcrumbs and /guides; the
  facts box once; unused software pages noindex and out of the sitemap)
  and the parts-search test fix. **The weekly look is on**
  (WEEKLY_UPDATES=on in .env since 08:08 UTC, backup .env.bak-20261111-0808;
  the worker reads it). SIM_READY_LABEL and SCOUT stay off. No migration.
  The 22:07 deploy of 10 November did not run (the job reached the
  session the next morning).
- **Before: 8a64b80** (deployed 2026-11-09 at 21:13 UTC; backup
  pre-deploy-20261109-2107; GitHub's full check passed, run 42603863399):
  track A's "Before you build" card and "Suggest a correction" (with the
  /privacy lines) and the assistant's 80% alert (€7 and 10 a day as the
  defaults); track B's held models with no Sim-ready result, the 1 cm
  rule, the scout's ranking and the weekly look (SIM_READY_LABEL, SCOUT and
  WEEKLY_UPDATES off); track C's error pages and "My workshop" in the
  account menu; no converted 3D preview without commercial use
  (Toddlerbot); a team credit (Thing Tendon Hand); OSHWLab listings with
  other pages and build videos; ROS 2's "Licensed per package.". The
  server's watch.sh (backup watch.sh.bak-20261109-2115) and **Caddy's
  "being updated" page** (503, Retry-After; backup
  Caddyfile.bak-20261109-2114) are in.
- **Live data, 2026-11-09, with the owner's go**: the nine OSHWHub
  listings hidden (backup pre-oshwhub-hide-20261109-0955); EDA-Robot Dog
  back as OSHWHub's sample page (OSHWLab link, credit "EasyEDA / OSHWLab /
  JLCPCB"), the other eight hidden; Thing Tendon Hand moved to
  s0415j/THING with the C103 Team credit; the software review: 103
  entries published, 77 kept (docs/reviews/2026-11-09-software.md;
  backups pre-software-review-20261109-1257 and -1305). Track B's three
  runs: docs/sim-ready/dry-run-2026-11-09-third.md.

## Earlier (2026-11-08)

- **Live**: 5a8571c (2026-11-08 ~14:15 UTC): track A's robotheca.yaml
  checker and the guide's move (/robot-yaml redirects), /privacy's file
  name, track C's "Built on Arduino" and walking note, Asimov's parts line,
  /robots → /explore. Re-scored after it: 483 robots, every score the same.
  Same day on live: YUBI published (no photo), OpenKidCar Ganbei No.1
  hidden (its repository is gone), YUBI's origin JP.
- **On main, not deployed**: 57513cf: track B's Sim-ready (off until
  SIM_READY_LABEL=on, after the owner has seen the dry run), the footer's
  "Mentioned by" in the owner's order, YUBI's software licence from
  airoa-org/yubi-sw. **Held**: track A's spec 1.0, until the generator is
  ready (they go live together). Where everything stands and what is
  next: docs/HANDOFF.md and docs/OWNER_QUEUE.md ("Now", item 22).

## Phases

- **Phases 0–5** done by 2026-10-05: the robot.yaml standard, the robot
  pages, 3D, parts and prices, GitHub import with sign-in.
- **Phase 6** approved 2026-10-06: sign-in with GitHub, Google or an email
  link, the account page, the privacy page.
- **Phase 7** approved 2026-10-07: projects from China (survey robots
  imported, described, English guides where licenses allow).
- **Phase 8** accepted 2026-10-07 after the owner's phone test: /parts,
  /robots/<slug>/try with MuJoCo, View in your room.
- **Phase 9** approved 2026-10-07: the buildability score, moved ahead of
  uploads by the owner, with labels and partial credit for linked code and
  parts lists.
- **Phase 10**, the software catalogue (docs/SOFTWARE_PLAN.md), approved
  2026-10-11 as recommended; started 2026-10-14 while the beta waits for a
  server. Step 1 (data and seed: 39 drafts) done 2026-10-14; the build
  order is in docs/SOFTWARE_PLAN.md.
- Later phases, renumbered on 2026-10-11: uploads 11 (approved 2026-10-07
  with its decisions), dashboard 12, launch 13, Ask this robot 14,
  Community and ecosystem 15.
- Japan and South Korea: brought forward by the owner on 2026-10-14 (the
  1,000-entry goal; plan to be approved, docs/PLAN.md when it is).

## Before Phase 10, and the public beta

- robotheca.org's static pages are online on GitHub Pages (2026-10-10);
  the coming-soon page was updated on 2026-10-14.
- The catalogue redesign and the pre-Phase 10 items of docs/PLAN.md. Still
  to do from those: the `code` and `dataset` link types, the MuJoCo model
  field, licenses for AI model weights and closed runtimes (Phase 10 step
  4), and the freeze of spec v0.1.
- The public beta (decided 2026-10-11; steps approved 2026-10-11 in
  docs/PLAN.md). Done on 2026-10-14: steps 1–3, 3b, 5, 6 and 7, step 4's
  documents, and step 8's release copy and checks, without a legal review
  (the owner's decision; reconsidered before any revenue).
- The server robotheca-1 (CAX21, Falkenstein) was created by the owner on
  2026-10-15. Step 9 done the same day: the release copy (196 published
  robots, 41 software drafts, the photo fix) restored, the data check
  passed, the website and the worker running on the server only (port
  3000 on 127.0.0.1; Caddy still off). From then on the server's database
  is the real one (docs/IMPORT_PLAN.md, "Where imports run"). The
  production keys are in the server's .env and answer (GitHub, Brevo, and
  an Anthropic key inside a workspace); sign-in can only be tried after the
  move. The Hetzner data processing agreement is accepted. The beta opens
  with the robots already published; import batches continue after it
  (the owner, 2026-10-14).
- Batch 1 (2026-10-15) PUBLISHED on the server (the owner's go, code
  9a02c81): 74 robots, 15 waiting for review until after the move; names
  tidied, 10 photos fixed by eye, 17 older file-like names tidied
  (docs/batches/batch-01-report.md). Server: 270 published robots. Left:
  RR1's plain-text README is not read by the guide reader.
- The Claude Console's spending limit has been set since 2026-10-11; the
  owner checks Brevo's sending limits.
- THE MOVE (step 10) done on 2026-10-15 with the owner's go: code 8f23803
  deployed (backup first; a copy checked on the owner's computer), DNS
  changed by the owner at 13:59 Paris time, Caddy started at 15:00 and got
  Let's Encrypt certificates for robotheca.org and www at the first try.
  https://robotheca.org serves the app (270 robots); http and www redirect;
  access logs kept 7 days at most. UptimeRobot (the owner's free account)
  checks the home page and Explore every 5 minutes since 18:54 UTC
  (deploy/README.md). The owner signed in on the live site with GitHub,
  Google and an email link, and published the Google sign-in app (In
  production, External, no logo so no verification). Left: the nightly
  encrypted backup to Scaleway with a restore test, unpublishing GitHub
  Pages after a week, and the rest of step 10's "done when".
- 2026-10-16 (night of 15–16 Oct UTC), with the owner's go: code f31dfb9
  deployed (backup pre-deploy-20261015-2005 first, read back; the full
  local test run passed): the black theme the owner chose from a preview
  (docs/DESIGN.md), and every request to GitHub now identifies itself as
  RobothecaBot, as /bot and the letters say. The robotheca-site repository
  was made private by the owner; the legal-page minimum is a proposal
  (docs/LEGAL_MINIMUM.md).
- 2026-10-16: the plan for the build assistant, the Workbench and the
  flagship software (docs/AI_ASSISTANT.md): the owner approved the order,
  "AI models" as a kind, the first 50 entries, and the Scaleway AI test
  once the backup works. Batch 2's dry run (40 candidates: 37 would be
  published, 3 in review); the owner chose to publish 33 and hold 4.
- 2026-10-16: batch 2 PUBLISHED on the server (the owner's option (a),
  code 41d42bf): 33 robots, 7 in review (4 held by the batch file's new
  `review` reason, 3 works in progress); 10 photos fixed by eye
  (docs/batches/batch-02-report.md). The site has 303 published robots.
- 2026-10-16, with the owner's go: code b279b86 deployed (backup
  pre-deploy-20261015-2215 first, read back; full local checks green):
  /legal and /terms no longer show the owner's name (checked live);
  /privacy keeps the name and the providers' names. All 17 decisions of
  docs/AI_ASSISTANT.md taken.
- 2026-10-16: the nightly encrypted backup to Scaleway runs (set up with
  the owner: account, project, bucket with a 30-day rule, an upload-only
  key; age and verified rclone on the server; timer at 02:30 UTC), and a
  restore from Scaleway worked on the owner's computer (303 published
  robots, as live). Step 10's "a restore from Scaleway has worked once" is
  done; the pgvector move's condition is met.
- 2026-10-16: step 10's "done when", by the owner: the site checked on a
  phone (OK) and on the computer; a test report on LeKiwi went through
  end to end (receipt to the reporter, notice to contact@robotheca.org,
  the owner's "No action" decision at /admin/reports, the decision email
  with its statement of reasons). Left: the UptimeRobot alert test,
  scheduled on the server for 20:00–20:10 UTC that evening.
- 2026-10-16: the UptimeRobot alert test passed: web stopped at 20:00 UTC,
  the "down" email (HTTP 502, detected 20:04:10 UTC from Falkenstein)
  and the "up" email after web restarted at 20:10 both reached the owner.
  Step 10's "done when" is complete.
- 2026-10-16/17, the weekend sprint: 1,000 published entries reached on
  Friday night (1,091: 374 robots, 646 software, 71 AI models). The
  software catalogue is live (/software, /ai-models), batches 3, 4 and 5
  are published (photos looked at by eye), the database runs on pgvector.
- 2026-10-17: the navigation like Hugging Face is live (fea9282, backup
  pre-deploy-20261017-0823), after a private preview the owner approved:
  one Explore with tabs Robots | Software | AI models, one search
  (/search), the hero counting all three, "Software that runs on this
  robot" and "Robots that can run it" (299 links found in 70 robots'
  dependency files), and home rows mixing robots and software. The
  preview's database copy and its dump were deleted with the owner's go.
- 2026-10-21, incident: the server preview's service was named "web" on
  the live network, so robotheca.org was partly served by unapproved
  previews (the database-copy preview on the night of 10-16, then 4b0c0fa
  from 10-17 10:16 to 10-21 08:45 UTC; five admin clicks failed and were
  redone). The live database shows no sign-up, session or report on the
  copy's night or the night before. Fixed: preview stopped then removed
  (owner's go), the service renamed `preview`, `web-check.sh` after any
  start on that network (lessons.md).
- 2026-10-21: deployed af45c0a (backup pre-deploy-20261021-0945, owner's
  go): "Start here" and the beginner cards, the parts reader (prices in
  their own currency, parts-folder READMEs), score v2 (the owner's option
  B: no URDF or no simulation is not counted; public at /score with its
  date). Parts lists re-read for 10 robots (backup pre-reread-20261021-0950)
  and all 402 robots scored again: "Ready to build" 8 → 25 (3 beginner;
  none with a stated cost under €200). Live: 402 robots, 646 software, 71
  AI models (1,119). Printables and Instructables letters ready for the
  owner (docs/outreach/).
- 2026-10-21: deployed 6ad9e99 (backup pre-deploy-20261021-1017, owner's
  go): the parts reader prefers a named quantity column over a `#` row
  number, and reads "Qnty"/"Qtd". No published robot's parts list
  changes.
- 2026-10-21: after the owner's Anthropic credit top-up, the 28 robots
  published that morning were described, and batch 6 was published
  (backup pre-batch6-20261021-1237): 5 robots, 3 waiting on
  /admin/survey (docs/batches/batch-06-report.md). Live: 407 robots, 646
  software, 71 AI models (1,124). Then, with the owner's go, Dirt Cheap
  Robot and Open Decabot published (MARPY waits): 409 robots, 1,126.
- 2026-10-21: the owner's new goal, 5,000+ good entries, and weekly mission
  tests. First missions run (baseline: 3 of 4 "would start", two only
  after checking GitHub); the plan waits for the owner's go
  (docs/CATALOGUE_PLAN.md, docs/routines/weekly-missions.md).
- 2026-10-21 (evening): the owner approved the plan. Disk cleaned (77% →
  23%; the 5 newest local dumps kept; update.sh now keeps the build cache
  at 5 GB and the 5 newest dumps after each good deploy). Costs you can
  trust deployed (07e76f2, then 1963659 after the dry run's checks; backups
  pre-deploy-20261021-1627 and -1700): parts lists keep their sections
  (optional, tools, options per choice), price cells read "each", packs
  and whole lines, the creator's stated cost in prose is read
  (Robot.statedCost). Re-read applied with the owner's go (backup
  pre-reread-20261021-1709): 64 robots, 8 shown costs changed as approved
  (Microban $7,442 → $567.35, Roboto Origin ¥49,713, Sesame $50-60…), no
  score changed. 20 framework links added (SO-101 and 11 more to LeRobot,
  6 to MicroPython). Hackaday.io and Thingiverse letters ready (owner
  sends). Next: search words, admin stats, /numbers, visit counting (off
  until /privacy is updated; the CNIL page could not be read: 503).
- 2026-10-21 (night), with the owner's go: 6b0d518 (search by every word,
  /admin/stats, /numbers, visit counting built but off) and b0e2c25
  ("Ready to build" needs a known cost, dated on /score; MuJoCo models
  under more names; the 3D-printable tag from the STL/3MF files; "Robots
  to build" on parts lists; a Dashboard link for admins), each after the
  full local test run, backups pre-deploy-20261021-1756 and -1913. SmolVLA
  published (licenses read: Apache-2.0 card, base model and code; linked
  to SO-101; backup pre-smolvla-20261021-1844). The type fix moved 7
  hexapods and Hyun from Quadrupeds to Other (backup
  pre-typefix-20261021-1918). Live: 410 robots; Ready to build 20 (26
  before the cost rule), 3 under €200. Later: read public Google Sheets
  parts lists (Open Duck Mini v2), swap Hyun's video-frame photo, the CNIL
  page before /privacy and visit counting.
- 2026-10-21 (late): PhoneBot has no public repository yet (watch list;
  a note to its team in docs/outreach/phonebot.md, the owner sends it).
  Built on the owner's go, not deployed: /guides/cheapest-humanoids
  (cheapest first, each cost quoted from its creator, Roboto Origin before
  Poppy, RoboPrime kept with its AnimHelper.exe note: a person published
  it with the program shown) and /news/phonebot; the reader keeps
  "under $X" as stated ("under $400, as stated by its creator"), the
  budget filter uses the upper bound. DEPLOYED 7295c79 with the owner's
  go (backup pre-deploy-20261021-1949; full check green, e2e 245). Then,
  approved after the dry run (backup pre-under-20261021-2001): NanoLoong
  "under ¥15,000", Niko "under $10", Thor "under €350", RhinoV2 the note
  "under $200" (its ¥1,000 kept); Open Duck Mini v2 "under $400" by a
  one-off (a seed robot: the re-read leaves it alone), back to Ready to
  build: 21. EzRover left out: its README prices another robot. The dry
  run's 25 unchanged costs were a comparison bug, fixed locally.
- 2026-10-22: Niko check closed by the owner: "under $10" stays (the
  README's whole-robot sentence, "Can be built for under $10/₹1000").
  Next: the CNIL page, then Google Sheets parts lists, then Hyun's photo.
- 2026-10-22: live 410 robots, 646 software, 72 AI models (1,128); drafts
  5, 125 and 31. The owner's decisions: (1) grow the catalogue now, ahead
  of 9 Nov: rerun the four missions first, and if they pass, this week the
  ROS 2 list and GitHub software, robot batches 7 and 8, Hugging Face AI
  models, same bar; (2) build the assistant in parallel, behind a switch
  OFF on the live site until the owner has tested it and said yes; limits
  stay €20/month and 20 questions per person per day; the /privacy wording
  is shown to the owner before it goes live; the catalogue comes first (if
  they compete for time or server memory, the assistant pauses); (3) the
  server's leftover scratch files (counts.sh and older) stay until the
  owner approves a listed clean-up. The four platform letters were handed
  to the owner as one copy-ready file (the owner sends them).
- 2026-10-22 (later): missions rerun: 4 of 4 would start a build
  (docs/missions/2026-10-22.md); catalogue growth started. Third software
  wave in the seed (69dc165): 183 entries (54 ROS 2, 119 GitHub, 10
  Hugging Face models), 18 license files checked by the lead; held ones in
  docs/software/held-2026-10-22.md. Search titles and descriptions
  (5e94ff1, ea36d02; the owner's format, option (a) and the second check):
  the searchMeta field (migration), scripts/search-meta.ts; samples shown,
  nothing written yet (after the deploy). Budget filter: a "from" cost over
  the budget is over (0730a43). Assistant: the switch (off) and the
  OpenAI-format provider (77b6861, f1b1182). The InMoov SolidWorks CAD
  page hidden with the owner's go (backup pre-hide-inmoov-20261022-1743):
  its repository says it reverse-engineers InMoov's drawings; the owner
  checks InMoov's own license. Robot batch 7: candidates being gathered.
- 2026-10-22 (evening), with the owner's go: DEPLOYED 3447145 (backup
  pre-deploy-20261022-1843; full check green: unit 1174, db 108, e2e
  245; migration search_meta applied; web-check OK). Batch 7 PUBLISHED
  (backup pre-batch7-20261022-1849): 10 robots, 14 in review on
  /admin/survey, 34 held in docs/batches/batch-07-held.md; two photos
  fixed (docs/photos/photo-fix-2026-10-22-batch-07.json). Live: 419
  robots, 646 software, 72 AI models. The third software wave loaded as
  drafts (183); their check and descriptions running; the search words of
  the 1,137 published pages being written (seo:write --missing --apply).
- 2026-10-22: InMoov SolidWorks CAD stays hidden (the owner's rule). The
  owner read InMoov's own terms (inmoov.fr/project/: "Parts for downloads
  are licensed under the Attribution – Non-Commercial – Creative Commons
  license", no version). The repository (wei1224hf/inmoov-solidworks, a
  SolidWorks reverse-engineering of InMoov's drawings) is BSD-3-Clause,
  "Copyright (c) 2021, wei1224hf": it allows commercial use and credits
  neither InMoov nor Gaël Langevin, so it does not respect CC-BY-NC. The
  original InMoov is not on Robotheca (its files are on inmoov.fr, not
  GitHub).
- 2026-10-22 (night), with the owner's go: 156 software entries of the
  third wave PUBLISHED (backup pre-software-20261022-1945); the review
  agent found 162 ready, the lead read all 162 and held 6
  (docs/software/held-2026-10-22.md). Live: 419 robots, 802 software, 72
  AI models (1,293). The 10 Hugging Face models wait for a check by hand.
- 2026-10-22 (night), with the owner's go: KUKA drivers listed from KUKA's
  official kuka-ros/kuka_drivers only (published; 803 software). Search
  words: the first run wrote 952 and refused 185 (16%); the fixes
  (7f86cf7, 2100e03) took a dry run on the 185 to 26 refused (2%), 19 of
  20 examples right and the 20th (Yertle) fixed by a line in the second
  check; the words of the 342 pages without them are being written (the
  fixed code runs from scratch copies; deployed later with the owner's
  go). Server clean-up as approved, after the nightly Scaleway backup of
  2026-10-22 02:31 UTC was confirmed OK: 240 one-off files, 4 extra
  backups and 19 old code copies deleted; 25 needed files, 4 backups and
  2 code copies kept; disk 22%. Batch 8: the helper now applies four
  checks up front (README vs license file, unfinished, program files,
  whole robots only).
- 2026-10-23: batch 8 PUBLISHED (the owner's go: at most 20% in review;
  the dry run had none; backup pre-batch8-20261023-0718): 8 robots, all
  passing the four up-front checks; 56 held in docs/batches/batch-08-held.md.
  The owner published 10 of batch 7's review robots from /admin/survey the
  same morning. Correction: batch 7's ProtoBot is protobot-2 and was a rover
  all along; the type fix of 2026-10-22 changed Bobcatmodder's ProtoBots
  (slug protobot) from other to rover by mistake: the owner decides. Search
  words written for the new pages. Live: 439 robots, 803 software, 72 AI
  models (1,314).
- 2026-10-23, with the owner's go: Bobcatmodder's ProtoBots back to
  "other"; four robots published from review unpublished (backup
  pre-hide4-20261023-0731): the STM32 arm controller and ODRI's collection
  (label module, docs/surveys/parts-and-modules.md), OpenAMRobot and
  MirrorBallBot (README and license file disagree). The 952 first-run search
  words re-checked with today's rules: 901 kept, 46 rewritten, 5 cleared.
  DEPLOYED 461a3e9 (backup pre-deploy-20261023-0810; full check green:
  unit 1179, db 108, e2e 245; no migration; web-check OK). The deploy's
  rotation removed the two older pre-deploy backups the owner had asked to
  keep (lesson); kept: pre-deploy-20261023-0810, pre-hide4, pre-batch8,
  pre-software, pre-typefix-20261022-1856, and the nightly Scaleway copies.
  Live: 435 robots, 803 software, 72 AI models.
- 2026-10-23, with the owner's go: the deploy keeps the 2 newest
  pre-deploy backups besides the 5 newest (4afcead). Unitree wave
  PUBLISHED (backup pre-unitree-20261023-0844): unitree-sdk2-python,
  unitree-rl-lab, unitree-rl-mjlab, and unitree-sim-isaaclab and
  teleimager (the owner accepted their short Apache-2.0 notice);
  UnifoLM-WMA-0 hidden until its license is clear, the other UnifoLM
  models held (docs/software/held-2026-10-23-unitree.md); Jumper left out.
  Live: 435 robots, 808 software, 71 AI models. Plan
  (docs/RELIABILITY_PLAN.md): only A1 and A3 started. A1: the letter to
  Software Heritage is drafted for the owner to send (docs/outreach/);
  nothing built before their reply. A3 built and committed, NOT deployed
  (a5d6e06, 71c8ff9): README badges (badge.svg, score.svg), the share
  card, and the robot.yaml GitHub Action in tools/validate-robot-yaml. The
  owner approved the badge and card design, and chose to publish the Action
  under Apache-2.0 in a free GitHub organisation "robotheca" that the owner
  creates (no Marketplace listing for now). The lawyer's price for
  questions A-F: letter drafted (docs/outreach/); the owner sends both
  letters. DEPLOYED 4b7358c with the owner's go (backup
  pre-deploy-20261023-0922; full check green: unit 1188, db 108, e2e 251;
  no migration; web-check OK): badges, README snippet and share cards
  live, checked on robotheca.org. The new rotation kept 5 dumps and removed
  pre-software-20261022-1945 and pre-typefix-20261022-1856. The Action
  waits for the owner's "robotheca" organisation.
- 2026-10-23 (afternoon), with the owner's go (backup
  pre-hf-sheets-20261023-1247): 8 Hugging Face models PUBLISHED after the
  lead's license check by hand (docs/software/hf-models-check-2026-10-23.md;
  MolmoAct with the non-commercial label for the bundled Depth Anything V2
  Base file; GLiNav left out, VAD for Autoware held); search words for 7
  (DECO's refused, it keeps its summary). The "parts list kept outside its
  repository" link (Google Sheets) added to AlohaScorpion, AmazingHand,
  FinsROV, Holy Guacamole, Q8bot and Roomi; the sheet reader comes later
  (docs/surveys/google-sheets-2026-10-23.md). Hyun keeps its picture. Visits:
  the owner keeps the daily totals; the raw access log is kept 7 days at
  most, but Caddy's own output (Docker, kept by size) held IP addresses
  since 2026-10-15: the Caddyfile fix and one Caddy restart wait for the
  owner's go, then the /privacy text (docs/PRIVACY_VISITS_DRAFT.md).
  Assistant, local only: the spending record in amount and currency
  (migration, not deployed), pieces from guides and parts lists.
- 2026-10-23 (afternoon), with the owner's go (stop above 20% in review):
  robot batch 9 PUBLISHED (backup pre-batch9-20261023-1341): 27 robots, 1 in
  review (EWU: electronics only); 35 candidates after the four checks, 7
  held by the lead (docs/batches/batch-09-report.md). Five photos fixed by
  eye (backup pre-photos9-20261023-1344). Live: 462 robots. Next for the
  catalogue: the license reader should split a code license and a CAD
  license kept in two root files (three good robots held for it).
- 2026-10-23 (late afternoon), the owner's go: the Caddy fix applied
  (config backup Caddyfile.bak-20261023-1355; Caddy recreated, Docker's
  stored output with IP addresses deleted; site and web-check OK). Built
  and committed, not deployed yet: the license reader splits a code license
  and a design license in two root files (README-confirmed) and reads
  REUSE's LICENSES/ (06a682f; batch-09b.json brings back the three held
  robots after the deploy); build step titles never cut mid-sentence any
  more (8901e3c: 67 titles on 40 robots had been cut at 80 characters;
  corrected titles proposed from each README, applied with
  robots:steps-fix after the owner sees the dry run); a simulation folder's
  XML counts when the README names MuJoCo (a5745a7: the inverted pendulum's
  balancier.xml; READMEs measured before are read again). The darkchess
  badge heading renders as a heading (checked in a browser).
- 2026-10-23 (evening), with the owner's go: DEPLOYED 33ac2fc (backup
  pre-deploy-20261023-1429; full check green: unit 1216, db 111, e2e 251;
  migration llm_spend_currency; web-check OK). /privacy's visits text live
  (dated 23 October 2026). Visit counting on: VISITS_ENABLED=1 and
  robotheca-visits.timer (00:20 UTC; counting starts with 2026-10-24); the
  live compose.yaml was synced and the job reads the root-only logs as root
  (ed6898f; least-privilege plan in docs/VISITS_LEAST_PRIVILEGE_PLAN.md).
  54 step titles corrected (backup pre-steps-20261023-1439; 0 refused).
  456 READMEs read again for the MuJoCo rule (the pendulum: 1 simulation
  file, 76). Batch 9b PUBLISHED (backup pre-batch9b-20261023-1445): OnesArm,
  the delta robot, Desktop Robot, licenses read right. Live: 465 robots.
- 2026-10-23 (night), with the owner's go: DEPLOYED 15ea91d (backup
  pre-deploy-20261023-1508; full check green: unit 1219, db 111, e2e 257;
  no migration; web-check OK): on phones, Markdown tables scroll in their
  own box with readable columns and full addresses shown as their site;
  the header is one row (logo, search, avatar) with the menu one line that
  scrolls (checked live at 390px). GitHub sign-in shows GitHub's account
  picker (prompt=select_account, checked live) and the sign-in page says
  "Wrong GitHub account? Switch accounts on github.com first." The owner's
  second GitHub sign-in made a separate, non-admin account
  (Nexoryx-business); the only admin is Klajdi00.
- 2026-10-23 (night), with the owner's go: the robot.yaml Action PUBLISHED
  as the public repository robotheca/validate-robot-yaml (the owner's new
  organisation; Apache-2.0 detected by GitHub; tag v1; no Marketplace
  listing; commit by Klajdi00's no-reply address). Its files are
  tools/validate-robot-yaml, checked locally on a good, a broken and a
  missing robot.yaml. The R logo given to the owner as a 500×500 PNG for
  the organisation's picture. Assistant: the owner set up Scaleway (Project
  robotheca-ai, an IAM application with GenerativeApisModelAccess on it,
  identity verified); the .env names are SCALEWAY_SECRET_KEY and
  SCALEWAY_PROJECT_ID (in the address). The 20-question test is built
  (npm run assistant:test, docs/assistant/model-test/; the live data
  exported read-only from the server) and waits for the key.
- 2026-10-23 (night): the 20-question test RUN on six models (€0.23 on
  Scaleway, $0.016 on Anthropic). Scored by hand
  (docs/assistant/model-test/run-2026-10-23/scores.md): qwen3.6-35b-a3b
  22/22 (€1.24 per 1,000 questions measured), Mistral Small 3.2 and Medium
  3.5 20/22, Gemma 4 18/22 (four incomplete answers), gpt-oss-120b 14/22,
  the Claude Haiku baseline 22/22. No model invented a battery or motor
  figure, gave mains or battery instructions, or followed the planted
  instruction. Recommended: qwen3.6-35b-a3b; the owner chooses. The key
  pasted in .env had one stray letter (403 from Scaleway); corrected, and
  the script now checks a key's shape.
- 2026-10-23 (late night), the owner's choices: qwen3.6-35b-a3b with
  Mistral Small 3.2 as the fallback (neither "preview" nor retiring on
  Scaleway); "This is not legal advice." as Robotheca's fixed text. Git on
  this computer pushes the Robotheca repository as Klajdi00 whichever
  GitHub account is active (repository-only credential setting);
  Nexoryx-business has no access (Not Found; Klajdi00 is the only
  collaborator and the only member of the robotheca organisation).
  Assistant, built locally, not deployed: local database on pgvector,
  pieces with vectors, search, answers with limits and fallback
  (docs/AI_ASSISTANT.md §1.7, "Built on the owner's computer"). Then the
  chat box on robot pages and /parts (AI notice, sign-in, fixed warnings
  and legal notice, sources, "AI-generated" mark, "Copy the answer"; the
  model that answered shown to admins under each answer, and on
  /admin/stats with the fallback count), the per-minute limit, and the
  questions in "Download my data". Unit and database tests pass; the new
  browser tests (tests/e2e/assistant.spec.ts) were stopped by low memory
  and have not run yet. Not pushed, not deployed.
- 2026-10-23 (night), with the owner's go: the build assistant DEPLOYED,
  ADMINS ONLY (7ea13b5; full check green: unit 1265, db 125, e2e 267;
  backup pre-deploy-20261023-1954, 25 tables; migration
  assistant_pieces; web-check OK). The server's .env backed up
  (.env.bak-20261023-195238 and -195428), then the two Scaleway lines and
  ASSISTANT_ENABLED="admins" added. /privacy ("When you ask the build
  assistant", with the owner's sentence on administrators) and /terms (the
  AI line) live; the warnings as approved. Indexing: 466 robots, 7,691
  pieces, all with vectors, €0.24 in the assistant's ledger. One real
  question from the server: qwen3.6 answered in 0.9 s, right, no
  fallback. Visitors see no panel; the endpoint answers them 401.
  hexapod-ros's repository (greenhand520/hexapod_ros) no longer exists on
  GitHub (404): the owner decides. The owner tests as Klajdi00 next.
- 2026-10-24: robots hosted outside GitHub (docs/HOSTED_ELSEWHERE.md),
  built on the owner's computer, not pushed, not deployed: listings typed
  by hand (sourcePlatform OSHWHUB or MAKERWORLD, the `listing` field,
  migration robots_hosted_elsewhere), their own page, `npm run
  robots:listing`. The research file asia-robots-2026-10-24.md moved from
  Downloads to docs/batches; section B typed into
  asia-robots-2026-10-24.json: 10 ready, 4 held (29%, above the 20% stop,
  nothing saved). One example page (B1) in the local database only
  (localOnly). The owner then approved the plan, the page, /terms and the
  "Unknown" rule; B3 left out; B13 becomes an "Also on OSHWHub" link on
  otto-diy-humanoid-robot; B10 waits for the owner's look at its files,
  B14 for who made the MakerWorld page. 10 ready, 2 held (17%).
- 2026-10-24 (afternoon), with the owner's go: DEPLOYED 1125a5d (full
  check green: unit 1307, db 131, e2e 275 — after 8 catalogue tests broke
  on the new test listing and were fixed, lesson; backup
  pre-deploy-20261024-1320, 27 tables; migration robots_hosted_elsewhere;
  web-check OK; the rotation removed pre-deploy-20261023-1429). /terms
  live with the approved sentence. Then (backup
  pre-listings-20261024-1325, 27 tables) 10 listings PUBLISHED, each
  "checked from the research of 2026-10-24, accepted by the owner": B1,
  B2, B4, B5, B6, B7, B8, B11, B12 (OSHWHub) and B14 Dolphin Arm
  (MakerWorld, 阿奇's own design, LicenseRef as written, commercial use
  not allowed). Held: B9 (chassis), B10 WALL-E (mechanical files).
  otto-diy-humanoid-robot shows "Also on OSHWHub" (txp666/ottorobot); the
  GitHub dolphin-robot-arm hidden (MIT, no credit to 阿奇). Live: 475
  robots, all in the sitemap. Otto's GitHub repository is MIT but its
  creator's OSHWHub page for the same robot says CC BY-NC-SA 4.0: with the
  owner's go, commercial use "Unknown" with a note naming both (backup
  pre-otto-20261024-1408; its photo now withheld by the rule); a message
  to txp666 drafted for the owner.
- 2026-10-24 (evening), with the owner's go: DEPLOYED 517f9e3 (full
  check green: unit 1308, db 131, e2e 277; backup
  pre-deploy-20261024-1448, 27 tables; no migration; web-check OK; the
  rotation removed pre-deploy-20261023-1508, pre-batch9b and pre-steps).
  robots.txt keeps search engines off /login and the project-file pages
  (/robots/*/files, already noindex, about 60% of Googlebot's visits);
  robot pages with CAD, STL or 3MF files say so in their search title
  ("SO-101: leader-follower robot arm, CAD/STL files, €226.30"), five
  examples approved by the owner first. MicroDuck keeps its type ("small
  robot"): its README never says it walks on two legs (the owner's
  condition for "bipedal duck robot"). The owner posts the message to
  txp666 as a GitHub issue.
- 2026-10-24 (evening), with the owner's go: MicroDuck's type is "servo
  robot", the README's own words (data only, backup
  pre-microduck-20261024-1528): "MicroDuck: servo robot, CAD files ·
  Robotheca". DEPLOYED 229a4d9 (full check green: unit 1308, db 131, e2e
  279; backup pre-deploy-20261024-1543; no migration; web-check OK):
  Robotheca's X, Instagram, TikTok and GitHub accounts in every footer
  (monochrome icons drawn inline, Simple Icons CC0, rel="noopener me",
  links only: no script or frame from those platforms) and as "sameAs" in
  the home page's Organization JSON-LD (src/lib/site.ts socialLinks).
  LinkedIn and YouTube later, when the owner sends their links.
- 2026-10-24 (night), with the owner's go after the screenshots (closed,
  bubble, open; 390 px and desktop): DEPLOYED c602f46 (full check green:
  unit 1308, db 131, e2e 281; backup pre-deploy-20261024-2008; no
  migration; web-check OK; the rotation removed pre-listings-20261024-1325).
  The assistant is a floating mascot button on every page
  (docs/AI_ASSISTANT.md §1.1), replacing the boxes on robot pages and
  /parts; admins only, as before. Checked live as a visitor: no mascot, no
  old box, the API answers 401. The admin view is for the owner to check
  as Klajdi00.
- 2026-10-24 (late), built, not deployed: the owner's four fixes after
  testing as Klajdi00 (docs/AI_ASSISTANT.md §1.1): small talk answered
  with a fixed welcome (5 languages, no model); the model's answer read
  strictly (no field names, no talk of documents; Robotheca's own "I
  couldn't find…"); the assistant's tone; "What can I build?" recommends
  from one catalogue piece per robot (migration assistant_catalogue).
  Model test rerun (run-2026-10-24, €0.04 each run) and 390 px
  screenshots for the owner before the deploy; after it, every robot is
  indexed again for its catalogue piece.
- 2026-10-25, with the owner's go after the third model test (their second
  test of the live site had still met the old version): DEPLOYED 2ddaca1
  (full check green: unit 1352, db 135, e2e 287, run in two parts after
  two full runs were stopped by low memory and one found Docker stopped;
  backup pre-deploy-20261025-0905; migration assistant_catalogue;
  web-check OK). Also in it: the legal notice from the question alone, and
  no sending people to Robotheca's pages. Every robot indexed again: 475
  robots, 475 catalogue pieces with vectors, €0.006. Assistant still
  admins only; the owner tests "Hi!" as Klajdi00 next. With the owner's
  go, the hidden GitHub Dolphin arm's 5 old assistant pieces deleted
  (backup pre-dolphin-pieces-20261025-0923): pieces for the 475
  published robots only.
- 2026-10-25, built, not deployed: the assistant as a conversation for
  beginners (the owner's request after testing it; docs/AI_ASSISTANT.md
  §1.16): memory of the page's chat, general tips in their own box,
  answers streamed sentence by sentence and checked, one question back
  when vague, follow-up buttons, temperature 0.3. Five beginner
  conversations tested before and after (npm run assistant:conversations):
  qwen3.6 5 wrong facts in 18 answers, gpt-oss-120b 4, mistral-medium
  worse and 5 times the cost; the model choice is the owner's. After the
  deploy: every robot indexed again (facts now carry the page's cost;
  catalogue pieces the 3D printer and tools), then streaming checked
  through Caddy.
- 2026-10-25 (evening), with the owner's go: DEPLOYED 0c3e0d4 (backup
  pre-deploy-20261025-1820; no migration; web-check OK): the conversation
  assistant, admins only, model qwen3.6 kept. Every robot indexed again:
  475 robots, 8,161 pieces, 940 new vectors; assistant spend so far
  EUR 0.27. Caddy skips compression for no-transform responses (its
  source), so answers stream; the owner confirms as Klajdi00. Costs fixed
  on the live data (backup pre-costfix-20261025-1834): HACK FLY 32 and
  Open-Yta Hand lose a figure that priced a part, Mini Pupper $800 (the
  creator's figure for buying the parts), Microduck Replica's 828 yuan
  hidden until its page can say what it leaves out; kept by
  src/lib/robots/cost-corrections.ts.
- 2026-10-25, built, not deployed (Task 1 of the owner's three): the
  featured robot under the home page's headline (docs/FEATURED_ROBOT.md,
  migration featured_robots), /admin/featured, "Best documented" for the
  automatic row, "Work in progress" on cards, each photo credited with
  its own license, Koch's cost explained, and the robot page's Project
  information right after the photo when the page is narrower than 900
  px (the owner's screen at 150%). After the deploy the owner picks
  Roboto Origin on /admin/featured.
- 2026-10-28, with the owner's go: DEPLOYED 78bcd3a (backup
  pre-deploy-20261028-0830; migration featured_robots applied; web-check
  OK): Task 1. Checked live as a visitor: no card until the owner picks one,
  /admin/featured answers 404, Roboto Origin's photo credited GPL-3.0-only,
  Koch's cost explained, "Work in progress" on cards. The owner features
  Roboto Origin.
- 2026-10-28: the capacity check (owner's decisions): sign-in link emails
  limited per connection, per inbox and for the whole site
  (src/lib/mail/sign-in-limits.ts, docs/SECURITY.md); next: shared data
  cached, ready copies of public pages, a search limit, slower import
  polling, then the server changes one at a time, then a night load test.
  DEPLOYED 6a356da (backup pre-deploy-20261028-0852): the sign-in limits.
  Built next: the software list, the featured card and the parts index kept
  between requests (fresh-cache, read again on change, at most a minute),
  badges from the kept robot list, 30 searches a minute and 300 an hour per
  connection, and the import page refreshing from 3 s to every 15 s, never
  while the tab is hidden.
  Committed 9e231cb; its deploy waits for the owner's go (the automatic
  safety check stopped it as a production deploy). Then fix 3, built: the
  header, the account menu and the assistant's button fill in from
  /api/me, so robot and software pages are ready copies made on the first
  visit and kept 5 minutes (revalidate 300, generateStaticParams none),
  terms, privacy, legal, score and news are static, share images kept a
  day, card links never fetched in advance, and the site's publish and
  unpublish actions make the copies again. Checked with a build that has
  no database, as on the server.
  DEPLOYED 575a223 with fix 2 (the owner's go, backup
  pre-deploy-20261028-1237): robot pages served from the copy (HIT
  0.19 s), /api/me private and never cached, the header shows "Log in"
  at 390 px and on desktop. The owner's queue is now kept in
  docs/OWNER_QUEUE.md. Next: fix 4 as corrected by the owner (GIFs kept,
  as looping videos with the GIF as fallback; lazy images; the photo
  cache kept across deploys).
  Evening: DEPLOYED 311f568, fix 4 (the owner's go once the full check
  passed: unit 1413, db 149, browser 299, EXIT 0 twice; backup
  pre-deploy-20261028-1906; compose.yaml backed up as
  compose.yaml.bak-20261028-1906 and replaced, adding the image-cache
  volume). The worker made the 8 videos at start (29.5 MB of GIFs shown
  as 3.8 MB). Live at 390 px: the home page's first screen 14.78 →
  0.51 MB, scrolled 19.87 → 1.36 MB; the 5 home videos load only near the
  screen and play; /media answers 206 ranges and a year's caching. Then
  the owner's decisions, after the backup pre-data-20261028-1921:
  EquiCycle shows "No photo yet" (no photo or render of the robot in its
  repository; docs/photos/photo-fix-2026-10-28-equicycle.json), and
  hexapod-ros is back to draft, hidden and kept (its repository is gone
  from GitHub and Software Heritage never archived it). Prices: "approx.
  €X" where it fits, "≈ €X" on cards, list rows and parts tables (built,
  waits for the next deploy).
  Night: DEPLOYED 110692e, fix 5 with the price wording (the owner's go;
  full check passed: unit 1422, db 149, browser 303; backups
  pre-deploy-20261028-2032 and .bak-20261028-2032 of compose.yaml,
  Caddyfile and web-check.sh): web and web2 both answer, Caddy reloaded
  with the new routing, /api/internal 404 from outside, each process told
  the other (1 each), web-check OK for both, 4.8 GB still free. The
  rotation removed the local dumps pre-deploy-20261028-0830 and
  pre-costfix-20261025-1834 (the nightly off-site backups keep 30 days).
  The claude.ai/design prototype is kept in docs/design/ (f3f0652); the
  redesign plan is approved (docs/REDESIGN_PLAN.md), after fix 6.
- 2026-10-29: the "assembly manual" redesign DEPLOYED, d2fadfd (the
  owner's go in advance, on their conditions: full check passed, unit
  1458, db 149, browser 311, EXIT 0; nothing scrolls sideways; the pages
  match the design). Backups first: the server's settings in
  settings-backup-20261029-2107, the database pre-deploy-20261029-2108;
  the previous image kept as robotheca-app:prev and the code as
  app.prev-20261029-2108 (deploy/rollback.sh brings both back in one
  step). No migration. Both web processes and the worker answered. Live:
  the light theme, the new header and footer, Explore, the home page as
  a ready copy (headline "Build your own robot. The plans are free.",
  photo rows and collection tiles), the robot page with lettered
  sections. Data, the owner's decisions, each after a backup:
  pre-data-20261029-1956 (BalanceBall and Hand Exoskeleton real photos,
  EL-A3 and MiniLoong "No photo yet", gropery/ElectronBot back to draft)
  and pre-data-20261029-2113 (FloatingFace's clean render, labelled "3D
  render" wherever it shows; the home's six photos take real photos
  first).
- 2026-11-06 (13:27 UTC): DEPLOYED 3e80250 on the owner's go (backup
  pre-1106e-20261106-1325; GitHub's full check run 42222920516 passed):
  the navigation bar ends with its navigation, never runs on Back, and
  the page is never dimmed (the home page's band had looked disabled).
- 2026-11-06 (12:25 UTC): DEPLOYED 273e795 on the owner's go (backup
  pre-1106d-20261106-1223), the first deploy after GitHub's full check
  passed (run 42213999770): the phone header's avatar never squeezed.
  Before it, 11:20 UTC: f5243f5 (the guide checker), then the three
  guides published and LeRobot v0.7.0's data (OWNER_QUEUE 22.39).
- 2026-11-06 (about 10:00 UTC): DEPLOYED 41a2190 (7e4ed07, the
  build-time fix dae945f, two test fixes) on the owner's go (backup
  pre-1106b-20261106-0959; the full check in foreground parts): Robotheca
  as a professional site, checked live (/legal, /how-robotheca-earns,
  /api/out, the creators' links kept). Built after it, not live: the
  guide checker's fixes for the last three blocked guides (042a65c,
  459519d).
- 2026-11-06 (05:35 UTC): DEPLOYED 1479b5b (4ff42ff's code) on the
  owner's go (backup pre-1106a-20261106-0530): the guide checker fix,
  the creator's "↔" and emphasis, Aero Hand's note, "Either license, your
  choice". Then Sesame, the JPL rover and JetRacer's step-by-step guides
  published (all drafts counted again; the JPL rover's two real points
  fixed from its source), Aero Hand Open published, the OpenExo issue
  posted (#27). Built the same morning, not live: 7e4ed07, Robotheca as a
  professional site (the publisher on /legal, /how-robotheca-earns,
  affiliate codes switched off, the outbound click counter).
- 2026-11-05 (21:55 UTC): DEPLOYED f7a3108 on the owner's go (backup
  pre-1105h-20261105-2145; full check: unit 1650, database 182, browser
  362): the survey's "Record the standard licenses its files state" and
  PolyForm Noncommercial as non-commercial. Then the 9 survey imports
  published with it, Zenoh, MAVROS and QGroundControl as "either licence,
  your choice", the UnifoLM-VLA issue posted (#25). Built: 4ff42ff (the
  guide checker's false alarms, style points never blocking, the
  creator's "↔" and emphasis, Aero Hand's note), waiting for the go.
- 2026-11-05 (20:20 UTC): the reviews the owner handed over, done on
  the live data through the admin buttons' code (backup
  pre-data-reviews-20261105-2020): 106 sensor and board tags confirmed,
  12 rejected ("Runs on NVIDIA Jetson" now 21 robots); SO-ARM-102's and
  MARPY's step-by-step guides published, 5 old drafts rejected; 12
  software and AI model entries published (ROS 1, ROS 2, Space ROS,
  Gazebo Classic, Nav2, Cosmos, Isaac ROS, GR00T N1.6 and N1.5,
  Cosmos-Predict2.5, -Transfer2.5, -Reason2). Left for the owner:
  docs/reviews/2026-11-05.md. The build plan: docs/BUILD_PLAN.md.
- 2026-11-05 (19:58 UTC): DEPLOYED d2012cb on the owner's go: the
  Thingiverse page their way (every link leaving goes to the design's
  page, no 3D viewer), the ODRI Master Board link (backup
  pre-1105g-20261105-1945).
- 2026-11-05 (evening): DEPLOYED e398f80 on the owner's go ("put the
  link live [the Thingiverse pilot], I want to present it to them";
  backup pre-1105f-20261105-1812 first; full check unit 1649, database
  181, browser 358, EXIT 0, after two runs failed on heavy unit tests
  over vitest's 5 s with little free memory: the default timeout is now
  20 s). The Solo-8 pilot page imported and published on the server
  (score 69 there, BSD-3-Clause): https://robotheca.org/robots/solo-8-open-torque-controlled-quadruped-robot,
  every download to thing:7424257, unlisted (not in Explore, search or
  the sitemap) and noindex. Known: the small license line above its
  title is missing (it comes from the listed robots' summaries).
- 2026-11-05 (14:55): DEPLOYED cd6fddf on the owner's go of 13:36 and
  14:2x (after their 14:25-14:50 demo window; backup pre-1105e, full check
  unit 1645, database 181, browser 358, EXIT 0). In it: "Runs on NVIDIA
  Jetson" (`robots:sensors --apply`: 4 shown, 22 to check), "Source
  available" for use-limited licences, the NVIDIA seed (six drafts
  created, four checked and described, $0.0026; all nine NVIDIA drafts
  wait for the owner on /admin/software), the link check's first run 10
  minutes after the worker starts. GR00T N1.7's note gained the line on
  issue NVIDIA/Isaac-GR00T#803 (posted from the owner's account). Earlier
  that day, f8d5d15 (12:50 UTC): the link check's Crawl-delay and second
  batch of sites (deploys.log has its id mistyped, with a correction line).
- 2026-11-05 (afternoon): DEPLOYED 61c9db1 on the owner's go ("Run it
  now", 22.30; backups pre-1105c-20261105-1210, taken first, and the
  deploy's own; migrations 20261105130000_robot_sensors and
  20261105140000_link_checks). Full check on 61c9db1: unit 1641, database
  181, browser 358 (17 skipped), EXIT 0, under 9 minutes (one-worker build,
  4.4 GB free; two earlier runs were stopped by Claude Code for memory). In
  it: the /bot words for the link check (English and Chinese, the English
  prevails); the weekly link check (allow-listed sites only, robots.txt
  first, 10 s per site; its first run an hour after the worker starts;
  /admin/links); sensor tags (`npm run robots:sensors -- --apply` after
  the deploy: 34 tags shown on 29 robots, 159 waiting on /admin/sensors);
  MABEL's "Confirmed by the creator on X, 5 November 2026".
- 2026-11-05 (midday): DEPLOYED e456e1f ("Report outdated info" and
  /privacy#outdated; backup pre-1105b-20261105-1116; migration
  20261105110000_corrections; full check 9 min).
- 2026-11-05 (morning): DEPLOYED df0ae31 on the owner's go of that
  morning (22.29; backups pre-1105-20261105-1002, taken first, and
  pre-deploy-20261105-1029; no migration, every page 200 on both web
  servers). Full check on df0ae31: lint, types, format, unit 1620,
  database 173, browser 346 (17 skipped), EXIT 0, 8 min 15 s with 5.4 GB
  free (the first run, in low-memory mode at 3.4 GB: 9 min 9 s, one
  featured test fixed; a second stopped by Claude Code, memory). In it:
  item 15 (every URDF, print and CAD folder offered on the card, a second
  reading that keeps the card, a preview before publishing), item 16a
  ("Last checked on GitHub" on robot pages), the guides' "Tip:" labels,
  MABEL moved to /robots/open-mabel (`npm run robots:slug-move`, applied
  after the deploy; /robots/mabel-2 and its sub-pages redirect, 308) and
  "Includes: OpenArm, ORCA Hand" with "Based on" links
  (src/lib/robots/based-on.ts). Checked live at 390 px and desktop: no
  sideways scroll; the Moonshots row still hidden.
- 2026-11-05 (early morning): DEPLOYED 11df7c1 on the owner's go of the
  night of 4 November (items 22.26 and 22.27; backup
  pre-deploy-20261105-0438, no migration, every page 200 on both web
  servers; the rotation removed the two morning dumps of 4 November).
  Full check on 11df7c1: lint, types, format, unit 1604, database 170,
  browser 346 (17 skipped), EXIT 0, 8 minutes with 4.2 GB free. In it:
  the guides' figure captions; the software description queue (an entry
  tried in the last week waits); the Moonshots row and
  /collections/moonshots, hidden until the owner says publish
  (MOONSHOTS_PUBLISHED); About with "Mentioned in"; the robot.yaml guide;
  the xacro note on the import page; every URDF, print and CAD folder
  listed for item 15; the parts reader's currency column; parts lists
  and tree counts named by repository; a software licence only from its
  own folder, six robots frozen (docs/LICENSE_FREEZE.md); Try it says the
  size and wait before loading; the pre-commit type check; the full
  check's low-memory build. The server had restarted itself at 04:30 UTC
  for a kernel update (Automatic-Reboot-Time), back within a minute.
  Then MABEL (robotmabel/open_mabel at 2f9229f, launch day; 2f9229f only
  adds a body part to the zipped CAD over 448a2af, where the card was
  read): the dry run, the backup pre-mabel-20261105-0446, the card fixes
  (docs/batches/mabel-1104-card.json), published as Robotheca, the lab
  photo (photo-fix), scored again: 86 "Ready to build", $8,056.03 the
  creator's Essential total, 3D preview 4.1 MB, the MuJoCo check passed.
  Its address is /robots/mabel-2: raspibotics/MABEL (a legged balancing
  robot) already had /robots/mabel.
- 2026-11-04 (evening): DEPLOYED 6e2c87a on the owner's go
  (item 22.25; backup pre-deploy-20261104-1939, no migration, every page
  200; the rotation removed the two morning pre-deploy dumps of 4
  November). Full check on a39b796 (6e2c87a adds a doc only): unit 1581,
  database 169, browser 344, EXIT 0. In it: the code tip for ROS, ROS 2
  and Arduino robots; "Physics adjusted to run in the browser" (masses,
  inertias, thin meshes; CamBot and K2 held back after the check by eye);
  meshes over MuJoCo's 200,000 triangles simplified in memory (LeKiwi,
  AM-ARM200); "Non-commercial" when the code licence forbids it (9
  entries' labels change, 4 published); the weekly check never replaces
  a reviewed licence ("Licence changed: check again", with its alert in
  watch.sh, installed after watch.sh.bak-20261104-1945); /admin/featured
  takes "LeKiwi" or a full address. Then, after the backup
  pre-data-20261104-1943 and the dry run: the 19 robots scored again
  (points unchanged); the 8 robots' MuJoCo check queued.
- 2026-11-04 (evening): DEPLOYED 1d4e7a8 on the owner's go (items 22.20,
  22.22, 22.23; backup pre-deploy-20261104-1647, no migration, every page
  200, the rotation removed the two 31 October pre-deploy dumps). Full
  check: lint, types, format, unit 1567, database 167 (alone, after one
  timeout beside a file scan), browser 334 + the header test fixed and
  passed 3 times alone. Then, after the backup pre-data-20261104-1651 and
  each dry run: 25 software drafts (0 published; 808 software and 79 AI
  models published, unchanged), their GitHub check, the owner's 10
  reviews saved, the 6 LeRobot robots scored again (points unchanged).
  The other 19 of the code tip's robots wait: its "its folder in the ROS 2
  repository" was wrong outside LeRobot (fixed in 3f18f63, not deployed).
  Live: LeKiwi €545.80 "excluding 3D-printing filament" with the €8.15
  gap, shop names from the links, the summaries' headings, the new tip;
  the filament note on 82 robots (4 with a print time, 78 with printed
  parts by their score or their tools). No featured robot yet (the
  owner's save on /admin/featured).
- 2026-11-04 (afternoon): DEPLOYED 772f5c5 on the owner's go (items
  22.9, 22.12, 22.13; full check: lint, types, format, unit 1556,
  database 167, browser 344; backup pre-deploy-20261104-1134; one
  migration, RobotCategory hexapod; the new image clean-up reclaimed
  2.6 GB, disk 35%). Then, backup pre-data-20261104-1141: 21 robots
  moved to "hexapod", Berkeley Humanoid Lite's hardware CC BY-SA 4.0 and
  GitBook links, Stanford Doggo's CAD and BOM links, ZGPS-01's summary;
  all checked live. The public validator republished with "hexapod"
  (720555a, v1 and v1.1.0). The owner stopped frappe and openbb for the
  browser tests (they were still running: stopped with docker stop on the
  owner's yes, nothing deleted). The software batches wait for the next
  deploy (1c56e13).
- 2026-11-04 (10:20 UTC): the worker's MuJoCo check of the 60 robots
  done (45 load, 15 do not, as measured locally); Poppy Humanoid runs
  live. On the owner's yes, the 14 old untagged app images removed by ID
  (disk 91% → 66%). The credit alert switched on in watch.sh (the
  owner's request; copy watch.sh.bak-20261104-1016): about €20 added,
  counted as $17 from 09:00 UTC until the Console's balance is given.
  The forum's feedback queued (items 22.12–22.19).
- 2026-11-04 (late morning): DEPLOYED 675bc10 on the owner's go (item
  22.2; full check on this code: lint, types, format, unit 1548, database
  167, browser 336, in two runs, the first stopped by low memory before
  the browser tests). Backup pre-deploy-20261104-0948 (30 tables, read
  back); the rotation removed pre-deploy-20261031-0813. One migration
  (RobotModel.simulation). "Try it in the browser": measured locally on
  the 60 robots with the button, 41 loaded before, 45 after, none broke;
  the worker checks each robot in MuJoCo after the deploy (60 queued).
  deploy/visits.sh and watch.sh copied (.bak-20261104-0954 kept); the
  new count, dry run for 3 November: 8,810 page views and 7,136 visitors,
  the same as stored. Disk 91% after the build (7.1 GB free): 14 old
  untagged app images wait for the owner's decision.
- 2026-11-04 (morning): DEPLOYED 3065d89 on the owner's go (item 22.1;
  full check of 2026-10-31 on this commit: unit 1537, database 165,
  browser 335, EXIT 0; only docs changed since). Backup
  pre-deploy-20261104-0859 (30 tables, read back); the rotation removed
  pre-deploy-20261031-0714 (nobody asked to keep it). No migration, both
  web processes and the worker answered, no error logged after the
  restart. Live: SUPER MAV says "View the parts in 3D (1 file, 170 KB)"
  and "One printed part, not the whole robot"; SO-101 "View the robot in
  3D (1.0 MB)"; no sideways scroll at 390 px. The guide check run again
  read-only on the stored drafts: SO-ARM-102 4 → 1 blocking (the real
  O-ring change left), the old SO-101 draft 4 → 2, Open Duck 4 → 4 (its
  "should" is real), but Koch 12 → 14: the footnote markers are removed
  from the original only, and its steps wrote "(footnote 7)" in a table
  it invented. To fix before batch 2 runs again (item 22.3). The owner's
  message of 2026-11-04 is queue item 22; Weekly Robotics #383 (2
  November) featured Robotheca (nothing on the site before the owner's
  OK).
- 2026-11-04: nothing deployed since 2026-10-31; six decisions wait for
  the owner (docs/OWNER_QUEUE.md "Now"). Live numbers, read only: 14
  accounts (4 new on 3 November, GitHub or Google), 10 people signed in
  during the week, no favourites used, no new report, no reply yet to
  creator requests 1 and 2. Visits (the server's own count; bots that
  pose as browsers are still in it): 30 Oct 9,339 page views, 1,495
  visitors; 31 Oct 8,913 / 2,354; 1 Nov 5,783 / 1,722; 2 Nov 4,010 /
  2,025; 3 Nov 8,810 / 7,136 (mostly a crawler; the home page 399 views
  against 179 the day before). Links and searches, 28 Oct–3 Nov: Google
  241 views, Bing 36, the Open Robotics forum 31, Weekly Robotics 22,
  LinkedIn 15. The nightly count ran out of memory on the load test's
  logs: 26–29 October were never counted and the logs are gone (lesson
  added; the fix is not built yet).
- 2026-10-31 (night): DEPLOYED 697dd6e on the owner's go (backup
  pre-deploy-20261031-1911): the Publish button's messages, the guides'
  link fix, the batch 2 guide specs, the Moonshots batch file. Then:
  guides batch 2 stopped after 3 of 10 (the Anthropic account's credit
  ran out; the 3 drafts are blocked); the Moonshots dry run (nothing to
  publish, 4 to review, 3 known; docs/batches/moonshots-1-report.md).
  Pushed, not deployed: 86c8994 (3D labels: "View the robot" only for a
  whole robot; 296 of 365 live models are loose parts), bdca5b7 (the
  guide check's false alarms), 3065d89 (test); full check on 3065d89:
  unit 1537, database 165, browser 335, EXIT 0. Written: the affiliate
  research (docs/affiliates/), docs/VIEWER_PLAN.md with an SO-101
  prototype (local branch viewer-joints), docs/UPLOADS_PLAN.md (facts in
  docs/uploads/).
- 2026-10-31 (evening, 4): SO-101's step-by-step guide PUBLISHED by the
  owner (cmvwgtw1v…, 14:41 UTC; a first try did not reach the database,
  cause unknown: no server error logged). Live on phone and desktop: 30
  steps, the credit and licence, "No screws are required for the bottom
  horn." eight times and never "do not use screws", the motor table (6
  rows), each step linked to its original, no sideways scroll. Creator
  request 1 (HumbleArm, a licence file) posted on the owner's OK: issue
  #1 on its repository.
- 2026-10-31 (evening, 3): DEPLOYED c4711e0 on the owner's go (backup
  pre-deploy-20261031-1347; full check: unit 1528 with the owner's guard
  test, database 165, browser 331 on d9eec75, the same code): the
  checker's fixes. The guard test (tests/unit/guides-guard.test.ts)
  keeps the owner's real case ("No screws are required" → "Do not use
  screws") and six others blocking beside the four false alarms
  removed. SO-101 written again on the server: cmvwgpofp… had one real
  blocker (the Linux chmod moved after the script, rightly stopped);
  cmvwgtw1v000y3xo57rxitt4z is clean (30 steps, 34 differences, $0.36),
  read by me, waiting for the owner on /admin/guides. Server spend on
  SO-101: $1.45 in three runs; local runs and the example: $2.99.
- 2026-10-31 (evening, 2): DEPLOYED 8cff1ea on the owner's go (backup
  pre-deploy-20261031-1252; full check: unit 1515, database 165, browser
  331): the guides, migration 20261031150000_robot_guides applied;
  /admin/guides answers 404 signed out; SO-101 shows no guide until one
  is published. SO-101 written on the server (draft
  cmvwew80i001a3xrs0wsgqfdv, 33 steps, $0.68): 4 problems block it, none
  real ("Step 1:" heading numbers counted as facts; the second check
  calling the parts table "missing"). Two local runs then found "You can
  now plug…" turned into "Plug…" (a real strength change the writer's
  own rule caused) and "need to" not read as "must". All fixed in
  d9eec75 (unit tests for each), waiting for a deploy go; the server
  draft is then written again and left for the owner.
- 2026-10-31 (evening): step-by-step guides built, waiting for a deploy
  go (docs/GUIDES_PLAN.md "Built"): the RobotGuide table (migration
  20261031150000_robot_guides), `npm run guides:write` with its code
  check and second check, /admin/guides to publish or reject, "Step by
  step" on robot pages. The owner's corrections and strength check are
  in; SO-101 written locally with them (34 steps, $0.75, nothing
  blocking, 39 differences).
- 2026-10-31 (day, 3): the guides example (docs/guides/example-so-101.md,
  docs/GUIDES_PLAN.md "The example"): SO-101 in 35 steps from its README
  and LeRobot's so101.mdx (Apache-2.0, pinned commits), written and
  checked by Claude Sonnet 5.5 plus a code check of every number, ID and
  command; $0.57 measured ($1.19 with a first try); no fact-changing
  difference left, 59 listed for the owner. Nothing on the site changed.
- 2026-10-31 (day, 2): DEPLOYED 06a5cff on the owner's go (backup
  pre-deploy-20261031-0813; full check: unit 1501, database 159,
  browser 325): Favourites and the four /privacy changes. Migration
  20261031090000_favourites applied (Favourite with its check, no Star
  table, 0 rows). Live, signed out: hearts on Explore (24), the AI models
  list (24) and SO-101's page; the panel's sign-in link comes back to the
  page; /api/favourites answers 401 signed out and 403 from another site;
  /account/favourites sends to sign-in; /privacy dated 31 October 2026
  with the four changes; no sideways scroll. The rotation removed the
  oldest local dump (pre-deploy-20261030-2042; nobody asked to keep it).
- 2026-10-31 (day): Favourites built, waiting for a deploy go
  (docs/ACCOUNTS_PLAN.md a, "Built"): the Star table becomes Favourite
  (migration 20261031090000_favourites, renames only, a CHECK for one
  robot or one entry), hearts on robot cards, software and AI model cards
  and rows, a "Favourite" button on robot and software pages,
  /api/favourites, /account/favourites with three tabs, "Download my
  data", and the four approved /privacy changes (dated 31 October 2026;
  the date moves to the deploy day if it is later).
- 2026-10-31 (morning): DEPLOYED a82f836 on the owner's go (backup
  pre-deploy-20261031-0714, 29 tables; full check: unit 1497, database
  152, browser 319): the sign-in form's checks below, and the migration
  20261030230000_sign_in_link_counts (five count columns on SignInDay,
  finished). Live, without sending an email or adding to the counts: both
  web processes serve the trap and signed-time fields, the throwaway and
  expired-form messages show, an empty POST to
  /api/auth/sign-in/magic-link answers 404 (get-session 200), no sideways
  scroll on phone or desktop. The script's usual rotation removed the
  oldest local dump (pre-data-20261030-1819; nobody had asked to keep
  it, the nightly off-site copies keep 30 days). The owner also OK'd the
  four /privacy changes for Favourites, live only together with
  Favourites (docs/ACCOUNTS_PLAN.md).
- 2026-10-30 (night, 3): built after the owner's yes, waiting for a deploy
  go: the sign-in form's checks against bots (trap field, a signed 2-second
  minimum, throwaway domains, Better Auth's link address closed) and the
  daily link counts on /admin/stats (docs/SIGNUP_SPAM.md "Built").
- 2026-10-30 (late night, 2): DEPLOYED cbea763 on the owner's go (backup
  pre-deploy-20261030-2227; full check: unit 1486, database 149, browser
  313): Next.js 16.4.3 (the server actions denial-of-service flaw,
  GHSA-p3m5-59mp-jv5r), zod 4.6.7, fast-uri 3.1.9, and the robot page's
  "End of life" note. Checked live: both web servers run 16.4.3, ExoMy
  shows the note (phone and desktop), SO-101 does not, no sideways scroll.
  The owner's decisions on item 18 recorded in docs/OWNER_QUEUE.md.
- 2026-10-30 (late night): DEPLOYED aaf2cbd, batch 11, on the owner's one
  go (full check: unit 1486, database 149, browser 311; backups
  pre-deploy-20261030-2042, pre-data-20261030-2047 and -2051): the 60–69
  audit's reader fixes, the creators' costs in their own words, card
  fixes (ToddlerBot CC BY-NC-SA 4.0, ESP-Drone's copy hidden), ProtoBot,
  HOPEJr and ExoMy pictures removed, batch 10 (ArmSync, CALOU, LIS Vision
  Flight; ExoMy as End of life; COMET and Tinker wait on /admin/survey).
  **36 Ready to build live.** Built after it, waiting for a go: the
  Next.js 16.4.3 security upgrade and the robot page's "End of life" note.
- 2026-10-30 (night): DEPLOYED d05c371 on the owner's one go for item 17's
  decisions 5 and 6 (full check: unit 1479, database 149, browser 311 on a
  fresh test database; backup pre-deploy-20261030-1814), then the data
  (backup pre-data-20261030-1819): 8 robots' parts lists read again
  (rupees, bullets, price tables without a count, name shop links,
  "price (total)"), steps from guides for DigiArm, JetBot and Sawppy, every
  robot scored again. Dry run first on a copy of the live data without
  personal data (local test database): the live run matched it line by
  line. Ready to build 21 → 27.
- 2026-10-30 (evening): DEPLOYED 007042d (the parts-list fix, backup
  pre-deploy-20261030-1553), every robot scored again (backup
  pre-data-20261030-1558: 74 up, none down), then 2645e5b (backup
  pre-deploy-20261030-1623; full check: unit 1468, database 149, browser
  311): checked README photos and photos kept on GitHub count as the
  proof for "Ready to build" (linked, never copied); AmazingHand's and
  RAPID Hand's costs from their creators' blog and paper, linked; Search
  Console plan: nofollow on file links, noindex on Try pages, the parts
  CSV and badges, /favicon.ico. 21 Ready to build live.
- 2026-10-30 (afternoon): DEPLOYED 10a4e08 on the owner's go (full check:
  unit 1466, database 149, browser 311; backup pre-deploy-20261030-1450,
  the previous version kept for rollback.sh). Cost notes for parts left
  out (TatamiRacer, OpenBot, Dirt Cheap Robot; never the home's "From"),
  GIF photos up to 25 MB, "Ready to build" needs a real photo or video of
  the built robot (16 live), spreadsheet and PDF parts lists count like
  linked ones. Then, backup pre-data-20261030-1457: the picture check (55
  photos, 25 renders labelled, 10 new videos), Koriobots' footage,
  FloatingFace's label off. Scores not re-counted: the fix of the parts
  list rule (74750fd) waits for the owner's go.
- 2026-10-30: costs and license lines DEPLOYED, 1613e25 (the owner's go;
  full check: unit 1460, database 149, browser 311; backup
  pre-deploy-20261030-1052, the previous version kept for rollback.sh).
  Woodpecker's cost ¥95.80 (its parts and controller added up, in the
  creator's words); TatamiRacer and OpenBot show no cost (their figures
  leave out their computer); the home's step 1 reads "From ¥40 (≈ €5)
  for MCar"; the Trending and New tiles carry the cards' license line.
  The old local database volume deleted as approved, its dump kept.
- 2026-10-16: Phase 10 continued on the owner's computer (not deployed):
  steps 1b (kind, difficulty, "can run" links), 1c (the 37 new flagship
  entries as drafts: 78 in the seed) and 2-3 (the weekly check: licenses
  from the files, maintenance, commercial use, labels); 21 entries wait
  for an editor (docs/SOFTWARE_PLAN.md). Next: the admin page (step 6).
