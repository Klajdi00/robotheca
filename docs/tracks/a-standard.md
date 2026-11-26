# Track A: the standard (robotheca.yaml)

Branch: `track/a-standard`. Read docs/tracks/README.md first (the rules),
then docs/ROBOTHECA_YAML_PLAN.md (the plan and the owner's decisions),
spec/robot-yaml-v0.1.md, src/lib/robot-yaml/, src/app/robot-yaml/.

## Added 2026-11-11 (late night): the lead's look at 43d7273 and 061cb2c

Both fine (Hong Kong's one rule; "I'd build this" on, its /privacy words
as the owner approved them). **One gap: /privacy's "last updated" date
did not change in 061cb2c.** A legal page that changes says so: set the
date in the same deploy (with the PERSON_ORIGINS_LIVE commit, or on its
own), then "Ready for the check" for the three commits. The 1.1 answers
(85c01bc) are recorded in OWNER_QUEUE.md.

## Added 2026-11-11 (night): the owner's answers, for the deploy before the press week

1. **Hong Kong, one rule (the owner)**: "any location that names Hong
   Kong, with or without 'SAR' or 'China', counts as Hong Kong (HK)".
   "Hong Kong", "Hong Kong SAR", "Hong Kong, China", "Hong Kong SAR,
   China", "HongKong"… all HK; make the rule and its test match (the
   dry run counted "Hong Kong SAR, China" as HK and "Hong Kong, China"
   as two places).
2. **Country names**: keep the standard data's names (Unicode CLDR, as
   browsers give them: "Hong Kong SAR China", "Taiwan"); Robotheca
   writes none of its own. **TheRobotStudio's "France"** (SO-101, HopeJr,
   Robot Nano Hand): fine (the owner).
3. **The stated location goes in the deploy before the press week**
   (the lead's dry run was clean but for Hong Kong): after 1, in one
   commit as your status says: `PERSON_ORIGINS_LIVE = true`, /privacy's
   date, the switch's test. The lead checks /privacy#origin and a
   "Robots from <country>" page live, then runs the script with
   `--write` after a backup.
4. **"I'd build this" (c7a804d): the owner says yes to its /privacy
   lines**, word for word as in your status (the "When you sign in"
   paragraph, the "How long we keep it" line, the "Why we may use it"
   line gaining them, "Download my data" and "Delete my account" naming
   them). In **one commit**: those lines and `BUILD_INTEREST_OPEN =
   true`, its test changed. Checked by the lead (the route, the store,
   the count from three, the migration): fine.
5. Then "Ready for the check: <commits>"; the lead merges and runs the
   full check for that deploy. **Your heading on /privacy** ("A robot's
   country of origin") is shown to the owner with the deploy's
   description. **The 1.1 answers**: the lead has not received them
   either; the owner is told.

## Added 2026-11-11 (evening): the stated location, after the lead's dry run

The lead ran `npm run robots:origin-people` read-only on the live data
(c2f0402, the owner's go; nothing written): 430 published GitHub robots
without an origin; **102 would be set** (28 countries: CN 29, FR 10, DE
8, US 7, ES 6, JP 6, HK 5, IN 4, GB 3, CH, DK, FI, IT, TW 2 each, 14
countries 1 each); 37 a city or region only, 1 several places, 20 no
place the rule knows, 193 no location, 77 organisations. The lists look
clean, with **one fix for you**: "Hong Kong SAR, China" was counted as
HK (wuhu-takeoff-quadcopter), while your rule's own example treats "Hong
Kong, China" as two places (hand-exoskeleton, not counted). Make both
the same, with a test, and say which in your status (the owner decides
if it matters).

**The owner (2026-11-11): "If they look clean, the origins, the new
'Robots from <country>' wording and the /privacy line can go in the
deploy before the press week."** So, for that deploy, build:
1. The collection pages' words as you proposed: "Robots from makers,
   labs and organisations based in <country>, from the location they
   state themselves. Robotheca never guesses where a maker lives."
   (China keeps its words about Gitee.)
2. The /privacy line as you proposed, word for word: "For a robot whose
   repository belongs to a person, we may show as its origin the country
   that person's public GitHub profile names. We store the country only,
   never the profile's own words. The creator can have it changed or
   removed." (A legal page: exactly these words; the owner sees them
   again in the deploy's description.)
3. "Ready for the check: <commit>". The lead writes the origins (after
   that deploy and a backup, `--write`), never before the /privacy line
   is live. "Origin" in "Suggest a correction" stays unbuilt.

## Added 2026-11-11 (afternoon): one more option in the 1.1 proposal

**Several robots in one repository** (the owner: "Track A adds it to the
1.1 proposal as an option, and I'll decide in the review"). Today every
Robotheca page is one whole repository, matched by repository
everywhere. Three cases wait on this, nothing built before the press
week: ODRI's open_robot_actuator_hardware (Bolt, Solo-12 and TriFingerEdu,
each in its own folder under mechanics/; Solo-8 too, today only the
Thingiverse copy's page), and Seeed's reBot-DevArm (hardware/reBot_B601_DM
and hardware/reBot_B601_RS: the RS page and the DM update go together).
In the proposal, as an option: a field for the robot's folder inside the
repository (for example `source.path`), what the import, the checker and
the generator do with it, how Robotheca's matching by repository becomes
repository plus folder (cost corrections, based-on, software elsewhere,
maker kits, the weekly look), and what a licence file in the folder
means against the root's. Your estimate of the work, for the owner.

## Brief (the owner, 2026-11-10): robotheca.yaml 1.1, B13 on, the stated location: start here

Nothing has reached origin from this track since 8 November (23:29):
first push your work in progress and a status line, then merge main
(9868dfc is live since 11 November). The owner approved tracks A and
C's proposal (robotheca.yaml 1.1 and the Robot ID card) **with a split**:
track C builds only the card's front before the press week (about 19
November); **1.1 is built after the press week; its written proposal is
due this week**.

1. **robotheca.yaml 1.1: the proposal, by Friday 13 November**
   (docs/proposals/robotheca-yaml-1.1.md; no change to spec/ before the
   owner's OK).
   - **Every new field optional; 1.0 files stay valid**, and the short
     file stays possible. The fields the owner listed: a long
     description (Markdown); technical specs (degrees of freedom, size,
     weight, payload, reach, speed, power, actuators, compute, sensors);
     what it can do; the build (hands-on time, printing hours and
     filament, minimum bed size, materials, skills needed); the official
     kit; the software stack and install command; simulation files;
     safety notes; media (hero image, demo video); authors and
     maintainers; based_on (variants); versions and changelog;
     translations of the summary.
   - **B13's fuller spec sheet is folded into 1.1** (the owner, yes): its
     rows (B13 proposal §4) become 1.1's `specs` keys, defined once; the
     robot page's spec table and the card's back read them.
   - For each field: its name, type, an example, the card part it fills
     (front, back or passport), what Robotheca reads today for it, the
     checker's message when it is wrong, and how the generator's form
     fills it from the repository.
   - **The editor line is a YAML comment**, never a `$schema:` key:
     `# yaml-language-server: $schema=<address>` (propose the stable
     address of the 1.1 schema). **SchemaStore**: yes, once 1.1 is
     released (a public listing: the owner's yes already given for then).
   - **The generator becomes a simple form** (not code), prefilled from
     what the repository says; the checker updated for 1.1.
   - Effort and order for after the press week, with the tests.
2. **B13 goes on as approved, without its spec sheet**: "I'd build
   this", /rankings, Related robots; the classroom licence question for
   the owner (with your recommendation) still to send. The /privacy lines
   go to the owner before they are live.
3. **A person's stated location** (the owner, yes): a person's GitHub
   location counts as the robot's origin **only when it clearly names one
   country**; never guessed from a name or a language; creators can
   correct it. In src/lib/robots/ (origin): a pure rule with unit tests
   on real location strings ("Nara, Japan" → JP, "Seoul, Korea" → KR,
   "Japan / USA" → none, "Earth" → none; a bare city such as "Tokyo" is
   **not** counted in this first version: list such cases in the dry run
   for the owner), how a creator corrects it (their robotheca.yaml, or
   "Suggest a correction"), and a read-only dry-run script for the lead
   (each robot whose origin would change, counts per country). The lead
   runs it on the live data, then writes it after a backup.

Not in this brief: anything that changes spec/ before the owner's OK of
the 1.1 proposal.

## The next brief (the owner's OK of 2026-11-08): B12 and B10 done; B13 continues above

The first brief below is finished and live (spec 1.0, the checker, the
generator, what creators get, the adoption drafts). This one comes from
docs/BUILD_PLAN.md, Part B (the items' full text: docs/OWNER_QUEUE.md
item 22.26, Part B, 10 to 15). Merge main first. Items in this order;
proposals first where the item says so; nothing live without the owner's
go; one item "Ready for the check" at a time.

1. **B12: what Robotheca is for, and "Before you build"** (½ day for the
   proposal, then 3–4).
   - docs/VISION.md, linked from CLAUDE.md's "Where things are" and
     docs/HANDOFF.md, in the owner's words: "Robotheca is the place
     between finding an open-source robot and knowing you can build it:
     every page checked recently, corrected by the community, and enough
     facts to judge a build before starting." Three numbers each month,
     real figures only: robot pages checked in the last 30 days, community
     corrections accepted, "I built this" photos received (0 until that
     feature exists, item 17).
   - A proposal with effort and a mock-up (390 px and desktop) for the
     owner, then the build after the yes: a **"Before you build" card** at
     the top of each robot page (total cost, parts still sold with "Price
     last seen on …", tools, difficulty, time, licence; "Unknown" when not
     known, never a guess), as a component of your own; and **"Suggest a
     correction"** on any detail, for signed-in users, which an admin
     approves in one click on /admin, crediting the person. It stores what
     people write: put the /privacy lines it needs in your status as a
     proposal (the owner decides). It sits beside the existing "Report
     outdated info": say how the two fit together.
2. **B14: sponsors and the media kit** (1 day; the owner needs the media
   kit before contacting the press, so this comes second).
   - The rule first (docs/SPONSORS.md): sponsors never change which robots
     appear, their order, labels or any page text; everything given is
     marked "Sponsored" or "Kit provided by …"; no weapons or defence,
     gambling, alcohol or interest-based finance (CLAUDE.md's halal
     filter).
   - Then a one-page media kit (docs/MEDIA_KIT.md, and a proposal for
     where it sits on /press): real numbers with their date only (the
     site's own counts, as /numbers computes them), three offers without
     prices (a kit sponsor, a "Build of the month" sponsor, founding
     sponsors on the About page), and the companies whose parts our robots
     use most, with how many robots use each (from the parts lists).
     GitHub Sponsors or Open Collective for small donations: a proposal
     only (money: the owner decides). No outlet's logo, no quote without
     consent (CLAUDE.md, /press).
3. **B13, without the catalogue parts** (1 day for the proposal, then
   about 4). Ideas from robotsguide.com, ideas only: never its text,
   photos or data, and nothing read from it.
   - "Would you build this?" on robot pages (signed-in; it stores a
     choice per person: /privacy lines as a proposal); a Rankings page
     ("Most wanted to build", "New this month"; "Most built" waits for "I
     built this", item 17); "Related robots" at the bottom of each robot
     page; a fuller spec sheet from robotheca.yaml 1.0's fields (degrees
     of freedom, size, weight, payload, speed, sensors, actuators,
     compute, power, software), each only when the creator states it.
   - Not yours: the degrees-of-freedom filter and a "For the classroom"
     collection (the catalogue and collections are track C's): propose
     the classroom list in your status; track C builds them.
4. **B15: RoboColosseum** (½–1 day; research and a proposal first). What
   exists today and the effort: (a) a software catalogue entry as an
   evaluation tool, its licence read from its own files; (b) a "Tested in
   the real world" line on the robot pages (SO-101 and the others tested)
   and the AI model pages it evaluated, linking to their results, only
   when results exist: links only, no data or numbers copied until the
   licence of their results is known. Outside sites only as the rules
   say (robots.txt first, on its own; this session may not read them: the
   lead reads what you list).
5. **B10: the assistant for signed-in users, the plan only** (½ day).
   Who can use it today, which model, the average cost per question from
   the logs (the lead reads the live figures for you), what is missing
   before signed-in users, and a safe plan around $7 a month: signed-in
   users only, a daily limit per person, a monthly cap that pauses it ("The
   assistant is resting until …"), the cheapest model that still answers
   well; how many questions $10 and $20 a month pay for. The limits are the
   owner's spending decision: nothing is built.

Not this brief: "I built this" (item 17) and publishing without GitHub
(item 18) wait for the lawyer; the assistive-tech collection (B11) is
for later; the weekly update from a repository's newest commit moved to
track B (its worker's schedule).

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
- 2026-11-08: /privacy: "robot.yaml" becomes "robotheca.yaml", the name
  only (done in f73299b, merged into main).
- 2026-11-08: spec 1.0 approved, yes to the draft's four questions. It
  goes live together with the generator (item 3), and the GitHub Action's
  public release goes out the same day, on the owner's go. The lead merges
  spec 1.0 and the generator into main together, after their full check:
  write "Ready for the check" when the generator is done.
- 2026-11-08 (the lead): the full check of 8131633 failed only on
  `npm run format:check`: tools/validate-robot-yaml/robotheca.schema.json
  (run Prettier on it). Everything else passed.
- 2026-11-08: both /privacy sentences approved. 8b10006 (spec 1.0, the
  generator, item 4) passed its full check and is merged into main; it
  goes live with the next deploy. The GitHub Action goes out as v1.1
  after that deploy, on the owner's go (the lead publishes it).
- 2026-11-08 (the lead): 1.0 and the generator are live (5f5ed45). The
  Action's repository already had a `v1.1.0` tag (on the same commit as
  `v1`, the "hexapod" change of 2026-11-04), so the new version is
  **v1.2.0**; its README's Status says so. Tried privately on GitHub's
  runners first (Klajdi00/validate-robot-yaml-trial: the new file found
  by itself, an old robot.yaml, a broken file that fails): all passed.
  Published on 2026-11-08 by the owner's command: robotheca/
  validate-robot-yaml at 744d9b4, tags `v1.2.0` and `v1` (moved); the same
  trial through `@v1` passed (run 42503319522). No release page, no
  announcement. The adoption
  drafts and sending rules are merged into main; the SO-101 draft passed
  the pre-send checks and waits for the owner's yes.
- 2026-11-08 (the owner): your brief is finished. df6186a (the sending
  rules, the Sim-ready line) passed its check and is live (bc36602). The
  weekly look at a repository's newest commit moves to track B (it owns
  the worker's schedule). Your next brief comes after the owner's OK.
- 2026-11-09 (the owner): **B12 (up to 2d1c724) and B10's 80% alert
  (f62f5ab) go to the check**, the extra sentence on the "Delete my
  account" line approved (accepted corrections keep their credit as "a
  Robotheca member"). The lead bundles them for the next deploy (tonight
  after 22:00 or tomorrow, on the owner's go; nothing changes before the
  owner's 15:00 announcement). The line pointing to docs/VISION.md goes
  into docs/HANDOFF.md with the merge.
- 2026-11-09 (the lead): **the readings you asked for** are in
  docs/reports/lead-readings-2026-11-09.md:
  1. B10: the real cost is **about €0.0010 per answered question (€1.01
     per 1,000)**, from only 6 answers by admins in October (the plan's
     estimate: €2.51). The owner sees the figure before the assistant
     opens to signed-in users; the opening (steps 1 to 3 of your status)
     waits for their go.
  2. B14: media:numbers on 110 published robots: Espressif 25, Raspberry
     Pi 22, Feetech 10, Waveshare 9, Adafruit 7 (3 use its boards, 4 buy
     from its shop only), Arduino 5, ROBOTIS 5, NVIDIA 4, Seeed 4, the
     rest below. Every matched line is in the report.
  3. B15: **both parts blocked for now**: none of RoboColosseum's 7
     GitHub repositories has a licence file, the site has no terms, and
     there are no results pages or datasets per robot (the Hugging Face
     datasets are training demonstrations). Waits for the owner.
- 2026-11-09 (the owner): **skip B15 for now**; the lead checks
  RoboColosseum again on **30 November** (a licence, terms, results per
  robot). Go on with B13 (the classroom licence question still to send
  with a recommendation).
- 2026-11-09 (the lead): **three tests fixed on lead/next-1109**, for
  your next merge of main: tests/db/llm-spend.test.ts still expected the
  €20 default (now €7, B10); tests/e2e/before-you-build.spec.ts and
  tests/e2e/suggestions.spec.ts expected LeKiwi "Beginner", but
  seed/lekiwi.robot.yaml says intermediate (the full check of 9ef6b50
  failed only on these). A test you cannot run here: check each expected
  value against the seed file first.
- 2026-11-09 (the owner's yes; the lead sent them): **the first five
  adoption pull requests are open** (docs/outreach/adoption-sent.md; it
  sits outside docs/adoption/ because tests/unit/robot-yaml/adoption.test.ts
  counts every file there as a draft): SO-101,
  LeKiwi, Koch v1.1, Open Duck Mini v2, Koriobots. **PAROL6 was held
  back**: on 4 and 5 November its creator moved the 3D models to
  Source-Robotics/robot_descriptions (parol6_description/README.md now
  points there, with its own ATTRIBUTION.md) and BOM/BOM.md became a
  short pointer to BOM/README.md, so the draft's `urdf` path no longer
  exists. Please rework docs/adoption/parol6.md (the models' repository
  as an external link, after reading its licence files; the bom path),
  and note whether Robotheca's own PAROL6 page needs anything.
- 2026-11-09 (the owner): **PAROL6**: rework it with the lead; the lead
  sends it once its paths are right (write "Ready to send: parol6"). The
  five sent drafts still say "Nothing is opened or sent": please let
  adoption.test.ts accept a sent draft ("Sent on <day>: <link>", from
  docs/outreach/adoption-sent.md) and mark the five.
- 2026-11-09 (the owner): **a creator's own robot**: Robotheca only notes
  its newer commit (track B's weekly look records it as a RobotUpdate row
  with outcome "creator", the newest commit in `toCommit`). Add the line
  **"Your repository has a newer commit: update the page"** on the
  creator's manage page (/robots/[slug]/manage), linking to the update
  the page already offers ("Edit it"). After B13, or before it if small.
- 2026-11-09 (the owner, through the lead): **track C changes your
  "Before you build" card** (efd737b on track/c-site, the robot page's
  option 1 for Google Search Console): its "Unknown" rows become one
  "Not known" line. It goes into main tomorrow (10 November) with one full
  check, for tomorrow night's deploy. **Before you touch the card again,
  merge main after that** (or tell the lead what you plan, so the two
  changes don't collide).

## Status

### The brief of 2026-11-10 (1.1, B13, the stated location): 2026-11-11

- 2026-11-11, morning: main merged (5ee7624; this branch was fully in
  main, a fast-forward). Nothing was in progress since f62f5ab (B10, 8
  November, 23:29): no work was left unpushed. The brief is read.
- Order: (1) docs/proposals/robotheca-yaml-1.1.md, a proposal only, no
  change to spec/ or the checker: ready on Thursday 12 November, a day
  before the brief's Friday; (2) the classroom licence question for the
  owner, with a recommendation, sent with it; (3) the stated-location
  rule with its unit tests and the lead's read-only dry run; (4) B13
  without its spec sheet ("I'd build this", /rankings, Related robots),
  its /privacy lines to the owner first.
- **2026-11-11: the 1.1 proposal is ready for the owner**:
  docs/proposals/robotheca-yaml-1.1.md. A proposal only: nothing in
  spec/, src/lib/robot-yaml/, the generator or any page is changed. It
  holds the rules 1.1 keeps, every field in eleven groups (name, type,
  example, card part, what is read today, the checker's message, how the
  form fills it), B13's spec sheet as thirteen defined `specs` keys, a
  short and a full example file, the editor comment and the two schema
  addresses, the checker's new messages and notes, who wins when two
  sources disagree, the form, the effort (about 11 to 13 days in six
  steps after the press week) with its tests, and ten questions with a
  recommendation each. Three additions of mine are marked (`language`,
  `country`, `media.hero_alt`).
  - Checked: each "today" line against the code; the quoted messages
    against src/lib/robot-yaml/errors.ts; every YAML example parses, and
    the two whole files pass today's checker once their 1.1 fields are
    taken out (so the fields shared with 1.0 are written correctly); the
    spec keys the seed files and the import's card write today fit the
    proposed types.
  - Not checkable from here, listed in its section 11: the editor
    extension's schema versions and SchemaStore's rules (outside sites:
    the lead, before the release day); how many live robots would fill
    each field (a read-only count by the lead, step 0); the owner's
    mock-ups of the card's back.
- 2026-11-11, afternoon (the owner: answers to the ten questions after
  a careful read; nothing changes yet): **two options added to the
  proposal as its section 13, not decisions.** (A) One repository
  holding several robots, each in its own folder: one optional field
  (`source.path`) and one file per robot folder in the standard (½ day),
  and 5 to 6 days on the site (a robot named by repository and folder:
  the import, the reading of one folder, the 17 hand lists and the jobs
  that match by repository, the page, tests); it can be built before
  1.1 for pages Robotheca writes itself (reBot B601-RS, ODRI); it
  brings one licence-rule question for the owner (a folder's own licence
  file). (B) A type for a wheeled biped: `biped`, `wheeled_biped`, or a
  separate "how it moves" field; 1 to 1.5 days for a new type (as
  "hexapod", 33 files and a migration), each robot's move a person's
  choice. Main (52f3433) merged.
- **2026-11-11: the stated location (item 3) is built; nothing is run
  on the live data.**
  - **The rule** (src/lib/robots/origin-person.ts, pure):
    `originFromPersonLocation` counts a person's stated location only
    when it clearly names **one country** and nothing in it points
    elsewhere. It knows every ISO country by its English name, the usual
    short and older names (USA, UK, Korea, Turkey, Czech Republic…) and
    the country's own name for the common ones (日本, 中国, 한국,
    Deutschland, España…). It never reads a short name inside a longer
    one ("Mexico" in "New Mexico", "Ireland" in "Northern Ireland").
    Not counted, each with its reason: a bare city or a region ("Tokyo",
    "California", "Austin, TX": the country our city list gives is kept
    as a suggestion for the owner's list); two places ("Japan / USA",
    "Hong Kong, China", "Paris, Texas, USA"); anything else ("Earth",
    "Remote", a flag alone, "Holland"); an ambiguous name ("Georgia",
    "Congo", "Jersey"). Never a name, a language or a flag.
  - **Tests**: tests/unit/robots/origin-person.test.ts, 9 tests on about
    85 location strings (the brief's four included), every ISO country
    by its name, and the plan for a set of robots.
  - **The dry run for the lead**: `npm run robots:origin-people`
    (scripts/origin-people.ts). **Read-only unless `--write`.** For
    published GitHub robots with no origin whose repository belongs to a
    person: each robot whose origin would be set, the counts per
    country, and three lists for the owner (a city or region with the
    suggested country; several places; no place the rule knows), then
    the robots with no location, those of organisations (untouched: the
    other script) and accounts that are gone. Tried on the preview test
    database with a profiles file in place of GitHub (`--profiles`): the
    dry run wrote nothing; `--write` set one origin and left the "Tokyo"
    and "Japan / USA" robots empty; the database was reset afterwards.
    **Not tried against GitHub** (this session may not call it): the
    lead's first run is the first real one. It asks GitHub's API once
    per repository owner, as scripts/origin.ts does.
  - **What is stored**: the country, and the fixed words "A person's
    GitHub profile location names this country". Never the person's own
    location line. The script's output shows those lines: read it, do not
    commit it.
  - **An origin an admin empties now stays empty**: the manage page
    writes "Left empty by an admin" as its source, and both origin
    scripts skip such a robot (before, the next run would have set it
    again). Tested (tests/db/admin-edit.test.ts).
  - **How a creator corrects it.** Today, and working: "Report outdated
    info" on the robot's page; an admin then sets or empties the origin
    on the manage page, and no script changes it back. Proposed, for the
    owner: (1) `country` in their own robotheca.yaml (the 1.1 proposal,
    questions 2 and 7), which wins over every reading; (2) "Origin" as a
    fifth detail of "Suggest a correction" (about ½ day). (2) is **not
    built**: it widens what one click may change (you decided cost,
    tools, level and time) and /privacy names those four, so it needs
    your yes and these words changed there: "(its cost, tools, level,
    time or country of origin)".
  - **For the owner, a /privacy question** (nothing changed): the rule
    shows a country taken from a person's public GitHub profile.
    /privacy has no line on that today. Proposed, for the lawyer's list
    too: "For a robot whose repository belongs to a person, we may show
    as its origin the country that person's public GitHub profile names.
    We store the country only, never the profile's own words. The
    creator can have it changed or removed." _Recommended: add it before
    the lead writes the origins on the live data._
  - **For the lead**: (1) with the owner's go, run
    `npm run robots:origin-people` on the live data (a read) and show
    the owner the four lists; (2) after the owner's answers and a
    backup, the same with `--write`, **in the same deploy as the new
    sentence below**.
  - **For the owner, public words that must change with it** (nothing
    changed): a robot's origin shows in the catalogue's "From …" filter
    and on the "Robots from <country>" collection pages
    (src/lib/robots/collections.ts), which say today: "Robots published
    by organisations and labs based in Japan, from the location they
    state. Robotheca never guesses where an individual maker lives."
    Once a person's stated country counts, the first sentence is no
    longer true. Proposed: "Robots from makers, labs and organisations
    based in Japan, from the location they state themselves. Robotheca
    never guesses where a maker lives." (China keeps its words about
    Gitee.) Collection pages exist for the countries the old list knows;
    a country outside it shows in the catalogue's filter only, until
    track C adds its page.
- **2026-11-11, late afternoon: the owner's answers on the stated
  location.** (1) The "Robots from <country>" sentence: yes, as proposed,
  live in the same deploy as the first origins from people's profiles.
  (2) The /privacy paragraph: yes, as written, live with the first
  origins, never after them. (3) "Origin" in "Suggest a correction": not
  now ("Report outdated info" and 1.1's `country` are enough); nothing
  built. (4) The lead runs the dry run on the live data; the owner
  decides from its lists whether the origins go in before or after the
  press week.
  - **Built, switched off: one switch for the three things**,
    `PERSON_ORIGINS_LIVE = false` in src/lib/robots/origin-person.ts.
    While it is off: the collection pages keep today's sentence, /privacy
    is unchanged, and `npm run robots:origin-people -- --write`
    **refuses to write** (tried on the preview test database: refused,
    exit 1, nothing written; the dry run still works). Turned on: the
    collection pages say the owner's sentence (China keeps "or on a
    platform based there, such as Gitee"), and /privacy shows the
    paragraph under a heading of mine, "A robot's country of origin"
    (#origin), before "Why we may use it". Tests: both sentences word
    for word (tests/unit/robots/catalogue.test.ts) and the switch
    (tests/unit/robots/origin-person.test.ts).
  - **For the lead, the order on the day the owner chooses**: (a) in one
    commit: `PERSON_ORIGINS_LIVE = true`, /privacy's date set to that
    day, the switch's test changed to `true`; (b) the full check, the
    backup, the deploy; (c) look at /privacy#origin and one "Robots from
    <country>" page live; (d) only then the script again with `--write`, and
    the catalogue's "From …" filter checked. The words are
    live before the first origin, never after.
  - Not in /privacy's "Why we may use it" or "How long we keep it": the
    owner approved the one paragraph only. Whether those two lists need a
    line for it is a question for the lawyer's list.
- **2026-11-11, evening: B13 step 1, "I'd build this", built and
  switched off** (`BUILD_INTEREST_OPEN = false` in
  src/lib/build-interest/rules.ts) until the owner's yes to the /privacy
  lines below. A button on every robot page, beside the heart and apart
  from it (the heart stays private): a signed-in person presses "I'd
  build this", presses again to take it back; signed out, it leads to
  sign-in and back to the page. The page shows "12 people would build
  this" **from three people**, never below and never who. One table,
  BuildInterest (the person, the robot, when; no relation), migration
  20261111144550_a_build_interest, checked with `prisma migrate diff
--from-config-datasource` on the test database: empty. The marks are in
  "Download my data" (robotsYouWouldBuild) and go with the account
  (src/lib/auth.ts). The route /api/build-interest answers 404 while the
  switch is off. Tests: unit (the count's rule, what the button sends,
  the switch), db (one mark per person, the count from three, a draft
  never marked, Download and deletion), browser
  (tests/e2e/build-interest.spec.ts: passed here on the desktop project
  against the stand-in LeKiwi of the preview test database;
  playwright.config.ts sets BUILD_INTEREST_PREVIEW=1 so GitHub's full
  check runs it on LeKiwi and SO-101, both in the seed). Looked at at
  390 px and 1280 px, signed out and marked with the count: no sideways
  scroll, no accessibility error. Checks: lint, type check, format, unit
  (2103), db (258).
- **For the owner: the exact /privacy lines for "I'd build this"**
  (from the B13 proposal, unchanged; /privacy is not touched). On the
  owner's yes they go in and the switch goes on, in one commit:
  > In "When you sign in", with the other things an account holds:
  > **"I'd build this":** the robots you mark with "I'd build this", and
  > when. Robotheca shows how many people marked each robot, never who.
  > Pressing the button again takes your mark back.
  >
  > In "How long we keep it": Your "I'd build this" marks: until you
  > take them back or delete your account.
  >
  > In "Why we may use it", the first line gains them: "Your profile,
  > sign-in accounts, imports, robotheca.yaml requests, parts list,
  > favourites and "I'd build this" marks: to provide the service you
  > ask for".
  >
  > "Download my data" and "Delete my account" name them.
- Next in B13: /rankings ("Most wanted to build" once 10 robots have 3
  marks each, "New this month", "Most built" as one line), then Related
  robots with the reason shown.
- **2026-11-11, evening: the owner's answers to the 1.1 proposal
  (received in full), and two new points.**
  - **Recorded in the proposal** (docs/proposals/robotheca-yaml-1.1.md):
    section 14 lists the thirteen answers; the field list is updated
    (`countries` is a list of at most 5 two-letter codes, XK accepted;
    kits carry the two conditions: each order link checked by a person
    before it shows and again when it changes, no Robotheca code on it);
    section 13 marks option A decided, with the licence rule for a robot
    in a folder (its folder's licence file when there is one, else the
    root's; both and different: a person decides), and option B not
    decided.
  - **Section 15 answers the five questions**: the values YAML readers
    change (measured with both readers: `no`, `NO`, a `no` key, an
    unquoted `format_version`, `version: 2.10`, an unquoted date; the
    quoting checks and their tests); forks (the repository actually
    read is trusted, never the file, as the import does today; reserved
    names so the RBT number, the seal and the score can never come from
    a file); unknown fields (checkers refuse, tools that only read
    ignore, with the words for the spec); the Action (creators keep
    `@v1`, the release is the next `v1.x.0`, never called "1.1"; a
    `v1.1.0` already exists and is not spec 1.1: the lead confirms the
    tags); lengths (size in cm, reach in mm, kept; the new keys are
    `width_cm` and `length_cm`).
  - **Section 16 is the calendar**: from Monday 23 November, 17 working
    days to 15 December. To the release: 14 to 16.5 days (option A's
    site part first, then the standard, reading, the page, the guide,
    release day), with the card's back facts handed to track C about 4
    December. Not by mid-December: the generator's form (3 to 4 days),
    the SchemaStore listing, a type for Upkie. Outside this track: the
    lawyer's three texts, the lead's count, track C's days for the back.
  - **Still open for the owner**: option B (after the lead's count);
    the three texts at the lawyer (the safety line, the creator's-texts
    sentence, the classroom line).
  - **For track C (the owner's answer 11): the classroom collection
    keeps robots under a non-commercial licence**, each with its licence
    and commercial-use line as on its page, and the line "Some of these
    robots are under a non-commercial licence: read it before using one
    in a paid course.", which goes to the lawyer before it is live.
  - **Hong Kong (the owner): any location that names Hong Kong is HK**,
    with or without "SAR" or "China" ("Hong Kong, China", "Hong Kong
    SAR", "HKSAR", "中国香港"); a mainland city named with it is still
    two places. Both rules (organisations in origin.ts, people in
    origin-person.ts) and their tests (43d7273).
  - **"I'd build this": on** (061cb2c), the owner's yes to the /privacy
    lines as written: the line under "When you sign in"
    (/privacy#build-interest), how long, why, Download my data and
    Delete my account. The heading "A robot's country of origin": yes
    (it stays behind PERSON_ORIGINS_LIVE with its paragraph). **For the
    lead, for the deploy before the press week**: /privacy's date set to
    the day of the deploy; the migration 20261111144550_a_build_interest
    (one new table) after a backup; GitHub's full check (every robot
    page now has the button: a signed-out page has one more link to
    sign-in). Locally: lint, type check, format, unit (2121) and db (263)
    pass; build-interest.spec.ts and privacy.spec.ts pass on the desktop
    project against the preview test database, except the two steps
    that need the real seed (LeKiwi's level in suggestions.spec.ts, the
    seed robots of the account-deletion test).
  - After the merge of main (3f2315a) the checks needed `npm ci` (a new
    package for the ID card's QR code).
- **2026-11-11, evening: the owner keeps the calendar** (several robots
  in one repository first, then the standard, the card's back, the page
  and the guide; 1.1 released on 14–15 December; the generator's form
  right after, before the January launch; the type for Upkie waits for
  the lead's count).
- **The 1.1 spec's draft is ready for the owner and the lawyer**:
  docs/proposals/robotheca-yaml-v1.1-draft.md (spec/ untouched). Part A,
  for the lawyer: five texts with their exact words, where each appears
  and my questions: the creator's-texts sentence (two versions: an
  agreement, or a statement of purpose, which I recommend unless the
  lawyer says the first holds), the safety line with its rule (nothing
  shown when a file has none) beside what /terms already says, the
  classroom line (track C's page), and two found while writing (install
  commands are never run; a kit's price "as the creator lists it" with
  its date). Part B: the standard's full text for 1.1, with every 1.0
  passage word for word (checked by a script: Principles, Status, Cost,
  Reading, Licenses, the specification's licence) and the new parts
  marked 1.1 (one file per robot folder and `source.path`, the editor
  comment, the fields, the thirteen spec keys, kits, safety notes,
  software, based on, languages, values to write in quotes, checking
  against reading, where a file's facts come from, reserved names).
  The three simulation file fields are left out until the lead's count.
  **For the lead**: add Part A's questions to docs/LAWYER_REVIEW.md
  (your file); 1.0's changelog line still says "the date it goes live":
  its real date goes in when 1.1's text is published.
- **2026-11-11, night: B13's Rankings page built**, /rankings (in the
  sitemap; not linked from the catalogue yet: track C places the link).
  "Most wanted to build": robots marked with "I'd build this" by three
  people or more, the most first, ties by name, ten at most, "in the
  last 30 days" then "since the start", each with its real count. It
  starts only once 10 listed robots have 3 marks each; before that it
  says "Not enough marks yet." with how it starts, and shows no list.
  "New this month": the ten newest robots of the month with their day,
  the month's total when there are more, and a link to /whats-new.
  "Most built": one line, "Coming with "I built this".". Counts only:
  who marked what never leaves the database. Made at each visit (no
  ready copy; one entry in src/lib/ready-copies.ts would make it one, a
  choice for track C or the lead). Tests: unit
  (tests/unit/build-interest/ranking.test.ts: when it starts, the order,
  never a count under three, the periods), browser
  (tests/e2e/rankings.spec.ts: the "not enough marks yet" state, passed
  here on phone and desktop with an accessibility scan). The state with
  a real ranking was looked at on the preview test database (ten
  stand-in robots with marks, removed afterwards) at 390 px and 1280 px:
  the order and counts as expected, a robot with two marks never shown,
  no sideways scroll, no accessibility error; rows are 44 px high.
  Checks: lint, type check, format, unit (2128), db (263).
- **2026-11-11, night: B13's Related robots built and switched off**
  (`RELATED_OPEN = false` in src/lib/related/pick.ts) **until the lead
  has read its picks on the live data** (lessons.md: a rule that picks
  is run read-only on the live data first, each pick read). A list of
  its own above the page's "Other arms" row, which stays as it is and
  remains the "same type" part: up to five robots that share the
  robot's software framework (robotheca.yaml `software.framework`,
  whatever its capitals) or one of its main parts (the media kit's brand
  list: servo and motor brands first, then controller brands), the
  strongest link first, ties by the buildability score then by name.
  Each says why: "Also runs LeRobot", "Also uses Feetech servos", "Also
  runs ROS 2 and uses Dynamixel servos". A robot that shares nothing
  shows no list. Listed robots only, never the robot itself. Two queries
  at most per page, none for a robot with no framework and no main part.
  - **For the lead: the dry run**, read-only:
    `npm run robots:related-dry-run` (every listed robot; `--slug` for
    one, `--limit` for the first N). For each robot: its framework and
    main parts, then each pick with the reason it would show; at the
    end, how many robots get a list and how many picks rest on the
    framework, a main part, or both. To read before switching on:
    whether a controller-only link ("Also uses an Arduino", "a Raspberry
    Pi") reads as related. If not, the six controller entries come out
    of MAIN_PARTS (one list, with its test) and only frameworks and
    servo or motor brands count.
  - Tests: unit (tests/unit/related/pick.test.ts: the order, every
    sentence the list can show, the keywords against the brand
    patterns, the switch), db (tests/db/related.test.ts: real rows, a
    draft never offered, "PicoBlade" not a Raspberry Pi), browser
    (tests/e2e/related.spec.ts with RELATED_PREVIEW=1: SO-101's list
    names LeKiwi and Koch v1.1, all three lerobot in the seed files; the
    rest of each reason comes from parts lists read from repositories,
    so only "Also runs LeRobot" is checked). Passed here on phone and
    desktop against stand-ins in the preview test database; looked at
    at 390 px and 1280 px: no sideways scroll, no accessibility error.
  - A weakness seen in the brand list while testing, not changed (it
    would move the media kit's counts): its STM32 pattern matches "STM32"
    as a word, so a part named "STM32F405" is not counted. For the lead
    to decide with the media kit.
- **B13 is built**: "I'd build this" (on), /rankings, Related robots
  (off until the dry run is read). Checks on the whole: lint, type
  check, format, unit (2136), db (265); browser tests of the three
  parts passed here, 8 of 8. Not built, by the owner's decisions: the
  spec sheet (folded into 1.1) and the classroom collection (track C).
- **2026-11-25: 1.1 starts (the owner's go).** The order: several
  robots in one repository, the standard, the card's back, the page and
  the guide; the generator's form after; the Action `v1.3.0` at the
  release of 14–15 December. Started on Wednesday 25 November, two
  working days after the calendar's 23 November: 15 working days are
  left to 15 December for 14 to 16.5 days of work, so the date holds
  only at the low end of the estimates. Said to the owner; I report at
  each step whether it still holds.
- **Several robots in one repository, step 1 of 4: the foundation**
  (nothing wired into the import yet, no page changed).
  - src/lib/robots/folder.ts (pure): a robot's folder as stored
    ("hardware/arm_b/", never outside the repository); a robot named by
    its repository and its folder; when a robot may be added (without a
    folder only if the repository has no robot; with one, when no robot
    has that folder, one above it or one below it; a robot that is the
    whole repository does not block a folder); the repository's files as
    one folder sees them (its folder, the root README, the root licence
    files, never another robot's folder).
  - src/lib/import/folder-licenses.ts (pure): **the owner's licence rule
    for a robot in a folder**: its folder's own licence file when there
    is one, else the root's; both and different (or the folder's not
    recognised): no licence is given and a person decides. The files
    chosen are then read by assignLicenses unchanged; licence files
    deeper in the folder are read as the folder sees them, so a folder
    named "hardware/" above the robot gives a library's licence no role.
    A robot at the repository's root is not touched by any of this.
  - Two tables of track A's own (the tracks' rule: never change another
    model): RobotFolder (one folder of one repository is one robot,
    enforced by the database) and ImportJobFolder; migration
    20261125150102_a_robot_folder, checked with `prisma migrate diff
    --from-config-datasource` on the test database: empty.
    src/lib/robots/folder-store.ts reads and writes them.
  - Tests: unit (tests/unit/robots/folder.test.ts, 11), db
    (tests/db/robot-folder.test.ts, 3).
  - Next steps of this item: (2) the import takes a folder: the start,
    the worker's reading scoped to it with this licence rule, the
    publish; (3) the 17 hand lists and the jobs that match by
    repository, each checked; (4) the page ("Made by … in <folder>", the
    file browser, "Also in this repository") and the tests through the
    real import.
- **2026-11-25, later: several robots in one repository, step 2 of 4:
  the import takes a folder** (the owner: keep 14–15 December; if time
  runs short, first the guide and spec page polish move after the
  release, then the card's back; the standard and several robots per
  repository never ship half-done: the date moves instead).
  - **A batch entry has a `path`** (one entry per robot, each with the
    repository's `url` and its own folder). Its candidate's address is
    the repository, "#", the folder, so each robot has its own line and
    nothing in the candidates table changes. `startImport` takes a
    folder too (no page field yet: creators state theirs with
    `source.path` once the standard has it).
  - **The worker reads only that folder**: its README (else the
    repository's), its robotheca.yaml, its parts list, printable parts,
    photos and docs, with the root README and the root licence files;
    never a neighbour's folder. The licence is read by the owner's rule
    (folder-licenses.ts); a folder and a root that differ leave the
    robot without a licence, so the batch holds it for a person.
  - **The publish keeps the folder** beside the robot (RobotFolder), and
    never gives a robot the address of another folder's robot of the
    same repository. The files kept with the robot, its programs and its
    README measure are its folder's (with the root README, the root
    licences, and what its own file names outside its folder).
  - **A second robot is refused** without a folder, in a folder that is
    taken, or in a folder inside or around another robot's; a robot that
    is the whole repository does not block a folder. The guard against
    two suggestions for one repository now compares folders. An edit or a
    re-read of a robot in a folder reads its folder again.
  - Tests: a test repository of my own (tests/fixtures/github/folder-org/
    two-arms: two arms and a hand under hardware/, a root README and
    licence); unit (tests/unit/import/folder-analyse.test.ts, 5); db,
    through the real import, worker and publish
    (tests/db/folder-import.test.ts, 3: the two arms published each from
    its folder with its own parts list, licence and files; the hand held
    because its folder's licence differs from the root's; the refusals;
    a re-read). Checks: lint, type check, format, unit (2176), db (272).
  - **Not yet, by design (steps 3 and 4)**: the 17 hand lists and the
    jobs that match by repository (the frozen licences and the named
    parts-list files are skipped for a robot in a folder until then;
    src/lib/scout/run.ts, track B's, still asks "is this repository on
    Robotheca" by repository alone); the guide of a robot in a folder
    (the page's guide reader looks for a README at the repository's
    root); the page; a way for the lead to give a folder to a robot that
    is the whole repository today (the reBot DM page).
  - **The date: still holds.** Steps 1 and 2 took one day; the item's
    estimate was 5 to 6. Steps 3 and 4 are the larger half.
- **2026-11-25, evening: several robots in one repository, step 3 of 4:
  the lists kept by hand and the jobs that match by repository** (the
  owner: "Go on with step 3").
  - **The rule**: a list kept by hand is matched with the robot's list
    key (`listKey`, src/lib/robots/folder.ts). A robot that is the whole
    repository: its repository's address, as always, so nothing changes
    for any robot live today. A robot in a folder: the repository, "#",
    the folder with no slash at its end
    (`https://github.com/a/b#hardware/arm_b`). So a robot in a folder
    never takes an entry written for its repository or for a neighbour,
    and takes one written for it. No list's entries changed.
  - **18 lists, each read and matched this way** (one more than counted:
    a creator's own commercial-use words): cost corrections (with "cost
    set by hand" in "Suggest a correction"), photos checked by eye, the
    pictures known as renders, Robotheca's renders, parts on request, the
    parts list's source, makers' kits, licence notes, the creator's
    commercial-use words (Otto), software kept elsewhere, "based on" (a
    part's page may name a folder too), corrected file counts for the
    score (at import and at each re-measure), moved addresses, the parts
    list named by hand and the files that are never one, the frozen
    licences (a robot in a folder never takes them: its licence is read
    by the folder rule).
  - **Three stay matched by repository, on purpose**: the team credit
    (the team is the repository's); the photo licence notes (each names a
    file's path); the Thingiverse pilot (ten places show its links by
    repository), so **a repository of the pilot's list cannot hold a
    robot in a folder**: the publish refuses it with a plain sentence.
  - **Where the folder is read**: the catalogue and the robot page's
    loaders, the parts index, the photo-to-video job, the batch report,
    the assistant's catalogue entry and its cost line at answer time, the
    admins' list of suggestions. The folder is now written inside the
    save itself, so the first score is measured with it.
  - **Guards**: the save refuses to write a robot in a folder from
    another folder's reading or from the whole repository's (a robot with
    no folder yet may get one; a seed says nothing and leaves it). The
    guide writer (src/lib/guides/write.ts) reads a robot in a folder's
    own repository as the import does: its folder's files and the
    owner's licence rule; a folder and a root that differ stop the guide
    ("a person decides first"). The generator's result page offers the
    badge only for the robot that is the whole repository.
  - **For the lead, other tracks' files matched by repository alone (not
    edited)**: `heldModel` (src/lib/model/held.ts) and `heldSimulation`
    (track B): a hold covers every robot of the repository, the safe
    side; src/lib/robots/rbt.ts (track C): a new robot in a folder of
    one of the first seven repositories (reBot's RS arm) sorts first
    among the robots numbered in the same run, and still gets a new
    number; src/lib/scout/run.ts (track B): a repository already on
    Robotheca is never proposed again, so a second robot of it comes by
    hand; the home page's picks (src/lib/robots/home-week.ts,
    src/app/home/[copy]/page.tsx, src/app/admin/home-photos/) keep one
    robot per repository in a map: with two robots of one repository,
    a pick by repository shows the last one read. That one needs a
    change by its owner (track C) before a second robot of a picked
    repository is published; none is today.
  - Tests: tests/unit/robots/list-key.test.ts (13: each list tried with
    one of its real entries, a robot in a folder takes none; an entry
    written for a folder is taken by that robot only; the Thingiverse
    refusal); tests/db/robot-folder.test.ts (5, with the save's guard);
    tests/db/folder-import.test.ts (5, with the list keys and the guide
    writer's licence, through the real import). Checks: lint, type
    check, format, unit (2189), db (276).
  - **Not checked here**: nothing was run on live data (no robot in a
    folder exists there yet, and every key of a live robot is unchanged
    by construction: the unit tests of each list still pass untouched).
  - **Step 4 next**: the robot page (the guide of a robot in a folder,
    "Made by … in <folder>", the file browser opening on the folder,
    "Also in this repository"), and a small tool for the lead to give a
    folder to a robot that is the whole repository today (reBot DM).
  - **The date: still holds.** Three of four steps in one day.
- **2026-11-26: several robots in one repository, step 4 of 4: the page,
  the guide and the lead's tool. The item is done** (the owner: "Go on
  with step 4"). Main merged first (docs only).
  - **The guide** of a robot in a folder is its folder's: its own README
    first (an English one beside it too), the repository's README when
    its folder has none; its documents are its folder's, then the ones
    its own file names outside it. `guideFiles(tree, folder)` now asks
    for the folder at every call, so the compiler found each reader: the
    page, the import's README measure, the score job, the describe job,
    the software links, the assistant's pieces, the "Guides in …" rows
    and two scripts (bom-reread, assistant-test-export).
  - **The page** (my component file,
    src/components/robots/in-repository.tsx; its import and four
    places in the shared page): ", folder hardware/arm_rs/" after the repository's
    link, in the credit line under the title and in "Made by", linked to
    the folder at the pinned commit; "Browse all files" opens on the
    folder; a row **"Also in this repository"** names the repository's
    other public robots, each with its page and its folder. A robot
    alone in its repository shows nothing new.
  - **The lead's tool**: `npm run robots:folder -- <slug> <folder>`
    (scripts/robot-folder.ts), read-only unless `--write`. It says
    whether the folder can be given (a plain path, files of the robot in
    it, free among the repository's robots, not a creator's page, not a
    Thingiverse pilot's repository), how many of the robot's files are in
    it, and **every line of src/ and seed/ that names the repository**:
    an entry of a hand-kept list meant for this robot must be rewritten
    as `<repository>#<folder>` in the same deploy, or it stops applying
    (step 3's rule). Then `npm run robots:reread -- <slug> --publish`
    makes its files, parts list, licence and guide its folder's. Tried
    here on a test database the day it was written (its refusals; the
    whole path is the test below).
  - **A seed can state its folder**: `"folder"` in its entry of
    seed/seed-options.json is read and saved with the robot
    (scripts/seed.ts, small edits). reBot DevArm is a seed robot:
    when the lead gives it its folder, its seed entry gets the same
    folder in the same deploy. With the 1.1 standard the seed file's own
    `source.path` will say it.
  - **For the lead, the reBot DM page, in order**: (1) `npm run
    robots:folder -- <its slug> <its folder>` on the live data, read
    only, with the owner's go; (2) rewrite the listed hand-list entries
    meant for it and add `"folder"` to its seed entry; (3) after a
    backup, the same command with `--write`, then the re-read with
    `--publish`; (4) the RS arm as a batch entry with its `path`. The
    home page's picks still need track C's change first if reBot is a
    pick (step 3's note).
  - Tests: unit, the guide of a robot in a folder and its main document
    (guide.test.ts, 3 more), the tool's plan (folder.test.ts, 4 more);
    db, **tests/db/folder-give.test.ts** (3, through the real import,
    worker and publish: a robot that is its whole repository is given
    its folder, read again, keeps its address and has only its folder's
    files and parts list; the repository's second robot then comes in;
    each names the other); browser,
    **tests/e2e/several-robots.spec.ts** (3, two robots of its own in
    one test repository per project: the folder links, the file browser,
    the row, no sideways scroll; SO-101 shows nothing new). It passes
    here on desktop and phone; its two seed values (SO-101's name and
    its files link) were checked against seed/so-101.robot.yaml and
    files.spec.ts. Checks: lint, type check, format, unit (2196), db
    (279).
  - **Looked at with a real import**: the two arms of the test
    repository imported into a local test database, the RS arm's page
    opened at 1280 and 390 px: "From github.com/folder-org/two-arms,
    folder hardware/arm_rs/", its own parts list (3 lines, read from
    hardware/arm_rs/BOM.md), the guide named as
    hardware/arm_rs/README.md, the row with Folder Arm DM, no sideways
    scroll.
  - **Not checked here**: the guide's text itself on the page (the
    browser reads it from GitHub, and the test repository does not exist
    there); the browser tests that need the real seed (guide.spec,
    files.spec) run on GitHub's full check only.
  - For the lead: `next dev` stopped twice more on its Next.js notice
    (16.4.3); each retry ran. A robot page's outside links carry
    "(opens in a new tab)" in their name: a browser test that looks for
    one by its exact name must include it (my first run missed it).
  - **The date: still holds.** The item took two days against 5 to 6
    estimated. Next: the 1.1 standard itself (spec/, the schemas, the
    checker, `source.path`), 2.5 to 3 days.
- **Related robots, changed to the owner's rule of 21 November** (still
  off, `RELATED_OPEN = false`): only LeRobot, ROS and ROS 2 and a shared
  servo or motor brand link two robots (controllers and other frameworks
  link nothing: the six controller entries are out); robots of the same
  kind come first, then the strongest link; a link through ROS or ROS 2
  alone counts only between robots of the same kind; ROS and ROS 2 are
  two frameworks. The dry run now also says how many robots would show
  the same five as another robot, with the largest groups named. Tests
  rewritten to the rule (unit 11, db 2); the browser test passes here.
  **For the lead**: `npm run robots:related-dry-run` again on the live
  data (read-only) before anything is switched on.
- The 1.1 spec's draft: both versions of the creator's-texts sentence
  stay; the owner chooses after the lawyer, leaning towards version 2
  (noted in its Part A).
- **For the lead, seen while running the browser tests**: `next dev`
  stopped once with its own notice that the installed Next.js (16.4.3)
  "is affected by a known security vulnerability" and recommends an
  upgrade; the second start ran normally. The upgrade changes
  package-lock.json, so it is yours. Nothing was upgraded here.
- Checks: lint, type check, format, unit (2171), db (269).
- **For the owner: the classroom licence question** (from B13,
  question 6). Should robots under a non-commercial licence be in the
  "For the classroom" collection (track C builds it)?
  (a) _Recommended:_ yes, with the licence and "Commercial use" line
  shown on each card exactly as on the robot's page, and one neutral line
  on the collection: "Some of these robots are under a non-commercial
  licence: read it before using one in a paid course." The collection
  says what the files state and makes no promise about what a school may
  do; the line's words go on the lawyer's list. Robots with no licence
  or an unclear one are out already (the collection takes "Ready to
  build" only).
  (b) No: only robots whose licences allow commercial use. Simpler, but
  it hides many teaching robots from the people they were made for.

### The next brief (B12, B14, B13, B15, the B10 plan): 2026-11-08, evening

- main merged (240ca28 and after). This session now has pgvector 0.8.7
  (docs/tracks/cloud-setup.sh, run once): the database tests run here,
  all 230 pass.
- **B12, part 1 done:** docs/VISION.md (the owner's sentence, its three
  parts, the three numbers each month with what each counts and why one
  is "not counted yet"), linked from CLAUDE.md's "Where things are".
  The numbers: src/lib/vision/numbers.ts and `npm run vision:numbers --
  YYYY-MM` (read only), with tests/db/vision-numbers.test.ts.
  **For the lead:** one line for docs/HANDOFF.md, which only the lead
  edits: "What Robotheca is for, and its three numbers each month:
  docs/VISION.md".
- **B12, part 2: the proposal is ready for the owner:**
  docs/proposals/B12-before-you-build.md, with four mock-ups (signed
  out and signed in, 390 px and desktop: the real component,
  src/components/before-you-build/card.tsx, on no page, filled with
  SO-101's facts from its seed file, in the site's own stylesheet). Each
  row's source and when it says "Unknown"; "parts still sold" as shop
  links that answered the weekly link check, never "in stock"; how
  "Suggest a correction" fits beside "Report outdated info"; the /privacy
  lines it needs (a proposal); effort 3–4 days. **Five questions for the
  owner** at its end, each with my recommendation.
- **B14 done, for the owner:** docs/SPONSORS.md (the rule: sponsors
  never change robots, order, labels, scores or any text; "Sponsored by …"
  and "Kit provided by …" in text; kits only under licences that allow
  selling; the halal filter; four steps before any yes) and
  docs/MEDIA_KIT.md (a draft: one paragraph matching /how-robotheca-earns,
  the /numbers figures as placeholders filled on the day with their date,
  the two mentions, the parts companies from the 2026-10-31 shops study
  with its date, the three offers without prices, the contact).
  `npm run media:numbers` (read only; src/lib/media/brands.ts, unit
  tested) counts each brand once per robot in the parts lists and prints
  matched lines to read: **for the lead, with the owner's go** (it reads
  the live database), before the kit goes out.
  **Proposals in the kit's last part:** a short "Sponsoring Robotheca"
  section on /press (public: the owner's OK), and GitHub Sponsors or Open
  Collective for small donations (money: the owner decides; the lead
  reads their current terms and fees first).
- **B13's proposal is ready for the owner:**
  docs/proposals/B13-build-interest-rankings-specs.md: "I'd build this"
  (separate from the heart, which /privacy says only its owner sees;
  anonymous counts), /rankings (Most wanted with an honest empty state,
  New this month linking to /whats-new, Most built after item 17),
  Related robots by shared framework and parts with the reason shown,
  the spec sheet in a fixed order (only what the creator states), the
  /privacy lines (a proposal), effort 3–4.5 days, and the "For the
  classroom" rules **for track C**. Six questions at its end.
- **B15's research and proposal are ready:** docs/proposals/B15-robocolosseum.md:
  what the repository records (the owner's message only: nothing read
  from the sources yet), what Robotheca already has for it (a catalogue
  type for tools, the Hugging Face reader, admin-checked links), (a) a
  catalogue entry (¼ day) and (b) "Tested in the real world" links on
  robot and AI model pages, links only, each added by a person (1 day).
  **For the lead:** the five pages to read first (robots.txt first, each
  on its own; arXiv by a person in a browser), and what to note. Three
  questions for the owner.
- **The B10 plan is ready:** docs/proposals/B10-assistant-plan.md: who
  uses it today (admins; "1" already means signed-in people only), the
  model and prices, what already protects the money (daily and
  per-minute limits, the monthly euro cap with "resting until", the
  ledger), the research's cost estimate with its caveats, questions per
  €7 / €10 / €20, a plan around $7 (a €6–7 cap, 10 a day, keep qwen3.6,
  an 80% alert to build, ½ day), what is missing. **For the lead:** the
  live ledger figures to read (with the owner's go). Five questions for
  the owner; nothing built.

### The owner's answers (2026-11-08, night) and B12's build

The owner: B12 yes (recommended answers, the /privacy lines sent before
they go live); B14 approved (the lead fills the brand counts; the /press
section once the kit has its real figures; donations later); B13 yes
except the classroom licence question (to send with a recommendation);
B15 yes once the lead has read the five pages; B10 yes (signed-in, €7,
10 a day, the current model, an 80% alert; it opens only once the lead
has checked the real cost per question). Order: B12, B10's alert and
opening, B13, B15.

- **B12 step 1 done: the "Before you build" card on every robot page**
  (src/components/before-you-build/), under the name and summary; the
  facts box keeps what the card does not show (the score, the parts
  count, the documentation licence, works with, sensors, specs). The
  cost row is the page's own (price, "approx.", "How we got this number",
  "Also sold as"); "Parts still sold" from the shop links (both columns)
  and the weekly link check; "Unknown" with why for each missing fact;
  the last line "Read from the repository at commit …, read on …" from a
  new table, RobotReading, written by every save (src/lib/ingest/save.ts).
  Migration 20261108221921_a_before_you_build (RobotReading and
  CorrectionSuggestion for step 2), checked with `prisma migrate diff
  --from-config-datasource` on the test database: empty.
  Looked at on two robots saved through the real save path into a
  preview test database (390 px and desktop: no sideways scroll, no
  accessibility error). Tests: unit (shop links and their words), db
  (the reading at each save), browser (tests/e2e/before-you-build.spec.ts,
  and four existing specs that read the cost or licences moved to the
  card). The browser tests cannot run in this session (their database's
  seed reads GitHub): GitHub's full check runs them.
- **B12 step 2 done: "Suggest a correction", built and switched off**
  (`SUGGESTIONS_OPEN = false` in src/lib/suggestions/fields.ts) until the
  owner approves the /privacy lines below. Signed-in visitors get a
  "Suggest a correction" link on the card's cost, tools, level and time
  rows; /robots/[slug]/suggest asks which detail, then the new value,
  "Where did you read it?" (required, 5 to 300 characters) and "Credit me
  by my name" (unticked). Ten a day per person. Admins see them on
  /admin/reports, "Suggested corrections" (the page's value, the
  suggested one, the source, who, credit yes/no): **Accept and change the
  page** rewrites the robot's robotheca.yaml and columns in one step and
  refreshes the page; **Decline** leaves it. Accept is offered only for
  robots Robotheca published (a creator's robot is theirs: the admin is
  told to tell them), and never for a cost set by hand in
  cost-corrections.ts. One click never touches licences, files, photo or
  guide. An accepted cost reads "As corrected on … from a source a reader
  gave, checked by Robotheca" (not "As stated by the creator"); every
  accepted correction adds a line to "Licence and credits": "Corrections:
  Total cost, by alice (8 Nov 2026)", or "by a Robotheca member". A later
  re-read keeps it (reread.ts takes the words from the robot's page).
  Download my data includes them; a deleted account deletes the waiting
  and declined ones and keeps the accepted ones as "a Robotheca member"
  (src/lib/auth.ts); after a year the worker deletes the waiting and
  declined ones and strips the accepted ones to their credit
  (scripts/worker.ts, forgetOldSuggestions). Accepted ones count in
  docs/VISION.md's "community corrections accepted" (vision:numbers).
  Checks: lint, type check, format, unit (2013 pass), db (240 pass,
  6 new), and the new browser test tests/e2e/suggestions.spec.ts run
  here against a stand-in LeKiwi in a preview test database (6 of 6, phone
  and desktop); playwright.config.ts sets SUGGESTIONS_PREVIEW=1 so GitHub's
  full check runs it on the real seed. Looked at at 390 px: the form, its
  errors, the admin card, Accept, the card and the credit afterwards (no
  sideways scroll, no accessibility error).
- **For the owner: the exact /privacy lines** (from the B12 proposal,
  unchanged). /privacy is not touched; on the owner's yes they go in and
  `SUGGESTIONS_OPEN` becomes true, in one commit:
  > **When you suggest a correction.** Signed in, you can suggest a new
  > value for a detail of a robot page (its cost, tools, level or time).
  > We store the detail, the value you suggest, the source you give, the
  > robot and your account. A person reads each one and accepts or
  > declines it. If it is accepted and you ticked "Credit me by my name",
  > the page shows your name on Robotheca beside the correction;
  > otherwise it says "a Robotheca member". Only the people who run
  > Robotheca see the suggestions themselves.
  >
  > How long: Suggested corrections: one year after you sent them, or
  > until you delete your account. A credit on a page stays until you
  > delete your account; it then reads "a Robotheca member".
  >
  > "Why we may use it" gains "suggested corrections" beside reports of
  > outdated information (legitimate interest in keeping robot pages
  > accurate). "Download my data" and "Delete my account" include them.
- For the lead: no new table or migration in step 2 (CorrectionSuggestion
  came with step 1). An earlier note of mine said deleteOldCorrections
  was never called: wrong, scripts/worker.ts calls it hourly; nothing to
  do. RobotReading rows stay when a robot is removed (no personal data).
- **The owner's yes to the /privacy lines (2026-11-08, night), exactly as
  written: in, and "Suggest a correction" switched on** in one commit
  (`SUGGESTIONS_OPEN = true`; /privacy#suggestions; the "How long" and
  "Why we may use it" lines; Download my data and Delete my account name
  them, the latter saying accepted ones keep their credit as "a Robotheca
  member", as the approved "How long" line does). /privacy keeps its date,
  9 November 2026. The browser tests no longer need SUGGESTIONS_PREVIEW;
  privacy.spec.ts checks the new section.
- **B12 is ready for the check** (d8ba7b8, a37587c and the /privacy
  commit). The browser tests were run here only against a preview test
  database (suggestions.spec.ts 6 of 6; privacy.spec.ts passes except the
  account deletion's last step, which looks up two seed robots that
  database does not have): GitHub's full check runs them on the real seed.
- **B10 done: the 80% alert, and the opening ready** (nothing opened).
  deploy/watch.sh, the server's 5-minute email check, now also counts
  this month's assistant spending the way the site does before every call
  (LlmSpend, scope "assistant", euros, since the 1st, UTC) against
  ASSISTANT_BUDGET_EUR: "The build assistant has used 80% of this month's
  €7 budget…" at 80%, "…has used all of this month's €7 budget and rests
  until the 1st of next month" at the cap; each sent once (the wording
  names the cap, not the amount), "all clear" on the new month. Tried in
  dry runs against a preview test database with stand-ins for docker and
  curl: nothing at €5.50 of €7, the 80% line at €5.60, the cap line at
  €7, nothing at €7 of €10; last month's, dollar and batch spending
  ignored; an unreadable or missing cap counts as €7. The code's defaults
  are now the owner's limits: ASSISTANT_BUDGET_EUR 7 (was 20) and
  ASSISTANT_DAILY_LIMIT 10 (was 20), so they hold even if .env says
  nothing; this also applies to the admins' test from the next deploy.
  .env.example, deploy/README.md and docs/AI_ASSISTANT.md say so.
- **For the lead: opening the assistant to signed-in users**, only after
  you have read the real cost per question (docs/proposals/B10-assistant-
  plan.md, last part; a read of the live database, with the owner's go)
  and, by the plan, the owner's own test:
  1. Deploy this branch's watch.sh with the next deploy (`scp
     deploy/watch.sh robotheca:/srv/robotheca/`), then on the server
     `sh watch.sh --dry-run`: the assistant's line should be absent
     (this month's spending is far under €7).
  2. In the server's .env: `ASSISTANT_ENABLED="1"`,
     `ASSISTANT_BUDGET_EUR=7`, `ASSISTANT_DAILY_LIMIT=10`; the model
     stays as it is (qwen3.6, Mistral Small 3.2 as the fallback). Restart
     web and web2.
  3. Check as a signed-in non-admin account that the assistant opens, and
     /admin/stats shows the €7 budget.
- Next: B13 (with the classroom licence question for the owner).

**This brief's five items are done as asked:** B12's vision (built) and
proposal, B14's rule and media kit, B13's and B15's proposals, the B10
plan. Waiting on the owner's answers (B12: 5, B13: 6, B15: 3, B10: 5;
B14's /press and donations proposals) and the lead's readings (B14's
media:numbers, B15's five pages, B10's ledger).

### 2026-11-08 (Sunday)

**Done today: item 1, the checker and the new name.**

- /robotheca-yaml/check: paste a file or choose it on your computer, press
  "Check the file". Each problem is shown in plain words with its line.
  Checked in the browser: nothing is sent or kept. A file named
  robot.yaml is checked the same way, with a note that the name is now
  robotheca.yaml. A Robocorp robot.yaml (software robots, same name) is
  recognised and explained. "Try the example" loads the guide's example.
- YAML mistakes in plain words: a tab, lines not lined up, a missing
  quote, a missing ":", a ": " inside a value, an unclosed list…
  (src/lib/robot-yaml/errors.ts), each with a unit test.
- The guide moved to /robotheca-yaml; /robot-yaml redirects there for
  good (308). Each robot's file is at /robots/<slug>/robotheca.yaml; the
  old address redirects. Sitemap updated, with the checker added.
- The import reads robotheca.yaml first, then robot.yaml
  (classify.ts). "Files we found" shows the file's real name.
- Texts on the site now say robotheca.yaml: the guide, the import pages,
  the download (now named robotheca.yaml), the robot page's file link.
- Tests: tests/unit/robot-yaml/check.test.ts (wording, names, Robocorp,
  redirects, import order); tests/e2e/robotheca-yaml.spec.ts (a good
  file, a broken file, a tab, a robot.yaml chosen, Robocorp's file, the
  redirects, the guide's link). Existing browser tests updated for the
  new words (import, listing, phone layout).

**Checks run here:** lint (0 errors), type check (passed), unit tests
(1,753 of 1,754 passed; the one failure is not mine, see "Blocked by").
I drove the checker in Chromium on a dev server, at 390 px and desktop:
everything worked, nothing scrolls sideways, and the redirects answered
308 with the right address.

**For the lead (shared files touched, a few lines each):**
- src/app/robots/[slug]/page.tsx: only text, 4 lines (the file link's
  address and label, "Links come from its robotheca.yaml", "Listed in
  robotheca.yaml"). No new section.
- src/components/import/files-found.tsx, card-form.tsx,
  src/app/import/* (texts and the download's file name),
  src/components/robots/order-board.tsx (also matches robotheca.yaml),
  works-with-ai.tsx, admin-edit-form.tsx, admin/suggestions: text only.
- The guide's GitHub Action example now has `with: path: robotheca.yaml`.
  The Action's README documents the `path` input, but I cannot read the
  published repository: **please confirm robotheca/validate-robot-yaml@v1
  has the `path` input** before the deploy.

**/privacy:** it said "robot.yaml" once (line 322). The owner said yes
on 2026-11-08 to changing the name only: done, nothing else changed on
the page.

**Blocked by (environment, not code):**
- The database tests and the browser tests cannot run in this session:
  the cloud setup installs pgvector 0.6.0 (Ubuntu's package), and the
  migration 20261023174621_assistant_pieces needs `halfvec` (pgvector 0.7
  or later). Only the PostgreSQL project's own apt source has a newer
  one, and track rules forbid reading other sites, so I left it. Fix: the
  environment's setup script installs postgresql-16-pgvector from
  apt.postgresql.org. My change touches no database code; the import
  database test that uses robot.yaml should be unaffected.
- tests/unit/robots/visibility.test.ts fails here only because the
  environment sets ROBOTHECA_TEST_MODE=1 for the whole session (it passes
  without it, and fails the same way on main).

**Ready for the check: 0b5ea40** (branch track/a-standard). What to look at: /robotheca-yaml/check (paste a
broken file, choose a robot.yaml), /robotheca-yaml, /robot-yaml and
/robots/so-101/robot.yaml (both redirect). The browser spec to watch:
tests/e2e/robotheca-yaml.spec.ts.

**Questions for the owner:** none today.

**Item 2, later the same day:** the spec 1.0 draft is written:
docs/robotheca-yaml-1.0-draft.md. Every 0.1 field kept, every 0.1 file
valid forever; a few optional fields added (most approved on
2026-10-07, never built); the changelog and the CC BY 4.0 notice. Its
end holds **four questions for the owner**, each with my
recommendation. Nothing in spec/ or the schema changes until the lead
says the owner approved it.

**GitHub access:** lost for about an hour in the afternoon ("repository
not found"); the owner fixed it, and every commit is pushed.

**Owner's answers on the draft (2026-11-08, through the session):** yes
to all four questions. Built in spec/, step by step:
- Step A (done): spec/robotheca-yaml-v1.0.md, spec/robotheca.schema.json
  and spec/examples/desk-arm-01.robotheca.yaml; 0.1's files kept where
  they are (one line at the top of robot-yaml-v0.1.md points to 1.0).
  The parser checks each file against the version it says; a 0.1 file
  using a 1.0 field is told to write format_version "1.0"; a cost range
  whose high end is below its low end is refused. Robotheca still writes
  its own files as 0.1. Tests: tests/unit/robot-yaml/version-1-0.test.ts.
- Step B (done, 97955f0): the import keeps a creator's 1.0 fields.
  Robotheca writes a robot's file as "0.1" unless it uses a 1.0 field,
  then as "1.0" (without this, a creator's 1.0 file would have failed at
  publish). The card keeps the file's cost range and note while the cost
  is left as it was. `status: end_of_life` adds the robot's "End of
  life" label (src/lib/import/publish.ts, src/lib/robot-yaml/labels.ts).
  **Proposals for the lead, in other tracks' files** (the data is
  already stored with each robot: Robot.files, Robot.aiModels and
  Robot.closedParts JSON, and the whole file in Robot.robotYaml):
  - Track B: `files.mujoco` names the creator's MuJoCo scene; the scene
    finder (src/lib/simulate/plan.ts, mjcfScene) could take it first.
  - Track C: the cost box (src/lib/robots/cost.ts) could show the file's
    range ("$50–60") and its note, as it already does for ranges read in
    READMEs.
  - The robot page: "(software)" after a closed part of kind software
    (it reaches the page through the score's facts, names only), and the
    weights licence beside an AI model.
- **A mistake, fixed:** commit 97955f0 emptied this status file (a
  Python edit failed after opening the file for writing, and I did not
  read `git diff --stat` before committing). Restored in the next
  commit. Lesson for the lead's lessons.md: never edit a file with a
  script that opens it for writing before the new text is ready; edit
  text with the Edit tool, and read `git diff --stat` before each commit.
- Step C (done): /robotheca-yaml/spec shows spec/robotheca-yaml-v1.0.md
  itself (the page and the standard cannot differ), with links to the
  guide, the checker and both schemas, now served as files at
  /robotheca-yaml/robotheca.schema.json and /robotheca-yaml/robot.schema.json
  (the 1.0 schema's $id names that address). The guide is on 1.0: every
  new field marked "New in 1.0", its example uses every 1.0 field, a link
  to the spec. The checker says which version a valid file follows.
  Sitemap: the spec page added. Checked by eye at 390 px and desktop:
  nothing scrolls sideways, no accessibility errors (axe).
- Step D (done, **proposed only, nothing published**): the GitHub
  Action's files in tools/validate-robot-yaml/ check both versions (the
  1.0 schema copied next to 0.1's, a test keeps both copies exact), and
  without a `path` look for robotheca.yaml, then robot.yaml. Files that
  passed v1 still pass. Tried as GitHub runs it: a robotheca.yaml, a
  robot.yaml, and no file (a clear error).
  **For the owner, when you are ready (a public step):** publish these
  files to robotheca/validate-robot-yaml as version 1.1 and move its
  `v1` tag (creators who use `@v1` get it, and nothing that passed
  breaks); renaming that repository to validate-robotheca-yaml is a
  separate choice (GitHub redirects the old name). The guide's example
  keeps `path: robotheca.yaml`, which works with v1 today and with 1.1.
- spec 1.0 is complete on this branch (steps A to D).

**Item 3, the generator: its core is done** (src/lib/robot-yaml/propose.ts,
tests/unit/robot-yaml/propose.test.ts). From the import's analysis of a
repository it proposes a 1.0 file: the name from the repository's name,
GitHub's description as the summary when it fits, the licences from the
licence files only, the repository, and the files Robotheca found. What
the repository does not say (type, level, a summary GitHub lacks, a
licence without a licence file) is left empty with a comment saying what
to write, so the checker points at exactly those lines. No AI, nothing
guessed. A repository with its own valid file gets it back. Tested on
the real analysis of the fixture repositories.

**Question for the owner: how visitors reach the generator.** The
analysis runs only in the worker's sandbox (docs/SECURITY.md §1.3), and
the job queue keeps no result, so the page needs one of:
- (a) *Recommended:* a "Make my robotheca.yaml" box on /robotheca-yaml.
  A signed-in visitor pastes a repository; the worker reads it as the
  import does (no AI, nothing published) and the page shows the file to
  copy, with each line to fill in. Needs one small table of track A's
  (one migration, which the lead checks: this session cannot run the
  database tests). Sign-in, because each reading uses Robotheca's GitHub
  allowance, shared with imports. About 1.5 days.
- (b) The same box without sign-in, limited per address and per day.
  Easier for creators, but anyone could use up the GitHub allowance.
- (c) No new page: the import's card offers "Download robotheca.yaml"
  before publishing. Smallest, but its card is filled in by the AI
  when that is allowed, so the file would hold AI guesses.

**Item 3, the cost in the checker: the half that needs no repository is
done.** A valid file's own cost shows as robot pages write it ("€320–€380"),
with its note, never converted (statedCostOf, src/lib/robot-yaml/check.ts).
The parts list's total needs the parts file from the repository, which
the browser does not have: it comes with the generator's reading (the
owner's answer above), as the same worker job. The Sim-ready line waits
for track B's Sim-ready.

**Ready for the check: spec 1.0, the generator's core and the checker's
cost (this branch's latest commit).** What to look at: /robotheca-yaml/spec,
/robotheca-yaml (the guide on 1.0), /robotheca-yaml/check ("Try the
example": valid 1.0, with its cost; a 0.1 file with `files.mujoco`: told
to write "1.0"), the two schema files under /robotheca-yaml/. Browser
specs: tests/e2e/robotheca-yaml.spec.ts, phone-layout.spec.ts.

### Owner's answers (2026-11-08, through the session)

- The generator: (a), a box on /robotheca-yaml for signed-in visitors;
  the lead checks the new table.
- The GitHub Action: published with the 1.0 deploy, after the lead's
  full check (steps below).
- Item 4: start. Visits per week: counts only, no personal data, no new
  cookies; a /privacy change is proposed here, never made.

### The generator, built (option a)

- The box "Make my robotheca.yaml" on /robotheca-yaml (src/app/robotheca-yaml/make/).
  A signed-in person pastes a public repository; the worker reads it in
  its sandbox exactly as the import does (no AI, nothing published); the
  page /robotheca-yaml/make/<id> waits, then shows the file, the lines to
  fill in, "Copy the file", and the checker. Only its author sees it
  (404 for anyone else). Limit: 10 per person per hour
  (ROBOTHECA_YAML_PROPOSALS_PER_HOUR).
- **For the lead, the new table** RobothecaYamlProposal (end of
  prisma/schema.prisma, CRLF kept; migration
  20261108140050_a_robotheca_yaml_proposals, written by `prisma migrate
  diff` from the schema before and after). `prisma validate` passes. I
  could not run `migrate diff --from-config-datasource` on a test
  database (this session's pgvector stops the migrations); please run
  it in the full check. It has no relation to User (track A adds its
  own models only), so:
  - **rows are removed by code** (please look): a request older than 7
    days is deleted by the worker before each new request
    (removeOldProposals), and all of a person's requests are deleted with
    their account (one line in src/lib/auth.ts beforeDelete). They are in
    "Download my data" while kept (src/lib/account/data.ts).
- The worker: job kind "robotheca.propose" (src/lib/jobs/queue.ts, a case
  in src/worker/loop.ts, a lost or failed job marks its request failed).
  The web side never loads worker code (proposals.ts for the web,
  proposal-job.ts for the worker).
- Tests: tests/db/robotheca-yaml-proposals.test.ts (8 tests; I ran them
  here against a scratch test database holding only the two tables they
  use: all pass, with the real sandboxed child reading the fixtures), and
  two browser tests in tests/e2e/robotheca-yaml.spec.ts (signed out:
  asked to sign in; signed in: the file proposed, and 404 for another
  person). Screens checked at 390 px and desktop: nothing scrolls
  sideways, no accessibility errors.

**Proposed /privacy text (for the owner's OK; the page is not changed).**
The generator keeps who asked for which public repository, 7 days. In
"What we collect", after "Your imports":

> **Your robotheca.yaml requests:** the public repositories you ask
> Robotheca to make a robotheca.yaml for, and the file it proposed. Only
> you can see them.

In "How long we keep it", a new line:

> Your robotheca.yaml requests: 7 days, or until you delete your
> account.

And "Why we may use it" already covers it if "robotheca.yaml requests"
is added to the first line (to provide the service you ask for).

### The GitHub Action: steps for the lead, with the 1.0 deploy

After the full check has passed and the 1.0 deploy is live (the page
/robotheca-yaml/spec answers):
1. In the public repository robotheca/validate-robot-yaml, replace its
   files with this branch's tools/validate-robot-yaml/ (action.yml,
   validate.mjs, README.md, LICENSE, robot.schema.json, and the new
   robotheca.schema.json). Check the two schemas hold the same JSON as
   spec/'s, as tests/unit/robot-yaml/action.test.ts does (the tools/
   copies are formatted by Prettier and spec/ is not, so their bytes
   differ).
2. Commit with the message "Version 1.1: robotheca.yaml 1.0 and both file
   names", tag it `v1.1.0`, and move the `v1` tag to that commit (`git
   tag -f v1 && git push -f origin v1`, the usual way for Actions'
   major tags): creators who use `@v1` get it, and every file that
   passed v1 still passes.
3. Make a GitHub release for v1.1.0 with the README's "Status" lines.
4. Try it once in a scratch public repository with a robotheca.yaml, a
   robot.yaml and a broken file (three runs), before telling anyone.
5. Renaming the repository to validate-robotheca-yaml is a separate
   choice of the owner's (GitHub redirects the old name); not part of
   this deploy.

### Item 4, what creators get: badge and visits built

- **The badge offered** (it already showed on the robot page): on the
  manage page ("Add the badge to your README", with "Copy the
  Markdown"), and on the generator's result when the repository is
  already a listed robot. Text only, no logo (/robots/<slug>/badge.svg).
- **Visits per week on the manage page**, for the robot's creator only:
  the last 8 weeks, from the nightly count. VisitDay keeps only the 30
  most viewed pages a day, so most robots would have shown nothing (or a
  false 0). The nightly count (scripts/visits.ts, src/lib/admin/visits.ts)
  now also keeps each robot page's views per day in a new table,
  RobotViewDay (in track A's one migration, with the generator's table).
  Numbers only: no address, no visitor, no cookie, no script; bots and
  "do not track" visitors left out, as before. A row marks each counted
  day, so a day never counted is never shown as 0, and a week partly
  counted says so ("3 of 7 days counted"). Before the first count: "No
  figures yet".
- Tests: tests/unit/creators/visits.test.ts, tests/db/creator-visits.test.ts
  (run here on the scratch test database: pass), the visits unit test's
  expected totals gain `robotPages`. The two manage-page sections were
  rendered and read; the full page (a signed-in GitHub creator) waits
  for GitHub's full check.
- **For the lead:** the server's nightly visits service runs
  scripts/visits.ts from the app: the new rows need the migration
  deployed first (in the same deploy, nothing else to change on the
  server; deploy/compose.yaml unchanged).

**/privacy and the visits: a proposal for the owner (the page is not
changed).** The page already says the nightly count records "which
pages" were viewed and keeps "only the day's totals"; per-robot daily
views are such totals, so no rule changes. Showing a robot's own
counts to its creator is a new use, so I propose one sentence at the end
of the "Once a day, our server counts…" paragraph:

> A robot's creator sees how many times its page was viewed each week,
> on the robot's manage page: numbers only.

**Item 4, the weekly look at a repository's newest commit:** not built.
It is a job on the worker's schedule, which is track B's (the brief:
"Not yours: the worker's schedule"). Proposal for the lead: a weekly job
per GitHub robot that reads the newest commit; when the files changed,
it queues the import's re-read as "Edit" does today (the creator's card
kept), and a licence change waits for a person (as for software). I can
write the job's code in src/lib/robot-yaml/ if the lead adds the
schedule line, or track B adds both.

### 2026-11-08, evening: the lead's check, /privacy, the forum link

- main merged in (8d73b3c): track B's SimCommand and track A's two
  models both kept at the end of the schema; track A's migration still
  matches the difference from main's schema exactly.
- The owner's decision on /robot-yaml: deeper addresses redirect too
  (/robot-yaml/<anything> → /robotheca-yaml/<anything>, 308), with unit
  and browser tests (3e2a1a3).
- /privacy: the owner approved both additions as proposed; added word
  for word: "Your robotheca.yaml requests" (what we collect, why, kept 7
  days or until the account is deleted) and the creator's weekly views
  (numbers only), at the end of the visits paragraph. The page's lists
  under "Download my data" and "Delete my account" do not name the
  requests (they are in both, in code); adding them there would be a
  further change for the owner to approve, if wanted.
- The lead's full check: `npm run format:check` failed on
  tools/validate-robot-yaml/robotheca.schema.json (copied from spec/,
  which Prettier skips). Formatted with Prettier; the JSON is unchanged
  (the Action's test compares the JSON); `npm run format:check` now
  passes here. Lesson for the lead's lessons.md: run `npm run
  format:check` before saying "Ready for the check", not only lint and
  the type check.

**Ready for the check: spec 1.0 and the generator, with item 4's badge
and visits and the /privacy additions: 8b10006.**
What to look at: /robotheca-yaml (the "Make my robotheca.yaml" box,
signed out and signed in), /robotheca-yaml/make/<id>, /robotheca-yaml/spec,
/robotheca-yaml/check, /robot-yaml and /robot-yaml/check (both
redirect), a robot's manage page as its creator (visits and badge),
/privacy. Database: the migration 20261108140050_a_robotheca_yaml_proposals
(please run `prisma migrate diff --from-config-datasource --to-schema
prisma/schema.prisma` on a test database: this session cannot), and
tests/db/robotheca-yaml-proposals.test.ts, tests/db/creator-visits.test.ts.
Browser specs: tests/e2e/robotheca-yaml.spec.ts, phone-layout.spec.ts.

### Item 5, adoption drafts: done (nothing sent)

docs/adoption/: README.md (the 20, why each, how they were made, the
message, what was left out and why) and one draft per project: the
proposed robotheca.yaml 1.0, the pull request's title and message, its
sources, notes, and the lead's checks before sending. Facts from the
repository only (seed files, docs/batches/ reports and batch files),
matched by repository. 18 files are valid as they stand; MABEL
(robotmabel/open_mabel) and YUBI lack the level, which our records do
not hold (take it from the live page). Three messages carry one
question only the creators can answer (Asimov 1's software licence file,
Project Quiver's single licence, YUBI's software in another
repository); no message holds a number or says what the law says.
tests/unit/robot-yaml/adoption.test.ts keeps the files valid as the
spec changes. **For the owner:** read the drafts and say yes or no to
each (file and message); the lead sends the approved ones, at most 5 a
day, once 1.0 and the generator are live, after the checks in each
draft.

**The owner's word on the drafts (2026-11-08):** approved in principle,
with sending rules now in docs/adoption/README.md: nothing before 1.0
and the generator are live; at most 5 a day; each checked against the
live page; companies and institutions (YUBI, the JPL rover, JetRacer,
reBot DevArm, Asimov 1) get an issue first, and a pull request only
after their yes (each of their drafts holds the issue's text); the 15
others get the pull request as drafted; Seeed and Menlo Research wait
until they have answered what is already open with them; the SO-101
draft is shown to the owner before the first send. A unit test keeps
each draft in line with these rules.

**Item 3's last part, the Sim-ready line: done**, shown only while the
Sim-ready label shows (simReadyShown, SIM_READY_LABEL: off on every live
page until the owner's go, 2026-11-08).
- The checker reads only the file in the browser and sends nothing, so
  it cannot run MuJoCo: for a valid file it says which model Sim-ready
  will check once the robot is on Robotheca (files.mujoco first, else
  files.urdf), or that it needs one named (src/lib/robot-yaml/sim-ready-line.ts).
  The page is made again every 5 minutes on the server, so the switch
  takes effect without a new build.
- The generator's result, for a robot already listed: its actual
  Sim-ready result, read as its page reads it (track B's simReady(),
  used, not changed).
- Checked in the browser: no line with the switch off; the line with it
  on (SIM_READY_LABEL=on); nothing scrolls sideways at 390 px. The
  generator's sentence needs a signed-in visitor and a listed robot:
  GitHub's full check.

**My brief's items are all done, except two that wait on others:**
the item 4 weekly update (the worker's schedule: track B or the lead;
proposal above) and sending the adoption drafts (the lead, after the
deploy, on the owner's rules).

- Next: the lead's word (the full check of this branch's newest
  commits: the adoption rules, the Sim-ready line), and whatever the
  owner or the lead gives track A next.
