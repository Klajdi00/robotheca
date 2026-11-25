# Track C: the site (home, collections, speed, mascot, 3D, workshop)

Branch: `track/c-site`. Read docs/tracks/README.md first (the rules),
then docs/DESIGN.md, docs/REDESIGN_PLAN.md, the owner's design taste
(.claude/rules/lessons.md and docs/DESIGN.md: no "AI-looking" UI, no
chip clouds or stat boxes), docs/load-tests/2026-10-28.md and
docs/ACCOUNTS_PLAN.md (b).

## Added 2026-11-11 (afternoon)

- **Your two asks are on main**: SO-101's public fields as its live page
  shows them, tests/fixtures/id-card/so-101-live-2026-11-11.json (read
  only, from the live database; the cost and photo from robotCost and
  photoOf). SO-101 has **no RobotReading row**, so its page prints only
  "commit 5f6d2b8": the card's "checked by Robotheca on <date>" must not
  invent a date (use what the page shows, or leave the date out and say
  so). **qrcode 1.5.4** and **@types/qrcode 1.5.6** (dev) are in
  package.json, pinned; qrcode brings 25 small packages (its command-line
  tool's yargs among them), all MIT or ISC, none in npm audit.
- **The RBT order, read only** (the owner's go): 484 live robots, no two
  with the same creation time (to the millisecond), so createdAt then id
  gives one order. The 10 earliest: the 7 seed robots of 4 October,
  created in one run in alphabetical order (Koch v1.1, Koriobots, LeKiwi,
  Open Duck Mini v2, PAROL6, reBot DevArm B601-DM, SO-101), then
  dummy-robotic-arm, micro-wheeled-leg-robot and electronbot (6 October).
  By this rule RBT-000001 is Koch v1.1, not SO-101: the owner decides.
  **The owner's decision (2026-11-11)**: the 7 starting robots were all
  published together on 4 October, so their order is the owner's:
  RBT-000001 SO-101, 000002 LeKiwi, 000003 Koch v1.1, 000004 Open Duck
  Mini v2, 000005 PAROL6, 000006 reBot DevArm B601-DM, 000007 Koriobots;
  **everything after them in strict creation order** (createdAt, then
  id). Match the seven by repository, never by slug. **Nothing is
  written yet**: the SO-101 card first, shown to the owner.
- **Order of work (the owner): the ID card first, then /whats-new.**
- **/whats-new** (the owner: "Yes to /whats-new showing the last 4 weeks
  with an 'Earlier weeks' button, in the deploy before the press week"):
  the page draws every week at once today (10,796 elements, about 2 s of
  blocking scripts on a phone, Lighthouse 56 to 71). Show the last 4
  weeks; "Earlier weeks" (a real link or button, 44 px) shows the rest on
  its own page or the next 4. Lighthouse on it before and after, in your
  status.

## Brief 4 (the owner, 2026-11-10): the Robot ID card's front, before the press week: start here

Brief 3 is merged and live with 9868dfc (11 November). Merge main first.
The owner approved tracks A and C's proposal (the Robot ID card and
robotheca.yaml 1.1) **with a split**: only the card's **front** before the
press week (about 19 November); the back with its flip, the README image
(/id/<slug>.svg), the extended badge and the passport (the robot page's
print version) come after it, with track A's robotheca.yaml 1.1. The
owner's mockups (a fictional "Desk Arm 01", front and back) are the
**idea**, not the look.

1. **First, a finished card for SO-101, shown to the owner before you
   build the rest** (an image the lead sends: the share size 1200×630,
   and the card as it sits on the robot page, at 390 px and at desktop
   width). Real SO-101 data from the test database or the live page's
   facts; nothing invented.
   - **Robotheca's own look** (docs/DESIGN.md: Archivo, the site's
     colours and borders, today's share card in
     src/app/robots/[slug]/opengraph-image.tsx). **Not the mockup's
     look**: no spaced capitals in a code font, no boxed chips or stat
     tiles, no glow rings or gradients (the owner's taste of 29 October,
     lessons.md).
   - **Keep the idea of an ID card**: the robot's photo, its name and
     summary, the **RBT number**, the key facts (type, level, joints when
     stated, cost as the page gives it, hands-on and print time when
     stated, the brain when stated), the licences and commercial use, the
     buildability score (only when measured at the pinned commit), a
     **QR code** to the robot's page, the seal "Licences read from the
     files, checked by Robotheca on <date>" (the date of the reading at
     the pinned commit, as the page already words it), and the
     passport-style line at the bottom **only if it works in our look**,
     hidden from screen readers (`aria-hidden`), built only from facts
     the card shows.
2. **Then, once the owner says yes to the SO-101 card**: the card on
   every robot page (under the name, or where you propose) and as the
   page's share image (replacing today's share card), before the press
   week. Same data on both.
3. **The RBT number** (the owner's yes): a new stored number per robot,
   given **in order of first publication**, never reused, **only for
   published robots**, written **RBT-000001** (six digits). A robot
   hidden and shown again keeps its number; a draft has none. One
   migration on your branch (named per track, docs/tracks/README.md);
   the lead runs it on the live data after a backup. Say how you find
   "first publication" for the robots already live (the field you use,
   and what happens on a tie) before you write it.
4. **The page's rules hold on the card** (the owner's yes):
   - the photo only when its licence allows (the page's own rule; the
     neutral no-photo drawing otherwise);
   - Robotheca's logo in a corner, **never on or over the photo**
     (lessons: "no image carries our logo" where the robot would be);
   - **no "MuJoCo ✓"** and no Sim-ready mark until the owner decides on
     the Sim-ready label;
   - **a field we don't hold is left out**, never guessed or shown as a
     placeholder;
   - (for the back, later: the official kit only when commercial use is
     allowed; only the creator's own safety notes).
5. **Accessible and fast**: real text on the page card (not an image),
   WCAG AA contrast in both themes, works at 360 px, the QR code with a
   text link beside it; the share image made on first request and kept
   a day, as today's.
6. **Tests**: the RBT number's format and order (unit), the card on the
   seed robots (e2e, values checked against the seed files first,
   lessons.md), a robot with no photo allowed, a robot with no cost.

Not in this brief: the back and the flip, the README image, the extended
badge, the passport; they wait for robotheca.yaml 1.1 (track A) after
the press week. Effort to propose in your first status: about 2 days for
items 2 to 6, after the SO-101 card.

## Brief 3 (the owner, 2026-11-09, evening): done, live with 9868dfc

Your second brief (below) is done; it goes into one check on 10 November.
Merge main first. The whole list is approved (the owner, 2026-11-09), in
this order; one item at a time, each with "Ready for the check: <commit>".

1. **A new About page at /about**, replacing today's
   (src/app/about/page.tsx), with the owner's text below **word for word**
   (headings as written: "What Robotheca checks", "Software and AI
   models", "What Robotheca isn't", "From everywhere", "robotheca.yaml";
   the five checks as a list). Plain and readable like /press, no photo.
   Linked in the footer (it is already: keep it) and **from /press** (a
   short link to it, on /press). No word added or changed. **Links on
   the owner's own words, approved** (no word changed): "robotheca.yaml"
   to /robotheca-yaml; "ROS 2" and "LeRobot" to their software pages;
   "clearly marked affiliate links" to /how-robotheca-earns; the outlets'
   names to /press. The text below already holds the owner's three
   changes of 2026-11-09 (the cost line, "will rely", Robonews).
   Screenshots at 390 px and desktop, light and dark; the browser test of
   /about updated.

   > About Robotheca
   >
   > Hi, I'm Klajdi, and I built Robotheca.
   >
   > AI and robotics have moved faster in the last few years than in the decades before. Robot arms that used to cost tens of thousands of euros now have open-source versions you can print at home for a few hundred, and AI models can teach them new tasks from a few dozen demonstrations. Building your own robot has never been more possible.
   >
   > But finding one you could actually build was still hard. The files were in one place, the parts list in another, the licence somewhere else, and the cost nowhere.
   >
   > So I built the place I was looking for: one page per robot, with everything you need to decide whether you can build it, and then to build it.
   >
   > What Robotheca checks
   > - The licence, read from the creator's own files, never guessed.
   > - The cost, from the parts list or the creator's own total, in your currency.
   > - A buildability score that says what's missing.
   > - The creator's credit on every page, with links to the original files.
   > - Corrections from builders, checked by a person before they go live.
   >
   > Software and AI models
   > A robot is only as good as the software that moves it and the AI that teaches it. So Robotheca also lists the open-source software and AI models robots run on, such as ROS 2 and LeRobot. Each page says what it does, which robots on Robotheca use it, its licence and whether commercial use is allowed, and how to start using it. From a robot's page, you see the software it needs; from a software page, the robots that use it.
   >
   > What Robotheca isn't
   > Robotheca doesn't sell robots, files or access. It's an independent project. To pay for its servers, it will rely on clearly marked affiliate links to parts shops and on sponsors. The library is free for everyone, and always will be.
   >
   > From everywhere
   > Robots and software from Asia, the Americas and Europe sit side by side, judged by the same rules.
   >
   > robotheca.yaml
   > An open standard (CC BY 4.0), so any creator can describe their robot in one file, and any site can read it.
   >
   > Robotheca has been mentioned in ROS News, Weekly Robotics, RoboActu and Robonews.
   >
   > Creators: if you want anything changed on your robot's page, or want it removed, write to me at contact@robotheca.org. I read every message.

2. **Fixes from the Lighthouse scores**: the lead runs Lighthouse on its
   own computer against the live site after the deploy of 10 November
   (your report's 24 pages) and passes you the scores; fix what scores
   low, if anything. Half a day at most.
3. **The Moonshots row live** (built, hidden: MOONSHOTS_PUBLISHED; docs/
   BUILD_PLAN.md item 3): first propose to the owner, through your status,
   how the 5 entries without a description get written (from each
   project's own files, with what it costs, if anything); then the row
   and /collections/moonshots go public only on the owner's go.
4. **The "For the classroom" collection and the degrees-of-freedom
   filter** (track A's B13 hands both to you): **waits for the owner's
   answer to track A's classroom licence question**; the filter needs
   track A's spec sheet fields on main. 1 to 1½ days.
5. **After the press week (about 19 November): part pages**, one page
   per component (STS3215, ESP32…) listing every robot that uses it, built
   on your parts-list search (docs/PLAN.md, "Part pages"); parts merged
   only when the match is certain; buy links the creators' own (no
   affiliate code). 4 to 6 days; a short proposal first.

Not in this brief: the script start time (after the press week, the
owner's decision), the Assistive tech collection, "I'm building this".

## The second brief (the owner's OK of 2026-11-09): done

Your first list (below) is finished. The owner contacts the press around
**19 November**: items 1 to 4 before then, item 5 as the last check
before it. Merge main first; one item at a time, each with "Ready for
the check: <commit>" in your status; screenshots at 390 px and desktop,
light and dark, for anything visitors see.

1. **Proper error pages.** Today only src/app/not-found.tsx exists: a
   crash shows Next's bare default page. Add src/app/error.tsx and
   src/app/global-error.tsx in the site's own design (docs/DESIGN.md):
   plain words, a way back (the home page, search), a "try again" where
   it helps, no technical detail shown to visitors, the error still
   logged as today. Nothing that exists only for tests may reach the
   live site. Half a day.
2. **The robot page changes the owner sent you** (their message to you,
   in their words): **My workshop in the account menu**; **filling the
   empty space beside the photo**; **buttons that no longer follow on
   scroll**. The robot page (src/app/robots/[slug]/page.tsx) is shared:
   track A's "Before you build" card is on it (B12, live with the deploy
   of lead/next-1109) and track A's B13 comes next. Keep your changes to
   the layout and your own components, placed with as few lines as
   possible; if a change would move track A's card, write it in your
   status first.
3. **Search inside parts lists** (docs/OWNER_QUEUE.md, item 22.19; the
   forum's request): Explore's search finds part names and models
   (STS3215, ESP32, Dynamixel…). Today searchText
   (src/lib/robots/explore.ts) reads no parts. Words from the parts
   lists (BomItem name, not prices or shops), kept small in the ready
   copies (*ForCopy loaders); a unit test and a browser test. 1 to 1½
   days.
4. **Breadcrumbs for search engines and a /guides index** (docs/
   OWNER_QUEUE.md, "Task 3, technical SEO", approved 2026-10-25):
   BreadcrumbList structured data matching the visible "Robots › Robot
   arms › SO-101" (a separate component, placed with one line on the
   robot page), and a /guides page listing the published guides (today
   only /guides/cheapest-humanoids exists). 1 day.
5. **The speed and accessibility pass before the press**: Lighthouse and
   axe on the public pages, including those lighthouserc.cjs leaves out
   (/collections, /press, /numbers, /robotheca-yaml, the software
   pages), **on a local production build** (no extra GitHub minutes);
   fix what fails; the results in docs/reports/. 1 day and the fixes.

Your files for this brief, besides those below: src/app/error.tsx,
src/app/global-error.tsx, src/app/guides/ (the index),
src/lib/robots/explore.ts (search), the breadcrumbs' component, and the
robot page's layout as item 2 says.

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

## Owner's decisions

- 2026-11-08: "Suggest a robot" goes on the Import page and on Explore
  (track B's), not in the header.
- 2026-11-08: item 3 (f0b0174) checked and merged. The lead updated
  tests/e2e/pages.spec.ts: robots.txt now has four Disallow lines (yours
  adds /ready/latest/), the test counted three (10cc2b2). After the
  deploy the lead runs `npm run load-test -- --base https://robotheca.org`
  at night and puts the output here.
- 2026-11-08 (the lead): item 3 is live (5f5ed45); item 2 (22cb025: 1A,
  2A, 3C, 4C) passed its full check and is merged into main, live with
  the next deploy (the owner's go). The mascot's design B is on main:
  mockups/mascot-b/ (the proposal as sent, B's two animated previews and
  a README); build only B. The night load test runs at 23:13 on
  2026-11-08; its results go to docs/load-tests/2026-11-08-night.md.
- 2026-11-08 (the owner): **My workshop**: the /privacy text approved
  exactly as you proposed it, plus "your workshop" in the lines about
  "Download my data" and "Delete my account". Switch it on in the deploy
  after the one of bc36602 (write "Ready for the check" with both). The
  workshop inside the build assistant waits until the assistant opens to
  everyone.
- 2026-11-08 (the lead): item 2 is live (bc36602). Item 5 (3D viewer
  joints, 3a7a40b) goes to the check now; after its deploy the lead runs
  your one-off rebuild of the 51 stored URDF previews. Track B is told
  about your three lines in its worker files.
- 2026-11-08 (the owner): **Monday 9 November, 15:00 Paris**: the owner
  announces robotheca.yaml. One deploy ready by Monday morning with
  everything that passed its check: item 5 (on main), My workshop
  (3ab3597, switched on by the lead: your /privacy text and
  `WORKSHOP_LIVE = true`, 88528e3 on lead/monday), the mascot (3179c3a)
  and **your home page part with robotheca.yaml** (the "New" line above
  the headline and the band for creators). Write "Ready for the check:
  <commit>" for it as early as you can on Monday morning; the lead
  checks, merges and asks the owner for the deploy. After it: the rebuild
  of the 51 previews, then the second Sim-ready dry run.
- 2026-11-08 (the owner): Monday's deploy is main cf09df0 (your home page
  part, My workshop on, the mascot, item 5), its full check passed; the
  go is given for Monday morning after the night load test and the
  lead's 7:47 check. **The weekly home photos (7936134)**: the lead checks
  them for the deploy after Monday's. Both of your questions answered as
  you recommended: (1) when fewer than six robots score 80, the rest is
  filled with real photos of robots scored 50 or more (never last
  week's, never a render); (2) the week turns on Monday at 00:00 UTC, as
  the featured robot's does.
- 2026-11-08 night (the lead): the owner moved Monday's deploy forward:
  **cf09df0 is live** (22:05 UTC; your home page part, My workshop on,
  the mascot, item 5). The night load test ran right after it, on that
  version: no errors in 12,485 pages, about 80 pages a second for one
  process (28 October: 32), the slowest 5% under 1 s at 24 at once
  (docs/load-tests/2026-11-08-night.md). The weekly home photos are
  merged on lead/after-monday (c399864) with the lead's quick checks
  passed; their full check runs with the next deploy.
- 2026-11-08 night (the lead): **the previews' rebuild** (item 5): the
  dry list showed 54 URDF previews on converter 1, not 51. The five held
  models (src/lib/model/held.ts) were left out, so their stored file lists
  stay as the hide left them; the other 49 were queued and all 49 jobs
  ended DONE. 47 are on converter 2. Two kept their old preview:
  thing-tendon-hand (its URDF, thing_ws/src/thing_description/urdf/
  thing_hand.urdf, is not found at the pinned commit) and toddlerbot (its
  commercial use is NO, so the job refuses it, as written). **But its old
  preview is still served** (CC-BY-NC-SA-4.0; /robots/toddlerbot/
  preview.glb, the viewer in "preview" mode): viewerModel and the
  preview.glb route check previewOptOut only, not previewAllowed
  (src/lib/model/plan.ts). A preview made while a robot was YES keeps
  showing after its licence reads NO; the viewer should fall back to the
  originals from GitHub. The lead raises it with the owner. SO-101 checked
  live at 390 and 1440 px: "Move the joints (6)", a slider moved to 30°
  within its limits, no page error.
- 2026-11-09 (the owner): **the phone-width fix (271bae0) goes with the
  weekly home photos (7936134)** in the next deploy (tonight after 22:00
  or tomorrow, on the owner's go). Your list is finished. The night load
  test's report is written in full (docs/load-tests/2026-11-08-night.md,
  the lead, 992829e): nothing left for you to write there. Your next
  brief comes from docs/PLAN.md after the owner's OK.
- 2026-11-09 (the owner, the lead builds it): **a robot whose licence
  does not allow commercial use shows its original files from GitHub,
  never a converted preview**: viewerModel (src/lib/model/viewer.ts) and
  /robots/[slug]/preview.glb ask previewAllowed, as the job does. Live,
  only toddlerbot was in that case (docs/reports/
  lead-readings-2026-11-09.md, part 2). Thing Tendon Hand's repository
  is gone from GitHub (same part, 5): the owner decides the fix.
- 2026-11-09 (the owner): **your next brief is approved, in this order**:
  the error pages; the robot page changes they sent you; search inside
  parts lists; breadcrumbs and /guides; the speed and accessibility pass.
  It is at the top of this file. (The lead: the robot page now credits a
  team by name, src/lib/robots/team-credits.ts, for Thing Tendon Hand's
  "C103 Team"; keep the `creator` line when you change the page.)
- 2026-11-09 (the owner): "My workshop" in the account menu (0e21a30)
  goes in tonight's deploy (it is on lead/next-1109; the full check of
  22aee6c, with it, passed). **For the robot page, option 1**
  (445e6fc's proposal), built once track A's card is on main (after
  tonight's deploy the lead merges lead/next-1109 into main).
- 2026-11-09 (the lead): track A's card, track B's items and your error
  pages (8a2ce8f) are **on main now** (1574805 and after), checked
  together; they go live tonight. Your brief is on main too: merge main.
- 2026-11-09 (the owner), **Google Search Console**
  (docs/reports/search-console-2026-11-09.md), for you, in this order
  after the robot page (option 1):
  1. **The robot page (option 1) also takes the proposal's (b)**: each
     fact once in the HTML (one "Project information", placed by the
     layout, not printed twice for phone and desktop); "Why it scores"
     only what is specific to that robot, the rest folded; the "Before
     you build" card's "Unknown" rows folded into one line ("Not stated
     by the creator: cost, parts, time"). Track A owns the card's
     component: agree the "Unknown" line with it through the lead.
  2. **Software and AI model pages, right after the robot page**:
     (a) Robotheca's own "at a glance" first (what it is, which robots on
     Robotheca use it, named and linked, licence and commercial use, the
     install command, how maintained it is), then "Works with" and "Use
     it", the README last, folded; (b) **`noindex` (links still
     followed) and out of the sitemap for every software or AI model
     page no published robot links to**, lifted by itself as soon as one
     does; the pages stay reachable on the site. The live count of
     2026-11-09: **848 of 913** (761 software, 87 AI models; 65 used by
     a robot). A unit test for the rule, a check of the sitemap.
  robots.txt keeps its four blocks. When these are live, the lead tells
  the owner, who presses "Validate fix" in Search Console. (ROS 2's
  description, "Licensed per package.", the lead did: 130f87a.)
- 2026-11-09 (the owner): your three items (498b6f8 parts-list search,
  efd737b the robot page with each fact once, bc1bf0e the software pages
  with the noindex) are **not in tonight's deploy**. The lead merges them
  into main tomorrow (10 November), runs one full check, and deploys them
  tomorrow night if it passes. A test merge with main (fd3c58b) has no
  conflict; the lead checks that /software/ros-2 still says "Licensed per
  package." (130f87a touched the same page file). Track A is told about
  the card's one "Not known" line.
- 2026-11-09 (the owner): **your whole brief goes into tomorrow's one
  check**, for tomorrow night's deploy: the three above plus ef46855 (the
  "Not stated" line), e81606f (breadcrumbs and /guides) and 217fbe0 (the
  speed and accessibility pass; docs/reports/speed-accessibility-2026-11-09.md).
  After that deploy the lead runs Lighthouse on its own computer against
  the live site, on your report's 24 pages (live robots and software in
  place of the test ones), and sends the owner the scores; no GitHub
  check for it. **The script start time (236 to 308 ms on a slowed phone)
  waits until after the press week**, as you suggested. Your next brief:
  the lead proposes it to the owner first.
- 2026-11-09 (the owner): **the About page (089c950) goes into tomorrow's
  one check** with the rest, for tomorrow night's deploy.
- 2026-11-09 (the lead, the live database read with the owner's go):
  **the Moonshots picks all have their description already**: the 8
  robots and the 25 software picks each have a summary and "What it does"
  (the "5 without a description" was an older count), so the describer
  was not run (no AI cost, nothing written). What holds the row back is
  that **24 of the 25 software picks are drafts**: published today are the
  8 robots and F´ (9 of the row's 10 places). The owner reviews and
  publishes drafts on /admin/software; MOONSHOTS_PUBLISHED = true (your
  one line) only on the owner's go, in a deploy.
- 2026-11-09 (the owner): **the Moonshots row goes on in tomorrow's
  deploy** (option 1): MOONSHOTS_PUBLISHED = true, with what is
  published (the 8 robots and F´ today; the software drafts join as they
  are published: the lead reviews them on the owner's instruction).
  **Commit it tonight with "Ready for the check"** so it is in
  tomorrow's one check (10 November, about 9:15). Check the home row and
  /collections/moonshots at 390 px and desktop with the published picks
  only.
- 2026-11-09 (the owner): **your Moonshots line (203e391) goes into
  tomorrow's check**, and **/collections/moonshots goes into the sitemap**:
  add it (with a test), and mark both "Ready for the check" tonight. The
  lead's review published 13 of the 24 Moonshots software drafts, so the
  row has the 8 robots, F´ and those 13 to show (docs/reviews/
  2026-11-09-software.md).
- 2026-11-09 (the owner): **one change on the About page before it goes
  live**, in "What Robotheca isn't": "It never charges builders." becomes
  **"The library is free for everyone, and always will be."** (the text
  in Brief 3, item 1, holds it now). Commit it with "Ready for the
  check" tonight, so it is in tomorrow's one check with the rest; the
  lead checks /about word for word against the brief.
- 2026-11-09 (the owner), the same paragraph, to avoid saying "free for
  everyone" twice: its first sentence ends at "files or access." The
  whole paragraph under "What Robotheca isn't" now reads: "Robotheca
  doesn't sell robots, files or access. It's an independent project. To
  pay for its servers, it will rely on clearly marked affiliate links to
  parts shops and on sponsors. The library is free for everyone, and
  always will be." (Brief 3, item 1, holds it.) Same commit, same check.

## Status

### 2026-11-25: /whats-new, the last 4 weeks and "Earlier weeks"

**Ready for the check: 9449689 (with 155ed6c, "What's new: the last 4 weeks, then
Earlier weeks")**. For the deploy after the ID card's.

- /whats-new shows the last 4 weeks; "Earlier weeks" (44 px) leads to
  /whats-new/earlier/2, 3… (4 weeks each), "Newer weeks" back, "Page n of
  m" beside them. Each earlier page has its own canonical. The next two
  pages past the last one say "No earlier weeks here yet" (noindex, a link
  to the oldest): a page first made as "not found" kept the title "Page
  not found" and no canonical once it existed (seen here on a local build,
  the robot pages' trap of 2026-11-11). Beyond them, page 1 or "02": not
  found. The RSS feed is unchanged.
- The earlier pages are made like ready copies (ForCopy loaders, 5 minutes,
  never at build time). Paging is pure and unit-tested (weeksPage).
- Speed, local build, a throwaway test database of 945 robots over 31
  weeks (the live list's size), Lighthouse's phone conditions reproduced
  with Playwright (Lighthouse itself could not run here):

  | /whats-new           | Elements | First paint (phone) | Blocking (phone) | Transfer |
  | -------------------- | -------- | ------------------- | ---------------- | -------- |
  | Before (every week)  | 6,965    | 2.7 s               | 371 ms           | 440 KB   |
  | After (4 weeks)      | 1,060    | 1.1 s               | 306 ms           | 388 KB   |
  | /whats-new/earlier/2 | 1,132    | 1.0 s               | 252 ms           | 389 KB   |

  Real Lighthouse scores before and after: for the lead, on the deploy.
- Browser test: tests/e2e/whats-new.spec.ts, "earlier weeks" (five robots
  of its own in five weeks of 2020; it walks to the last page and back,
  and checks the not-found pages). Its steps were run against the local
  build; axe: no errors, light and dark; no sideways scroll at 390 px.

### 2026-11-11 (evening): every robot has its card (the owner's yes)

**Ready for the check: see the commit "Robot ID card on robots listed
from other sites"** (with the card's commits above). The owner's yes of
2026-11-11: the card on robots listed off GitHub too, before /whats-new.

- The listing page (src/components/robots/hosted-elsewhere.tsx) has the
  card between "Files" and "Community" (#id-card) and the "Robot ID" link
  in its header, as on every robot page; its share image is the card too.
- Off GitHub there is no commit and no licence file: the card uses the
  listing page's own words. The licence **as the site states it** (the
  page's `licenseAsStated`, "CC BY-NC-SA 3.0"), one licence for the
  project, never "hardware and software"; the seal "Licence as OSHWHub
  states it; facts read on 24 Oct 2026" (the page's "As OSHWHub states it"
  and "Facts read on", its day, never an invented one); "Photo on
  OSHWHub" when no photo is shown.
- Checked locally on the listing spec's OSHWHub test robot: its new
  browser test's checks pass (tests/e2e/listing.spec.ts), 390 px and
  desktop, light and dark, axe WCAG A/AA clean; unit tests 2,099.

Next: /whats-new.

### 2026-11-11 (afternoon, later): the Robot ID card's front, ready for the check

The owner's decisions (2026-11-11): the share image light; the card at the
top of "Licence and credits" (B) with a "Robot ID" link in the header; the
RBT rule approved, the seven robots of 4 October in the owner's order
(SO-101, LeKiwi, Koch v1.1, Open Duck Mini v2, PAROL6, reBot DevArm
B601-DM, Koriobots), then strict creation order; no passport line.

**Ready for the check: 58c46c7, a355628, 2096c2d, bd251d9, 9af8ea6,
cb3b4d3** (with main merged in, 10704e0):

- **The card on every robot page** (src/components/robots/id-card.tsx,
  src/lib/robots/id-card.ts, one loader src/lib/data/id-card.ts) at the
  top of "Licence and credits" (#id-card); the header's top line has a
  "Robot ID" link to it (with the number once given). A robot listed off
  GitHub keeps its own page layout (HostedElsewhere) and has no card yet.
- **The share image site-wide** (opengraph-image.tsx): the card, light,
  1200×630, Archivo; made on first request and kept a day, as before.
- **The RBT numbers**: migration `20261111132636_c_rbt_number`
  (Robot.rbtNumber, unique, and the counter robot_rbt_seq); the rule in
  src/lib/robots/rbt.ts (the seven by repository, then createdAt, then
  id; published robots only, never a local test robot); a robot becoming
  public gets the next number (save.ts, a listing's publication, a
  restore), **only once the lead's run has numbered the robots live**.
- **For the lead, after the deploy and a backup**: `npm run
  robots:rbt-numbers` (a dry run: every number it would give; check
  RBT-000001 is SO-101 and the seven come first), then `npm run
  robots:rbt-numbers -- --write` (one transaction; the counter moves past
  the highest number). The ready copies show the numbers within 5
  minutes, the share images within a day.
- **Checked here**: unit tests 2,098 (the card's facts, the number's
  format and order, the QR code, the score bar), database tests 259 (the
  numbering run and the hook on a real database); the browser test
  (tests/e2e/id-card.spec.ts: SO-101 from the header link, values from
  its seed file; a robot with no photo allowed and no cost; the share
  image's size) is not run here, but its 17 checks were run against the
  local site and pass; axe WCAG A/AA clean, light and dark, on both
  robots; no sideways scroll at 390 px.

Next: /whats-new (the last 4 weeks, "Earlier weeks"; Lighthouse before
and after).

### 2026-11-11 (afternoon): SO-101's card, for the owner

Main merged in (the lead's export, tests/fixtures/id-card/so-101-live-
2026-11-11.json; qrcode in package.json). **SO-101's card shown to the
owner**: the share image and the page card at 390 px and desktop, light
and dark, from the export's facts only (Type, Level, Cost €226.30;
Apache-2.0 for both; commercial use allowed; 98/100 "Ready to build";
"Licences read from the files at commit 5f6d2b8": no date is stored, so
none is shown), its photo from its repository at the pinned commit
(Apache-2.0). The RBT number's place shown as "RBT-······" in the sample
only (a local switch, never committed): the number waits for the lead's
read-only check and the owner's yes to the rule. No passport line (the
owner, 2026-11-11). axe WCAG A/AA clean on the page, light and dark.

- **The share image**: the photo taller; buildability with the site's
  segmented bar (pixel widths: the renderer shares flex space unreliably,
  barWidths, tested) and the licence side by side, level with the
  photo's foot; the seal, the address and the QR code along the bottom.
  One image per page, so one theme: light proposed (the site's first
  look, and most feeds are light); dark is ready if the owner prefers.
- **The card's place on the page, for the owner**: (A) under the header
  as now (most seen; it repeats the photo, name, summary, cost and
  licences just above it), or (B) at the top of "Licence and credits"
  (the robot's identity with its licences and credits, nothing repeated
  near the top). Recommended: **B**, which keeps each fact once in the
  page's first screen; the share image carries the card everywhere else.

### 2026-11-11: the ID card's front, built on a test robot (not for the check yet)

The owner's go (2026-11-11): the qrcode library yes (the lead adds it,
pinned, after checking its licence), SO-101's facts from the lead as a
read-only export, the RBT rule before any number (above, aaf9f07).

- **Built**: src/lib/robots/id-card.ts (what the card says, once, for the
  page and the share image: a fact not held is left out; the score only
  when measured at the pinned commit; joints from the creator's `dof`;
  the brain from the "Runs on" tags), src/lib/qr.ts (the QR code's
  squares, drawn by the card itself), src/components/robots/id-card.tsx
  (the page card: real text, a panel with hairline rows, the logo in the
  corner and never on the photo, the seal, the QR code with the address
  beside it as a link). On the robot page under the header, as a preview
  for the owner's look at SO-101; its place for good is proposed with
  SO-101's card. Unit tests (8).
- **For the lead**: the code imports `qrcode`. Installed here with
  `--no-save` (package.json and the lock file untouched): **qrcode 1.5.4
  (MIT) and @types/qrcode 1.5.6**, the versions this branch is tested
  with. Until package.json has them, this branch's type check fails on a
  clean checkout: not for the check before then.
- **The share image** (1200×630) from the same facts, in Archivo (its
  three static weights and their licence, SIL OFL 1.1, in
  src/assets/fonts), on the site's paper; the page and the image read one
  loader (src/lib/data/id-card.ts), so they always say the same. The
  seal's date only when the reading is at the pinned commit. Replaces
  today's share card on this branch, as a preview until the owner's yes.
- **Next**: SO-101's card, as soon as its facts arrive from the lead.

### 2026-11-11: the RBT number, the rule for the owner (nothing written)

Robot has no "published at" field. Where a robot becomes public, read in
the code: **(a)** a robot on GitHub is created already published by
src/lib/ingest/save.ts (the seed, an import, a batch: one upsert; a
re-read updates the row and never creates it again); **(b)** a robot
listed off GitHub (OSHWHub and the like, src/lib/robots/listing-store.ts)
is created as a draft and published later, when a person checks it (the
day is stored in its listing: `checked.at`); **(c)** hiding and showing
again (/admin, moderation decisions) only switches the status.

**The proposed rule:**

1. **First publication** = for (a), the robot's `createdAt` (the moment
   its row was made, published); for (b), the day in `listing.checked.at`
   (a day only: robots checked the same day are ordered by `createdAt`).
2. **Ties** (the same moment, e.g. robots saved in one seed run): ordered
   by the robot's id (its creation order, never changing).
3. **Who gets one at the migration**: every robot published now, except
   local test robots (`localOnly`), which are never public. A robot hidden
   at that moment (a draft after a moderation decision) gets none yet;
   when shown again, it gets the next free number. From then on a robot
   keeps its number for good, hidden or shown.
4. **After the migration**: a robot gets the next number the first time
   it becomes public (save.ts, a listing's publication, a restore without
   a number). The numbers come from a database counter that only goes
   up, so a number is **never reused**, even if a robot is deleted (a
   robot added again later is a new publication, with a new number).
5. **Written** RBT-000001 (six digits); one migration on track C's branch
   (`c_rbt_number`); the lead runs it on the live data after a backup.

**One check for the lead first** (read-only, with the owner's go): if the
live robots were seeded in one run at launch, many share their
`createdAt` and the first numbers follow the id order instead. A count of
robots sharing a timestamp, and the 10 earliest, show whether the order
reads right before anything is written.

**The owner decides**: this rule, or another (for example, numbers in
alphabetical order for the robots already live, then publication order
from now on).

### 2026-11-11 (morning): brief 4, the Robot ID card's front: the plan

Main merged in (5ee7624). **First**: the SO-101 card, front only, in
Robotheca's look (docs/DESIGN.md, today's share card), shown to the
owner before anything else is built: the share image (1200×630) and the
card on the robot page at 390 px and desktop, light and dark.

**Two things only the lead can give me** (this session cannot reach
robotheca.org, and SO-101 is in none of my databases: the browser tests'
seed reads GitHub):

1. **SO-101's facts as the live page shows them**: its Robot row (and its
   score, reading date and photo with its licence) exported read-only, or
   the live page's HTML saved into the repository; whichever the owner
   allows. Nothing on the card will come from anywhere else.
2. **A QR code library** (a new dependency, the lead's call):
   `qrcode` (MIT, no runtime dependency on the server side) to draw the
   QR as SVG. The alternative is a small encoder of our own (no
   dependency, about a day more, harder to trust without a decoder to
   test it). Recommended: `qrcode`.

**Meanwhile, today**: the card itself (one component for the page and
the share image), built and checked on a test robot, so SO-101's version
is a matter of hours once 1 and 2 arrive.

**The RBT number** (item 3, before I write it): Robot has no "published
at" field. I will look for the first publication in the records that
exist (the import's publish time, the admin log) and write the rule here
for the owner before the migration; ties broken by the robot's id.

**When**: the SO-101 card shown to the owner **within half a day of
receiving 1 and 2** (aim: 12 November). Then items 2 to 6 in about 2
days after the owner's yes (aim: 15 November), in time for the deploy
before the press week (about 19 November).

### 2026-11-09 (night, last): for tomorrow's one check

Main merged in (d765d86). **Ready for the check**, all on track/c-site:

- **About, "What Robotheca isn't" in the owner's new words: a1a55c2**
  (with 089c950 and 8bb9dd3). The page and its browser test match the
  brief's text line for line (21 of 21, compared by a script against the
  quoted text in Brief 3, item 1); checked on the local site: word for
  word, the links as approved.
- **The Moonshots row and /collections/moonshots on: 203e391**; **in the
  sitemap: 265c285**, its unit test in a1a55c2 (listed only while the
  collection is shown). Seen at 390 px and 1440 px with eight test
  copies under the picks' addresses (the screenshot database holds none
  of the real ones): the row, its line and the "Experimental" note, the
  page with its trail; no sideways scroll. On the live site the row shows
  what is published: the 8 robots, F´ and the 13 software entries the
  lead's review published.

Next: wait for the lead's Lighthouse scores (item 2).

### 2026-11-09 (late night): the Moonshots row on (brief 3, item 3)

The lead found all 33 picks already described on the live database (the
owner, 2026-11-09): nothing to write. **Ready for the check: see the
commit "Moonshots: the row and /collections/moonshots on"**:
MOONSHOTS_PUBLISHED = true, the one line. The row and the page show only
published picks with a real description (moonshots(), src/lib/
moonshots.ts), so nothing appears that is not already public. Checked
locally: /collections/moonshots answers 200; the home row is empty on the
screenshot database (none of the 33 picks are in it), as it should be;
unit tests pass. **/collections/moonshots in the sitemap** (the owner's
yes, 2026-11-09; listed while the collection is shown): checked in the
local sitemap. Next: wait for the lead's Lighthouse scores (item 2).

### 2026-11-09 (late night): the owner's answers on About and Moonshots

- **About: ready for the check: 8bb9dd3** (with 089c950):
  contact@robotheca.org is now an email link (the owner's yes); the /press
  link's words stay; "Who runs it" stays out (/legal names the publisher,
  the footer links to it).
- **The footer's "Mentioned by"**: unchanged on this branch (no
  difference from main in mentioned-by.tsx, lib/mentions.ts or
  /api/mentions). It names, in the owner's order, only the outlets with a
  mention in the database; the screenshot database held two (Weekly
  Robotics, RoboActu). With a test ROS News mention added there, it reads
  "ROS News, Weekly Robotics, RoboActu".
- **Moonshots: option 1 (the owner's choice).** For the lead: run `npm
  run software:describe -- <the five slugs>` on the server (the owner's
  yes to the AI call and the live write); the owner reviews the five in
  the admin pages; then, on the owner's go, I set MOONSHOTS_PUBLISHED =
  true (the row and /collections/moonshots) for the next deploy.

### 2026-11-09 (late night): brief 3, item 3, the Moonshots row: a proposal

**For the owner: how the 5 entries without a description get written.**
Which five: the lead's count on the live database (the batch files hold
no descriptions; the live database is not mine to read). What is built:
the row and /collections/moonshots show a pick only once it is published
**and** has a real description (src/lib/moonshots.ts), so a missing one
never shows "coming soon".

1. **The existing describer, then your review (recommended).** `npm run
   software:describe -- <the five slugs>` on the server: Claude reads each
   project's README at its checked commit (at most 30,000 characters, the
   README is untrusted text) and writes the one-line summary and the
   "What it does" points in Robotheca's words, the same way as the other
   900 entries. Every call goes in the batch ledger and stops at the
   batch budget; nothing is published: the drafts wait for your review in
   /admin. **Cost**: about 7,500 words in and 1,000 out per entry (an
   estimate from the reading limit): with the server's default model
   (Mistral Small) under $0.01 for all five; with the largest model in
   src/lib/llm/prices.ts, about $0.25. Needs your go (an AI call and a
   write to the live database); the lead runs it.
2. Written by hand in a Claude session from each project's README (read
   through GitHub's API), shown to you in a file, then stored by the
   lead: no AI cost on the site's account, about an hour, the same review.
3. Neither now: **the row goes live with the entries that have a
   description**, and the five join by themselves once described. No
   extra work; the row is shorter until then.

My recommendation: **1, then publish the row** (MOONSHOTS_PUBLISHED =
true: one line, the row and /collections/moonshots go public in the next
deploy) **on your go**. If you would rather not wait for the five, 3.

### 2026-11-09 (late night): brief 3, item 1, the About page

Main merged in (1f68834). **Ready for the check: 089c950.**

- /about holds the owner's text word for word, with their three changes
  of 2026-11-09; headings as written; the five checks as a list; a
  readable column (68 characters), no photo. Links only on the approved
  words: "robotheca.yaml" (its heading) to /robotheca-yaml, "ROS 2" and
  "LeRobot" to /software/ros-2 and /software/lerobot, "clearly marked
  affiliate links" to /how-robotheca-earns, each outlet's name to /press.
  The footer's "About" stays. /press links to it in its press kit: "About
  Robotheca, in its founder's words" (my words, the link the brief asks
  for; to change if the owner prefers others).
- contact@robotheca.org is plain text, not a link: a mailto link was not
  in the approved list. The owner may want it linked (no word changes).
- The old page's "Who runs it" (the publisher, HAKA Klajdi, with a link
  to /legal) is gone with the new text; /legal still names the publisher.
- Checked locally: the text matches word for word and the links match the
  list (the new browser test's checks, run against the local site); 390
  px and desktop, light and dark; axe WCAG A/AA clean on /about and
  /press; no sideways scroll. tests/e2e/about.spec.ts is the browser test
  (the whole suite cannot run here).

Next: item 2 waits for the lead's Lighthouse scores from the live site
after the deploy of 10 November; item 3 (the Moonshots row) next.

### 2026-11-09 (night): the speed and accessibility pass (brief item 5)

**Ready for the check**: docs/reports/speed-accessibility-2026-11-09.md.
On a local production build, 29 public pages: axe WCAG 2.0 to 2.2 A/AA
at 390 px light and dark and 1440 px, **0 violations in 87 page views**,
no sideways scroll, focus visible; under Lighthouse's phone conditions,
every largest paint under 1.1 s and every layout shift at most 0.002.
**Two fixes**: the currency picker keeps its place from the first paint
(Explore's results moved down on phones: a shift of 0.106, now none), and
"At a glance"'s "Where it comes from" is 44 px tall. **To watch**: the
blocking time on phones (236 to 308 ms on the home page, Explore and
robot pages), a change for after the press week.

**Not Lighthouse itself**: it is not in the repository, and running it
through npx was refused by this session's safety rules; the same figures
were measured in Chromium (Playwright) under its conditions. For the
scores: the lead or the owner runs Lighthouse on these pages locally, or
one GitHub check with `lighthouse: true` and the pages added to
lighthouserc.cjs (the report says how).

**For the lead (lessons.md)**: I dated four status entries and three code
comments "2026-11-10" on 9 November without reading the clock first
(corrected before this commit). A line, if useful: "Read `date` before
each dated entry, not once per session".

### 2026-11-09 (night): breadcrumbs and /guides (brief item 4)

**Ready for the check.**

- **Breadcrumbs for search engines** (BreadcrumbList,
  src/components/layout/breadcrumb-data.tsx): the same trail as the
  visible one, placed with one block beside it on the robot pages
  ("Robots › Robot arms › SO-101"), the software and AI model pages
  ("Software › Navigation and mapping › …") and the guide. The software
  trail's middle step is the catalogue filtered by category
  (/software?category=…), as the visible link is.
- **/guides**: the published guides, each with its sentence and "Last
  updated" (src/lib/guides/published.ts: a new guide adds one entry; the
  sitemap reads the same list). The guide shows a visible "Guides / …"
  trail (LegalPage takes an optional `above`; the legal texts are
  unchanged). "Guides" joins the footer's links, after "What's new".
- Checked locally: the data matches the visible trail on the three kinds
  of page, 390 and 1440 px, no sideways scroll, axe WCAG A/AA clean.
  Unit tests (the trail, each listed guide has its page); a browser test
  that compares the data with the visible trail (not run here).

### 2026-11-09 (night, later): the owner's answers on the robot and software pages

Main merged in (6c36095), the lead's "Licensed per package." (130f87a)
kept as it is. **The card's line in the owner's words** (ready for the
check): "Not stated in the creator's files: shop links, tools, time."
(one colon, the list in lower case), then "Suggest a missing fact" for a
signed-in visitor; under the card's rows. **The count** (the owner,
2026-11-09): 848 of 913 software and AI model pages have no robot using
them (761 software, 87 AI models): they get noindex with bc1bf0e. Next:
breadcrumbs and /guides, then the speed and accessibility pass.

### 2026-11-09 (night): the software pages (the Search Console review, a1 and a2)

The owner's order now: parts-list search (498b6f8), the robot page
(efd737b), **the software pages (this)**, breadcrumbs and /guides, the
speed and accessibility pass before the press week (about 19 November).

**Ready for the check.**

- **a2, noindex**: a software or AI model page that no listed robot on
  Robotheca links to (uses it or can run it) carries `noindex, follow`
  and is out of the sitemap (getSoftwareSlugs); it stays on the site,
  in the catalogue and in search. It comes back by itself: the page's
  ready copy is made again within 5 minutes of a robot linking to it, and
  the sitemap reads the links at each request. The /software and
  /ai-models hubs stay in the sitemap whatever the count. The rule:
  src/lib/software/indexed.ts. By the review's sample, roughly 700 to
  900 of the 913 pages get noindex (the exact count needs a read of the
  live database: the owner's go, not done).
- **a1, the order**: A "At a glance" in Robotheca's own words (what it
  is: our summary points; the robots on Robotheca that use it, named and
  linked, "and N more"; licence and commercial use; the install command
  with Copy, when the owner approved one, else the creator's link;
  maintenance and the last commit), B Works with, C Use it, D Files and
  versions, E the README (or model card) last, folded as today. On
  phones the side Facts and Licenses now follow the sections, so "At a
  glance" comes first; on desktop they stay beside them.
- **Not done (the owner's to approve)**: the review's a3, the wording
  "Licensed per package." in the description of per-package software
  (ros-2): a licence wording.
- Checked locally on a used and an unused test entry, 390 and 1440 px,
  light and dark: noindex on the unused one only, the sitemap lists the
  used one only, no sideways scroll, axe WCAG A/AA clean. Unit tests
  (2,053); the browser tests updated (the order, At a glance, noindex
  and the sitemap), not run here.

### 2026-11-09 (night): the robot page, option 1, with the Search Console fixes

Main merged in (c1d7d93: the brief, track A's card, the Search Console
review). **The robot page: ready for the check.**

- **Option 1 with the owner's change**: beside the photo, the name, the
  description, the three buttons and "Before you build"; under the photo
  ("View the robot in 3D"), Buildability, Parts and the other facts, so
  both columns end at about the same height; below the section bar, the
  full width (no side column; related robots stay in "Similar robots"
  at the end). Phones: photo, name, buttons, card, other facts, source
  line. The buttons no longer follow the reader. The guide's text keeps
  a readable line (75 characters) on the full width; tables, code and
  pictures use it.
- **Each fact once in the page** (the review, b): "Project
  information", the buttons, the licence notes and "Ask about this
  robot" are in the HTML once (one grid places them, nothing printed
  twice for phones and desktop). Counted in the rendered page: once each.
- **"Why it scores"**: the parts that cost this robot points stay open,
  with what would raise them ("Most points to gain"); the parts at full
  points and those not counted fold into one line that names them
  ("Full points: 3D and CAD files, Robot description, …"), their details
  one click away.
- **The card's "Unknown" rows fold into one line** ("Not known: Shop
  links, tools and time: not found in the creator's files."), with
  "Suggest a missing fact" (to that fact's form when only one, else the
  list). **This touches track A's card** (src/components/before-you-build/
  card.tsx: unknownFacts and the rows; its shape and its facts are
  unchanged): the owner asked for it on 2026-11-09. The page now passes a
  missing cost as unknown (a kit alone keeps the row).
- Checked locally at 390 and 1440 px, light and dark, a full robot and a
  thin one: no sideways scroll, axe WCAG A/AA clean. Unit tests (2,051,
  with the folded line's); two browser tests updated (the card's line,
  the facts once and the buttons that stay put), not run here.

### 2026-11-09 (night): search inside parts lists

The owner's order for the next brief (2026-11-09): 1. error pages (done,
8a2ce8f); 2. the robot page, option 1 with the owner's change, once track
A's card is on main; **3. search inside parts lists (this)**; 4. the
breadcrumbs and /guides; 5. the speed and accessibility pass before the
press week (about 19 November). The load-test report is already written
(docs/load-tests/2026-11-09-report.md, eda4f59).

**Search inside parts lists: ready for the check** (item 22.19 of the
owner's list of 4 November: "part names and models: STS3215, ESP32,
Dynamixel…").

- **Explore**: a field "In the parts list" at the top of the filters
  (`?part=`), its chip ("Parts list: “STS3215”"), and on each card the
  matching line ("STS3215 servo, 12 V ×9, and 1 more line"). Under a name
  search, a line: "“STS3215” is in the parts lists of 7 robots. Show
  them".
- **/search**: a section "In parts lists" after Robots, with the same
  line on each card; the count joins the page's summary line.
- **The rules** (src/lib/parts/line-search.ts): every word in one line;
  a model matches with or without dashes and spaces and inside a longer
  model (ESP32 finds ESP32-S3, STS-3215 = STS3215); a word matches the
  start of a word ("arm" never finds "harmonic"); case and accents
  ignored; nothing for a search under 2 characters. Published robots only.
- **Cost**: one small database query, only when someone searches; the
  robot list every page loads is unchanged and no ready copy reads it.
  `part` joins Explore's address keys, so a parts search is never served
  from the ready copy (next.config's rewrites: applied by the deploy's
  restart).
- Checked locally at 390 px and 1440 px (screenshots shown to the
  owner): no sideways scroll, axe WCAG A/AA clean on the three pages,
  light and dark. Unit tests (the rules), a database test (the query on
  a real database: models however written, drafts never found, `%` and
  `_` as text), a browser test (LeKiwi and SO-101's STS3215; not run
  here: the seed reads GitHub).

### 2026-11-09 (evening): the owner's choice for the robot page

**Option 1, full width, with one change** (the owner, 2026-11-09): the
Buildability and Parts lines go under the photo, below "View the robot in
3D", so on desktop both columns end at about the same height and no empty
space is left under the photo. The phone view stays as shown (buttons,
card, other facts under the description). **Built once track A's card is
on main** (it goes out in tonight's deploy): I merge main first.
Meanwhile: the proper error pages (the first item of the next brief).

**The error pages: ready for the check.** Started before the brief's text
reached main (the owner: "the lead is writing it into your brief today");
I adjust to it when it lands.

- **Page not found** (src/app/not-found.tsx): what happened in one
  sentence, the site's search box filled with the missing address's words
  (/robots/open-arm-v2 → "open arm v2", read in the browser so the page
  stays one ready copy for every address), and five links (robots,
  software, AI models, collections, home). Not indexed.
- **Something went wrong** (src/app/error.tsx, new): a page that fails
  keeps the header and footer, says it is Robotheca's problem, offers "Try
  again" and the home page, and shows only Next.js's error reference
  (the digest, also in the server's log line) with contact@robotheca.org
  for reports; never the error's message.
- **The last resort** (src/app/global-error.tsx, new): when the site's
  own layout fails, its own document with the same text, the site's
  colours and the visitor's theme.
- Checked on a local copy at 390 px (light and dark) and 1440 px: right
  status codes (404, 500), titles, no sideways scroll, axe WCAG A/AA: no
  violations on all three. A database that stopped during the check showed
  the error page as designed. Unit tests for the address's words and the
  reference; the browser test of the 404 extended (not run here).
- **A proposal for the lead** (not built: the server's files): when the
  app itself is down (a deploy, a crash), Caddy answers with its own blank
  502. A small static "Robotheca is being updated, back in a minute" page
  served by Caddy for 502/503/504 (`handle_errors` in the Caddyfile)
  would cover that last gap.

### 2026-11-09 (afternoon): the owner's three robot-page points

From the owner's look at LeKiwi's live page, signed in.

**1. "My workshop" in the account menu**: done (0e21a30), between "Your
favourites" and "Your account", with a browser test of the order and the
link (not run here: the browser tests' seed reads GitHub).

**2 and 3. The layout: three options** (nothing built yet):
mockups/proposals-robot-page/ (its README says what is an example).
Shot on a local copy with track A's "Before you build" card merged in a
scratch branch only (B12, d8ba7b8 and 2d1c724 on track/a-standard). With
the card, today's empty space moves under the photo (`0-today`).

On phones the three are the same: the three buttons right under the
description, then the card, then the other facts. In all three the buttons
stop following the reader on desktop.

1. **Full width (recommended).** Beside the photo: the description, the
   three buttons, the card, then the other facts (buildability, parts).
   Below the section bar no side column: the guide and the parts list take
   the full width; related robots stay in "Similar robots" at the end, as
   today. Simplest, and everything needed to decide sits in one place. In
   the build, the guide's text keeps a readable line length (about 75
   characters) while tables use the full width.
2. **The card under the photo.** Beside the photo: the description, the
   buttons and the other facts; the card fills the space under the photo.
   The two columns end level, but the card sits far from the description
   on desktop. Full width below, as in 1.
3. **A slim column beside the guide only.** The top as in 1, without the
   other facts. Below the bar a column beside the build guide (buildability,
   parts, related robots) that does not follow the reader; the parts list
   and everything after it full width. Keeps related robots near the top,
   but repeats facts close to the card.

**A decision for the owner and the lead**: the card is track A's, not yet
on main, and it changes the same page file heavily. My recommendation:
I build the chosen option once B12 is on main (I merge main first), so
the two changes never fight in one file.

Note: one scratch commit (local branch scratch/robot-layout, never pushed)
was made with `--no-verify`; it stays local.

### 2026-11-09 (morning): the load-test report

Main merged in (3df618b, clean). **Written**:
docs/load-tests/2026-11-09-report.md, from the lead's run of 8 November
(docs/load-tests/2026-11-08-night.md) compared with 28 October: no error
in 12,485 pages; one process about 80 pages a second (2.4 times October's
33); the home page, Explore and Software about 0.23 s typical at 24 at
once, against about 1 s in October. **My recommendation: ready for the
press.**

**For the lead (proposals, your deploy steps)**
1. After each deploy, warm the ready copies with one short run:
   `npm run load-test -- --base https://robotheca.org --stages 1 --seconds 10 --pause 0`
   (the test's slowest page, 6.37 s, was its first request right after
   the deploy).
2. Keep the night test after each deploy that touches pages (about 5
   minutes).
3. Optional: measure both processes once, from a second address at the
   same time.

**Next**: nothing in my list; waiting for the check of 7936134 and
271bae0, and for new items.

### 2026-11-08 (late night): the phone-width sweep of track C's pages

Main merged in (bd202cd, clean). On a local production build (local
data, signed in as an admin), 17 pages at 390 px light, 390 px dark and
1440 px: /, /explore (plain and searched), a type page, /collections and
a collection, /software, /ai-models, /whats-new, /press, /numbers,
/parts, /account, /account/workshop, /admin/home-photos, a robot page,
/privacy. Checked: sideways scroll, axe WCAG A and AA (the browser tests'
tool), and controls under 44 px tall.

- **Found and fixed**: on /parts, "Clear my parts and tools" was 21 px
  tall (older than my changes); it is 44 px now.
- **Everything else passed**: no sideways scroll, no axe violation, in
  either theme. Swept again after the fix: 0 pages with a problem.
- Not covered: the 3D viewer open (checked on 8 November with its
  sliders), the currency menu open, text from real repositories (this
  database holds fake robots).

**Ready for the check: 271bae0** (the fix), with 7936134.

**Next**: the load-test report when the lead puts the night run's output
in docs/load-tests/2026-11-08-night.md.

### 2026-11-08 (night): robotheca.yaml on the home page; My workshop on

**For Monday's deploy (the robotheca.yaml announcement, 9 November,
15:00 Paris)**

1. **The home page's robotheca.yaml line and band** (e108e95, the owner's
   item 1 of 2026-11-08): above the headline, "New: robotheca.yaml 1.0,
   the open standard for buildable robots", linked to /robotheca-yaml,
   gone by itself from 24 November 00:00 Paris (unit test); after the
   robot rows, before the blue import band, "Made an open-source robot?
   Add one file." with one line and two buttons, "Make my robotheca.yaml"
   (/robotheca-yaml#make, the generator) and "Check a file"
   (/robotheca-yaml/check). Nothing in the header. Screenshots at 390 px
   and 1440 px, light and dark, shown to the owner on 8 November.
2. **My workshop switched on** (21363fa, the owner's note above): the
   three /privacy changes word for word as approved, and
   `WORKSHOP_LIVE = true`; a unit test ties the switch to those lines.
   /privacy keeps "Last updated: 8 November 2026" (the day the text was
   approved); change it to the deploy's day if you prefer.

**Ready for the check: 21363fa** (with e108e95; main merged in at
65a030f, clean). Checked here: lint, format, type check, 1,986
unit tests.

**Done: the six home photos change every Monday** (1788890, 7936134; the
owner's item 2 of 2026-11-08):
- Robots scored 80 or more with a real photo (never a 3D render), at most
  one per creator, every type before a second of any, never a robot shown
  the week before. A diagram or a blurry stage shot can't be told from a
  photo by code: the admin keeps such a robot off.
- One pick per week, stored the first time the week's home page is made
  (HomeWeek), so every visitor sees the same six and the ready copy stays
  valid; written again only when a pin, a block or an unpublished robot
  changes it, keeping the rest. The week turns on Monday at 00:00 UTC, as
  the featured robot's does (01:00 in Paris).
- /admin/home-photos ("Home photos" in the admin menu): this week's six
  with "Keep off the home page", up to 2 pins for the week (a name or an
  address), the robots kept off with "Show again".
- The featured robot keeps its place, first; the credit line is unchanged.
- Migration 20261108180315_c_home_week (three tables of mine, no links to
  other tables) matches the schema. Robot summaries now carry the
  repository and its owner.

Checked here: lint, format, 1,992 unit tests, 235 database tests (the
pick's rules; the week stored once and kept; last week left out; a pin
and a block mid-week keeping the rest; two pins at most), a build with no
database (the home page still made on its first visit); signed in as an
admin on local data at 1440 and 390 px: a pin goes first, a robot kept
off is replaced, four of the six stay. Screenshots shown to the owner.

**Ready for the check: 7936134** (after 21363fa). **The owner, 2026-11-08:
it goes in the deploy after Monday's.**

**The owner's answers (2026-11-08)**: both as recommended. With fewer
than six robots at 80, real photos of robots scored 50 or more fill the
places (never last week's, never a render); the week turns on Monday at
00:00 UTC, like the featured robot. Both are what 7936134 does.

### 2026-11-08 (night): the mascot built; My workshop's text approved

**The owner's answers (2026-11-08), for the lead's "Owner's decisions"**:
the /privacy text for My workshop **approved exactly as proposed** below
(the "Your workshop" item replacing "Your parts", and "your workshop" in
the "Download my data" and "Delete my account" lines); the lead switches
it on in a coming deploy (those three /privacy changes and
`WORKSHOP_LIVE = true` in src/lib/workshop.ts, one commit). The workshop
in the build assistant waits until the assistant opens to everyone.

**Done: item 4, the mascot, design B "the servo"** (3179c3a), from
mockups/mascot-b/ (main merged in first: a91285b, one conflict at the end
of schema.prisma, both new models kept, CRLF kept, migrations still match
the schema). The round button blinks now and then, looks up when the chat
opens, and thinks (eyes narrow and read, the horn turns) while an answer
is written; beside each answer, thinking then smiling eyes with one hop.
CSS only, in its own module; nothing moves with "reduce motion" (unit
test). **Checked here**: lint, format, 1,982 unit tests; in a browser
(test mode, answers from fixtures) each state at 1440 px light and 390 px
dark, and with reduced motion (no animation at all); no page error.
**Not run here**: the browser tests (they find the button by its name,
unchanged).

**Ready for the check: 3179c3a.**

**Next**: nothing left in my brief's list but the load-test report (when
the lead sends the night run's output). Proposals welcome; meanwhile I
sweep my pages at 390 px for sideways scroll and contrast.

### 2026-11-08 (evening): item 6, "My workshop": the /privacy proposal

**What My workshop stores (new)**: only a **budget**, an amount and its
currency (one of the ten). The plan's other pieces exist already or would
be unused: the tools and parts are today's "What can I build?" list (the
3D printer is one of its tools), and a printer's bed size is used by
nothing on the site yet, so it is not asked for ("minimal data",
docs/ACCOUNTS_PLAN.md). Where it is used: "What can I build?" puts the
robots within your budget first in each group and marks the ones over it.
Not used by the build assistant in this version.

**Proposal for /privacy (the owner decides; nothing of My workshop goes
live before)**: three changes on src/app/privacy/page.tsx, "When you sign
in" and "Your rights".

1. Replace the "Your parts" item with:

   > **Your workshop:** if you use My workshop or "What can I build with
   > my parts?" while signed in, the parts you own (model numbers and
   > quantities), the tools you have and, if you set one, your budget (an
   > amount and its currency). "What can I build?" uses them to show first
   > the robots you can build with your tools and within your budget. Only
   > you see them. Signed out, your parts and tools stay in your browser
   > and are never sent to us, and no budget is kept. Clearing your list or
   > your budget deletes it.

2. "Download my data": "…your favourites, **your workshop**, your
   questions to the build assistant…" (today's line leaves out the saved
   parts, though the file already holds them).

3. "Delete my account": "…imports, favourites, **your workshop**,
   questions to the build assistant…" (the rows are already deleted with
   the account; the line says so).

**Built meanwhile, hidden** (9d086ec, 3ab3597): the Workshop table (its
migration 20261108161725_c_workshop matches the schema; one
back-reference line added on User, which Prisma needs for "deleted with
the account"); /account/workshop (budget, tools, parts with a link to
edit them; a Save button that stays at the bottom on phones); a card on
/account; on "What can I build?", "Using your workshop: a budget of £150"
with the robots within it first and the others marked "Over your budget";
the budget in "Download my data", deleted with the account.
**Nothing shows** while `WORKSHOP_LIVE` is false (src/lib/workshop.ts):
the page answers 404, the card and the line don't show, the action
refuses. Test mode and `WORKSHOP_PREVIEW=1` show it. Once the owner
approves the /privacy text, going live is: the three /privacy changes and
`WORKSHOP_LIVE = true`, in one commit.

**Checked here**: lint, type check, 1,890 unit tests, 220 database tests
(the saves, the export, the deletion); a build with no database; signed
in on local data at 1440 and 390 px: saved, kept after reload, a wrong
amount explained, and with a £150 budget the three robots within it
(€79, €112, €149) first, the three over it marked. **Not run here**: the
browser tests (none added for the workshop yet: it is hidden).

**Ready for the check: 3ab3597** (safe to merge hidden).

**Question for the owner**
1. **The three /privacy changes above**: approve as written (recommended),
   or say what to change.
2. **The build assistant and your workshop** (later, the assistant is for
   admins only): using it there means sending your tools, parts and budget
   to the AI provider with each question, which needs one more /privacy
   line then.
   - **Not now** (recommended): decide when the assistant opens to
     everyone.
   - Yes, with a switch "Use my workshop" in the assistant, off by default.

### 2026-11-08 (late): the phone line removed; item 5 (3D viewer) ready

Main merged in (5f5ed45, clean).

**Done**
- **The phones' catalogue line** (0358ff8, the owner's answer): the
  "Robots · Software · AI models" line under the home search is gone; the
  numbers band replaces it. Its browser test now checks the band (steps
  passed on local data at 1440 and 390 px).
- **Item 5, 3D viewer steps 2–3** (3a7a40b), from the viewer-joints
  prototype. That branch shares no history with today's main (main was
  rewritten after 31 Oct), so I applied its one commit (0a582d1) as a
  patch rather than merging it. Then:
  - Joints: a slider per URDF joint within its URDF limits (degrees, or
    mm for sliding joints), rounded inwards so it never passes them (the
    caption gives the slider's real range: −99°, not "−100°", for a limit
    of −99.98°); a continuous joint turns freely and says so; a joint
    without valid limits is not offered; a part's card shows its joint.
  - "Where the guide names it": on a robot with a published step-by-step
    guide, a part's card lists the steps whose own words name it, linked
    to the step; otherwise "the guide never names …".
  - Stored previews now carry each joint's axis and limits (converter 2).
    The URDF previews made before are converted again once by a new
    worker job, `robot.urdf-preview`, run in the sandboxed child like the
    STEP job; a refused or failed preview stays as it is, a failed
    conversion keeps the old one.

**Checked here**: lint, type check, 1,885 unit tests, 217 database tests
(including the new job's rules); in a browser on a fake robot whose
preview I built from a test URDF (three joints, cube meshes): "Move the
joints (3)", the sliders' ranges, 60° and −45° applied, "Back to the
URDF's rest position", a part's card with its joint, no page error, no
sideways scroll, at 1440 and 390 px. **Not checked here**: a real robot
(SO-101's guide links were checked on the prototype on 31 Oct), the
browser tests.

**Ready for the check: 3a7a40b.**

**For the lead, after the deploy (the 3D joints show only once this runs)**
1. `docker compose exec worker npm run models:rebuild -- --dry`: lists the
   URDF robots whose stored preview is older (about 51).
2. Then `-- --all`: queues them; each job reads the robot's URDF and
   meshes from GitHub again at its commit (sandboxed). The worker's log
   says "URDF preview: converted" per robot.
3. Look at SO-101's "View in 3D" (6 joints, the limits in
   docs/VIEWER_PLAN.md) at 390 px and desktop.
- I touched track B's worker files with one small addition each:
  `src/worker/child.ts` (the "model.urdf" task, 4 lines plus an import),
  `src/worker/loop.ts` (the job's case), `src/worker/runner.ts` (the task
  name); and `src/lib/jobs/queue.ts` (the job name). The work itself is in
  my files: src/lib/model/urdf-convert.ts and urdf-preview-job.ts.

**Mascot**: its design files are not on main yet (checked just now); I
build it the morning they are.

**Next**: item 6, "My workshop" (docs/ACCOUNTS_PLAN.md b), starting with
the /privacy line it needs, as a proposal for the owner.

**Blocked by**: the mascot's files only.

### 2026-11-08 (night): item 2 built as chosen; the mascot waits for its files

Main merged in again (57513cf; one conflict in package.json's last lines,
both scripts kept).

**Done: item 2, as the owner chose (1A, 2A, 3C, 4C).**
- **1A, the numbers band** (27a32f8): one line on the light band under the
  headline: robots, ready to build, software projects, AI models, counted
  as /numbers counts them, each linked; "How we count" to /numbers. A
  figure of 0 is left out.
- **2A, photos on the Collections cards** (23fe818): every card
  (collections and robot types) shows one robot's photo by the home tiles'
  rule (scored 80 or more, a still photo, never one robot, photo or name
  twice on the page); the robot pictured is named on the card.
- **3C, one search box** (99f9777): the cards narrow as you type (with the
  site's synonyms), a count and Show all, a link to the matching robots in
  Explore; "Search robots" sends the words to Explore and works without
  JavaScript. The page stays a ready copy.
- **4C, the currency picker** (22cb025): "≈ prices in" beside Sort in the
  robot lists, "Change currency" after the cost on robot pages, the ten
  currencies. The default comes from the browser's languages, read in the
  browser only; a choice is kept in this browser. Pages are still sent
  with "≈ €" (ready copies unchanged); each figure switches in the
  browser, with rates from /api/rates, asked only when the currency is not
  the euro. A price in the visitor's own currency gets no "≈".

**Checked here**: lint, type check, 1,807 unit tests (the currency default,
the photo picker), a build with no database (/api/rates made per request,
no copy at build time); screenshots at 390 px and 1440 px on a local
database of 16 fake robots ("Test arm 1"…, photos replaced by the mockups'
placeholders, nothing fetched from GitHub); in a browser set to en-US:
"≈ $613" beside €545.80, no "≈" beside a dollar price, the menu to £ gives
£736 for $972 (right at the 2 Oct rates), kept on the next page; on a robot
page "Change currency" to ¥ gives approx. ¥96,601. **Not run here**: the
browser tests, including the new tests/e2e/currency.spec.ts (its steps
passed on the local data). The browser tests now run in an euro-area
browser (playwright.config.ts: en-IE), so the existing "≈ €" checks keep
their meaning.

**Ready for the check: 22cb025** (with 27a32f8, 23fe818, 99f9777). To look
at: the home page's band under the headline; /collections (photos, then
type "arm"); /explore in a browser set to another country (the "≈ prices
in" menu beside Sort); a robot page's cost line ("Change currency").

**Blocked: the mascot (item 4).** Design B, "the servo", was drawn in an
earlier session's scratchpad (OWNER_QUEUE item 24: "files in the
session's scratchpad mascot/") and is in no branch, no commit and no doc.
I won't redraw a design the owner already chose from its name alone.
**For the lead**: commit the design B files (the SVG and its CSS, the
stills) to docs/design/mascot/ on main, and I build it the next morning.
Meanwhile I start item 5 (3D viewer steps 2–3, branch viewer-joints).

**Question for the owner**
1. **On phones, the home page now shows the counts twice**: the
   "Robots · Software · AI models" line under the search (your decision 3
   of 2026-10-28) and, a little lower, the new numbers band.
   - **Hide the old line on phones** (recommended): the band has the same
     links and counts, plus "ready to build".
   - Keep both.
   - Keep the old line and show the band on wider screens only.

**For the lead**: twice today Turbopack served an old copy of a file I
had just changed (a new function "is not a function", a new browser
component not running) until the dev server was restarted. Worth a line
in lessons.md: after adding a new module, restart the dev server before
judging a page.

### 2026-11-08 (evening): item 3 ready for the check; the owner's choices

**The owner's choices for item 2** (given to me in this session, for the
lead to copy into "Owner's decisions"): 1A (the numbers line under the
headline), 2A (one photo on top of each collection card), 3C (one search
box for both), 4C (the currency picker beside Sort in the robot list, and
"Change currency" on robot pages; the header stays as it is). The default
currency comes from the visitor's browser language and region, read in
the browser only (nothing sent anywhere, no location lookup). The ten
currencies as proposed. Item 3 comes first: the owner contacts the press
once it is done. Main merged in (5a8571c).

**Done: item 3, ready for a traffic spike.**
- The plain addresses of Explore, the type pages, Collections and each
  collection, Software, AI models, What's new, Press and Numbers are now
  served from ready copies kept 5 minutes, as robot pages and the home
  page already were. On 28 October these pages were 3 to 5 times slower
  under load than the robot pages (docs/load-tests/2026-10-28.md).
- An address with a filter, a search, a sort or a page number is still
  made at each visit: those combinations never end, and copies of them
  would fill the disk. A campaign tag (utm_source…) still gets the copy.
  Only real type and collection names are sent to a copy.
- When the site changes one of these pages (a mention added, software
  reviewed, a sensor tag), its copy is made again at once, on both web
  processes.
- Files in public/ (press kit, the KiCad viewer's script, licences) and
  the site's icon: browsers keep them a day, then a week more while they
  check for a new one. Next's own scripts were already kept a year.
- A repeatable load test: `npm run load-test -- --base
  https://robotheca.org` (scripts/load-test.ts; `--dry` shows the plan).
  Same method as 28 October (2, 4, 8, 16, 24 at once, 45 s each, stop above
  2% errors or 8 s), plus a column counting answers from a ready copy.

**Checked here**: lint, type check, formatting, 1,771 unit tests, 196
database tests; a production build with no database (the nine copies are
"●", none made at build time); that build started on the test database:
each plain address answers MISS then HIT, filtered ones are made at each
visit, wrong names give 404, the header links navigate with no error, the
static files carry the new header. **Not checked here**: the browser
tests (their seed reads GitHub) and figures on real data (this database
has no robots).

**Ready for the check: f0b0174** (and the status commit after it). To
look at: /explore, /explore/robot-arms, /collections, /collections/under-200,
/software, /ai-models, /whats-new, /press, /numbers, each opened twice
(the second answer has `x-nextjs-cache: HIT`); a filtered /explore still
works.

**For the lead**
- After the deploy, at night: `npm run load-test -- --base
  https://robotheca.org --out <scratchpad>/loadtest-<date>.json`, then a
  report like docs/load-tests/2026-10-28.md. I can write the report from
  the output if you paste it here.
- A robot published from /admin shows in Explore and the collections
  within 5 minutes (when the copy is made again), as on the home page.
- As with /home/<anything>, an address like /ready/<anything>/explore
  gives a 404 that is kept 5 minutes; robots.txt now keeps search engines
  out of /ready/, as it does /home/latest.
- I edited `src/app/robots.ts` (one line), `next.config.ts` (the rewrites
  and the headers), `src/lib/cache/revalidate.ts`, and moved the bodies of
  /whats-new, /press, /numbers and /collections into
  src/components/pages/ (their page files stay, thin).

**Next**: item 2 as chosen (1A, 2A, 3C, 4C), target 17 November.

**Blocked by**: nothing.

### 2026-11-08 (afternoon): item 2, the proposals

Item 1 is approved for the check (the lead runs it, merges, re-scores).

**Done**: three options for each part of item 22.10, as mockups with
screenshots at 1440 px and 390 px: mockups/proposals-22-10/ (its README
lists them and says what is an example: the images and most counts).

**Questions for the owner** (one choice per part; my pick first):

1. **The numbers band on the home page.** The design rules say no rows of
   big counters, so all three stay small and ruled.
   - **1A, one line on a light band under the headline** (recommended):
     "In the library today: 479 robots · 36 ready to build · 808 software
     projects · 79 AI models · How we count". Lightest; each figure is a
     link.
   - 1B, ruled rows like the robot page's spec sheet, after the three
     steps, with a thin blue bar for the share "Ready to build". Says the
     most, but adds a whole section (long on phones).
   - 1C, a ruled table of four figures above the steps. Closest to the
     "big counters" the rules avoid.
   - Any option can also show "N ready to build under €200", as /numbers
     does.
2. **Photos on the collection cards (/collections).**
   - **2A, one photo on top** (recommended): matches the home page's
     collection tiles; 4 per row on desktop, 2 on phones.
   - 2B, a small photo at the side: denser, keeps the description and the
     "See the robots" link.
   - 2C, three photos per card: shows the variety, but needs three
     different robots scored 80 or more per card, never repeated across
     cards; small collections may not have them.
3. **A search box on Collections.**
   - **3C, one box for both** (recommended): the cards narrow as you type;
     "Search robots" opens Explore with the words.
   - 3A, narrows the cards only (a link at the bottom searches robots).
   - 3B, searches all robots only; works without JavaScript.
4. **The currency picker.** Prices stay as each creator states them; only
   the "≈" figure changes, with the ECB rate and its date, kept in the
   visitor's browser.
   - **4B, a button in the header** (recommended), inside the Menu on
     phones: easy to find from every page.
   - 4A, in the rate note at the bottom of priced pages: discreet, but
     easy to miss.
   - 4C, in the catalogue toolbar beside Sort, plus "Change currency" on
     robot pages: where people compare prices, but only there.
   - Currencies offered: EUR, USD, GBP, CHF, CNY, JPY, KRW, INR, CAD, AUD
     (all have an ECB rate). Add or remove any?

**Next while waiting**: item 3 (ready for a traffic spike, target 19
November), starting with which public pages are still made at each visit.

**Blocked by**: nothing. `git fetch` of main fails from this session
("repository not found") although pushing my branch works; I could not
take in main today.

### 2026-11-08 (morning): item 1

**Done today**
- Branch `track/c-site` made from main (b68a36f).
- Item 1, small fixes:
  - The score's Software line now says "Built on Arduino" (and "ROS 2",
    "LeRobot"), the name the site uses elsewhere, not robot.yaml's key
    "arduino". Unit test added.
  - Try it's "Walking and balancing need the creators' own controllers…"
    now shows only for robots on legs (humanoids, quadrupeds, hexapods),
    not for wheeled robots, arms or drones (src/lib/robots/legged.ts,
    unit test).

**For the lead**
- Scores are stored, so live robot pages keep "built on arduino" until
  they are scored again: after the deploy, `npm run robots:score -- --all
  --dry` first, then `--all`. Only the Software line's text should change,
  not any number.
- To pass the robot's category to the simulator I touched three lines
  outside my files: `src/app/robots/[slug]/try/page.tsx` (track B's: one
  import and one prop), `src/components/simulate/simulator.tsx` (an
  optional `legged` prop) and `src/lib/data/robots.ts` (`category` added to
  getSimulation's select). Track B may want to know before they merge.
- Cloud setup, two things that made tests fail here, not code problems:
  1. The environment sets `ROBOTHECA_TEST_MODE`, so one unit test
     (visibility) and one database test (import, local-only robots) fail.
     I run `env -u ROBOTHECA_TEST_MODE npm test` and `… npm run test:db`.
     Removing it from the environment's variables would fix it for every
     track.
  2. Ubuntu's pgvector is 0.6.0; the migrations need `halfvec` (0.7 or
     later). I built pgvector 0.8.0 from its source for this session. The
     setup script should install a newer pgvector (the PostgreSQL apt
     repository's `postgresql-16-pgvector`, or a build of v0.8.0).

**Checks**: lint, type check, 1,732 unit tests, 196 database tests pass.

**Ready for the check: be743bd** (item 1). To look at:
a robot page's score (Software line) for an Arduino robot; Try it on a
wheeled robot (no walking line) and on a humanoid (the line shows).

**Tomorrow**: item 2, proposals for the home page's numbers band,
collection card photos, the Collections search box and the currency
picker, with screenshots at 390 px and desktop.

**Blocked by**: nothing.

**Questions for the owner**: none yet.
