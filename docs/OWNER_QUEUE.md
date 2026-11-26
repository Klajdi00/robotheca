# The owner's queue

Everything the owner has asked for that is not finished, in the owner's
order (the owner's list of 2026-10-28, merged with what was already
queued). Claude keeps this file up to date and ends every report with the
next 3 items and the decisions it needs.

Status words: **waiting for your decision**, **ready to start**,
**in progress**, **done**.

Usual rules for every item: a backup before every deploy and data change,
the full check before every push and deploy, your go before each
production deploy, a plan before big changes; nothing that costs money,
no legal page change, no licence rule change and no deletion without your
approval.

## Now (2026-11-04)

**2026-11-26, the owner's answers (226f136 live since 25 November,
21:12 UTC; the whole list of 21 November done that night):**
1. **Friday 27 November, 22:07 Paris time: go for (a)**, Next.js 16.4.6
   only, a549764 exactly as checked (GitHub's full check passed, run
   45707211614), the backup first. /whats-new and the countries switch go
   in the deploy after.
2. **SO-101 without its Robot ID and "I'd build this"** (the owner, 26
   November around 16:00 Paris; LeKiwi had both): every robot page checked
   on both web processes at 15:06 UTC (487 pages, 974 answers): all carry
   the card. The server cannot hold a copy from before the deploy (each
   deploy starts the web processes afresh); SO-101 refreshed anyway. The
   likely cause is a copy kept by the browser. Two pages lack "I'd build
   this" by code, not by cache: listings from other sites (Dolphin Arm,
   MakerWorld; EDA Robot Dog, OSHWHub) use their own layout, which has no
   button; a code change for track A, after Friday.

**2026-11-21, the owner's answers (Thursday's deploy did not happen: the
go came on Saturday):**
1. **Deploy tonight, Saturday 21 November, 22:07 Paris time**, the package
   of 226f136 exactly as checked, the backup first; anything other than
   reports or docs changed on main since 226f136 is told to the owner
   before deploying (nothing: only docs/reports/daily-2026-11-19.md).
2. **After the deploy, yes to the whole list, in order**: Upkie and GR00T
   with their thank-yous; Thor's, ROSMO's and OpenArm's licence data; the
   Japan batch (and the RTOS-book quadruped); the Sim-ready re-run; the
   assistant's refresh; the RBT dry run (the first 10 shown, nothing
   written); then the scout switched on.
3. **Quiver: OK**, the comment with the exact words shown (posted 21
   November, 10:22 UTC: #issuecomment-7061189278).
4. **Related robots: yes to the recommendation** (only LeRobot, ROS, ROS 2
   and servo or motor brands count; the same kind first), **plus one
   rule**: a link through ROS or ROS 2 alone counts only between robots of
   the same kind (a dog with dogs, an arm with arms). No list is better
   than a list that is not really related. Track A makes the change after
   the press week; then the test again, with how many robots would still
   share the same five.
5. **The 3 robots whose repositories are gone or moved**: read their names
   in the database after the deploy (read only), and say for each whether
   it moved or disappeared. Their pages stay as they are.
6. **Restarts stay at 00:45 UTC.**
7. **The daily report job** renewed on 21 November (until 28 November; a
   reminder on 27 November). The owner keeps the PC on.
8. **Asimov's sheet**: the owner downloads it this weekend.
9. **The press week still starts on Monday 23 November.**

**2026-11-19, the owner's answers (credits back; the tracks finished on
11 November and wait for the owner, nothing wrong; track A starts 1.1 on
23 November; /whats-new after the press week; the press week moves to
Monday 23 November):**
1. **Deploy tonight, 19 November, 22:07 Paris time**, only what is on main
   and checked. The countries switch waits for the next deploy, with
   /whats-new. /privacy describes only what is live after tonight, dated
   19 November (done: f4ee882; the country paragraph stays behind its
   switch). Full check first, its result and the deploy's contents to the
   owner, then the owner's go.
2. **After the deploy, a backup before each database change**: Upkie (a),
   upkie_parts as its hardware repository, then the one-line thank-you as
   drafted; GR00T's note, then the thank-you on #803; the Japan batch
   (corrected summaries, real photos), the RTOS-book quadruped
   (Apache-2.0), the assistant's refresh (about €0.01); the RBT numbers as
   a dry run (the first 10 shown), then the scout switched on.
3. **Quiver: (a)**, the owner does not sign Arrow Air's agreement; the
   comment's exact words shown before it is posted.
4. **Related robots: yes to the read-only test** (done 19 November, read
   only: docs/reports/related-dry-run-2026-11-19.md); 10 robots with
   their picks shown, and whether "Also uses an Arduino" reads as related.
5. **Asimov's parts file**: read Menlo's sheet again, compare with the 194
   approved lines, show only what differs.
6. Two questions: what "expires on 21 November" is; a fixed time for
   automatic restarts, away from the backup and deploys (nothing changed).
7. **Protecting the site waits until after the press week.**

**2026-11-11 (late night), the owner's answers and what was done:**
- **Praxis-1 and Cartwheel Control published** (backup
  pre-ai-models-2-publish-20261111-1804), with their 18 links; **RP1 is
  on Robotheca since 16 October** (/robots/roboparty-rp1, Roboparty/
  RP1_hardware, root LICENSE CERN-OHL-W-2.0, accepted by the checks): no
  second page; Cartwheel Control linked to it (backup
  pre-rp1-link-20261111-1809).
- **The Japan batch** (docs/batches/japan-1111.json), dry run: Sense-chan
  and ROBO-ONE Beginners auto would be published (ROBO-ONE is wheeled
  with a padded arm: type rover, not humanoid); the RTOS-book quadruped
  held (its README says Apache-2.0 for the robot, CC BY-SA 4.0 only for a
  few Arduino figures, the book cover the publisher's). **Waiting for the
  owner's OK**; before publishing: the two AI summaries corrected by hand
  (Sense-chan's "self-balancing", ROBO-ONE's "sumo-style" are not in the
  files), ROBO-ONE's photo pics_git/Rasy.png (the built robot), the
  quadruped's docs/en/source/_static/quadruped_walk.gif (never the book
  cover).
- **OpenArm's software**: Apache-2.0 named beside it (enactic/openarm;
  software-elsewhere.ts, 33f1f05), written after the next deploy
  (docs/cards/card-fix-2026-11-11-openarm.json, backup first).
- **Track B**: checked (the column RobotUpdate.movedTo, its migration
  fills it from the moves recorded); the fourth trial read only:
  docs/sim-ready/scout-fourth-trial-2026-11-11.md. Merged (e5dfc36).
- **Track A**: "I'd build this" and Hong Kong's rule checked and merged
  (18ccae6). For the deploy before the press week: /privacy's date set
  to the deploy day; the migrations run by update.sh after its backup.
  **The GitHub Action's tags** (robotheca/validate-robot-yaml): v1.1.0 →
  720555a (4 November, "hexapod"), v1.2.0 and v1 → 744d9b4 (8 November,
  robotheca.yaml 1.0); no v1.0.0, no release pages: spec 1.1's Action is
  v1.3.0.
- **The lawyer**: docs/LAWYER_REVIEW.md rewritten as the one page to
  send (facts of 11 November, the two /privacy additions word for word,
  the three 1.1 texts to come); the working notes moved unchanged to
  docs/LAWYER_NOTES.md.

**2026-11-11 (night), two new AI models as drafts (the owner's request):**
- docs/batches/ai-models-2.json, loaded as drafts 15:48 UTC (backup
  pre-ai-models-2-20261111-1548), checked (software:check) and described
  ($0.002); nothing blocks publishing; **waiting for the owner's OK**.
  Each licence read from the model's own card and LICENSE files, never
  from the posts.
  - **Praxis-1** (Runway): weights Apache-2.0 (praxis-1-base at 2d61610,
    praxis-1-droid at 6bb7075), code Apache-2.0 (runwayml/praxis-1-oss
    at 94c5b3f), its frozen Qwen3.5-2B and Wan2.2 parts Apache-2.0; in
    LeRobot's main branch since 4864a7e (11 November), not yet in a
    release. "Can run" links to the 17 robots that run LeRobot (shown
    once published; backup pre-ai-models-2-links-20261111-1550).
  - **Cartwheel Control** (Cartwheel): one Hugging Face repository with
    the three policies (asimov-1/, rp1/, g1/); weights under the
    Cartwheel Open Model License ("Models are commercially usable", with
    its notice; it ends for anyone who sues over the model, and Cartwheel
    may update it): commercial use "Yes, with conditions" and the note;
    code Apache-2.0 (Cartwhl/cartwheel-control at 735c07c). The robot
    models packed with each policy keep their own: Asimov 1 CERN-OHL-S-2.0,
    G1 BSD-3-Clause, **RP1 none** (all rights with RoboParty). Linked to
    Asimov 1; **RP1's link waits for RP1's page** (its import, approved as
    a draft on 10 November, has not run); the G1 gets none.

**2026-11-11 (night), the owner's answers:**
- **The scout**: yes to the three changes (a rename is still known; the
  name rule drops a find only with no parts list and no CAD; print files
  count only when several, never inside a simulation's resources); track
  B builds them, then a fourth read-only trial before SCOUT goes on.
- **OpenArm**: enactic/openarm is not a rename of our page's
  enactic/openarm_hardware (another repository id): it is OpenArm's main
  repository (website, docs, the table of its nine repositories);
  /robots/openarm rightly reads the hardware repository. **The owner's
  yes**: enactic/openarm listed on the page as its main repository
  (written 15:35 UTC, backup pre-openarm-related-20261111-1535, live), and
  a robot's other repositories count as known in the scout (track B's
  brief). After the press-week deploy: a proposal for OpenArm's
  electronics parts list, marked "electronics only", for the owner's OK.
- **robotheca.yaml 1.1, the owner's answers of 11 November** (track A,
  docs/proposals/robotheca-yaml-1.1.md section 14, at 85c01bc): (1) the
  field list yes, the three simulation file fields after the lead's
  count; (2) `language`, `countries` (a list of two-letter codes, XK
  accepted), `media.hero_alt` yes; (3) the thirteen spec keys yes; (4)
  kits: a list, only when commercial use is allowed, the creator's own
  price with its date, **each order link checked by a person before it
  shows and again when it changes, no Robotheca code on it**; (5) safety
  notes yes in principle, the line to the lawyer before release; (6) a
  demo video as a link, never a player; (7) countries a list; (8) the
  editor line's address: one for every version, the per-version one
  beside it; (9) the creator's-texts sentence yes in principle, its words
  with the spec draft, for the lawyer; (10) **1.1 released, with the
  card's back, before the 1.0 launch in January**; (11) classroom: (a),
  non-commercial robots stay in with a neutral line, for the lawyer;
  (12) option A, several robots in one repository: yes, `source.path`
  and one file per robot folder, the folder's licence file when there is
  one, else the root's, both and different: a person decides; (13)
  option B, a type for Upkie: open, the lead counts first. Nothing of
  1.1 is built before the press week.

**2026-11-11 (evening), the owner's answers:**
- **AgiPIX's thank-you**: OK, posted after tonight's deploy once the page
  shows it.
- **Track C's ID card and RBT numbers**: checked and merged (757ec9f,
  e6569de with the card on listed robots); after the deploy before the
  press week and a backup, `robots:rbt-numbers` dry run shown to the owner
  (RBT-000001 SO-101, the first 10), written only on the owner's OK.
- **The stated location**: France fine for TheRobotStudio; country names
  as Unicode CLDR gives them; one rule for Hong Kong (any location naming
  it counts as HK); in the deploy before the press week with its
  /privacy paragraph (track A's brief).
- **"I'd build this"**: yes to its /privacy lines; switched on with them
  in one commit, in the deploy before the press week, after the lead's
  check (done: fine).
- **Track B's scout rule**: the third trial, read only, its result with
  what it leaves out (a real robot dropped by its name?).

**2026-11-11 (late afternoon), the owner's answers:**
- **MEVITA, MEVIUS, Hoverbot issues**: sent (5 of 5 that day with Upkie
  and the AgiPIX comment).
- **RBT numbers**: the 7 starting robots in the owner's order (SO-101,
  LeKiwi, Koch v1.1, Open Duck Mini v2, PAROL6, reBot DevArm B601-DM,
  Koriobots), then strict creation order; nothing written before the
  SO-101 card is shown (track C's brief).
- **GR00T N1.7**: written live (backup pre-groot-licence-20261111-1329):
  weights NVIDIA Open Model License, commercial use yes, the note citing
  NVIDIA's answer on #803 and the old LICENSE file on Hugging Face; the
  answer's link under the weights in the next deploy. **Tomorrow**: a
  short thank-you on #803 asking them to update that LICENSE file, for
  the owner's OK.
- **AgiPIX**: bom/BOM.md at the newest commit still says ~€4,430; the
  thank-you no longer says the page shows his new figures; shown to the
  owner again before posting. The page's cost is a hand correction: the
  lead updates it when the file changes (LATER.md, around 10 December).
- **Otto** (otto-diy-humanoid-robot): written live (backup
  pre-otto-licence-20261111-1334): hardware CC-BY-NC-SA-4.0, software MIT,
  commercial use not allowed with the creator's note, the firmware
  repository listed; the words "Requires separate permission from the
  author" in the commercial-use field with the next deploy.
- **Track C**: the ID card first, then /whats-new.
- **Track B**: the 20 finds' descriptions and licence readings on main;
  the exact drift in the deploy before the press week, then every robot
  checked again before the next dry run; the label stays off.

**2026-11-11 (afternoon), the owner's answers:**
- **Maknae**: later list, check again in 2 to 3 weeks; no draft (LATER.md).
- **reBot DevArm**: yes, as drafts for the owner's OK: (a) a separate
  B601-RS page, (b) the DM page at the newest version (parts list, camera
  mounts, MuJoCo models). The lead's dry run of (b) waits on
  /admin/suggestions: a new folder with several licences
  (hardware/camera-mounts/), and the repository now holds two arms.
  (a) needs two robots from one repository, which Robotheca cannot do yet.
- **MEVITA and MEVIUS**: one issue each, drafted
  (docs/outreach/requests/2026-11-11-mevita-mevius.md), shown to the owner
  before they go; counted in that day's five.
- **Licence fixes** (yes, backup first): Microban's software GPL-3.0-only,
  written 2026-11-11 12:36 UTC (backup pre-licence-fix-20261111-1236);
  Thor's and ROSMO's firmware repositories with their own licences
  (docs/cards/card-fix-2026-11-11-licences.json), written once
  software-elsewhere.ts with their entries is live.
- **ODRI**: split into Bolt, Solo-12 and TriFingerEdu, each from its own
  folder, as drafts (needs two or more robots from one repository); a
  proposal for the Solo-8 page (ODRI's original credited and linked first,
  ToolKnox's copy after), not changed before the owner's OK.
- **Four new robots** through the batch checks, as drafts
  (docs/batches/awesome-1111.json): low_cost_robot linked to Koch v1.1 as
  the design it is based on (based-on.ts).
- **Later list**: RobotX, Duke Humanoid, Sowbot.
- **Upkie**: sent with the summary in the owner's words and the closest
  real category (rover, "Wheeled"): upkie/upkie#583.
- **Deploy**: go, 22:07 tonight, backup first, live checks after; Asimov's
  194 lines still wait for the owner's OK of the preview.
- **Tracks**: B's file lists of the 20 finds and C's SO-101 facts on main
  (tests/fixtures/), qrcode 1.5.4 added, pinned.

**2026-11-10, the owner's answers (newest first; the state is in
docs/STATUS.md):**
- **The assistant opens in this order** (the owner's try on LeKiwi: it
  gave €537.65 where the page shows €545.80, and shortened the parts
  list without saying so; fixed in f6186b1, the page's own wording kept):
  1. f6186b1 in tomorrow's full check and deploy (on the owner's go);
  2. the saved costs "What can I build?" uses refreshed: **first show the
     owner how many robots and what it costs from the €7 budget**, then
     run it on their yes;
  3. the test conversations (cost, parts list, small talk, follow-ups),
     their facts checked by a second reader;
  4. the owner's second try on LeKiwi;
  5. the owner's OK, then open to everyone signed in: €7 a month, 10
     questions a day.
- **Asimov 1** (go): the kit line "DIY kit from Menlo Research: USD
  20,000, with shipping, tariffs and customs included for some
  countries" beside the cost, the button "Order the kit from Menlo
  Research" (https://menlo.ai/order, no code, clicks counted), the parts
  list from Menlo's sheet (194 lines; no prices, so no parts cost)
  credited and linked; shown to the owner before it goes live. **Menlo
  agreed in writing** (Emre sent the sheet himself on 10 November for this
  page). The cost line: "Not stated: Menlo Research's parts list gives no
  prices", beside the kit line. Live with tomorrow's deploy, after the
  owner's OK of the preview (they look at it on 10 November).
- **Affiliates**: AliExpress Portals approved; the export done (59
  product pages, 18 search pages, all OOMWOO's). **The owner's yes:**
  build the launch switched off, with the new table for the short links
  and a monthly check that each still works; on the pages only the
  creator's own part name with Robotheca's link, never AliExpress
  photos, descriptions or prices. The owner pastes the 59 pages into the
  batch tool and reads, signed in, the four things a helper could not
  (Advertising Rules, cookie window, the batch limit, search pages).
- **Track B** (the owner's yes): the two drifting arms keep failing; no
  Sim-ready label yet (the lead says what it still needs and when);
  SCOUT off until track B tightens its rule; WEEKLY_UPDATES on; the lead
  reads the two licence changes (400mm-quadcopter-model,
  agipix-quadrotor).
- **The Robot ID card** (yes, with the split): before the press week only
  the card's front (the share image and on the robot page), in
  Robotheca's own look, a finished SO-101 card shown first; the RBT
  number (RBT-000001, by first publication, never reused, published
  robots only); no "MuJoCo ✓" before the Sim-ready decision; the page's
  rules on the card. After the press week: robotheca.yaml 1.1 (with B13's
  spec sheet folded in, the editor line a comment, SchemaStore once 1.1
  is released), the back and the flip, the README image, the badge, the
  passport as the robot page's print version.
- **Japan and Korea**: Sense-chan, the RTOS-book quadruped and ROBO-ONE
  Beginners auto through the batch checks as drafts for the owner's OK;
  OmniMouse later; RoboSweep no. A person's stated location counts when
  it clearly names one country (never from a name or a language;
  creators can correct it). OROCA never linked. ProtoPedia: the owner
  writes to MA through its contact form; the 16 October letter replaced.
- **RP1**: import through the usual checks as a draft for the owner's OK.

**Live**: 772f5c5, deployed 2026-11-04 11:39 UTC on your go (backup
pre-deploy-20261104-1134): the phone and menu fixes (22.9), Filters kept
in view (22.13), "hexapod" as a type (22.12); then, after the backup
pre-data-20261104-1141, the 21 hexapods moved, Berkeley and Doggo's card
fixes and ZGPS-01's summary (all checked live). Earlier the same day:
675bc10 (22.2, Try it in the browser) and 3065d89 (22.1, the 3D labels).
The public robot.yaml validator republished with "hexapod" (your go;
robotheca/validate-robot-yaml 720555a, tags v1 and v1.1.0).

**Live since 2026-11-04 16:47 UTC: 1d4e7a8** (your go; backup
pre-deploy-20261104-1647): the software batches as 25 drafts (none
published), your 10 reviews saved, LeKiwi's fixes a–e, the filament note
on 82 robots (22.22 c, your yes), the 6 LeRobot robots' new code tip.
Details in item 22.23. **Built, waiting for the next deploy**: 3f18f63,
the code tip for the 19 ROS, ROS 2 and Arduino robots (then they are
scored again).

**Built, not live**
- Local branch viewer-joints (0a582d1, not pushed): the 3D viewer
  prototype (item 19); your OK of 2026-11-04, steps 2–3 come after 22.10.

**The server's disk: done 2026-11-04** (your yes): the 14 old untagged
app images listed that morning removed by their IDs (Docker's log shows
those 14 deletes and no other); the disk went from 91% to 66% (25 GB
free). The running image and :prev stay. One more untagged image (the
rollback image before this morning's, 2.6 GB) is left: **your decision**,
recommended: update.sh removes untagged app images after each good
deploy, as it already rotates backups.

**The Anthropic credit (your message of 2026-11-04)**: about €20 added.
The server check now emails you once when, by the site's own record of
each Claude call (LlmSpend) since the top-up, less than $5 is left
(deploy/watch.sh, copy kept as watch.sh.bak-20261104-1016; the top-up is
in /srv/robotheca/anthropic-credit.conf, set by hand after each top-up).
Counted as $17 from 09:00 UTC until you give the Console's exact balance
in dollars (**your step**, optional). Spend on record: 31 October $2.80,
4 November so far $0.002 (4 calls after the top-up, which succeeded).
Guides batch 2 keeps its $20 cap (item 22.3).

**Your screenshots** for items 22.9 and 22.10:
C:\Users\klajd\robotheca-screens (outside the repository: some show
private chats and your account name; never copied into it). Each is
looked at before 22.9 starts.

**Your answers of 2026-11-04** to the six questions of 2026-10-31 (the
work is item 22):
1. The deploy above: **go** (item 22.1).
2. The Anthropic credit: you are topping it up (item 22.3).
3. Moonshots batch 1: **yes**, Stanford Doggo and Berkeley Humanoid Lite
   left out; LoCO and OpenExo wait for your licence check (item 22.4).
4. Open Source Leg: **yes**, a creator request for a hardware licence
   file (item 22.5).
5. The 3D viewer: **OK, the full viewer for everyone** (item 22.6).
6. Publishing without GitHub: files on our own server, nothing built
   before the lawyer's answer (item 22.7).

**Your order of 2026-11-04**: 22.1 (done); 22.2 with the visit counter's
fix (done); 22.9 with 22.13 (and 22.12 after your OK on robot.yaml), one
deploy; 22.3 (the credit is back); 22.5; 22.7 (the lawyer list); 22.10
as proposals; then the 3D viewer steps 2–3; then "My workshop". Small
changes go out together, one go per batch, backup first.

**Older steps that are yours** (no answer recorded yet): the UptimeRobot
steps (item 1, fix 6); the featured robot on /admin/featured (LeKiwi:
**not saved yet**, checked 2026-11-04 twice: no pick is on record and
the server received no save that day, only page views at 08:23, 10:23,
11:21 and 11:39 UTC (11:39 was the deploy's restart); the steps: type `lekiwi`, "Check the rules", then the photo
media/lekiwi_real.jpg, "What the photo shows", the licence, the "not a
weapon" box, "Feature this robot"; I check the home page after); COMET's licence choice and Tinker's .dll files on
/admin/survey; the two old SO-101 guide drafts on /admin/guides (reject or
leave); your Search Console steps (item 6); the lawyer's quote
(docs/LAWYER_REVIEW.md).

**Waiting for others**: creator requests 1 (HumbleArm) and 2 (Agipix), no
reply on 2026-11-04; Hiwonder's further answers; the letters to
Hackaday.io, Printables and Instructables (follow-up around 2026-11-13).

## Done (from earlier messages, for reference)

- **Task 1, featured robot on the home page**: done, deployed 2026-10-28
  (78bcd3a). Your step: pick Roboto Origin on /admin/featured (the alt
  text is in docs/FEATURED_ROBOT.md). No card shows until you do.
- **Capacity fix 1, sign-in email limits**: done, deployed 2026-10-28
  (6a356da).
- **Capacity fixes 2 and 3** (shared data kept, search limit, slower
  import refresh; ready copies of robot and software pages): done,
  deployed 2026-10-28 (575a223, backup pre-deploy-20261028-1237).
- **Capacity fix 4, animated GIF photos as videos**: done, deployed
  2026-10-28 evening (311f568, backup pre-deploy-20261028-1906, the
  server's compose.yaml backed up first). The 8 GIF photos (29.5 MB) are
  now videos (3.8 MB); the home page's first screen on a phone went from
  14.8 MB to 0.51 MB live; the photo cache survives deploys.
- **EquiCycle's photo**: done 2026-10-28 (backup pre-data-20261028-1921).
  Its repository has no photo or render of the robot (three screen
  captures of its software, a pin table, a diagram), so its page shows
  "This repository has no photo of the robot yet".
- **hexapod-ros**: done 2026-10-28. Software Heritage never archived the
  repository, so the robot is back to draft: hidden, not deleted.
- **Euro equivalent next to foreign prices** (part of item 4): done
  before this list. Robot pages, cards and the featured card already show
  "¥49,713 ≈ €6,687 (ECB rate, 27 Oct 2026)"; stored figures are never
  changed. Your wording of 2026-10-28 ("approx. €6,687", "≈ €" where it
  doesn't fit) is live since 2026-10-28 (110692e).
- **"AI answers can be wrong" line** (part of item 9): done. The
  assistant's panel says "You are chatting with an AI… It can be wrong:
  check the creator's guide before you cut, solder, charge or plug
  anything in."
- **Mascot button for admins only** (part of item 9): done. The whole
  assistant, mascot included, shows to admins only
  (ASSISTANT_ENABLED="admins").
- **Visit totals kept without IP addresses** (part of item 7): done.
  Since 2026-10-24 a nightly job counts each day from the Caddy logs:
  page views, visitors, top pages, referring sites by name only, device
  kinds (table VisitDay). Caddy's logs themselves are kept 7 days.

## The queue

1. **Capacity fixes 4–6**, one at a time, each with a backup and your go.
   - **Fix 4: done** (see Done).
   - **Fix 4b, GIFs inside creators' guides: ready to start** after fixes
     5 and 6 (your yes of 2026-10-28). The same videos for animated GIFs
     in guides, only for robots whose licence lets Robotheca re-encode
     pictures (the others stay straight from GitHub). Why: opening the
     whole U-Arm guide loads about 50 MB of GIFs.
   - **Fix 5, a second web process: done**, deployed 2026-10-28 evening
     with the price wording (110692e; backups pre-deploy-20261028-2032 and
     compose.yaml, Caddyfile, web-check.sh .bak-20261028-2032). Both
     processes answer, the two tell each other when an admin changes
     something, sign-in goes to the first one only, /api/internal is
     closed from outside. Note for the load test: one computer counts as
     one visitor, so it reaches one process; the test will load each
     process too.
   - **Fix 6, uptime alerts and a status page: done on Claude's side;
     your UptimeRobot steps left.** Caddy waits 10 s for a restarting
     process (fix 5). The server check (deploy/watch.sh: disk, memory,
     the five containers, both web processes, last night's backup; an
     email to contact@robotheca.org only when something changes) was
     switched on 2026-10-28 at 22:50 UTC with your go; the test email
     reached your inbox (you, 2026-10-29). Your steps in UptimeRobot (a test alert, a third monitor,
     the status page, public only when you decide): deploy/README.md,
     "Uptime check", and in the chat of 2026-10-28.
2. **Night load test on the live server: done** 2026-10-28, 22:25 UTC
   (docs/load-tests/2026-10-28.md). No error at any stage; one web
   process gives about 32 pages a second, then slows down without
   failing; the server stayed far from its limits. The home page and
   Explore are the slowest (made on every visit): the redesign builds the
   home page as a ready copy. Two web processes: about twice that with
   many visitors (an estimate). CDN and Brevo Starter: not needed now,
   by these numbers.
3. **Home page as a ready copy** (the landing page for Hacker News and
   Hackaday, about 4 pages a second live today): **part of the redesign**
   (item 16, your decision of 2026-10-28): the new home page is built as a
   ready copy; the load test results come first.
4. **Home page from visitor feedback**: **replaced by the redesign** (item
   16, your decision of 2026-10-28). On phones: one line "Robots ·
   Software · AI models" with live counts under the search; the featured
   robot becomes the first of the six home photos. The euro equivalent is
   already live, and your wording is built (see Done).
5. **Task 2, MicroDuck and the guides**: **ready to start.** Plan
   approved 2026-10-25; first step, as you asked: a note of what the
   MicroDuck page is missing (including Microduck Replica's ¥828,
   "without the 15 servos, HAT and IMU boards") and the guide list with
   titles and robots, before any page goes live.
   - MicroDuck: the creator's v0.2.1 release ZIP (labelled), the STEP
     link fixed (exports/step/v0.2.1), a CAD section on the page, the
     title "MicroDuck 3D model: STEP and SolidWorks CAD files",
     STANDARD_PARTS.md read, Replica ↔ MicroDuck linked, Pollen Robotics
     named on the Replica only, "No assembly guide yet".
   - Replica: its 21 bought parts read, the PDF and spreadsheet linked,
     /check-licenses before any re-pin.
   - 5 guides (robot dogs, robot arms, under €200, drones, home robots),
     best documented first, partial costs in the creator's words, the
     home guide in 2 sections, Yertle in "other four-legged", Quiver with
     a note, underwater robots under "other". Each guide's text goes to
     you before it goes live.
6. **Task 3, technical SEO**: **ready to start** (findings first).
   - Approved 2026-10-25: breadcrumb structured data matching the
     visible "Robots › Robot arms › SO-101"; similar robots as links
     (cards without photos); guide links and a /guides index; /manage
     and /report blocked in robots.txt; unique titles where names
     collide; hexapod-4's type; shorter descriptions; a phone speed
     check; sitemap and noindex check.
   - New: why Search Console shows 20,163 pages not indexed vs 753
     indexed (which kinds of address, and which to fix or block), and a
     better title and description for the toppra page (many impressions,
     0 clicks). For the first one Claude will need an export from you
     (Search Console → Pages → each reason → Export).
   - **Audit done 2026-10-30; plan OK'd the same day. Code part live
     2026-10-30 (2645e5b); your part in Search Console: not reported yet**
     (docs/SEARCH_CONSOLE_PLAN.md): the redesign is fine for Google
     (titles, descriptions, canonical links, robots.txt, sitemap valid
     with 1,399 links, robot pages' full text without JavaScript). The
     20,163 are most likely the project file pages (200,022 exist; blocked
     for Google since 2026-10-24) plus filtered lists and search pages.
     Plan: nofollow on file links, noindex on "Try it in the browser"
     pages, the parts CSV and badges; a favicon.ico; you resubmit the
     sitemap and ask Google to read /, /explore and Ready to build again.
7. **Visitor sources report**: visits per referring site per day,
   aggregated, no IP addresses. The counting is built and on since
   2026-10-24 (see Done), so this is the report itself, from the stored
   totals: **ready to start.**
8. **Licence numbers for press**, from the database: robots with a clear
   licence, "Unknown", README/LICENSE conflicts, robots with a price;
   exact counts and how they were counted. **Ready to start.**
9. **Assistant accuracy round**: **ready to start.** Already done: the
   "can be wrong" line, the mascot for admins only, and inside one
   conversation the assistant already says which listed parts you have
   and which you still need. To do: a fixed test set of 50+ questions
   (today: 20 questions and 5 conversations), goal under 1 wrong answer in
   10; remembering owned parts across pages (goes with "My workshop",
   item 10); "buy" or "3D print" on every parts line; the build-files
   score labelled as files completeness, not difficulty; a "wrong answer"
   button for admins. Opening the assistant to everyone stays your
   decision after this round.
10. **Accounts, plan only**: "My workshop" (tools, budget, parts owned,
    used by "What can I build?" and the assistant), favourites and lists,
    "I'm building this" checklist and "I built this" photo after admin
    approval, opt-in email alerts, creators claim and correct their
    pages. Everything stays readable without an account; minimal data,
    export and delete. Privacy page changes need your approval.
    **Moved to item 18 B** (your order of 2026-10-30).
11. **Add-ons, plan only** ("Parts & modules" phase): compatible grippers,
    tool holders, sensors and upgrades per robot, same licence rules,
    starting with SO-101 (asked for by a LeRobot user). **Ready to
    start.**
12. **TARS replica** (hackster.io, "Published © GPL3+"): check whether
    the CAD files are really downloadable (hackster.io's robots.txt read
    first; a block on AI crawlers means you check it by eye), look for
    other open TARS builds, do not publish; add "fan replicas of film
    characters (TARS, WALL-E…)" to docs/LAWYER_REVIEW.md as one question.
    **Ready to start.**
13. **Batch 10**, the Japan/Korea GitHub list
    (docs/batches/asia-robots-2026-10-24.md, section A), with the four
    up-front checks and the 20% review stop. **Ready to start.**
14. **Datasets and AI models**: index them and link to Hugging Face
    (which model or dataset works with which robot); never host them.
    Partly there: 113 AI models are in the software catalogue
    (/ai-models). Datasets are not indexed yet: adding them changes the
    data format, so it comes as a plan for your OK. **Ready to start**
    (plan first).
15. **Creators**: plans for B1 "Publish your robot" and B3 "I built this"
    when we reach them. **Ready to start** when reached.
16. **The "assembly manual" redesign** (asked 2026-10-28: implement
    `Robotheca Overview.dc.html` from the claude.ai/design project: Home,
    Explore and robot pages, light theme with a dark choice). **Done,
    live since 2026-10-29** (your order of 2026-10-28: right after fix 6, before the
    other items; the load test runs at night in parallel): plan and your
    five decisions in docs/REDESIGN_PLAN.md; it replaces item 4 and
    includes item 3. Screenshots to you at each of the 5 steps; nothing
    goes live until all 5 are done and you say go. Every design file is
    saved in docs/design/ (standalone Claude Design closes by 14 December
    2026). Built on the `redesign` branch:
    - Step 1 (look, header, footer): **done** 2026-10-28, screenshots sent.
    - Step 2 (Explore, Software, AI models): **done** 2026-10-29
      (3bada68), full check passed, screenshots sent.
    - Step 3 (home page, as a ready copy): **done** 2026-10-29, with your
      changes: photos instead of the trending and new text lists, photo
      tiles for the collections, the approved headline "Build your own
      robot. The plans are free." with "open-source robots" under it.
    - Step 4 (robot page) and step 5 (every other page in both themes):
      **done** 2026-10-29 (781de2b, merged with main as 74cef7a).
    - **DEPLOYED** 2026-10-29 (d2fadfd), on your go: full check passed,
      the settings and the database backed up first, the previous version
      kept for `sh rollback.sh`. Screenshots of the live site sent.
17. **100 "Ready to build" robots by the end of 2026** (asked 2026-10-29:
    quality over quantity; your top priority right after the redesign,
    before items 5–15; the count you gave: 21 of 475, checked against the
    live data in the audit). **Plan first: nothing changes on the site or
    in the data until you say OK.** Usual rules: licences read from each
    project's own files, no weapons.
    1. **Audit** of every robot scoring 70–90: exactly what each one
       lacks to become "Ready to build" (guide, parts list, prices,
       licence, photos), including guides that exist elsewhere but are
       not linked (documentation sites, PDFs, wikis, YouTube); sorted by
       effort. **Done 2026-10-29, waiting for your decisions**
       (docs/ready-to-build/audit-2026-10-29.md; live count checked: 21
       of 474). Of 77 robots at 70–90, 12 are already Ready; of the other
       66 (FloatingFace at 100 included): 12 need a link or a fact on our
       side, 10 a re-read after a reader fix, 39 the creator, 5 are
       unfinished. 19 could become Ready with our work only (21 → 40);
       the way to 100 needs creators and the 124 robots at 60–69 (not
       audited yet). Its six decisions are at the top of the file; you
       answer them one at a time (asked 2026-10-30).
       - Decision 1 (labels): **yes** for Roboto Origin and PAR6, applied
         2026-10-30 (backup pre-data-20261030-1123): Roboto Origin no
         longer "Work in progress" (now Ready to build, 87), PAR6 marked.
         FloatingFace's label came off too (backup pre-data-20261030-1457);
         it shows "Well documented, no build photo yet" until a real
         photo is found.
       - The photo rule (your yes, 2026-10-30): "Ready to build" needs a
         real photo or video of the built robot in its repository; a
         render alone or no picture shows "Well documented, no build
         photo yet". **Done, live** (10a4e08): 16 Ready to build on the
         live site. A photo its licence keeps on GitHub still counts (the
         proof is in the repository).
       - Decision 2 (your yes, 2026-10-30): a parts list kept in the
         repository as a spreadsheet or PDF counts like a linked one (10
         of 20), with a plain note and a link to the file on the robot
         page. **Done, live**: the fix (74750fd, about 10 wrong picks left
         out) deployed on your go (007042d, backup
         pre-deploy-20261030-1553); every robot scored again (backup
         pre-data-20261030-1558): 74 scores went up, none down; 16 crossed
         80, none became Ready by it (no known cost, no build photo, or
         work in progress).
       - Decision 3 (your yes, 2026-10-30): AmazingHand "under €200"
         (Pollen Robotics' blog post) and RAPID Hand $3,500 (the creators'
         paper), each linked to its source; both sentences read again.
         **Done, live 2026-10-30** (2645e5b).
       - README photos (your yes, 2026-10-30): never copied; a README photo
         checked by eye counts as the proof for "Ready to build", with a
         link to it: 15 robots checked (JetRacer, Open Duck Mini v2 and
         Microban among them). A photo a licence keeps on GitHub now counts
         only once checked the same way: RAPID Hand's stored picture was a
         headset app's screenshot (its real photo of the built hand is
         listed instead). **Done, live 2026-10-30** (2645e5b).
       - Decision 4 (your yes, 2026-10-30): HACK-FLY-32 shows "~$105,
         without the battery, the FPV camera and the radio you fly it
         with" (its creator's total, BOM.md line 49), never the home's
         "From …". **Done, live** (4355325, backup
         pre-deploy-20261030-1648; the home's step 1 unchanged).
       - Decision 5 (your yes, 2026-10-30): a price without a count is one
         priced lot for the score; the creator's own figure stays the cost
         shown. **Done, live 2026-10-30** with decision 6 (d05c371); its dry
         run: 7 robots,
         no cost shown changes; LibreRover 79 → 81 (stays out of Ready:
         its only picture is a render), K2 68 → 70, HumbleArm 83 → 85,
         EWU 73 → 75, OpenKidCar 60 → 61, Project Quiver unchanged;
         Agrofelis 88 → 100 although its 9 lots add up to €485 against the
         creator's €3,729.58: **your question** (recommendation: lots don't
         count when the list is far from the creator's own total).
         Your answer: yes, lots don't count then (Agrofelis stays 88).
       - Decision 6 (your yes, all five reader fixes plus HACK-FLY-32's
         currency): **built (b00576e), dry run done** on a copy of the live
         data without personal data (local test database): Ready to build
         21 → 27 (DigiArm, Giraffe, HACK-FLY-32, Hand Exoskeleton, Sawppy,
         Watney), none lost; JetBot "from $262.76"; steps for DigiArm (4),
         JetBot (15), Sawppy (7). Left out of the re-read: the
         self-balancing vehicle (would switch to its "full" list), EzRover
         and MicroDuck replica (costs removed by hand would come back);
         MiniLoong and the SimpleFOC balancer (their lists can't be read
         right). Your answers: Sawppy's budget list yes (linked); a cost
         with a "without …" note counts as known for Ready, never for
         "From …". **Done, live 2026-10-30** (d05c371, backups
         pre-deploy-20261030-1814 and pre-data-20261030-1819).
    - **Point 2, candidates: research done** (docs/ready-to-build/
      candidates-2026-10-30.md): 13 passed the helpers, 4 recommended;
      your yes for those 4 plus ExoMy (shown as archived, End of life)
      and Tinker (both of the creator's figures), no for Rhea. Batch file
      docs/batches/batch-10.json; server dry run done (ArmSync, CALOU and
      LIS Vision Flight pass; COMET waits for your licence choice on
      /admin/survey; ExoMy goes out as "End of life"; Tinker waits on
      /admin/survey for its 37 .dll files).
    - **Audit of the 120 robots at 60–69: done**
      (docs/ready-to-build/audit-2026-10-30-60-69.md).
    - **Batch 11** (your yes, 2026-10-30: batch 10's publishing and cards,
      the audit's fixes, fixes 1–3: ToddlerBot's licence, ESP-Drone's copy
      hidden, the creators' cost sentences, ProtoBot's and HOPEJr's
      pictures removed): **done, live 2026-10-30** (aaf2cbd, backups
      pre-deploy-20261030-2042, pre-data-20261030-2047 and -2051):
      **36 Ready to build live** (the 35 below plus ArmSync from batch 10).
      Batch 10: ArmSync, CALOU, LIS Vision Flight published; ExoMy
      published as "End of life" (a second run with the review agent: the
      first run left it waiting); COMET (licences) and Tinker (.dll files)
      wait for you on /admin/survey. ExoMy's "End of life" note is live
      since 2026-10-30 (cbea763).
      Ready to build 27 → 35 on the copy (Just1,
      LazyBot, Manuel 1.0, Poppy Humanoid, Thor, ToddlerBot, Venus-1,
      Yertle; none lost), before batch 10's new robots. AcroMonk stays at
      74: its motors are priced in dollars under a euro header, so the
      lines read add up to €278 against the creator's €950–1,000 (your
      Agrofelis rule). Two "without …" notes added in the dry run:
      LazyBot (battery and circuit board) and BamBot (power bank, computer
      and camera).
    - **Creator requests:** template OK'd 2026-10-30 with your three
      changes (docs/outreach/creator-request.md): a personal sentence per
      robot, never the same twice; at most 5 issues a day, only
      repositories active in the last 12 months, never archived ones; one
      at a time, each after your OK. **Request 1, HumbleArm (a licence
      file), posted 2026-10-31 on your OK**: issue #1 on its repository
      (docs/outreach/requests/2026-10-31-humblearm.md). **Request 2,
      Agipix (prices), posted 2026-10-31 on your yes**: issue #21,
      signed "Klajdi, Robotheca" from now on
      (docs/outreach/requests/2026-10-31-agipix.md). Request 3 comes to
      you next.
    - **Hiwonder's reply (2026-10-31)** kept as proof
      (docs/outreach/replies/2026-10-31-hiwonder.md) and a lawyer
      question added; no page changed, waiting for Hiwonder's answers.
    - **Other sites: done** (docs/outreach/other-sites-2026-10-30.md).
      **Letters sent 2026-10-30** by you from contact@robotheca.org to
      Hackaday.io, Printables and Instructables, with your added sentence
      on links back. Nothing is read from those sites before a written
      yes; one short follow-up each around 2026-11-13 if no answer.
      GitLab later.
    2. **Candidates**: 50 high-quality open-source robots not in the
       catalogue yet: complete CAD files, a parts list with prices, a
       step-by-step guide, photos of real builds, a clear licence, an
       active community (university labs, LeRobot-compatible robots,
       Hackaday Prize projects, well-known maker projects). For each: the
       licence, the guide's quality, the cost, why it is good. **Ready to
       start** after the redesign.
    3. **Guides on Robotheca**: how full step-by-step guides are hosted on
       robot pages, by licence. Open licences (CC BY, CC BY-SA, MIT,
       Apache, GPL): rewritten into clear steps, translated to English,
       the creator credited. Non-commercial: a link and a summary, unless
       the creator agrees. No licence: a link and Robotheca's own summary
       only. With one example on a robot whose licence allows it. **Next
       after Favourites** (your order, 2026-10-30). **Plan written
       2026-10-31** (docs/GUIDES_PLAN.md): a "Step by step" guide under
       "Build it" where the guide's licence allows adaptations, each
       approved by a person. **Your yes 2026-10-31** to the licence table
       (with two additions: a share-alike guide's rewritten version takes
       the same licence and says so; every number stays exactly as the
       creator wrote it, every step links to its original section, and a
       second check lists every difference from the original, which is
       what you approve), the new table, and the SO-101 example first
       with its measured AI cost. **Example done 2026-10-31**
       (docs/guides/example-so-101.md): 35 steps, $0.57 measured, no
       difference that changes a fact, 59 differences of wording and
       order listed for your approval. **Your OK 2026-10-31 with three
       corrections** (the creator's wording and strength, no added
       counts, tables stay tables) and a strength check: all in. **The
       real version is live** (your go, 8cff1ea, backup
       pre-deploy-20261031-1252), and the checker's fix too (your go,
       c4711e0, with your guard test). **SO-101 is ready for you on
       /admin/guides** (cmvwgtw1v000y3xo57rxitt4z: 30 steps, 34
       differences, nothing blocking; the list sent 2026-10-31 with my
       reading). Two older SO-101 drafts are there too, both blocked:
       reject them or leave them. The first try at 14:16 UTC did not
       reach the database; **published on your second try, 2026-10-31
       14:41 UTC**, and checked live on phone and desktop (30 steps, the
       creator's wording, the motor table, no sideways scroll). The two
       old drafts are still drafts.
       **Then, your order of 2026-10-31:** (1) batch 2, 10 robots,
       about $12 (docs/GUIDES_PLAN.md "Batch 2"): **your OK 2026-10-31;
       stopped after 3 guides when the Anthropic credit ran out** (item
       21.3); (2) the Publish button says "Published" or the exact reason,
       never nothing: **done, live 2026-10-31** (697dd6e).
18. **After batch 11** (asked 2026-10-30): plans and lists to you before
    anything is built or added.
    - **A. Sign-up spam.** How many sign-in emails were sent and blocked
      since the limits went live (fix 1, 2026-10-28), and any sign of
      abuse (many addresses from one place, throwaway domains). Note: the
      limits count in memory only and nothing logs a refusal, so the
      numbers are rebuilt from the stored sign-in links and the 7 days of
      server logs, counts only. Then a proposal for the next layer without
      a third party: a hidden trap field, a minimum time on the form,
      refusing known throwaway domains. A captcha (Cloudflare Turnstile)
      only if abuse continues: it needs a privacy page change you approve.
      **Findings and proposal done** (docs/SIGNUP_SPAM.md): no sign-in
      email sent and none blocked since the limits went live; 9 accounts,
      all GitHub or Google; one scanner sent the form 72 times, all
      refused. It pointed at a published Next.js flaw (denial of service
      through server actions): **the upgrade to Next.js 16.4.3 is live**
      (deployed 2026-10-30 on your go, cbea763, backup
      pre-deploy-20261030-2227), with ExoMy's "End of life" note. The next
      layer (counts per day, a trap field, a minimum time, throwaway
      domains): **your yes 2026-10-30; live since 2026-10-31** (your go,
      a82f836, backup pre-deploy-20261031-0714; docs/SIGNUP_SPAM.md
      "Built"). The daily counts show on /admin/stats from 31 October. Also built: Better Auth's
      own link address answers 404, so bots cannot skip the form; a form
      left open over an hour asks for the address again instead of
      silently sending nothing.
    - **B. Accounts** (replaces item 10): **plan written, waiting for your
      OK** (docs/ACCOUNTS_PLAN.md). Everything stays readable without an account.
      First version in this order: favourites (a heart on robot, software
      and AI model cards, a "My favourites" page); "My workshop" (tools,
      3D printer, budget, parts owned, used by "What can I build?" and the
      assistant); "I'm building this" (a checklist from the parts list and
      guide, progress saved); "I built this" (a build photo shown after
      admin approval, which also counts as proof for Ready to build).
      Later: email alerts (a weekly digest at most: Brevo's 300 a day are
      shared with sign-in emails) and creators claiming their pages. For
      each: what is stored, phone screens, effort, running cost; minimal
      data, export and delete. **Your answer 2026-10-30: Favourites only
      first** (2–3 days; traffic is still small and only 9 accounts exist,
      so "Ready to build" and the guides come first). **Live since
      2026-10-31** (your go, 06a5cff, backup pre-deploy-20261031-0813;
      docs/ACCOUNTS_PLAN.md a, "Built"). It needs four small changes on /privacy: **your OK 2026-10-31 on their
      exact text, live only together with Favourites** (docs/ACCOUNTS_PLAN.md,
      "The exact /privacy changes");
      the old unused Star table (0 rows live, read 2026-10-30) becomes the
      favourites table, nothing deleted. My workshop and "I'm building
      this" come after item 17's guides (point 3); "I built this" after
      the privacy and terms texts.
    - **C. "Wow" projects, research only** (running in parallel since
      2026-10-30, two helpers): (1) moonshots, hardware and software
      (flying vehicles and eVTOL drones, exoskeletons, self-driving kits,
      humanoid controllers, simulators): a real licence, real footage, no
      weapons; "experimental, check your local rules" on anything that
      carries a person or flies heavy; (2) AI models for robots not on
      Hugging Face (ModelScope, OpenXLab, GitHub releases, Zenodo, Kaggle,
      lab pages, this year's CoRL/RSS/ICRA/IROS) and robot models on
      Hugging Face we don't list yet: linked, never hosted, licence
      checked, weights really downloadable. Top 20 of each, best first,
      then a proposed home page collection ("Moonshots"), separate from
      Ready to build. **Research done** (docs/wow/:
      moonshots-2026-10-30.md, ai-models-2026-10-30.md,
      MOONSHOTS_COLLECTION.md). **Your yes 2026-10-30** to the "Moonshots"
      row: imported in batches with a dry run each, and I look at every
      video myself before anything reaches the home page. KungfuBot stays
      out of the Moonshots row; it is not a weapon, so it can be listed
      normally if its licence is clear. **Alongside** the items below.
      **Moonshots batch 1 ready for its dry run** (docs/batches/
      moonshots-1.json, 2026-10-31): Berkeley Humanoid Lite, OpenExo,
      Stanford Doggo, LoCO AUV (new), and XLeRobot, Aero Hand Open, ODRI
      Solo-12 (already held by earlier batches: they stay there).
      Licences read from the files: Doggo MIT and ODRI BSD-3-Clause
      clean; XLeRobot Apache-2.0; Aero Hand non-commercial hardware;
      Berkeley (MIT file, README says CC BY-SA for the CAD), OpenExo
      (licence text not recognised) and LoCO (two licence files) go to
      review with their reasons. **Dry run done 2026-10-31** (item 21.7:
      nothing to publish, 4 to review, 3 already known; your decision). Out: Open Source Leg
      (hardware licence only on its website), AutoRally (no licence
      file). Videos are watched before any home page row.
19. **The 3D viewer from real files** (asked 2026-10-31): plan and an
    SO-101 prototype, after the Moonshots dry run. What exists: "View in
    3D" (a preview converted once by the worker from the robot's own files,
    stored, loaded on click) and "Try it in the browser" (MuJoCo, joints
    moving). Live counts (477 robots): 365 have a 3D model (60 from a
    URDF, 51 of them with a preview; 305 from parts, 236 with a preview);
    78 have none (69 because commercial use is not confirmed, 9 failed or
    too large); 385 have STL/3MF/STEP files. **Plan written**
    (docs/VIEWER_PLAN.md, 2026-10-31); its step 1 is item 21 A.
    **SO-101 prototype built** (branch viewer-joints, not pushed):
    joints within the URDF's limits, the guide steps that name a part;
    phone and desktop screenshots sent 2026-10-31. Waiting for your OK on
    the plan (3 to 4 days, no running cost).
20. **"My workshop"** (accounts b), after item 19.
21. **The owner's message of 2026-10-31 evening**, in the owner's order:
    1. **A, "View in 3D" only for a whole robot: built, tested, waiting
       for your go** (with the guide check's false-alarm fix). Live, 296
       of 365 models are loose parts (28 a single part, like SUPER MAV's
       bracket): they now say "View the parts in 3D (N files)", open
       their list of parts by name, and each part says "One printed part,
       not the whole robot".
    2. The Publish fix: **done**, live since 2026-10-31 (697dd6e).
    3. Guides batch 2: **3 of 10 written, then stopped: the Anthropic
       account's prepaid credit ran out** (your step: a top-up). The 3
       drafts are blocked, partly by false alarms (fixed in A's deploy)
       and partly by real changes (so-arm-102 made optional O-rings sound
       required; open-duck added "should"; koch invented a table).
    4. Creator request 2 (Agipix): **posted** 2026-10-31 17:10 UTC.
    5. Hiwonder's reply: **saved as proof**
       (docs/outreach/replies/2026-10-31-hiwonder.md), lawyer line added.
    6. **B, affiliate programs: research done** (docs/affiliates/, sent
       2026-10-31); lawyer line added (CC BY-NC and affiliate links).
    7. Moonshots dry run: **done**, 0 to publish, 4 to review, 3 known
       (docs/batches/moonshots-1-report.md): 100% to review, so the
       skill says stop and ask you.
    8. The 3D viewer plan and SO-101 prototype: item 19.
    9. **C, publishing without GitHub: plan written, waiting for your
       decisions** (docs/UPLOADS_PLAN.md; facts in
       docs/uploads/facts-2026-10-31.md).
    10. "My workshop": item 20.
    - **Order after the security deploy** (yours, 2026-10-30): sign-up
      protections (A), Favourites (B), then item 17 point 3 (guides on
      Robotheca), with the creator requests and the Moonshots batches
      alongside.
22. **The owner's message of 2026-11-04**, in the owner's numbering (the
    order of work is in "Now").
    1. **Go: deploy A (the 3D fix) and the guide-check fix**, backup first,
       then check them live. **Done, live 2026-11-04 09:03 UTC** (3065d89,
       backup pre-deploy-20261104-0859, read back): SUPER MAV says "View
       the parts in 3D (1 file, 170 KB)" and "One printed part, not the
       whole robot"; SO-101 "View the robot in 3D"; screenshots sent. The
       guide check run again on the stored drafts (no AI call): SO-ARM-102
       4 → 1 blocking (the real O-ring change left), Open Duck 4 → 4 (its
       "should" is real), but **Koch 12 → 14**: the footnote markers are
       removed from the original only, and its steps wrote "(footnote 7)"
       in a table it invented. The invented table still blocks, as it
       should; the footnote numbers must not. **Fix to build** before
       batch 2 runs again (22.3), out with the 22.2 deploy.
    2. **Bug: "Try it in the browser" fails on some robots.** Poppy
       Humanoid: "MuJoCo couldn't read the URDF: Loading error: Error
       opening file 'package:/meshes/pelvis_respondable.STL'". Likely
       cause: ROS "package://" mesh paths (maybe upper/lower case too,
       like .STL): confirm it. Fix: the worker rewrites mesh paths to the
       real files at the pinned commit, every robot is tested once the way
       the browser loads it, and the button shows only for robots that
       load. Report how many were broken and how many work after. Next
       deploy, with your go, together with the visit counter's fix.
       **Done, live 2026-11-04 09:53 UTC** (675bc10, backup
       pre-deploy-20261104-0948). The server's own check of the 60 robots
       (10:10 UTC): 45 load, 15 do not, the same robots as measured here;
       Poppy Humanoid runs live (ready in 6 s at 390 px, 3 s on desktop,
       screenshots sent); LeKiwi shows no button, SO-101 still does.
       - Cause confirmed: MuJoCo opens a mesh by the path the URDF gives
         ("package://meshes/…", "../meshes/collision/…"), and the browser
         stored each file under its bare name; it also downloaded only the
         meshes the 3D view draws, never the collision ones; and 10 of
         Poppy's 52 names say ".STL" where the file is ".stl".
       - Measured on the 60 robots that show the button live, each loaded
         in MuJoCo the way the browser loads it: **before, 41 load and 19
         fail; after, 45 load, none broke** (fixed: Poppy Humanoid, Little
         Red Rover, Manuel 1.0, reBot DevArm). The other 15 fail on their
         creators' files and will no longer show the button: masses or
         inertias MuJoCo refuses (CamBot, NormaCore, Spot Micro Leika,
         WheelLeg), mesh files MuJoCo cannot decode (AM-ARM200, LeKiwi,
         RAPID Hand), a mesh too small for MuJoCo (K2), errors in the URDF
         (BamBot, HOPEJr, Puguette, Zuko), mesh files not in the repository
         (Mini Arm), .glb meshes (U-Arm), too large (Thing tendon hand).
       - Built: every mesh the URDF names (visual and collision) matched to
         a real file at the pinned commit, letter case aside; the loader
         stores each under a name of its own and rewrites the URDF in
         memory (never a stored copy of the creator's file); the worker
         loads each robot once in its sandbox with the browser's own code,
         one at a time (ToddlerBot needs about 1.6 GB), and keeps the
         result; the button and page only for robots that loaded at their
         pinned commit. Tests: unit (a Poppy-shaped URDF loaded by MuJoCo),
         database (the worker's sandboxed check), browser (no button for a
         robot that failed).
       - Visit counter: counted line by line (a day of lines is no longer
         kept in memory); each night writes visits.log, and the server
         check emails you when the count failed or is over 30 hours old.
       - Koch's footnote numbers: fixed and run on the 6 stored drafts:
         Koch 12 → 5 (the invented table and one added instruction left,
         real), SO-ARM-102 1, the published SO-101 guide 0.
       - Deploy steps: backup; update.sh (one migration: a new empty
         column); deploy/visits.sh and deploy/watch.sh copied after .bak
         copies; `npm run robots:simulate -- --all` in the worker, then
         `--report`. Between the deploy and the end of the checks (about
         20 minutes), "Try it in the browser" is hidden on every robot.
       - Full check of 2026-11-04: lint, types, format, unit 1548, database
         167 passed; stopped by the computer's low memory before the
         browser tests. **Your answers, 2026-11-04**: run the browser tests
         only; once they pass, **go for this deploy, backup first**.
       - **After 22.9 (your yes, 2026-11-04)**: text-format STL meshes
         converted in memory (AM-ARM200, LeKiwi, RAPID Hand may be such);
         MuJoCo's tolerance settings for the 5 robots with mass, inertia or
         mesh-volume errors **only if** their pages say clearly "physics
         adjusted to run in the browser", each checked by eye.
         **Built 2026-11-04 (evening), not deployed** (branch mujoco-1104,
         6bd4efb; its full check and your go next): the smallest physics
         change MuJoCo needs, in memory only, named by the robot page's
         button ("Physics adjusted to run in the browser") and listed on
         the try page. Measured locally on the 8: 5 load (CamBot,
         NormaCore, Spot Micro Leika, WheelLeg, K2). Checked by eye at
         390 px and desktop: NormaCore, Spot Micro Leika and WheelLeg look
         right; CamBot and K2 come apart in MuJoCo and are held back (no
         button). **Found**: none of the other 3 has a text STL. LeKiwi
         (its omni wheel, 314,244 triangles) and AM-ARM200 (two parts,
         223,715 and 240,053) have meshes over MuJoCo's limit of 200,000
         triangles; RAPID Hand's URDF names an empty mesh file (IMCPF.STL,
         84 bytes). **Your decision**: simplify, in memory, only meshes
         over the limit, said on the page ("detailed meshes simplified to
         run in the browser") (recommended: yes, for LeKiwi and
         AM-ARM200); RAPID Hand stays without the button. The text STL
         conversion is kept for future robots.
    3. **Guides batch 2 again**, once you have topped up the credit: the 7
       unwritten guides, the 3 blocked ones written again, and what batch
       2 cost in total. **Done 2026-11-04 (evening)**: 10 drafts on
       /admin/guides, nothing published (a person publishes or rejects
       each). The checker's blocking counts (not yet read one by one):
       SO-ARM-102 0, MARPY 0, Koch 1, JetRacer 1, LeKiwi 3, Sesame 3, Open
       Duck 5, Sawppy 9, DigiArm 29, JPL rover 55. Cost: $9.91 this run,
       $11.20 for batch 2 in all with the 3 drafts of 31 October (cap $20);
       about $7 of credit left by the site's count (the alert comes under
       $5). The older drafts (SO-101 ×2, Open Duck, Koch, SO-ARM-102 of 31
       October) are still there for you to reject.
    4. **Moonshots batch 1**: Stanford Doggo and Berkeley Humanoid Lite
       left out; LoCO and OpenExo wait for your licence check on
       /admin/survey. **Ready to start** (alongside).
    5. **Open Source Leg**: a creator request asking for a hardware
       licence file in the repository (the usual template, your OK on the
       text before it is posted). **Ready to start.**
    6. **The 3D viewer: OK, the full viewer for everyone** (steps 2–3 on
       branch viewer-joints, after 22.10 in your order). Account perk
       instead: once "I'm building this" exists, signed-in users mark
       parts as printed or done in the viewer and see their progress.
       Added to the plan, research only: how many robots have KiCad files,
       and whether the robot page could show the board and schematic from
       those real files (an open-source KiCad viewer, if its licence
       allows), with which pin goes to which motor or sensor; the
       creator's files only, licence and credit shown, nothing made by AI.
       Noted for later: "Flash the firmware from your browser" for ESP32
       or Pico robots, from the creator's official releases only.
    7. **Publishing without GitHub**: files on our own server, nothing
       built before the lawyer's answer. All open legal questions in
       docs/LAWYER_REVIEW.md as one short list you can send to a lawyer,
       upload questions first, sent to you. **Done 2026-11-04**:
       docs/LAWYER_BRIEF.md (16 questions, uploads first, then what is
       live, then revenue; the 5 texts to review; a fixed-price request),
       sent to you; you are asking a lawyer.
    8. **Design rule for new screens** (My workshop, Publish your robot,
       the 3D viewer): the "Assembly manual" design from docs/design. No
       ready-made animated component libraries (Magic UI, React Bits,
       21st.dev, Uiverse): shimmer buttons, glowing gradients and
       particles look AI-made and weigh on phones. One component idea may
       be borrowed when it truly helps, rebuilt in our style, its licence
       checked, page weight measured before and after. **Recorded**
       2026-11-04 in docs/DESIGN.md, "Principles".
    9. **Phone and menu fixes**, one deploy, screenshots at 360 px, 390 px
       and desktop before your go. **Done, live 2026-11-04 11:39 UTC**
       (772f5c5, with 22.12 and 22.13; full check: lint, types, format,
       unit 1556, database 167, browser 344, the browser tests in their
       own run after two runs stopped by low memory). Checked live at
       360 px: the menu's search text fits (198 of 217 px), Filters stays
       at the top, Giraffe's README centred with its ASCII drawing
       scrolling in its box (the page does not widen). Measured: every search
       box fits at 360 px in its own font (10 px or more to spare), the
       tabs need 320 of 320 px, no page scrolls sideways; on the 60 URDF
       robots' READMEs, 32 render differently, none loses text or links,
       many get back pictures dropped until now (Popi 4 → 15, PAR6
       10 → 21, Balancio-Kit 18 → 28, LeKiwi 2 → 8); Coconuts showed that
       an unclosed <p> must end at a blank line, as on GitHub (fixed, with
       a test). Also found and fixed: an <img> in a creator's code example
       was converted before; it is now shown as written.
       a. The account dropdown closes after a tap on a link in it ("Your
          favourites", "Import a robot"); every menu closes on a link tap,
          a tap outside and Escape, on phone and desktop.
       b. One menu open at a time: "Menu" closes the account dropdown, and
          the reverse.
       c. On the phone, the account avatar moves to the far right, after
          "Menu", its dropdown aligned to the right edge.
       d. A shorter search placeholder in the open menu that fits at 360 px
          (today "Search robots, software, AI mo").
       e. The thin white bar at the top of the open menu, above the search
          box: removed, or centred if it has a purpose (I say which).
       f. No horizontal scrollbar under the "Robots / Software / AI models"
          tabs on Explore and "Your favourites": the three tabs fit on a
          phone.
       g. READMEs on robot pages (example: Giraffe): the creator's
          alignment respected (HTML align="center"); wide code or ASCII
          blocks scroll inside their box without widening the page; the
          creator's text kept as written, emojis included.
       Your 14 screenshots looked at (2026-11-04, kept outside the
       repository): e is the account dropdown left open under the menu
       (its edges match the dropdown's; the bar is absent when the dropdown
       was not used): no purpose, removed by a and b. d also cuts the
       Software page's placeholder ("Search by name, maker or descrip"):
       every search box fits at 360 px. g: Giraffe's ASCII drawing sits
       right and is cut ("Why sho"). h. (your yes, 2026-11-04) the 🤖 and
       💻 emoji before "Robots" and "Software" on /start removed.
    10. **Improvements, as proposals with screenshots**, nothing live
        without your go:
        a. Home page: a small numbers band under the hero ("477 robots ·
           808 software · 79 AI models · 36 ready to build"), read live
           from the same source as "In numbers" and linking to it, in the
           "Assembly manual" design.
        b. Collections page: 3 or 4 small real photos of robots on each
           collection card.
        c. Collections page: a search box at the top, before "Ready to
           build".
        d. A currency picker (asked on Discord): the visitor chooses a
           currency once (EUR, USD, GBP, CNY, JPY, INR…) and every "≈"
           amount uses it (cards, robot pages, parts lists, the home
           page's "From …", sorting and price filters). The creator's
           price always stays first, unchanged. Default guessed from the
           browser's language, never from the visitor's address; kept in
           the browser, and in the account for signed-in users only if
           that needs no privacy-page change (I say which). Same rates
           and rate date as today.
    11. **Fact**: Robotheca was featured in Weekly Robotics #383
        (2 November 2026). You are asking its author whether we may show
        "Featured in Weekly Robotics"; **nothing is added to the site
        before your OK.**
    **The forum's feedback** (your message of 2026-11-04: the 3 replies
    to your post on discourse.openrobotics.org, thread 59166). Your order:
    12 and 13 first, with item 9 if small enough; effort estimates for
    12–16 asked.
    12. **Hexapod as a robot type**: the existing hexapods moved into it,
        shown in Browse by type and Explore. About half a day. **Your yes,
        2026-11-04**: "hexapod" added to robot.yaml's categories; the list
        of robots to move goes to you first (backup first), then it goes
        out with items 9 and 13. **Code built** (4b5b26d: robot.yaml,
        database, labels, /explore/hexapods, the importer, the batch rule).
        **Done, live 2026-11-04** (your OK for the 20 and ZGPS-01): 21
        robots moved after the backup pre-data-20261104-1141 and a dry run
        (21 to change, 0 refused); /explore/hexapods lists 21, the home's
        Browse by type shows "Hexapods 21" ("Other robots" 115 → 95);
        ZGPS-01's summary: "A transformable hexapod that walks on six
        legs; it can also roll as a sphere." Left out: OTTO ESP32 (two
        legs), Wheel-legged Robot (its "six-legged" summary looks wrong: to
        check). The public validator republished (your go).
    13. **The filter button on phones**: kept in view (sticky at the top
        of the results). A few hours. **With item 9. Built** (Explore,
        Software, AI models: a bar at the top of the results that stays in
        view; the button under the search is gone on phones).
    14. **A public robot.yaml guide** on the site: every field, one full
        example, how the importer uses it; linked from /import. About a
        day.
    15. **The importer, when detection fails**: the person chooses the
        URDF, CAD and description folders from the repository's file list
        (for example a custom my_robot_description folder), with a preview
        of the page and its 3D before publishing. About 3–4 days, the
        largest.
    16. **"Last checked" on every robot page** (the date its links and
        docs were last checked, not "built and tested") and a "Report
        outdated info" button to /admin/reports; then a weekly check of
        repository, docs and shop links: light, rate-limited, robots.txt
        respected, a link marked "may be broken", nothing removed. About
        2–3 days.
    17. **Sensor tags and a filter**: lidar, RGB-D camera, stereo camera,
        IMU, force/torque, read from the parts list and README, with
        "Please check" when unsure.
    18. **Badges and filters**: "Simulation-ready" (Try it in the browser
        works: the worker's check of item 22.2), "Has URDF", the ROS 2
        distribution (Humble, Jazzy…) when the repository states it.
    19. **Search across parts lists**: part names and models (STS3215,
        ESP32, Dynamixel…).
    - **Later, ideas only**: beginner paths ("start here, then this, then
      this"), a side-by-side cost comparison, a public "What's new" page,
      a printable build card; for discussion on a robot, a link to its
      GitHub issues instead of comments of our own.
    **Your message of 2026-11-04 (afternoon)**:
    20. **The "wow" lists**: the two top-20 lists of docs/wow/ (Moonshots,
        AI models) to you, one line each (name, what it is, why it is
        impressive, licence, where it is hosted, its status on Robotheca),
        then the next Moonshots batch (software included: simulators,
        controllers) and a first AI-models batch, each as a dry run.
        Nothing published before your OK. **Done 2026-11-04, waiting for
        your OK** (docs/wow/lists-2026-11-04.md; licences read from each
        project's own files that day). Moonshots: listed 3, in a batch 5,
        left out 2, new 10; AI models: listed 0, left out 4, new 16.
        Moonshots batch 2 (docs/batches/moonshots-2.json): 11 software
        entries (every hardware moonshot left is already in batch 1 or left
        out); AI models batch 1 (docs/batches/ai-models-1.json): 13 models.
        Dry run on the live data: 11 and 13 drafts would be created, none
        of the 1,062 entries touched, nothing written. Waiting for a person
        (the -review.json files): Extreme Parkour and AgOpenGPS; 8 models
        with custom, Llama-based or NVIDIA terms. Held: FLUX.3 Action (its
        licence file needs signing in), NoMaD/ViNT and FoundationStereo
        (weights on Google Drive: your check by eye), RynnVLA, EO-1.
        **Found**: Stanford Doggo and Berkeley Humanoid Lite were published
        on 2026-11-04 at 10:23 UTC from the admin pages (your clicks).
        **Your decisions, done live 2026-11-04**: Berkeley kept, hardware
        CC BY-SA 4.0 (README lines 42-46), its GitBook release page (CAD
        and print files) and documentation linked, 44/100, not Ready to
        build; Doggo kept, its Fusion 360 CAD (public share) and BOM sheet
        linked, both public where its README links (each site's robots.txt
        read first), 38 → 63/100. **Your answers on the batches**: both as
        drafts (yes), the Llama-based weights under the stricter Llama
        licence (yes), KungfuBot listed normally as non-commercial software
        outside the Moonshots row (yes); FLUX.3 and the Google Drive
        weights stay held. **The 10 waiting for you** (recommended label
        each, your answers in one message): Extreme Parkour "Non-commercial,
        Closed core"; AgOpenGPS "Experimental, check your local rules";
        Perceptive Humanoid Parkour none (weights under the repository's
        Apache-2.0); MotionBricks "Custom weights terms", commercial use
        unknown; DM0.5 "Custom weights terms", commercial use yes (Gemma);
        OpenVLA-OFT and OmniVLA "Custom weights terms", commercial use yes
        (Llama 2); Magma-8B "Custom weights terms", commercial use unknown
        until the Llama 3 licence is read; FoundationPose and GraspGen
        "Non-commercial".
    21. **Clearer page layouts**: plan and prototype first, nothing live
        without your go; after item 9 with 12 and 13.
        - Robot pages, organised the way OSHWHub organises a project (its
          structure, not its look): a section bar that stays in view
          (Overview, Build guide, Parts (BOM), 3D, Files, Licence and
          credits, and Simulation when Try it in the browser works), each
          entry jumping to its section on the same page (one page: Google
          and visitors without JavaScript keep all the text); on desktop
          a right column in view with the key facts (cost, level, licence,
          commercial use, Ready to build), the main buttons (Download the
          files, Fork on GitHub, Favourite) and 4 to 6 related robots; on
          phones the bar fits at 360 px with no scrollbar (short labels or
          a "Jump to" menu) and the key facts move under the header.
        - Software and AI model pages, organised the way Hugging Face
          organises a model page (its structure, not its look): a header
          with name, maker and tags (task, framework, licence, ROS 2
          distribution, hardware needed); facts on the side (software:
          GitHub stars and last update; AI models: parameters, downloads
          and likes from Hugging Face's official API, cached, within its
          limits, and the GPU memory when the creator states it);
          sections Overview (README or model card, credited), Files and
          versions (links to the creator's repository or Hugging Face
          page; weights never hosted), Works with (the robots on
          Robotheca that use it), Use it (the install command or loading
          snippet from the creator's own docs, with a copy button).
        - The creator's figures only, licence and credit visible, nothing
          invented; the "Assembly manual" design and the rule of item 8:
          the structure is borrowed, never the branding or colours.
        - Prototype on a local branch for SO-101, LeRobot (or another
          well-known software we list) and one AI model, screenshots at
          360 px, 390 px and desktop; then the plan with effort.
        - **Prototype built 2026-11-04 (evening)**, local branch
          layouts-1104 (e0cdbaf, never pushed); screenshots sent; the plan,
          effort (about 2 days for the layouts, 4–5 more for the new data)
          and 4 decisions in docs/LAYOUTS_PLAN.md. **Waiting for your
          decisions.**
    - Also answered: update.sh removes old untagged app images after each
      good deploy (your yes; the running image and :prev always stay);
      the credit figure came through as "$[X]" (a placeholder): still
      counted as $17.
    22. **LeKiwi's page (your message of 2026-11-04 afternoon)**: "a great
        page (95/100), but a visitor would notice these"; in the next
        deploy if small (they are: built 2026-11-04, commit 1d75921, in
        the batch deploy).
        a. **Shop names from the link itself**: done in code
           (src/lib/bom/shop.ts), on the parts table, the parts planner
           and the 3D viewer. Dry run on the live data: 817 of the 1,109
           linked lines on 51 robots show another name (most read
           "Supplier", "Link", "design", a part number or "Amazong"); 12
           lines on 4 robots named another shop than their link's: LeKiwi
           2, Bambot 1, Koch v1.1 8 (ROBOTIS and Amazon beside mybotshop.de
           and eckstein-shop.de links), PingTi 1. Nothing stored changes:
           the names are worked out when the page is shown.
        b. **The creator's total first**: done in code; 7 robots change
           (LeKiwi, Bambot, DirtCheapRobot, the JPL rover, PingTi, the
           self-balancing vehicle, Microban). LeKiwi: "€545.80, as the
           creator totals it in BOM.md, for the 12V version", then "The
           parts list adds up to €537.65, €8.15 less: in BOM.md, the 12V
           base electronics' lines add up to €112.09 against its subtotal
           of €118.80, and the subtotals add up to €544.36" (checked line
           by line). Microban's README gives a range ($550–600) and its
           list's $567.35 falls inside it, so its sum stays the cost.
        c. **"excluding 3D-printing filament"**: done in code where a
           print time is known and no line prices filament: 4 robots
           (LeKiwi, SO-ARM-102, AM-ARM200, OpenRover). **Your yes,
           2026-11-04**: also the robots with printed parts, a cost and no
           filament line, without a print time. **Live** (260067c, in
           1d4e7a8): the "3D printable" tag's rule or tools that name a 3D
           printer, so 78 robots more (the earlier "67" was counted
           without the tools).
        d. **The code tip**: done in code; for a robot whose framework is
           known it now reads "Link to this robot's own code (its folder
           in the LeRobot repository, for example), or add it to this
           repository: LeRobot counts as its framework, not as its code."
           25 robots' scores are measured again after the deploy (their
           points do not change).
        e. **Robotheca's summaries**: "What it can do: Robotheca's
           summary", "How to run it: Robotheca's summary", the wiring
           notes and the software pages' "What it does" too, each "written
           by Robotheca from the project's documents, not by its creator".
    23. **Your answers of 2026-11-04 afternoon on the batches**: the 10
        waiting entries, yes to every recommended label; Magma-8B's
        commercial use from the Llama 3 licence (read from Meta's own
        repository, meta-llama/llama3 at dab0ae8: commercial use allowed,
        a separate licence above 700 million monthly users, "Built with
        Meta Llama 3", the use policy; so **yes**). The batch deploy: go,
        full check first, they stay drafts. **Before anything from these
        batches is published or reaches the home page, the Moonshots row
        as a proposal with screenshots.** LeKiwi featured: your save with
        "Feature this robot", the home page checked after.
        **Done 2026-11-04 (evening)**, live 1d4e7a8, each step after its
        dry run: 25 drafts (0 published), their GitHub check, the 10
        reviews saved. Labels as saved differ from the recommended ones on
        3: FoundationPose and GraspGen show "Non-commercial weights" (their
        code licence is NVIDIA's own text, which the label rule does not
        read as non-commercial; commercial use is No either way), and
        Magma-8B has no "Conflicting license statements" (the check
        compares the README with the licence files, not the model card).
        Extreme Parkour, OpenVLA-OFT and Magma-8B also show "stale" (no
        recent commit), as every entry does. MotionBricks: the check read
        CC-BY-4.0 (its LICENSE gives CC-BY-4.0 for docs and Apache-2.0 for
        code); the review sets Apache-2.0, as recommended. Found: the
        weekly check would replace a reviewed licence when a repository
        gets a new commit (to fix before these are published). LeKiwi
        checked live at 390 px and desktop: €545.80, "excluding
        3D-printing filament", the €8.15 gap, shop names, the summaries'
        headings, the new tip. No featured robot yet (your save).
    24. **The assistant's mascot, redesigned (your message of 2026-11-04
        evening; for later, after 21, proposal only)**: 3 original designs
        of a small robot built from a kit, "Assembly manual" style and the
        site's colours; very expressive eyes (blink now and then, glance
        toward the chat when it opens, busy while it thinks, happy when it
        answers); SVG and CSS only, no animation library, no extra weight
        on phones, nothing moves for visitors with "reduce motion"; stills
        and a short animated preview at 390 px and desktop, light and dark,
        before anything changes on the site. **Proposal ready 2026-11-04,
        waiting for your choice**: A the plate, B the servo, C the bracket
        (each drawing 1.2 to 1.5 KB, 2.9 KB of shared CSS; stills and GIFs
        sent, files in the session's scratchpad mascot/). Nothing on the
        site changed. **Your choice, 2026-11-04 (night): B, the servo.**
        Built after item 21 is live; nothing changes on the site before.
    25. **Your answers of 2026-11-04 (night)**, in your order:
        1. **Deploy: go**, one deploy: the code tip for the 19 robots
           (3f18f63), the MuJoCo branch (mujoco-1104), and 2, 3, 4 and 8
           below once each is built and checked; backup first, the full
           check with nothing heavy beside it; an item not ready or failing
           its check stays out, and you are told. After: live at 390 px and
           desktop, one robot with the tip fix, then NormaCore, Spot Micro
           Leika and WheelLeg in the browser.
        2. **Oversized meshes: yes** for LeKiwi and AM-ARM200: only the
           meshes over MuJoCo's 200,000 triangles, simplified in memory,
           "Physics adjusted to run in the browser" on the page; each
           checked by eye at 390 px and desktop, screenshots to you; one
           that comes apart is held back like CamBot and K2. RAPID Hand
           stays without the button; a short, friendly GitHub issue for its
           creator (the empty 84-byte mesh, with its path) drafted for you,
           not posted.
        3. **Licence label: yes.** A code licence that itself forbids
           commercial use shows "Non-commercial"; "Non-commercial weights"
           only when the code allows commercial use and the weights do not.
           FoundationPose, GraspGen and any other entry in the same case.
        4. **Before any software entry is published**: the weekly check
           never overwrites a reviewed licence. A new commit that leaves
           the licence file alone changes nothing; a changed licence file
           keeps the reviewed licence on the page, marks the entry "Licence
           changed: check again" on /admin/survey, and you are told. A test
           for each case. Then screenshots of the Moonshots row with the 25
           drafts (local preview, 390 px and desktop); they stay hidden
           until your go.
        5. **Guides batch 2**: the checker's blocking findings read for
           each of the 10 drafts (reading only, no API call), a table:
           guide, blocking count, real problems vs false alarms, verdict
           (ready for your review / needs a fix / reject), ready ones
           first. Nothing rewritten or regenerated; nothing spends the
           credit (about $7 left). You reject the 5 old drafts yourself.
        6. **Layouts** (docs/LAYOUTS_PLAN.md), after the deploy, on a new
           branch from main, nothing live without your go: the structure
           yes; key facts in the side column only; the creator's README on
           the page only under a licence that allows copying and commercial
           use (MIT, Apache, BSD, the GPL family, CC BY, CC BY-SA and the
           like), with the licence, the creator, a link to the original and
           the commit; never for unlicensed, non-commercial or
           no-derivatives repositories (a link instead); Robotheca's
           summary first; "showing creators' READMEs" added to
           docs/LAWYER_REVIEW.md. Install commands copied word for word
           from the creator's README, each checked before it shows, the top
           100 first; your check on /admin, approve/reject, 20 at a time.
           The layouts first (about 2 days), then the new data (4 to 5).
        7. **Mascot: B, the servo** (item 24).
        8. **Small fix**: /admin/featured refused "LeKiwi" ("No robot has
           this address"): any capitalisation, extra spaces and a full
           robotheca.org address accepted.
        **Where each stands (2026-11-04)**: 1, 2, 3, 4 and 8 **live in
        6e2c87a** (one deploy, backup first, full check EXIT 0). 2:
        LeKiwi and AM-ARM200 load with their oversized meshes simplified
        (each mesh about 0.4 s; the whole load about a minute on a fast
        computer), checked by eye at 390 px and desktop, both look right;
        RAPID Hand's issue drafted in
        docs/outreach/requests/2026-11-04-rapid-hand-mesh.md, not posted.
        3: 9 entries' labels change (FoundationPose and GraspGen
        "Non-commercial"; 7 with non-commercial code and weights lose the
        second label, 4 of them published). 4: /admin/survey lists robots
        only, so "Licence changed: check again" shows on /admin/software,
        where software reviews are made; it blocks publishing until a new
        review, and the server check emails you. The Moonshots row
        prototype: local branch moonshots-1105, screenshots sent. 5: done,
        docs/guides/batch-2-review-2026-11-04.md. 6: next, on a new branch
        from main; "showing creators' READMEs" added to
        docs/LAWYER_REVIEW.md. 7: recorded (item 24).
    26. **Your message of 2026-11-04** (it replaces everything drafted that
        night). **Part A, now, in this order:**
        1. RAPID Hand issue: **yes, post it as drafted** (counts in the 5 a
           day); the link to you.
        2. Guides batch 2: you review the 7 ready on /admin/guides; Open
           Duck's repeated line deleted first. The other 3 not written
           again: put back by hand, word for word from the source at the
           pinned commit, Sawppy's links (CAD source included), the JPL
           rover's figure captions and "could be" for "Expect"; delete
           DigiArm's added sentence ("Step 3: Wrist") and the JPL rover's
           added check; then the code check again and the AI difference
           check on the changed sections only; the writer only where this
           cannot work, within $2 in all. The JPL rover's tables accepted,
           but a shortened cell that lost a condition or warning ("if",
           "only", "about", "may", a unit, a safety note) gets the
           creator's full sentence back. Then which drafts are ready, and
           the cost.
        3. Moonshots row: **go, built for real**; the drafts stay hidden
           until you say publish; an entry without a real description never
           shows. Before the 5 missing descriptions: how, and the cost.
        4. LeKiwi and AM-ARM200 take about a minute to load: where the
           minute goes (download or simplification) and a fix with its
           effort (at least an honest progress message; better, the
           simplification off the main thread and its result kept in the
           browser). Proposal only.
        5. A pre-commit hook that refuses a commit when the type check
           fails.
        6. The forum's feedback (SphericalCowww could not add his robot: no
           robot.yaml guide; his URDF and CAD under my_robot_description):
           first where items 22.14–22.19 stand in 3 lines, then build 14
           (a public robot.yaml guide, linked from the import page), 15
           (when auto-detection fails, the person chooses the URDF, CAD and
           description folders and sees a preview before publishing), then
           16 ("Last checked" on every robot page, "Report outdated info"
           to /admin reports, a weekly link check: light, rate-limited,
           robots.txt first, "may be broken", never removing anything),
           then 17 (sensor tags and a filter: lidar, RGB-D camera, stereo
           camera, IMU, force/torque, from the parts list and README,
           "Please check" when unsure).
        7. "Mentioned in" on the About page: RoboActu (26 October 2026,
           roboactu.fr/robotheca-475-robots-open-source-constructibles/)
           and Weekly Robotics (its link and date checked, not guessed);
           names in plain text, no logos.
        8. Then: the layouts, the READMEs and install commands, the Open
           Source Leg creator request (text to you first).
        One deploy for what is ready: backup first, full check, **your go
        before it goes live**.
        **Part B, queued in this order, not started before Part A is done;
        proposals and research only, nothing live without your go:**
        9. Ready for a traffic spike: page caching for public pages; a load
           test on a copy, not production (visitors per minute before pages
           slow down, what breaks first); the sign-up and login email
           limits (Brevo's quota); Try it in the browser and the AI
           features under load; scaling the Hetzner server fast, with its
           monthly cost.
        10. The AI assistant: who can use it today, which model, the
            average cost per question (from the logs), what is missing
            before signed-in users, and a safe plan with about $7: signed-in
            users only, a daily limit per person, a monthly cap that pauses
            it ("The assistant is resting until …"), the cheapest model that
            still answers well; how many questions $10 and $20 a month pay
            for.
        11. An "Assistive tech" collection, checked the usual way (licence
            from the repository's files, files and parts, cost, real photo,
            robots.txt first, no scraping, no API credit): Open-Source Leg,
            OpenExo, LipSync and OpenAT Joysticks (Makers Making Change),
            FLipMouse (AsTeRICS), e-NABLE hands (licence per design),
            OptiKey, Project Guideline and Project Gameface (Google), the
            ADA robot-assisted feeding software (University of Washington),
            up to 10 more (open software for obstacle avoidance on powered
            wheelchairs), as drafts on /admin/survey. Every page shows "Not
            a certified medical device. Build and use it with a clinician
            or therapist." Prosthetics and anything that carries a person's
            weight never "Ready to build" without your decision. What Makers
            Making Change's library holds, and a draft partnership letter.
        12. docs/VISION.md, linked from CLAUDE.md and docs/HANDOFF.md:
            "Robotheca is the place between finding an open-source robot and
            knowing you can build it: every page checked recently,
            corrected by the community, and enough facts to judge a build
            before starting." Three numbers each month: robot pages checked
            in the last 30 days, community corrections accepted, "I built
            this" photos received. Then a proposal with effort and a
            mock-up: a "Before you build" card at the top of each robot page
            (total cost, parts still sold with "Price last seen on …", tools,
            difficulty, time, licence; "Unknown" when not known), and
            "Suggest a correction" on any detail for signed-in users, which
            you approve in one click on /admin, crediting the person.
        13. Ideas from robotsguide.com (IEEE Spectrum), ideas only, never
            their text, photos or data: "Would you build this?" and "I built
            this" (a photo of one's own build with its licence; one you
            approve can count as the real-photo proof for Ready to build); a
            Rankings page ("Most wanted to build", "Most built", "New this
            month"); a fuller spec sheet (degrees of freedom, size, weight,
            payload, speed, sensors, actuators, compute, power, software,
            each only when the creator states it) with a degrees-of-freedom
            filter; "Based on / derived from" links (SO-100 → SO-101 →
            LeKiwi); "Related robots" at the bottom of each page; a "For the
            classroom" collection.
        14. Sponsors: the rule first (sponsors never change which robots
            appear, their order, labels or any page text; everything given
            is marked "Sponsored" or "Kit provided by …"; no weapons or
            defence, gambling, alcohol or interest-based finance); then a
            one-page media kit with real numbers and their date, three
            offers without prices (a kit sponsor, a "Build of the month"
            sponsor, founding sponsors on the About page), GitHub Sponsors
            or Open Collective for small donations, and the companies whose
            parts our robots use most, with how many robots use each.
        15. **Your message of 2026-11-04 (later)**: RoboColosseum (launched
            that day: an open real-world robot evaluation by Hugging Face,
            BitRobot Network, the Singapore Embodied Intelligence Center and
            Jiafei Duan; 100+ real robots such as SO-101, Unitree G1, YAM
            and Franka, 140+ scenes, every rollout open on the Hugging Face
            Hub; paper arxiv.org/abs/2611.02497). Proposal first: (a) list
            it in the software catalogue as a benchmark / evaluation tool,
            its licence read from its own files; (b) a "Tested in the real
            world" line on robot pages (SO-101 and the others tested) and AI
            model pages (the policies evaluated), linking to their
            RoboColosseum results, only when results exist; links only, no
            data or numbers copied until the licence of their results is
            known. First: what exists today and the effort; nothing live
            without your go.
        16. **Your message of 2026-11-05 (afternoon)**: NVIDIA's open
            robotics stack, research first. (1) Isaac Lab, Isaac Sim, Isaac
            ROS, Newton, cuRobo, GR00T (models and code), Cosmos (models):
            which are in the catalogue, the missing ones added the usual
            way, each licence read from its own repository and shown
            exactly (NVIDIA's own model licence included), linked to the
            robots that use them. (2) "Runs on NVIDIA Jetson": the robots
            whose parts list has a Jetson board (which model, how many
            each), and a collection or filter proposed; also for your
            NVIDIA Inception application. Counts and effort first; nothing
            live without your go.
        The lawyer brief waits.
    27. **Your message of 2026-11-04 (urgent, before the rest of Part A)**:
        MABEL, launched that day (NYU and the University of Toronto; 56
        degrees of freedom, about $8.1k in parts; paper
        arxiv.org/abs/2611.04083, site robotmabel.github.io/website/).
        1. Import it the usual way, pinned to that day's commit: licences
           from the repository's own files (the README shows MIT: check the
           CAD and hardware files' own licence), the BOM with the creator's
           own total first, CAD and URDF, the real photos, the score.
        2. Whether its simulation files run in "Try it in the browser".
        3. Into the Moonshots row (still hidden until you say publish).
        4. The page locally at 390 px and desktop; deploy on your go, then
           the live link (for your reply to the creator's post on X).
        Found: the address given (github.com/robotmabel/MABEL) does not
        exist; the robot is github.com/robotmabel/open_mabel (commit
        448a2af, 2026-11-04 17:00 UTC). Its files say software Apache-2.0
        (LICENSE), hardware CERN-OHL-S-2.0 (LICENSE-HARDWARE.txt),
        documentation and media CC BY 4.0 (LICENSE-DOCS.txt); the MIT is a
        bundled library's (firmware/swerve_drive/sparkcan_py/), which
        Robotheca's reader took for the robot's software licence until
        7e5ccf2. The creator's totals (hardware/bom/generated/
        bom_summary.json, prices of 31 July 2026): Essential $8,056.03,
        Recommended $9,283.03, Maximum $14,721.06; its open_items.csv lists
        what is not costed yet (the hands' frames and tendons, two Teensy
        4.1 boards, the custom PCBs).
        **Where it stands (2026-11-04, night)**: built and checked on the
        local preview, not live. The page: the lab photo (CC BY 4.0, from
        NOTICE), $8,056.03 first with what it leaves out, both licences,
        the 49-line parts list (USD and CNY lines; the reader now reads a
        currency column), 3D view (a 4.1 MB preview), "Try it in the
        browser" (the URDF loads in MuJoCo with all 91 meshes, no
        adjustment; about 65 MB to download), score 86 "Ready to build"
        (one zipped STEP assembly, no print-ready STL: the 312 STL counted
        at first were other robots' and the apps' meshes). In the
        Moonshots list first; the row and /collections/moonshots stay
        hidden until you say publish (MOONSHOTS_PUBLISHED). Card fixes in
        docs/batches/mabel-1104-card.json, the photo in
        docs/photos/photo-fix-2026-11-04-mabel.json. **Waiting for**: your
        go, and about 4 GB of free memory for the full check (1.3 GB free:
        Chrome holds about 2 GB). Then on the server: backup, deploy, the
        batch (dry run, card fixes, publish), the photo, the score, the
        live checks, the link to you. **Done 2026-11-05 04:50 UTC**:
        https://robotheca.org/robots/mabel-2 (see 22.28).
    28. **Your answers of the night of 4 November**:
        1. Deploy go with MABEL; Try it must say the size and the wait
           before anything loads, with a click to start (or MABEL's button
           hidden if that took over 30 minutes). **Done**: 11df7c1 live
           2026-11-05 04:38 UTC (backup pre-deploy-20261105-0438; full
           check EXIT 0); the page says "This robot's files are about 67
           MB: loading takes 1 to 2 minutes." above "Start the
           simulation". MABEL live at /robots/mabel-2 (/robots/mabel was
           already raspibotics/MABEL, a legged balancing robot): 86 "Ready
           to build", $8,056.03 first, the lab photo (CC BY 4.0), Try it
           checked. Pinned to 2f9229f (launch day, 19:30 UTC), which only
           adds a body part to the zipped CAD over 448a2af. **Your
           decision**: keep /robots/mabel-2, or give it /robots/open-mabel
           (the repository's name; a change of the stored address, made
           by hand with a backup, minutes after publishing; no tool does
           it today). Small fix queued: Try it's line "Walking and
           balancing need the creators' own controllers" shows on every
           robot, wheeled ones too.
        2. The full check with fewer browser workers when memory is low.
           **Done** (11df7c1): the browser tests already ran one at a time;
           the build, the memory peak, now uses one worker under 3.5 GB
           free. Its extra time is measured the first time it runs that
           way (this run had 4.2 GB free: 8 minutes in all).
        3. The six robots left as they are and frozen; a table. **Done**:
           src/lib/import/frozen-licenses.ts; the table in
           docs/LICENSE_FREEZE.md.
        4. page.html: yes, delete. Moved out of the repository to the
           session's scratchpad (helper-leftover/); deleting is refused to
           me even there: it goes when the scratchpad is cleared.
        Then the next three (HANDOFF "Now").
        **Where they stand (2026-11-05, morning)**: (1) done, MABEL live.
        (2) Guides: Sawppy (4 blocking, table labels only) and the JPL
        rover (37: the accepted table labels, 2 false alarms, 2 notes)
        **ready for your review on /admin/guides**; $1.219 of the $2 spent
        (docs/guides/batch-2-fixes-2026-11-04.md). (3) Item 15 built
        (52c6237, f2348af: the card's choice of every URDF, print and CAD
        folder, a second reading that keeps the card, a preview of the
        photo and 3D view before publishing; screenshots checked); item 16's
        "Last checked" built (0826b5a). Not live: **your go** for one
        deploy (backup, full check). **Your yes needed** for item 16's
        "Report outdated info" and weekly link check and item 17's sensor
        tags: each stores new data (docs/ITEMS_16_17_PLAN.md).

22.29. **The owner's answers (2026-11-05, morning)**:
        1. Deploy go for item 15, item 16a and the guides' "Tip:" labels;
           backup first, then the full check. Backup **done**
           (pre-1105-20261105-1002, 211 MB, reads back). Full check: the
           first run (low-memory mode, 3.4 GB free, 9 min 9 s, about a
           minute more than with 4.2 GB) failed 2 browser tests, one test
           twice (featured: the home page refreshed once, its old copy
           still served); fixed (73af13c, lessons.md 2026-10-29). The
           second run was stopped by Claude Code during the browser tests
           (the computer critically low on memory); lint, types, format,
           unit and database tests had passed again. Your "run it"
           (Chrome closed): passed on df0ae31 (8 min 15 s, 5.4 GB free).
           **Deployed** 2026-11-05 10:35 UTC (backup
           pre-deploy-20261105-1029); MABEL moved after it: live at
           https://robotheca.org/robots/open-mabel, checked at 390 px and
           desktop.
        2. MABEL to /robots/open-mabel, /robots/mabel-2 redirecting:
           **built** (e221158: src/lib/robots/slug-moves.ts, the redirect
           in next.config.ts, sub-pages included; `npm run
           robots:slug-move` writes it after the deploy, checked against
           the repository; a new import keeps the new address). Goes with
           the deploy; the live link after it.
        3. Yes to the three new stores, in this order: "Report outdated
           info", the weekly link check, the sensor tags. The /privacy
           words for the first: docs/PRIVACY_CORRECTIONS_DRAFT.md, **your
           yes** before they go live. "Report outdated info" **built**
           (b3ff5bc: the form, the admins' "Outdated info" list with Done,
           deleted after a year and with the account, in Download my data;
           tests at desktop and phone; screenshots sent), hidden until
           that yes. The weekly link check: **stopped before any
           request** (docs/BOT_LINK_CHECK_DRAFT.md): 1,042 links on 165
           sites (not 20,000), about half on Amazon and the Chinese
           marketplaces, whose terms forbid robots; the /bot page promises
           "GitHub only". **Your decisions**: skip those marketplaces, and
           the /bot words. Sensor tags: the patterns and the dry run on
           the live robots **done** (fe00356,
           docs/sensors/dry-run-2026-11-05.md: 166 robots, 33 sure, 160
           "Please check"); **your read** before anything is stored.
        4. MABEL's parts: OpenArm and ORCA Hand were already on Robotheca
           (/robots/openarm from enactic/openarm_hardware, /robots/orca-hand
           from orcahand/orcahand_hardware), so no import. Each license
           read by identifyLicenseText at a pinned commit: OpenArm hardware
           CERN-OHL-S-2.0 (openarm_hardware LICENSE.txt), software
           Apache-2.0 (enactic/openarm LICENSE); ORCA Hand CC-BY-4.0 for
           designs and code (orcahand_hardware LICENSE, the same at its
           Robotheca commit 37b71dc). MABEL's NOTICE and
           THIRD_PARTY_NOTICES.md say the same; its own licenses
           (CERN-OHL-S-2.0 / Apache-2.0) already match the creator's
           reply. All allow commercial use: Ready to build and the score
           stay. **Built** (e221158, src/lib/robots/based-on.ts):
           "Includes: OpenArm, ORCA Hand" under the licenses, each license
           linked to its file, and "Based on" links to their pages; the
           creator's confirmation noted as a source. **Your step**: the
           link to the creator's reply on X, to link it there.
        5. The 04:30 UTC restart: the automatic security updates installed
           a new Linux kernel (7.0.0-42, 2026-11-04 06:04 UTC), which needs
           a restart; unattended-upgrades restarts at 04:30 UTC
           (Automatic-Reboot-Time). Over the 5 days of logs kept, the
           quietest hour is 00:00-01:00 UTC (fewest requests in all, and
           few page loads by people); the visit count runs at 00:20 and
           the backup at 02:30, so **proposal**: 00:45 UTC, one setting on
           the server, on your yes.

22.30. **The owner's answers (2026-11-05, midday)**:
        1. /privacy words: yes (what, why and how long are all there).
           **Live** e456e1f (backup pre-1105b-20261105-1116, full check 9
           min, migration 20261105110000_corrections): "Report outdated
           info" on every robot page, /privacy#outdated.
        2. Link check: yes; the /bot words before the first run, the
           Chinese version by Claude with "以英文版本为准". **Built**
           (9971d9f /bot, 0024b55 the check): only sites whose terms were
           read (goBILDA, Google Docs, Teknic, Pololu, MyBotShop); the
           marketplaces, Digi-Key, ROBOTIS, McMaster-Carr, reichelt,
           Conrad, OMC and Marutsu never (docs/BOT_LINK_CHECK_DRAFT.md);
           the first run an hour after the deploy; /admin/links. Not live.
        3. Sensor tags: yes, the sure ones shown, the "Please check" ones
           on /admin/sensors 20 at a time, most likely first, shown only
           once confirmed. **Built** (023e946). Not live; after the
           deploy, `npm run robots:sensors -- --apply` writes them.
        4. Restart time: **done**, 00:45 UTC on the server and in
           deploy/cloud-init.yaml.
        5. The X link: the message had "PASTE-THE-LINK-HERE": **asked
           again**.
        6. Deleting .biome and npm's "biome" cache: refused by Claude Code's
           permission settings; **done** by the owner with the two
           commands (both checked gone).
        /robot-yaml: live (200, linked from /import).
        The full check for 0024b55 was stopped by Claude Code (memory)
        during the build, which had started with 4.7 GB free; everything
        before it passed. The one-worker build now starts under 6 GB
        (0d7b7ef). **Waiting for**: the owner's word to run it again, then
        the deploy (backup first).

22.31. **The owner's answers (2026-11-05, 13:36 and 14:2x)**:
        1. Link-check update: **live** f8d5d15 (backup pre-1105d, full
           check). Shops batch 3: ROBOTIS EN checked, Shopee never;
           ServoCity, Waveshare, robu.in, Seeed not checked (no terms page,
           terms only with JavaScript, or gone).
        2. "Runs on NVIDIA Jetson": the sensor-tag way, the 4 sure robots
           shown, the 21 README ones on /admin/sensors. Built (6f245fa).
        3. NVIDIA catalogue: each licence exactly as written; Isaac ROS
           and the non-commercial GR00T models say so, never free to use.
           Built: six drafts (acb28bb: Isaac ROS "Source available", GR00T
           N1.6 and N1.5 "Non-commercial weights", Cosmos-Predict2.5,
           -Transfer2.5, -Reason2 "Custom weights terms"), each with its
           recommendation; with Isaac Lab, Cosmos 3 and GR00T Whole-Body
           Control (October's), **9 wait for your click on
           /admin/software**.
        4. GR00T N1.7: its note was already live (since 2026-10-15); the
           issue's line added after the deploy. Issue **posted**:
           https://github.com/NVIDIA/Isaac-GR00T/issues/803 (the first of
           the day's 5; docs/outreach/requests/).
        5. The six unknown shops: done (1).
        The link check's first run: an hour after each worker restart, so
        deploys kept postponing it; now 10 minutes after (cd6fddf).

22.32. **The owner's answers of 2026-11-05 (after the 14:59 report)**:
        1. NVIDIA drafts: **done**. Isaac ROS described as a whole from its
           organisation's profile README; GR00T N1.6 and N1.5 from their
           Hugging Face cards (read once each as RobothecaBot): three
           summaries on the drafts (the server, drafts only). **Your
           step**: confirm the 9 on /admin/software.
        2. Tags: your step on /admin/sensors (the 22 Jetson first).
        3. "May be broken": waits, as recommended.
        4. **Thingiverse pilot** (new, before the layouts; local only):
           **built** (bb05b10, docs/THINGIVERSE_PILOT.md), Solo-8
           thing:7424257 from its creator's GitHub. Licences: both files
           BSD-3-Clause (the remix's LICENSE is the original's), Thingiverse
           lists BSD-2-Clause: both shown, the original's notice kept.
           ToolKnox (GitHub) and TomKnox (Thingiverse): not confirmed to be
           one person, each credited where they appear. The photo is the
           original Solo-8's, credited to Felix Grimminger and the Open
           Dynamic Robot Initiative. Solo-8 is not on Robotheca: "Remix of"
           links to its GitHub. No priced parts list on GitHub (the BOM PDF
           is on Thingiverse): not Ready to build. Screenshots and a
           recording sent. The real import: about 5 to 6 days, a new
           source platform (a data format change) and their API key.

22.33. **The owner's message of 2026-11-05 (evening)**:
        Part 1, the Thingiverse page their way: **live** d2012cb (backup
        pre-1105g-20261105-1945, full check EXIT 0), the ODRI Master
        Board link added; the footer keeps Robotheca's own accounts.
        Part 2a, the reviews: **done** 20:20 UTC (backup
        pre-data-reviews-20261105-2020), through the admin buttons' code,
        recorded as "review-agent (the owner's instruction of
        2026-11-05)": 106 tags confirmed and 12 rejected; guides SO-ARM-102
        and MARPY published, the 5 old drafts rejected; 12 software
        entries published. Left for you, one line each:
        docs/reviews/2026-11-05.md (8 guides, 25 software, 12 survey
        imports, 44 tags). **Your decision**: a survey button that records
        a choice between the standard licences the reader found (COMET,
        BiDexHand, Rebelia, mjbots quad, Doly DIY), recommended, about
        half a day with tests. Part 2b: nothing more on Thingiverse until
        their key and terms. Part 2c: docs/BUILD_PLAN.md. Part 2d:
        docs/batches/LATER.md (Asimov 1 is already on Robotheca:
        asimovinc/asimov-1 redirects to menloresearch/asimov-1).

22.34. **The owner's answers to the review report (2026-11-05, night)**:
        1. Survey licence button: yes; **built** (bd46b79, database test
           through to a published robot), **waits for your deploy go** and
           the full check with Chrome closed (3.9 GB free with it open).
           After it: COMET, BiDexHand, Rebelia, mjbots quad, Doly DIY,
           TipToe, Zowi, LoCO and GrowBot, each from its own files
           (docs/reviews/2026-11-05.md); none left unsettled.
        2. GR00T Whole-Body Control: **published**, Unknown with the
           TensorRT note.
        3. UnifoLM-VLA-0: **published**, "No license", No, the BSD claim as
           a note (it is in pyproject.toml, not the README). The issue:
           docs/outreach/requests/2026-11-05-unifolm-vla-license.md,
           **your OK to post**.
        4. Rules: docs/REVIEW_RULES.md. (a) the 9 done; (b) Zowi, LoCO,
           TipToe, Isaac Lab, V-JEPA 2 by scope; Zenoh, MAVROS and
           QGroundControl are dual or triple licences: **your decision**;
           (c) Primo **published** (Non-commercial), GrowBot after the
           deploy (PolyForm Noncommercial now read as non-commercial);
           (d) Koch and Sawppy **published**, 6 still blocked (5 checker
           false-alarm kinds: **your decision** on fixing the checker);
           (e) the 44 tags left. Aero Hand kept for you, its permission
           quoted in the report.
        5. Build plan: docs/BUILD_PLAN.md items 15–19, about 70–90 days in
           all. Then the layouts (item 1).

22.35. **The owner's answers of 2026-11-05 (late night)**:
        1. Survey button: **live** f7a3108 (backup pre-1105h-20261105-2145,
           full check EXIT 0: unit 1650, database 182, browser 362; main
           pushed). Then, backup pre-data-survey-20261105-2159: COMET,
           BiDexHand, Rebelia, mjbots quad, Doly DIY, TipToe, Zowi, LoCO,
           GrowBot **published**, each checked live; Doly DIY, GrowBot and
           Primo "Non-commercial license", never "Open source · free
           files".
        2. UnifoLM issue: **posted** with your sentence,
           https://github.com/unitreerobotics/unifolm-vla/issues/25 (the
           second of the day's 5).
        3. Dual and triple licences: Zenoh, MAVROS, QGroundControl
           **published** (backup pre-data-reviews3-20261105-2148), each with
           its files' words; the rule in docs/REVIEW_RULES.md; "Either
           license, your choice" on the page with the next deploy.
        4. Guide checker: **built** (4ff42ff), tried read-only on the 6
           drafts first (Sesame 3 → 0, JetRacer 1 → 0, JPL rover 9 → 2,
           DigiArm 24 → 2, Open Duck 3 → 2, LeKiwi 3 → 3; nothing new);
           the style rule in docs/REVIEW_RULES.md; the JPL rover's two
           real points and DigiArm's added need ready to apply after the
           deploy. **Your deploy go.**
        5. OpenExo: the issue drafted,
           docs/outreach/requests/2026-11-05-openexo-license.md, **your OK
           to post**.
        6. Aero Hand: its note built (4ff42ff); published right after that
           deploy, licences as its files state them (hardware
           CC-BY-NC-SA-4.0: Non-commercial).
        7. The robot.yaml validator: item 2 of docs/BUILD_PLAN.md, right
           after the layouts, live before 1 December.
        New: the shops list for affiliate programmes, after the layouts'
        robot page (research only; no affiliate link before the lawyer and
        a disclosure).

22.36. **The night of 5–6 November, after the owner's answers**:
        - Layouts, steps 1 and 2 **built** on the local branch layouts-v3
          (worktree in the session's scratchpad layouts-wt; not pushed,
          not deployed): the robot page (section bar, build guide first,
          key facts in a side column, buttons first in it; 116 browser
          tests passed; screenshots sent) and the software and AI model
          pages (14 browser tests passed). Steps 3 to 5 next; the full
          check before the owner's go.
        - The shops list: docs/affiliates/SHOPS.md, SHOPS.xlsx and
          tagged-links-2026-11-06.csv (128 shops, 31 with a programme; 157
          links on 27 robots already carry someone's code). **Your
          decisions**: the rule for those tagged links; whether the rows
          read for Taobao, Tmall and JD stay (the method's slip, said in
          the file).
        - Still waiting for your go: the deploy of 4ff42ff; the OpenExo
          issue.

22.37. **The owner's answers of 2026-11-06 (morning)**:
        1. Deploy 4ff42ff: **live** as 1479b5b (the same code, two documents
           after it; backup pre-1106a-20261106-0530). Then (backups
           pre-data-guides7, pre-data-aero) Sesame, the JPL rover and
           JetRacer's guides **published**, DigiArm 1 left (the wrist
           motor, an AI false alarm), Aero Hand Open **published** with the
           owner's note (Non-commercial), all checked live.
        2. OpenExo issue: **posted**,
           https://github.com/naubiomech/OpenExo/issues/27.
        3. Creators' links: the rule in docs/REVIEW_RULES.md 6, built with
           item 5 (a creator's link kept as written; tracking that pays no
           one removed; the creator's line).
        4. Taobao, Tmall and JD rows: "not read" only (docs/affiliates).
        5. Robotheca as a professional site: **built** (7e4ed07; tests at
           desktop and phone; screenshots sent), the full check, then **your
           go** to deploy (backup first). The lawyer's questions G–J added
           to docs/LAWYER_REVIEW.md.

22.38. **The owner's message of 2026-11-06 (after 09:00 UTC)**:
        1. Deploy 7e4ed07: **live** as 41a2190 (7e4ed07, the build-time fix
           dae945f, two test fixes; backup pre-1106b-20261106-0959; the full
           check passed in foreground parts).
        2. The four choices (no code on non-commercial robots, the
           commission line only where our code is, "Order this board"
           unchanged, the 3D viewer's links): kept.
        3. The three blocked guides: the checker's fixes **committed**
           (042a65c, 459519d: footnote marks and labels are pointers; a
           screenshot's automatic name is no fact; a checked false alarm
           does not block; guide links lose tracking that pays no one, as
           SO-101's Alibaba "?spm=" link). Dry run on the stored drafts:
           Open Duck 2 → 0, DigiArm 1 → 0 (the wrist motor recorded as
           checked, with the creator's line 321), LeKiwi's code check clean
           (its last point is replaced by the AI re-check). **Waiting for
           your go**: the deploy, then the data script guides-fix8 (backup
           first; it publishes each guide left at 0).
        4. GitHub Actions for the full check: docs/CI_ON_GITHUB.md (about
           35–40 minutes per run; about 40 runs a month inside the free
           plan; $0.24 a run beyond it). Nothing set up.
        5. LeRobot v0.7.0 (released 2026-11-05): read (release notes, blog,
           pyproject and guides at 410c095).
           a. The software page: a note with the date, what's new and the
              install change, and LeRobot's check (latest release v0.7.0)
              **prepared, waiting for your go** (the permission check
              stopped the write to the live data).
           b. No stored text on the site shows "lerobot[async]"; step 4's
              commands from v0.7.0 written in docs/LAYOUTS_PLAN.md.
           c. The 14 LeRobot robots: their "Works with" and How to run it
              still hold (forks, pinned versions, or docs identical at
              v0.7.0; AIRA and TRLC-DK1's code uses names v0.7.0 keeps).
              PingTi's "configure_motor.py" is from an old LeRobot (before
              v0.7.0). Three robots that run LeRobot are missing from its
              page: their links (found by the link finder, with the file
              line) **wait for the same go**.
           d. docs/batches/LATER.md: reBot B601 (already live, link to
              LeRobot later), YAM (no open hardware: not added), the nine
              models with what to read.
           e. One page lists the robots: https://robotheca.org/software/lerobot
              ("Robots that can run it", 14 robots; 17 after the go).

22.39. **The owner's answers of 2026-11-06 (late morning)**:
        1. Deploy f5243f5: **live** (backup pre-1106c-20261106-1118); then
           (backup pre-data-guides8) LeKiwi, Open Duck and DigiArm's
           step-by-step guides **published** (AI re-check $0.04; the guide
           fixes' total $1.54 of the $2 cap), checked live.
        2. LeRobot v0.7.0 (backup pre-data-lerobot070): the note, "Release
           v0.7.0", the 3 robots' links (17 on /software/lerobot) and
           PingTi-Arm's line (the old configure_motor.py, now
           lerobot-setup-motors) **live**, checked.
        3. GitHub Actions: **set up** (55b3064; docs/CI_ON_GITHUB.md): the
           full check by hand before each deploy, free minutes only, no
           stored secret. Its first run: database and unit jobs passed (the
           pgvector image fixed October's failures); browser tests 361
           passed, 2 failed: the phone header squeezed the avatar to 34px at
           360px on Linux. Fixed (the avatar never shrinks, tighter gaps
           below 640px), run again.
        4. Testing robots in simulation: estimated in docs/SIM_REPLAY_PLAN.md
           (a 9–11 days, b 5–6, c cost only); **your decision**: where a and
           b go in the build plan.
        5. Layouts step 3 **built** on layouts-v3 (4944bb4, f522a74), the
           Hugging Face figures, switched off. **Your decision** before
           switching on: /bot promises RobothecaBot reads GitHub only and
           asks a platform before reading it.

22.40. **The owner's answers of 2026-11-06 (after noon)**:
        1. The phone header fix: **live** as 273e795 (the commit GitHub's
           full check passed; backup pre-1106d-20261106-1223), checked live.
        2. Hugging Face: option A. The message is drafted for the owner to
           send from contact@robotheca.org, to legal@huggingface.co (the
           address their terms give): docs/outreach/requests/
           2026-11-06-hugging-face-api.md. The figures stay off until they
           answer. **Two weeks after it is sent without an answer, tell the
           owner** (if sent on 6 November: 20 November).
        3. Simulation: b (Sim-ready badge and commands, with the free
           Hugging Face Jobs command) is item 2b, right after the validator;
           a (the replay) after 1.0; no training on our own GPUs.
        4. Then layouts step 4.

22.41. **The owner's message of 2026-11-06 (afternoon)**:
        1. The phone header fix: already live (273e795, item 22.40).
        2. Hugging Face: the owner **sent the message themselves** on
           6 November to legal@huggingface.co. The figures stay off; **no
           answer by 20 November: tell the owner**.
        3. Simulation: as placed in 22.40 (2b after the validator, the
           replay after 1.0, no training on our own GPUs).
        4. The home page's blue band looked disabled, the top line stuck
           near 90%: **fixed** (3e80250). Reproduced on the live site at
           1440 px and 390 px, normal and slow connection: back on a page a
           click had left, the navigation bar ran again to 96% and the page
           was at 70% opacity for 10 seconds. Now the bar ends with its
           navigation, Back and Forward never start it, the page is never
           dimmed. New browser test tests/e2e/home-band.spec.ts (fails on the
           old code); the band's contrast passes WCAG AA in both themes
           (white on the blue 4.63:1). Before and after screenshots sent.
           **Waiting for the owner's go** to deploy, with GitHub's full
           check (run 42222920516).

22.42. **The owner's answers of 2026-11-06 (after 13:00 UTC)**:
        1. The band fix: **live** as 3e80250 (GitHub's full check passed;
           backup pre-1106e-20261106-1325); checked on the live site at
           1440 px and 390 px: after Back, no bar and full colour.
        2. Install commands: the review is the review agent's, under the
           owner's rules (docs/use-it/README.md): 101 of the 110 approved,
           9 left for the owner, each with one line why (a download piped
           into a shell, sudo beyond a package install, a download from
           another site, Docker). Applied after the layouts deploy; the 9
           wait on /admin/use-it with their reason.
        3. Then layouts step 5.

22.43. **The owner's answers of 2026-11-06 (afternoon, on the 9 and the
       layouts)**:
        1. conda, uv, make, catkin_make, Nix, rosdep without sudo and the
           projects' own build scripts count as standard.
        2. The 9: Docker images from the project's own account approved
           (Ultralytics, PX4, BoxMOT, OpenDroneMap, each checked in its
           publishing workflow); Betaflight stays the owner's (it builds its
           image on Docker's Debian image); RealSense ROS approved; Cosmos 3
           (diffusers from GitHub at no fixed version), Isaac GR00T and
           PlotJuggler (a downloaded script) shown as a link to the
           creator's steps. The rules: docs/REVIEW_RULES.md 8.
        3. Layouts: the branch layouts-v3 pushed to the private repository;
           GitHub's full check run 42231364867; screenshots sent (SO-101,
           LeRobot, OpenVLA at 390 px and 1440 px). That run failed 2
           browser tests (a test that found two Try it links); fixed in
           89f919f, whose run 42233480101 passed. Then **the owner's go**.
        4. After the layouts deploy: the one-time check of all software
           entries (about 3,600 GitHub reads) for the READMEs: yes.
22.44. **The owner's message of 2026-11-06 (evening)**, in this order:
        1. Google shows only the Discourse thread for "robotheca": a check
           that changes nothing. **Done**: 1,447 sitemap addresses, all
           200, none noindex, each its own canonical (privacy, terms and
           legal have none); Googlebot gets 200 on home, a robot, a
           software entry, an AI model and a collection; Solo-8 is the
           only noindex page (and not in the sitemap); the sitemap lists
           the home page and all 491 public robots (with 913 software and
           AI model pages). Organization data complete; WebSite data was
           missing: added with og:site_name on layouts-v3 (d51241e), out
           with the layouts.
        2. Layouts, six fixes before the deploy, then GitHub's full check:
           (a) no "not stored/read/built yet" or dashed boxes for
           visitors, /admin/software lists what each page leaves out;
           (b) LeRobot's empty Works with was this computer's data (no
           links here): screenshot with the 6 of its 17 live links whose
           robots exist here; (c) a README video becomes "Watch this video
           on GitHub" (LeRobot's "video" is an animated picture that
           plays; its first frame is dark); (d) "Yes, with conditions"
           for custom or conditional licenses; (e) one line for the
           versions read; (f) line ranges whole on phones. Dark theme:
           light has been the default since the redesign the owner
           approved on 2026-10-28/29 (the 15 October choice was the black
           theme); asked. Then **the owner's go**: backup, the commit
           that passed, the 106 commands and 3 links, Betaflight's left
           out (its page links to its own steps), the one-time check;
           previous version ready (rollback.sh); live links of SO-101,
           LeRobot and OpenVLA after.
        3. After the deploy: Asimov 1 (Menlo Research, 6 Nov: CAD and full
           BOM public, DIY kit at menlo.ai/order): the BOM read the usual
           way if public; the kit price as "Also sold as a kit by Menlo
           Research: [price], read on [date]" after robots.txt and terms,
           that one page once; its MJCF in Try it; shown locally first.
        4. (a) "New on Robotheca" row, "New" badge for 14 days, "What's
           new" page by week with RSS, a draft X post per new robot in
           /admin for the owner's approval (never posted automatically);
           (b) "Mentioned by" line and a /press page (mentions added in
           /admin, a person's quote only after they said yes, the press
           kit); both built after the deploy, shown locally first. (c) A
           robot scout agent: plan, days, monthly cost and place in the
           build plan only (GitHub API, Hugging Face once they answer,
           arXiv, the platforms that agree; no X scraping: the X API's
           price checked), and a "Suggest a robot" button.
        Then the robot.yaml validator (BUILD_PLAN item 2).
22.45. **The owner's answers of 2026-11-06 (night)**:
        1. Deploy the layouts: go, once GitHub's full check passes; backup
           first, the approved install commands (Betaflight left out),
           then the one-time check of all software entries; the live links
           of SO-101, LeRobot and OpenVLA after.
        2. Theme: first visits follow the device's setting (dark when the
           phone or computer is in dark mode, light otherwise); the toggle
           keeps the visitor's choice. Built after the deploy, out with
           the next one.
        3. Google: the owner has Search Console and resubmits the sitemap
           and asks for indexing themselves.
        4. Scout: yes, BUILD_PLAN item 2c (after 2b), $5 a month AI cap. No
           X API: the owner pastes links found with Grok on X into a box
           in /admin; only the linked files are read, never X. The public
           "Suggest a robot" without sign-in waits for the lawyer.
        5. robotheca.yaml becomes Robotheca's own standard, open, with
           Robotheca as its home (docs/ROBOTHECA_YAML_PLAN.md): the name
           robotheca.yaml (robot.yaml accepted forever; the guide moves to
           /robotheca-yaml with a redirect), spec 1.0 under CC BY 4.0, the
           validator and Action under Apache-2.0, Robotheca decides each
           version; what creators get, the tools, 20 adoption pull
           requests for the owner's approval (at most 5 a day). Plan and
           days only; build only the validator, under the new name.
        Then Asimov 1, "New on Robotheca" and /press (each shown locally
        first), then the robotheca.yaml validator before 1 December.
22.46. **Layouts live** (d51241e, 2026-11-06 17:54:50 UTC): 109 Use it
        blocks, Betaflight left out, the one-time check of 1,073 entries
        running. **Asimov 1, read 2026-11-06** (menlo.ai robots.txt allows
        all; terms of 8 July 2026: "for personal and informational
        purposes only", no reproducing or publicly displaying the site's
        content; Asimov 1 sale terms of 5 August 2026):
        a. The full BOM is not public: the order page's link is a form
           ("source your own Asimov 1", tally.so) and the docs send it by
           email ("Enter your email below to receive the Asimov 1 Bill of
           Materials"). The repository (menloresearch/asimov-1, also
           asimovinc/asimov-1, CERN-OHL-S-2.0, newest commit 43aa368 of
           4 Nov) has a fabrication list (167 machined and printed parts
           with STEP files, no quantities or prices) and wire lists, no
           bought parts. Cost stays "Not stated".
        b. menlo.ai/order: DIY kit "$20,000" (no currency named; Menlo
           Research Pte. Ltd. is in Singapore), "Order $499 deposit",
           "Batch 5 Forming", "Final price may vary by destination
           country". Asked: show the price or only the link.
        c. Try it runs today (live check: ready in 58 s, 23 joints) from
           the URDF at the pinned commit f71f3fe (6 Oct). The creator's
           MJCF loads in MuJoCo (sim-model/xmls/asimov_1.xml at f71f3fe:
           24 joints, 0 motors; the 4 Nov 25-joint version too, 50 MB) but
           Try it's rule only takes scene*.xml files in xml/mjcf/mujoco
           folders, so it is not used. Asked: keep the URDF, or use the
           creator's MJCF (Asimov only, or a wider rule after a check of
           the other robots), and re-read Asimov at the 4 Nov commit.
        The one-time check of the software entries ended (2026-11-06 20:28
        UTC): 1,073 read, 5 failed (too many files for GitHub's tree,
        e.g. zephyr-rtos), 959 entries show their README.
22.47. **The owner's answers of 2026-11-06 (night, on Asimov 1)**: the kit
        line without a price ("Also sold as a DIY kit by Menlo Research,
        read on 6 Nov 2026", the owner writes to Menlo about the currency,
        price and parts list); Asimov re-read at 43aa368, the URDF kept
        for Try it; robotheca.yaml part a with the validator (2.5 days,
        before 1 December). **Built on branch next-1106, shown locally,
        waiting for GitHub's check (run 42288627833) and the owner's go**:
        the theme following the device (6bfaa8c); Asimov 1's kit line and
        the re-read tool (`npm run robots:reread -- asimov-1 --ref
        43aa368… --publish`, run on the server after the deploy; the
        stool's BOM.csv never read as the robot's: score 68 here); "New on
        Robotheca" under the home page's top section, the "New" mark for
        14 days, /whats-new with its RSS feed, /admin/x-posts (drafts
        only; 69d7dd9); /press, the "Mentioned by" line, /admin/mentions
        (migration 20261106200000_mentions with the two mentions;
        52872f2). Asked: the MABEL video's link for the press kit; a line
        on /privacy about listing people who mention Robotheca (their
        public name, link and, with their yes, a quote).
22.48. **The owner's side-column fix (2026-11-07, LeKiwi's screenshot)**:
        built on next-1106 (a8d79a4): no scrolling inside the desktop
        column (only Download, Fork, Favourite stay in view), the price
        large with what it leaves out, the creator's arithmetic behind a
        closed "How we got this number", long values under their names,
        the buildability bar the column's width; the same on OSHWHub
        listings and the software pages' side facts. Checked at 360, 390,
        1280 and 1440 px, light and dark (24 views, none scrolls inside or
        is cut off); tests/e2e/side-column.spec.ts. Before and after sent
        (LeKiwi, SO-101, MABEL). GitHub's check on a8d79a4: run
        42311765488 (the run on 26c68b9 before it passed: 402 browser
        tests). Then **the owner's go**, backup first.
22.49. **The owner's answers of 2026-11-08**:
        1. Deploy go: **a8d79a4 live** 2026-11-08 ~10:50 UTC (backup
           pre-1108-20261108-1045): side column, theme, Asimov 1's kit
           line, What's new, /press. Asimov 1 re-read on the server: dry
           run passed every check, then published (f71f3fe → 43aa368, the
           27-joint URDF, no parts list, licences unchanged).
        2. The MABEL reel linked on /press with its credit line (no
           robotheca-mabel.mp4 in the project: no download).
        3. /privacy: the owner's line on the Press page's mentions (the
           lawyer reviews it later). 2 and 3 on branch next-1108
           (4c54629), for the next deploy.
        4. Parallel tracks approved (docs/PARALLEL_TRACKS.md), with the
           secrets scan (clean; scripts/_check-auth.ts tracked against
           the rule, no secret in it: removal is the owner's call) and
           the traffic-spike code in track C after the home page. Briefs:
           docs/tracks/. The owner sets up claude.ai/code.
        5. Later list: OpenRoboKit (RoboKit, RetargetingKit, MIT), Reachy
           Mini (hardware files not published), Microduck (Pollen's
           repositories; the owner decides how the "MicroDuck" entry
           changes): docs/batches/LATER.md.
        6. Not urgent: a slimmer version of the instructions loaded at
           each session, before and after with sizes, before any change.
22.50. **The owner's answers of 2026-11-08 (afternoon)**:
        1. Deploy go: **4c54629 live** (backup pre-1108b-20261108-1254):
           the /privacy line and the MABEL reel, both checked on the live
           site.
        2. Slimmer instructions applied after the check of the owner's 14
           rules (each now in CLAUDE.md, the cloud ones also in
           docs/tracks/README.md): CLAUDE.md 7.0 → 5.1 KB, lessons.md
           38.5 → 9.1 KB (the full history in docs/LESSONS_HISTORY.md), the
           local setup in docs/LOCAL_ENV.md, the memory index 7.8 → 3.3 KB.
        3. scripts/_check-auth.ts out of the repository: the owner ran
           `git rm --cached` (this computer's permissions refuse it to
           Claude), committed 19c5c83; the local copy stays, in
           .gitignore. MicroDuck stays on the later list.
        4. Daily report: scheduled on this computer (~18:47 Paris, the
           first tonight), renewed on 14 November before it expires on the
           15th; a track that pushed nothing is named in the report. No
           cloud scheduled task.

## Earlier decisions still open

- **Four robot photos and ElectronBot's copy**: **done** 2026-10-29 on
  the live site, after the backup pre-data-20261029-1956: BalanceBall and
  Hand Exoskeleton show a real photo from their repositories, EL-A3 and
  MiniLoong "No photo yet" (no photo or render in theirs);
  gropery/ElectronBot back to draft (hidden, not deleted), peng-zhihui's
  original kept (docs/photos/photo-fix-2026-10-29.json).
- **FloatingFace's photo**: **done** 2026-10-29 (backup
  pre-data-20261029-2113): its clean render, labelled "3D render"
  wherever it shows; the home's six photos take real photos first.

- **Woodpecker Writing Machine's cost**: **done**, deployed 2026-10-30
  on your go (1613e25, backup pre-deploy-20261030-1052): ¥95.80 (≈ €13),
  "The parts (¥25.80) and the controller (about ¥70) added up, as the
  creator gives them in README.md." The home's step 1 now reads "From
  ¥40 (≈ €5) for MCar" (the creator's "不到40元", board, motors and
  battery included).
- **The next 10 cheapest robots** (step 1's candidates, checked
  2026-10-30 against the creators' own files): TatamiRacer and OpenBot
  were hidden in 1613e25; your answer the same day: show their figures
  with a clear note, and add one to Dirt Cheap Robot; a figure with a
  note is never the home page's "From …". **Done, deployed 2026-10-30**
  on your go (10a4e08, backup pre-deploy-20261030-1450): "¥6,000 without
  the Raspberry Pi and micro SD card", "$50 + your smartphone (not
  included)", "$22.15 without the gamepad you drive it with", wherever a
  cost shows. Penny#3, EzRover, MindPaw and HumbleArm stay as they are
  (your answer).
- **License line on Trending and New**: left out by mistake in the
  redesign; **done**, deployed 2026-10-30 (1613e25).
- **Picture check** (your yes, 2026-10-30: backup first, as for
  FloatingFace; Roboto Origin first, for the featured robot): **done,
  live 2026-10-30** after the deploy of 10a4e08 (backup
  pre-data-20261030-1457): 55 photos changed, the 25 renders labelled,
  Koriobots' footage (its seed entry and its row, your yes), 10 new GIF
  photos made into videos; before-and-after boards of the 78 robots sent.
  Featured slot: your answer, Roboto Origin's clip is too soft there (it
  stays its photo and Ready to build); a robot with a sharp real photo
  instead. Recommended: LeKiwi (media/lekiwi_real.jpg, 4032×3024, a real
  photo, Apache-2.0). **Your step** on /admin/featured (the page records
  who confirms "not a weapon"). All 252 shown photos looked at by eye; 91 flagged
  and checked at full size against their repositories (three helpers,
  every pick looked at again). Result (docs/photos/photo-fix-2026-10-30.json,
  88e2909): 26 get a real photo or real footage of the robot (Roboto
  Origin: its creator's clip of it walking, 426×240, the only real
  footage in its repository; the creator's site is "All rights
  reserved"); 4 a cleaner render; 25 "No photo yet" (logos, posters,
  screenshots, single parts, concept art, with nothing better in their
  repositories); 25 renders labelled "3D render"; 20 were fine. The
  server's dry run: 49 ready, 6 GIFs over 5 MB wait for the deploy's 25
  MB rule. Koriobots was entered by hand (seed/koriobots.robot.yaml):
  its clip needs that entry changed, a small separate change.

- **Old local database volume** (robotheca_robotheca-pgdata): **done**,
  deleted 2026-10-30 as approved. Its dump was checked to read back (25
  tables with data) and is kept in
  C:\Users\klajd\projets\robotheca-local-backups\.
