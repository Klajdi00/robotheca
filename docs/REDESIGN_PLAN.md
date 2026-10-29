# The "assembly manual" redesign: plan

The owner asked on 2026-10-28 to implement `Robotheca Overview.dc.html`
from the claude.ai/design project "Robotheca site rebuild prototype"
(Turn 3, "Assembly manual, everyday version"): the Home, Explore and robot
(SO-101) pages at 1440 px and 390 px, built from `Robotheca Design
System.dc.html` (version 1, 28 October 2026). This is the plan for the
owner's OK before any code changes. Approved on 2026-10-28 (decisions
below); building starts after capacity fixes 5 and 6.

## What the design changes

- **Look**: light theme by default, dark as the visitor's choice (kept in
  the browser, set before the page paints, so the shared ready copies of
  pages stay the same for everyone). Paper #FAF9F5, ink #0B0B0C, one blue
  #1F6FEB for "do or measured" only. One font family, Archivo (width axis:
  condensed figures, expanded titles), JetBrains Mono for commit hashes and
  file paths only; both self-hosted with next/font (no request to Google
  from visitors). No boxes, shadows, gradients or glows: a 2 px ink rule
  opens a section, 1 px hairlines separate rows; sections carry a letter,
  steps and list rows a number. Photos are 4:3 figures on a grey plate.
- **Header and footer**: a 64 px header with a 2 px rule, Menu below
  1100 px, a theme switch. A footer with the ≈ € rate note.
- **Robot card** ("catalogue card"): square, 2 px ink top, 4:3 photo,
  "Open source · free files", score as a thin bar with its number, cost
  with ≈ € under it, a "Ready to build" stamp only when it is. 5 per row on
  Home, 4 in Explore, 2 on phones.
- **Home**: headline "Build your own robot. The plans are free." and the
  live robot count; 6 robot photos with name, type and cost; search with
  three "Try" links to filtered Explore pages; "Open source means the
  creator shares everything for free. Robotheca doesn't sell robots."; the
  three steps (Pick a robot, Get the free files, Build it); Ready to build
  (two full rows); Browse by type (photo, name, count); Trending this week
  and New this week as numbered lists; Collections as a list; the blue
  "Your robot is on GitHub? Share it here." import band.
- **Explore**: tabs Robots / Software / AI models with live counts; a
  filter column (type, level, buildability, cost, commercial use) that
  folds behind a button below 960 px; sort; grid or table view; numbered
  pages. Software and AI models as numbered lists.
- **Robot page**: breadcrumb; the photo on its plate beside a spec sheet
  (buildability as a 7-part bar, cost, level, parts, tools, licences,
  commercial use, works with); "Download the files, free" and "Fork on
  GitHub"; an "On this page" index; A What to buy (the parts table with
  quantities in condensed figures, unit price, amount, source, a double
  rule above the total); B Why it scores N (the seven criteria); C Build it
  (the creator's steps); D Free files; E Community; other robots of the
  same type.

## How it is built (one release, not page by page)

Mixing old dark pages with new light ones would look broken, so the
redesign is built in steps on this computer and goes live in one deploy,
after the owner's go.

1. **Base**: the new colours as the site's tokens (today's token names
   kept, so every page, admin included, switches at once), the two fonts,
   the theme switch, header, footer, and the shared pieces (section title,
   rules, spec sheet, score bar, catalogue card, buttons).
2. **Explore** (and the software and AI model catalogues behind its tabs).
3. **Home**, built as a ready copy (queue item 3: the page Hacker News
   visitors land on).
4. **Robot page**, the largest step (the page is 1,287 lines today).
5. Every other page checked in both themes (guides, score, legal pages,
   account, admin, import): contrast, 44 px tap targets, phone width.

Each step: screenshots at 390 px and 1440 px in both themes, sent to the
owner; the full check before the deploy.

## Kept from the site's rules, where the design differs

- **Data**: every count the design writes by hand (475 robots, 21 ready,
  80 arms, 808 programs, 79 models) comes from the database. "Trending"
  keeps today's real measure (src/lib/robots/home-rows.ts).
- **Photo callouts** (numbered blue dots on the parts in the photo): there
  is no data on where each part sits in each photo, and placing them by
  guess would be invented. Left out; the parts stay in the parts table.
- **Licences and notices**: the hardware AND software licences, the
  commercial-use line, "no licence", work in progress, closed parts and the
  executable-files warning stay on the robot page and wherever the site
  shows them today; photos still only when commercial use is allowed;
  "buy a kit" never for non-commercial licences.
- **Robot page sections the design does not show** stay, restyled: the 3D
  viewer, the full guide (translated), wiring and electronics, software and
  AI, what it can do, "Try it in the browser", the photo credit's source
  file link, the cost's notes ("63 parts have no listed price…").
- **Tap targets**: 44 px (the site's rule) where the design allows 40 px.
- **"Pinned to a commit on GitHub"**: said only of robots that are on
  GitHub (OSHWHub and MakerWorld robots link to their page).

## Progress

Built on the `redesign` branch; main stays deployable. Nothing goes live
until all five steps are done and the owner says go (the owner,
2026-10-28).

- **Step 1, done 2026-10-28** (28adb72): the tokens (light and dark), the
  fonts, the theme button, header and footer. Full check passed (unit
  1451, db 149, browser 305); screenshots sent. Not in it yet: the rate
  note above the footer of priced pages (with the pages, steps 2–4).
- **Step 2, done 2026-10-29**: Explore, type pages and collections (page
  head, tabs, filters column with search first, results bar, the
  catalogue card, the table view, numbered pages, the rate note), and the
  software and AI model tabs as numbered rows. The card's first line says
  what the license allows ("Open source · free files" only when both
  licenses allow reuse; "No license yet", "Non-commercial license", or
  "Files on OSHWHub"). Full check passed (unit 1451, db 149, browser
  305); screenshots sent.
- **Step 3, built 2026-10-29, waiting for the owner's look decision**: the
  home page from `Robotheca Home.dc.html`, served at "/" from a ready copy
  (HOME_COPY_PATH; made on its first visit, kept 5 minutes, never at
  build time). The featured robot is the first of six photos; phones get
  the "Robots · Software · AI models" line with live counts; "Ready to
  build" cards, types, trending and new lists, collections, the import
  band (its box fills the import page's), the rate note. The page is
  about a third of the old one's size (176 KB against 509 KB, local
  data). Full check passed (unit and db, then browser 296 + the 4 fixed
  and run again). The owner, on seeing the old home page in an early
  preview, found the fonts and look "too AI"; on the finished page
  (2026-10-29): "too simple, but OK", with three changes, built the same
  day: the trending and new text lists replaced by photos (robots with a
  photo only; software has its own catalogue); the collections as photo
  tiles. The owner, later that day: the headline stays the approved "Build
  your own robot. The plans are free.", with "open-source robots" in the
  line under it; light for every first visit, even on a device in dark
  mode (it already was; a browser test now says so).
  **Before the deploy**: look by eye at the collection tiles' photos on
  the live data (they are picked by score; live has more robots than this
  computer's copy).
- **Step 4, done 2026-10-29**: the robot page from `Robotheca
  SO-101.dc.html` (docs/DESIGN.md), and the page of robots hosted outside
  GitHub in the same layout.
- **Step 5, done 2026-10-29**: every public page swept at 390 and 1440 px
  in both themes (scratchpad sweep: sideways scroll, axe WCAG A/AA, 44 px
  tap targets, a look at each first screen): no axe error in either
  theme; fixed: the project files pages scrolled sideways on phones
  (hidden link text inside a README table), small links in the home photo
  credit, the software rows and the guide, a missing robot's 404 shown
  light to a dark-theme visitor. Admin and account pages are covered by
  the browser tests.
- The owner's go in advance (2026-10-29): deploy the whole redesign in one
  release once the full check passes, nothing scrolls sideways and the
  pages match the design; database and server settings backed up first,
  the previous version ready to restore in one step (deploy/rollback.sh).

## The owner's decisions (2026-10-28)

1. **Approved.** Started after fixes 5 and 6; it replaces queue item 4 and
   includes item 3 (the home page as a ready copy).
2. **Featured robot**: the admin's pick (/admin/featured) becomes the
   first of the six home photos.
3. **Phone tiles**: one line "Robots · Software · AI models" with live
   counts under the home search on phones (ink only, 44 px tall), leading
   to the Explore tabs.
4. **Prices**: "approx. €" on robot pages, "≈ €" on cards and tables, the
   rate date written in the footer.
5. **Footer**: keep Legal notice and Contact. Link the GitHub organisation
   github.com/robotheca only if it is set up and public (checked when the
   footer is built); otherwise no GitHub link. "Built by Klajdi" (first
   name only): yes. No public design-system page.

The design files are kept in docs/design/ (standalone Claude Design closes
by 14 December 2026).

## Sources

Every file of the design project (f3a0c8ad-5f35-452e-8376-f27ec7ca9814) is
copied in docs/design/ (see its README): `Robotheca Design System.dc.html`,
`Robotheca Home.dc.html`, `Robotheca Explore.dc.html`, `Robotheca
SO-101.dc.html`, and the components they import (`Manual Header`,
`Catalogue Card`) are the ones to build.
