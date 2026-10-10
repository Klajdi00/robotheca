# The catalogue redesign (approved and built, 2026-10-11)

The owner's request: with 185 and more robots, the home page and Explore
scroll endlessly on computer and phone. Mockups with real robots from the
local database: `mockups/catalogue/` (home.html, explore.html,
explore-list.html, category.html; open them in a browser, and on a
phone-width window open the Filters panel with "Filters").

## Status (2026-10-11): built

The owner's decisions of 2026-10-11, as built:

1. Numbered pages on Explore: 24 robots per `?page=N`, real links with
   rel prev/next; a page past the last one says so (not indexed).
2. Home: Featured, New on Robotheca, Easiest to build, Beginner picks,
   Under €200, the Collections band, then one row per type with **4**
   robots or more; at most 8 robots per row, each row with "See all".
3. "Beginner picks" kept.
4. Category pages `/explore/<type>` (robot-arms, wheeled, drones,
   quadrupeds, humanoids, self-driving, home, other) and collections
   `/collections/<name>` (ready-to-build, beginner, under-200,
   3d-printable, with-3d-model, commercial-use, guide-in-english,
   from-china, competition-robots, work-in-progress), plus `/collections`.
   Filters that are exactly a category or a collection redirect (308) to
   its page.
5. Origin: `Robot.origin` (ISO code, empty when unknown) and
   `Robot.originSource`; "From China" is origin CN, with its real count;
   an "Origin" filter lists the known origins.
6. Grid or list in the address only (`?view=list`).
7. Default sort: "Ready to build" first (scoreLabel: never unlicensed or
   unfinished robots), then the buildability score, then the name.

Also built: the Buildability (Ready to build, Buildable with some effort),
"Has a photo" and Labels filters; search in the toolbar keeps the filters;
category and collection pages are indexed with canonical addresses and
listed in the sitemap (only those with robots), sorted, list-view and
filtered addresses are `noindex, follow`; `/explore/robot-arms` is in the
Lighthouse list. Visual refresh (docs/DESIGN.md, "Technical details"):
blueprint grids, monospace spec sheets on cards, status dots, 1px borders,
an accent glow on hover and focus, inline SVG icons.

Code: `src/lib/robots/explore.ts`, `collections.ts`, `home-rows.ts`;
`src/components/catalogue/`; routes `src/app/explore/[category]`,
`src/app/collections`. Tests: `tests/unit/robots/catalogue.test.ts`,
`tests/e2e/pages.spec.ts`.

The proposal as it was submitted follows.

The owner's message mentioned attached OSHWHub screenshots, but none were
attached, and OSHWHub's rules block AI tools: OSHWHub is not used here.

## What the data looks like (local database, 2026-10-11)

- 179 public robots. Types: drones 33, robot arms 32, wheeled 31,
  quadrupeds 29, other 25, humanoids 21, self-driving 1:10 7, home 1.
- Levels: intermediate 124, advanced 51, beginner 4.
- 138 have a photo. 20 state a cost (13 in CNY, 4 in USD, 3 in EUR); 11 of
  them are under €200 at the ECB rate of 9 October 2026.
- Buildability: 6 at 80 or more, 35 between 50 and 79, 138 under 50.
- 172 came from the China survey (suggested by Robotheca); 80 have no
  license (hardware or software); 97 allow commercial use.

What this means for the design: a "Beginner picks" row has 4 robots
today; "Under €200" has 11; "From China" would hold 172 of 179 and cannot
be told apart from the rest without an origin field (below).

## Why it scrolls endlessly today

- Explore's "Show 24 more" adds pages to the same page (`page=8` renders
  all 179 cards). That is the endless scroll, and the deeper pages are
  heavy for phones and for Lighthouse.
- The home page shows a short list, but the only way further is that
  Explore list. There are no category or collection pages.

## Home: themed rows instead of a list

A shorter hero (title, search, type chips with real counts), then rows of
at most 8 cards, each with "See all", which opens Explore or a category
page with the same selection. Mockup: `mockups/catalogue/home.html`.

| Row | Chosen from real data | Today |
|---|---|---|
| Featured | photo and buildability 70 or more, best first | 14 qualify, 8 shown |
| New on Robotheca | newest first, with a photo | 8 |
| Easiest to build | beginner first, then intermediate, by buildability, with a photo | 8 |
| Beginner picks | level beginner | 4 |
| Under €200 | stated cost under €200 at the ECB rate, cheapest first | 11 |
| Collections | a band of links: Ready to build, Commercial use allowed, Guide in English, Work in progress, Competition robots, with counts | — |
| One row per type | best documented first, photos first; only types with 5 robots or more | 7 rows |

- A robot appears in only one of the first three rows (no repeats at the
  top of the page).
- Rows scroll sideways (scroll snapping) on every screen: about 5½ cards
  on a computer, 2½ on a phone, so it is visible that the row goes on.
  Each card is a real link, so Tab moves through a row and scrolls it; no
  focus trap; "See all" comes before the cards in reading order.
- Photos load lazily except the first row (the hero has none, so the
  first row's photos are the largest content of the page).
- With 12 rows the page is about 6,100 px tall on a computer: still
  long, but bounded (decision 2).

## Explore: filters, sorting, search, count, pages

Mockups: `explore.html` (grid) and `explore-list.html` (compact list).

- **Computer:** filters in a side column (Type, Level, Buildability,
  Options, Maximum budget), each option with its real count; the results
  column starts with search, "Sort by" and the Grid/List switch, then
  the count ("179 robots · page 1 of 8 · sorted by buildability") and
  the active filters as removable chips (as today).
- **Phone:** search, then one line with "Filters", the sort menu and the
  Grid/List switch; "Filters" opens the panel from the bottom (as after
  the 2026-10-07 phone test), with "Show robots" always visible.
- **New filters:** Buildability (Ready to build, Buildable with some
  effort) and "Has a photo". Later: origin (below).
- **Sort:** Most buildable (proposed default), Newest, Name, Cost low to
  high, Cost high to low.
- **Numbered pages, not "Load more"** (decision 1): 24 robots per page,
  `?page=3` shows robots 49–72 only. Every page is a real link (crawlable,
  shareable, the back button works), the page stays light (24 cards, so
  Lighthouse holds), and the footer stays reachable. On phones the pager
  shows "← Page 1 of 8 →".
- **Everything in the address:** `/explore?q=arm&category=arm&level=beginner&sort=newest&view=list&page=2`.
  The form already works without JavaScript (a GET form); the sort menu
  and view switch become links or the same form.

## Category pages and collections

Mockup: `category.html` (Robot arms: 32 robots, 2 pages).

- **Category pages:** `/explore/robot-arms`, `/explore/drones`,
  `/explore/wheeled`, `/explore/quadrupeds`, `/explore/humanoids`,
  `/explore/self-driving`, `/explore/other` (and `/explore/home`): the
  Explore layout with the type preselected, its own title, a short
  introduction written by Robotheca, a breadcrumb, and quick links that
  narrow it (levels, Ready to build, Under €200, Has a photo) with counts.
  `/explore?category=arm` alone redirects there (one address per page).
- **Collections:** `/collections/<name>`, each a saved filter defined in
  code: `beginner`, `ready-to-build`, `under-200-euros`, `3d-printable`,
  `with-3d-model`, `commercial-use`, `guide-in-english`,
  `competition-robots`. Same layout, own title and introduction.
- **"From China" needs data we don't have.** Robotheca knows which survey
  found a robot (172 of 179 came from the China survey), not where its
  creator lives or works. Proposal: a database field `origin` (a country
  or region), filled from the survey a robot came from ("China" for the
  China survey, later "Japan", "South Korea"), shown as "Found in the
  survey of projects from China", editable by an admin, never guessed
  for imports by people (decision 5). Until there are other surveys,
  "From China" would hold almost everything, so it waits for the Japanese
  and Korean projects.
- **Search engines:** category and collection pages are indexable, with a
  canonical address, a page title and description each, and are listed in
  the sitemap. Filtered combinations of Explore get `noindex, follow`
  and a canonical to the closest category or `/explore` (ROBOTIS's shop
  does the same in its robots.txt for sorted and filtered addresses).
  Page 2 and later of an indexable page keep their own canonical.

## Grid and compact list

- **Grid** (as today): photo, type pill, name, two lines of summary,
  labels, level, buildability and its label, cost.
- **List** (new): one line per robot, three times denser: a 72 px photo,
  name, one line of summary, type, level, buildability label and score,
  "No license" when so, cost. On phones: photo, name and cost on the first
  line, the rest below.
- The view is in the address (`view=list`), so a shared link opens the
  same view, and no new cookie is needed (decision 6).

## Quality bars (unchanged)

- Lighthouse thresholds of `lighthouserc.cjs` (performance 0.9,
  accessibility 0.95, SEO 0.9, mobile and desktop) on
  `/`, `/explore` and one category page added to the list.
- WCAG AA: 44 px targets, visible focus, real links and buttons, labelled
  form fields, the count announced politely, no meaning by colour only.
- Server-rendered pages with real links for pages, filters and rows.
- Images: Next's optimizer with sizes per view, lazy below the first row
  or the first 4 cards; at most 24 cards per Explore page and 8 per row.

## What changes in the code

- `src/lib/robots/explore.ts`: `page` shows one page instead of all pages
  so far; `view` and new filters (buildability band, has a photo);
  category slugs; collections in a new `src/lib/robots/collections.ts`;
  home row selections (tested functions).
- Components: `RobotRow` (home row), `RobotListItem` (list view),
  `Pagination`, `SortMenu`, `ViewSwitch`, a shared `CatalogueLayout` for
  Explore, category and collection pages.
- Routes: `src/app/explore/[category]/page.tsx`,
  `src/app/collections/[name]/page.tsx`, redirects and canonicals, the
  sitemap.
- Data: `getRobotSummaries()` already loads every robot; fine at this
  size. Above about 1,000 robots, move filtering and paging into SQL.
- Tests: unit (query parsing, collections, rows), end-to-end (pages,
  phone filters, list view, shared links), Lighthouse with a category page.

**Effort (estimate):** 8 to 11 days: Explore and pagination 2–3, home rows
1–2, category and collection pages with SEO 2–3, list view 1, tests and
Lighthouse 2. The `origin` field and "From China": 1 more day.

## Decisions for the owner

1. **Numbered pages** (recommended: shareable, crawlable, light pages)
   or "Load more".
2. **Home rows:** the 5 themed rows, the collections band and one row per
   type with 5 robots or more (recommended), or only the 4 largest types
   on the home page and a "Browse by type" grid for the rest (a shorter
   page).
3. **"Beginner picks"** has 4 robots: keep it (recommended: it fills as
   creators set levels), or merge it into "Easiest to build" until it
   has 8.
4. **Addresses:** `/explore/<type>` and `/collections/<name>`
   (recommended).
5. **Origin:** add the `origin` field filled from each robot's survey
   and editable by an admin (recommended), and publish "From China" once
   there are other origins; or leave origin out.
6. **View:** in the address only (recommended, no new cookie), or also
   remembered per visitor.
7. **Default sort:** Most buildable (recommended: real scores, the best
   documented first), or Name as today.

## Research (2026-10-11, light, each robots.txt read first)

- **PCBWay project community** (robots.txt only blocks two crawlers): a
  "Select Category" menu and a sort menu (Trending, Score, Likes, Views,
  Discuss, Newest), in the address (`?category=`, `?sort=`). The page is
  made of rows: "Featured Projects" (3), "Projects of the week" (4, "View
  All"), "Nominees" (4, "View All"), sponsorships, questions, blog. —
  https://www.pcbway.com/project/
- **Elecrow project community** (robots.txt allows it, 30 s between
  requests): the list was not reachable without signing in
  (`/share/` gave a 404, `/share/sharepj/index` a sign-in page), so its
  layout was not observed. Its help page describes sharing, ordering a
  project and contests. — https://www.elecrow.com/share/help/index
- **ProtoPedia** (robots.txt allows all, but its terms, art. 6.6, forbid
  automated collection without approval: not fetched). From its help
  centre: works carry a status (idea, in development, finished,
  abandoned), and are found by technology and materials, tags and
  events. — https://protopedia.gitbook.io/helpcenter/cando1.md ;
  docs/surveys/community-ecosystem-2026-10-10.md
- **ROBOTIS shop** (robotis.us): filters in a left column ("Categories",
  "Brand", "Clear"), a sort menu (Featured, Most relevant, Best selling,
  Alphabetically A–Z and Z–A, Price low to high and high to low, Date old
  to new and new to old), a count ("386 products"), numbered pages and a
  "View as" switch; its robots.txt keeps sorted and multi-filter
  addresses out of search engines. — https://www.robotis.us/collections/all
- **ROBOTIS e-Manual**: six large entry tiles (DYNAMIXEL, DYNAMIXEL
  SYSTEM, EDUCATIONAL KITS, SOFTWARE, PARTS, FAQ) and a full sidebar tree.
  — https://emanual.robotis.com/
- **DeviceMart (South Korea)**: a vertical menu of 13 or more main
  categories, each with 15 to 40 subcategories (`/goods/catalog?code=…`),
  sorting in the address (`?sort=newly`), hashtag shortcuts (#로봇손,
  #얼굴인식, #LiDAR). — https://www.devicemart.co.kr/
- **Kocoafab (South Korea)**: a small catalogue of 7 classroom tiles with
  no search, filters or pages. — https://www.kocoafab.cc/edu/handout

Common pattern: themed rows with "View all" on the entry page; one list
page with a category menu, sorting in the address and numbered pages;
large shops keep filtered addresses out of search engines.
