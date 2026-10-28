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

## Done (from earlier messages, for reference)

- **Task 1, featured robot on the home page**: done, deployed 2026-10-28
  (78bcd3a). Your step: pick Roboto Origin on /admin/featured (the alt
  text is in docs/FEATURED_ROBOT.md). No card shows until you do.
- **Capacity fix 1, sign-in email limits**: done, deployed 2026-10-28
  (6a356da).
- **Capacity fixes 2 and 3** (shared data kept, search limit, slower
  import refresh; ready copies of robot and software pages): done,
  deployed 2026-10-28 (575a223, backup pre-deploy-20261028-1237).
- **Euro equivalent next to foreign prices** (part of item 4): done
  before this list. Robot pages, cards and the featured card already show
  "¥49,713 ≈ €6,687 (ECB rate, 27 Oct 2026)"; stored figures are never
  changed.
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
   - **Fix 4: built, waiting for your decision (deploy go).** Every
     photo and animated GIF looks as today, but lighter: animated GIF
     photos become looping, muted videos with the GIF as fallback, loaded
     only near the screen (other images already were, except the first
     ones at the top); the photo cache is kept across deploys (a Docker
     volume). Side-by-side and page weights sent 2026-10-28 (home page's
     first screen on a phone: 4.8 → 0.48 MB on the same data). Before the
     deploy: the full check (it waits for about 4 GB of free memory).
   - **Fix 4b, GIFs inside creators' guides: waiting for your
     decision.** The same videos for animated GIFs in guides, only for
     robots whose licence lets Robotheca re-encode pictures (the others
     stay straight from GitHub). Why: scrolling the whole U-Arm page
     loads 51 MB, 45 MB of it guide GIFs.
   - **Fix 5, a second web process: ready to start** after fix 4.
     Note: each process keeps its own ready copies and its own limits.
   - **Fix 6, uptime alerts and a status page: ready to start** after
     fix 5. Free UptimeRobot monitors (a robot page, the sitemap, a
     health check) and its free public status page, a disk and memory
     alert email from the server, and Caddy waiting 10 s for a restarting
     app instead of showing an error. You add the monitors in your
     UptimeRobot account (Claude gives the steps); the status page is
     public, so it goes live only with your go.
2. **Night load test on the live server**, ramping up slowly, results
   sent to you: **ready to start** after fixes 4–6. CDN and Brevo
   Starter: not now (CDN decided after the load test).
3. **Home page as a ready copy** (the landing page for Hacker News and
   Hackaday, about 4 pages a second live today): **ready to start** as a
   plan, proposed with the load test results, before any Show HN post.
4. **Home page from visitor feedback**: on phones, the three sections
   (Robots / Software / AI models) become the main buttons: a colour
   accent and icon each, the count, a clear tap target. Order on phones:
   headline + search, the 3 tiles, then the featured robot. Screenshots
   before deploying. **Ready to start.** The euro equivalent is already
   live (see Done); one small choice for you: keep "≈ €6,687" or write
   "approx. €6,687".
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
    **Ready to start.**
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

## Earlier decisions still open

- **hexapod-ros**: its repository (greenhand520/hexapod_ros) no longer
  exists on GitHub (404 since 2026-10-23). Keep the page with a note, or
  unpublish it? **Waiting for your decision.**
- **EquiCycle's photo** (found 2026-10-28): the live "photo" is a screen
  capture of its software (a code editor and a camera window), not the
  robot, against the photo rule. Choose another picture from its
  repository, or show "No photo yet"? **Waiting for your decision**
  (Claude recommends looking for a real photo first).
- **Old local database volume** on Claude's computer
  (robotheca_robotheca-pgdata, replaced on 2026-10-23, a dump is kept):
  delete it from 2026-10-30? **Waiting for your decision.**
