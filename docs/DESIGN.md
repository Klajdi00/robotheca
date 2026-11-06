# Robotheca — Design system

Since 2026-10-28 the reference is the "assembly manual" design: the files in
`docs/design/` (Turn 3: `Robotheca Design System.dc.html`, Home, Explore,
SO-101), built in five steps (docs/REDESIGN_PLAN.md). Every page reads like an
assembly manual: numbered, labelled and impossible to misread. Numbers and
robot names in the design files are **examples**, never shipped as real data.
Sections below marked "until step N" describe parts not rebuilt yet.

## Brand
- Name: **Robotheca**. Logo ("Arm R", chosen by the owner on 2026-10-11 from
  six options): the letter R drawn as a robot arm, its strokes in the text
  color, a base, two hollow joints and a tool in the accent color, followed
  by the word "Robotheca" (Archivo 800, width 125%, 19px). The browser-tab
  icon is the same drawing on a black tile (`src/app/icon.svg`).
- Tone: confident, friendly, plain words. Sentence case. No jargon on the home page.
- Images: robots shown on neutral backgrounds. Never put our logo on a robot.

## Principles (the design system)
1. Number what people act on: steps, parts, score criteria and list rows
   carry a number; sections carry a letter.
2. Rule, don't box: a 2px ink rule opens a section and 1px hairlines
   separate rows; only robot cards and photos get a frame.
3. Blue means do, or measured: the main button, step numbers, the score
   fill and the "Ready to build" stamp, never decoration.
4. Photos are figures: 4:3, on the light grey plate; never full-bleed.
- No shadows, gradients, glows, blurred backgrounds, rounded boxes in boxes,
  rows of big stat counters, monospace names, or giant display type.
- New screens (My workshop, Publish your robot, the 3D viewer) keep this
  design (the owner, 2026-11-04). No ready-made animated component
  libraries (Magic UI, React Bits, 21st.dev, Uiverse): shimmer buttons,
  glowing gradients and particles look AI-made and weigh on phones. One
  component idea may be borrowed when it truly helps: rebuilt in our style,
  its licence checked, the page's weight measured before and after.

## Colors
A first visit follows the device's setting (dark when the phone or
computer is in dark mode, light otherwise; the owner, 2026-11-06); the
visitor's choice with the header's button wins from then on
(`data-theme="dark"` on `<html>`, set before the page paints, kept in the
browser only). The blue fill is the same in both themes; only blue text
changes tone. Every text colour passes WCAG AA (4.5:1) on its background in
both themes: ink on paper 18.6:1, muted on paper 6.9:1 and on card 7.2:1,
link on paper 5.8:1, white on accent 4.6:1; dark: muted on paper 7.6:1, link
on paper 7.3:1. The accent #1F6FEB is never used for small text on paper.

### Surfaces and text (light · dark)
| Token | Hex | Use |
|---|---|---|
| bg | #FAF9F5 · dark #111113 | page background (paper) |
| panel | #FFFFFF · dark #18181B | catalogue cards, inputs (card) |
| panel-2 | #F1F0EB · dark #1E1E22 | hover backgrounds, tool rails |
| chip | #EEEDE9 · dark #232326 | tags, chips |
| border | #DAD8D1 · dark #2D2D31 | 1px row rules, empty score segments (hairline) |
| border-strong | #8F8C84 · dark #6B6B72 | outlines of controls (3:1) |
| text | #0B0B0C · dark #F3F2EE | text, 2px rules, secondary buttons (ink) |
| text-2 | #2B2D31 · dark #D9D8D3 | long text (guides, notes) |
| muted | #55585F · dark #A3A39D | secondary text, section letters, counts (ink-2) |
| link | #1A5CC8 (hover #0B0B0C) · dark #6EA2F9 (hover #F3F2EE) | links, the stamp (blue ink) |
| selected | #E4ECFA · dark #1B2B47 | selected rows |
| success | bg #E3F3E8 / text #1B6B38 · dark bg #0F2A1B / text #86E0AA | "Public", "Tested", commercial OK |
| warning | bg #FBECD9 / text #8A4510 · dark bg #2C1E0F / text #F5B47A | missing files, license needed |

### Catalogue surfaces (cards, Explore, the home rows)
The same paper, card and ink as above since the redesign.
| Token | Hex |
|---|---|
| bg-light | #FAF9F5 · dark #111113 |
| card-light | #FFFFFF · dark #18181B |
| border-light | #DAD8D1 · dark #2D2D31 |
| text-dark | #0B0B0C · dark #F3F2EE |
| muted-dark | #55585F · dark #A3A39D |
| link-light | #1A5CC8 · dark #6EA2F9 |
| image-bg | #EEEDE9 · dark #232326 |
| band | #F3F2ED · dark #161618 |
| index | #D3DFF3 · dark #233350 |

`index` is the ruled line inside catalogue cards only.

### Photo plate (behind a robot's photo, its 3D view and the simulator)
Flat, no gradient: the `stage` utility in globals.css.
| Token | Hex |
|---|---|
| stage | #EEEDE9 · dark #232326 |
| stage-edge | #EEEDE9 · dark #232326 |

### Accent
- **accent: #1F6FEB** in both themes (the main button, step numbers, the
  score fill). White text on it passes WCAG AA (4.6:1); its hover is
  #1A5CC8.

### Category pills (until step 4: the redesign keeps type as plain text)
Humanoid #E4ECFA/#1A4FA8 · Quadruped #E3F3E8/#1B6B38 · Robot arm #FBECD9/#8A4510 ·
Wheeled #E4ECFA/#1A4FA8 · Drone #ECEAE4/#3A3D43 · 3D printable #EEE8FB/#5B3BA8
(first value background, second text). In the dark theme the earlier ones:
humanoid and wheeled on #12233F with #9CC3FF, quadruped on #0D2A1A with
#8EE3AE, arm on #33200B with #F7BD84, drone on #24242A with #D4D4D8, 3D
printable on #241640 with #C9B5FF.

## Typography
- **Archivo** (one variable file, weights 100–900, width 62–125%) for
  everything: condensed (width 62%) for figures, normal for reading,
  expanded (112–125%) for the wordmark and section titles. Tabular figures.
  Headline 32–52px 800 / 1.05, tracking −3% (the largest type on any page);
  robot name 32–44px 800; section title 22–26px 800, tracking −2%;
  subtitle 20–24px 700; lead 19–22px; body 16–17px / 1.55; meta and labels
  13–15px 600; figures 800 at width 62% (quantities 26px, step numbers 30px,
  totals 36–48px).
- **JetBrains Mono** 400, 12–13px, only for commit hashes and file paths.
- Plus Jakarta Sans and IBM Plex Mono left with the redesign.

## Shape and spacing
- Radius: chips 2px, buttons and inputs 2px, cards 0px, panels 0px. Round
  only for callout dots.
- Lines: a 2px ink rule under the header, section titles and table heads; a
  1px hairline between rows; a 1px index-blue line inside catalogue cards; a
  3px double rule above a bill of materials' total.
- 4px spacing scale. Page max width 1408px: 1296px of content and a side
  margin of 20px on phones, 4vw, 56px at most. Sections 40px apart on
  phones, 72px on desktops at most.
- The header is 64px over a 2px ink rule; below 1100px its links fold into
  a Menu button. Explore's filters fold below 960px; a bill of materials
  stacks below 820px.
- Touch targets ≥ 44px (the design allows 40px; the site keeps 44px).
  Visible focus ring (2px accent outline, 3px offset).

## Components
- **Buttons:** primary (accent bg, white, 700); outline (border-strong, text);
  light button on dark (white bg, dark text).
- **Robot card:** image area 128px high on image-bg with a category pill at
  bottom left (no photo: the placeholder on a light blueprint grid); name,
  two-line summary, labels as chips with a status dot, then a spec sheet in
  IBM Plex Mono separated by a 1px line: Level, Buildability n/100 with its
  label and dot, Cost (other currencies: "≈ €X (ECB rate, date)" on a
  second line). Real data only; no stars or ratings until real reviews
  exist. Hover and keyboard focus: accent border with the accent glow.
- **List row** (Explore `?view=list`): 80px photo, name, one-line summary,
  then type, level, score and label, labels, cost; on phones the photo,
  name and cost first, the rest below.
- **Status dots** (2026-10-11): a 6px dot with a 3px halo beside a label:
  green (quadruped pill colours) for "Ready to build"; amber (arm pill
  colours) for "Buildable with some effort", "Well documented, …", "Work in
  progress" and "No license"; blue for "Competition robot"; grey for
  "Incomplete documentation". Never the only sign: the words are always
  there.
- **Technical details** (2026-10-11, "more modern and robotic", within these
  tokens): crisp 1px borders; a blueprint grid (CSS gradients in
  border and border-strong, 24px and 96px) on dark heads, faded with a mask;
  a light grid (border-light, 16px) behind photo placeholders; inline
  circuit traces behind the home hero on wide screens; a restrained accent
  glow (1px accent ring and a soft accent shadow) on hover and focus of
  cards and chips. Decoration is CSS or inline SVG: no image requests, no
  new fonts or scripts. Transitions only when reduced motion is not asked.
- **Icons:** inline 24px line icons, stroke 2 (src/components/ui/icon.tsx),
  always beside words or with a hidden label.
- **Catalogue toolbar:** search (part of the filters form, so it keeps the
  filters), "Filters" (phones), a sort menu (links in a disclosure) and the
  Grid/List switch (links, the current one dark). Everything is in the
  address; no script needed.
- **Pagination:** numbered page links (44px squares, the current one in
  accent), first, last and the neighbours of the current page, "…" for the
  rest; Previous/Next with rel prev/next; on phones "Page 2 of 8" between
  the arrows.
- **Home sections** (the redesign, 2026-10-29): a section title on a 2px
  ink rule with what sits at its right (a count, "See all"); robots shown
  as photos, each tile a link, never as text lists (the owner found the
  numbered lists lifeless, 2026-10-29); a one-line note under a dated row
  saying what it holds.
- **Panels:** panel bg, 1px border, 14px radius, 20px padding, title 18–19px 800.
- **Tabs:** text buttons with a 2px accent underline when selected.
- **3D viewer:** dark radial background, vertical tool rail on the left
  (Rotate, Pan, Zoom, Explode, Hide, Measure), part card on the right,
  3D/AR toggle bottom left (AR disabled until built), full-screen top right.
- **Score:** number + breakdown bars; weakest item highlighted with a hint.
- **Empty states:** dashed border box, one sentence explaining, one action.

## Pages (see mockups)
- **Navigation:** the menu only links to pages that exist (Explore, Import from
  GitHub, Docs, each added when its page is built). Never link to a 404.
  Components, AI models and Community from the home mockup wait for their pages.
- Home (the redesign's step 3, 2026-10-29, from `docs/design/Robotheca
  Home.dc.html`; served at "/" from its ready copy, HOME_COPY_PATH): the
  headline "Build your own robot. The plans are free." (the approved one,
  the owner's choice of 2026-10-29) and, under it, "N open-source robots
  you can actually build" with the live count (for search engines); six
  robot photos (4:3, name, type, cost with "≈ €"), the admin's
  featured robot first with its credit; the search, on phones the line
  "Robots · Software · AI models" with live counts, "Robotheca doesn't
  sell robots" and "Try" searches shown only when they find robots; the
  three steps; "Ready to build" cards (two rows of 5 or 4, three of 3 or
  2); "Browse by type" (thumbnail, name, count); "Trending this week" (the
  first robot large with its summary, the next four smaller, ranked) and
  "New this week" (or "New on Robotheca", a row of photos with the day
  each was added), robots with a photo only; the collections as photo
  tiles (one robot's photo, name, count, "SO-101 and 10 others"), the
  collections by origin and guide language and any without a photo as a
  line of links; the blue import band, whose box fills the import page's;
  the rate note.
  - Quality floor (2026-10-15): the photos, the types' thumbnails and the
    trending and new rows hold only robots with a buildability of 50 or
    more; a collection tile's photo comes from a robot scored 80 or more
    (lower down, stored "photos" included slides, diagrams and a joke
    picture), never the same robot, photo or name in two tiles; "Ready to
    build" has its own rule. Explore and collections are unchanged.
  - 3D renders (the owner, 2026-10-29): a stored picture that is a render
    (a robot with no real photo, src/lib/robots/photos.ts RENDERS) says
    "3D render" on the image wherever it is shown (cards, home, robot
    page caption "3D render, not a photo", the share card); the six home
    photos, the types' thumbnails and the collection tiles take a real
    photo first and a render only when nothing else fits.
- Robot page (the redesign's step 4, 2026-10-29, from `docs/design/Robotheca
  SO-101.dc.html`): breadcrumb; the photo on its grey plate (credit under
  it, "View in 3D", "Try it in the browser", AR) beside the spec sheet:
  what the license allows, the "Ready to build" stamp when it is, the
  name, type, summary, then ruled lines (buildability as one bar per
  scored part with its number, estimated cost with "approx. €", level,
  times, parts, tools, both licenses, commercial use, works with, tested,
  the creator's specs), the notices (no license, work in progress, the
  commercial-use note, closed parts, executable files), "Download the
  files, free" and "Fork on GitHub", where it comes from at which commit.
  "On this page" letters the sections: What to buy (the parts table with
  quantities in condensed figures, unit price, amount, shop, a double
  rule above the total; a list of lines on phones; filters and search
  from 9 lines; "Robots to build"; the board to order), Why it scores N,
  Build it (the creator's steps, then the whole guide), Wiring and
  electronics, What it can do, Works with AI, Software, Free files,
  Community; then other robots of the type (with a photo first) and the
  rate note. Robots hosted outside GitHub get the same layout with their
  own facts (hosted-elsewhere.tsx).
- Explore, category pages and collections (`mockups/catalogue/explore.html`,
  `explore-list.html`, `category.html`): a dark page head (breadcrumb,
  title, introduction, "Narrow down" links with counts), then the filters
  column (a bottom sheet behind "Filters" on phones) beside the toolbar,
  the count with the page and sort, removable chips, 24 robots per page
  and the pager; "More to explore" links at the bottom.
  - Collections by origin (`/collections/from-china`, `from-japan`,
    `from-south-korea`… one per country `src/lib/robots/origin.ts` can
    name) and by guide language (`guides-in-chinese`, `guides-in-japanese`,
    `guides-in-korean`: guides shown machine-translated, never a guide
    without a license), built 2026-10-15: linked (home band, Explore,
    `/collections`, sitemap) only from 4 robots, like the type rows. Below
    that, the address still answers (its robots, or the designed empty
    state) and is not indexed. Their wording: robots by organisations and
    labs based there, an individual maker's country never guessed; guides
    machine-translated into English by Robotheca, with a link to the
    original on each robot page. The filters column has "Guide translated
    from" beside "Origin".
- `robot.html`: top nav; left section menu (collapses into a horizontal scroll
  on phones); header with tags, Fork/Download (Star after login), licenses; viewer; specs row;
  parts list + build guide; right column with project info, quick links, community.
  - The commercial-use note and the closed parts sit **right under the
    licenses** in the header, as warning notes, never lower down the page.
  - Every photo is credited under it: "Photo: @owner · <hardware license> ·
    source file" (the file at the pinned commit). Images in a repository are
    design documentation, so the hardware license applies.
  - No photo: a neutral panel with a robot outline and "This repository has
    no photo of the robot yet" (cards: "No photo yet").
  - Links inside a sentence are underlined; standalone links may rely on
    colour and position.
- `import.html`: 4-step indicator, repo URL field, "files we found" list with
  found/missing states, pre-filled robot card form with AI-guessed fields
  highlighted and required hardware license.
- `dashboard.html`: left sidebar app layout, search bar, stat tiles (real data
  only), continue building with progress, build preview, recent projects,
  contributions, quick actions, community activity.

## Images in the mockups
The robot images in `mockups/assets` are crops of AI-generated concept renders.
They are **placeholders**: do not ship them. Real robots use their own photos or
renders, so every layout must still look good with plain or imperfect images
(use object-fit rules and neutral image backgrounds).
