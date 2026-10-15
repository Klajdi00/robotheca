# Robotheca — Design system

The mockups in `/mockups` are the visual reference. Match their layout, spacing
and colors closely. Copy in the mockups is close to final; numbers and robot
names in them are **examples**, never ship them as real data.

## Brand
- Name: **Robotheca**. Logo ("Arm R", chosen by the owner on 2026-10-11 from
  six options): the letter R drawn as a robot arm, its strokes in the text
  color, a base, two hollow joints and a tool in the accent color, followed
  by the word "Robotheca" (weight 800). The browser-tab icon is the same
  drawing on a black tile (`src/app/icon.svg`). The mockups keep the first
  placeholder (a rounded rectangle with two "eyes").
- Tone: confident, friendly, plain words. Sentence case. No jargon on the home page.
- Images: robots shown on neutral backgrounds. Never put our logo on a robot.

## Colors
The black theme, chosen by the owner on 2026-10-16 from a side-by-side
preview (near-black like GitHub's and Hugging Face's dark themes, neutral
grey borders, white text, one blue accent); before it, navy chrome with
white catalogue areas. Every text colour below passes WCAG AA (4.5:1) on
its background; axe-core found no contrast failure on the home page,
Explore and a robot page at computer and phone width.

### Chrome surfaces (header, hero, robot page, dashboard, import)
| Token | Hex | Use |
|---|---|---|
| bg | #0B0B0C | page background |
| panel | #131315 | cards and panels |
| panel-2 | #18181B | inputs, tool rails |
| chip | #1F1F23 | tags, chips |
| border | #2A2A2F | panel borders, dividers |
| border-strong | #3A3A41 | outline buttons |
| text | #F5F5F6 | main text |
| text-2 | #D4D4D8 | secondary text |
| muted | #A1A1AA | labels |
| link | #58A6FF (hover #8CC4FF) | links |
| selected | #16233A | active nav item |
| success | bg #0F2A1B / text #86E0AA | "Public", "Tested", commercial OK |
| warning | bg #2C1E0F / text #F5B47A | missing files, license needed |

### Catalogue surfaces (cards, Explore, the home rows)
Named "light" from the earlier theme; black since 2026-10-16.
| Token | Hex |
|---|---|
| bg-light | #0B0B0C |
| card-light | #131315 |
| border-light | #2A2A2F |
| text-dark | #F5F5F6 |
| muted-dark | #A1A1AA |
| link-light | #58A6FF |
| image-bg | #1C1C20 |
| band | #111113 |

### Stage (behind a robot's photo, its 3D view and the simulator)
A radial gradient, the `stage` utility in globals.css.
| Token | Hex |
|---|---|
| stage | #1D1D22 |
| stage-edge | #0B0B0C |

### Accent
- **accent: #1F6FEB** (primary buttons, active tabs, progress). White text on it
  passes WCAG AA (4.6:1).

### Category pills
Humanoid #12233F/#9CC3FF · Quadruped #0D2A1A/#8EE3AE · Robot arm #33200B/#F7BD84 ·
Wheeled #12233F/#9CC3FF · Drone #24242A/#D4D4D8 · 3D printable #241640/#C9B5FF
(first value background, second text).

## Typography
- **Plus Jakarta Sans** 400/500/600/700/800 for everything.
  H1 hero 38–62px/1.03 weight 800; H1 pages 32–42px; section and row
  titles 21–26px 800; card titles 16px 700; body 15–17px; labels 13px.
- **IBM Plex Mono** (400 only, preloaded) for file names, versions,
  robot.yaml snippets and, since the 2026-10-11 refresh, the technical
  details: card spec sheets, counts, eyebrows and small uppercase labels
  (11px, letter-spacing 0.14em), page numbers. Never for sentences.
- **Caveat** is no longer used (the handwritten hero note left with the
  2026-10-11 refresh).

## Shape and spacing
- Radius: chips 6px, buttons and inputs 8px, cards 12px, panels 14px.
- 4px spacing scale. Page max width 1360px; side padding 40px (28px in app pages).
- Touch targets ≥ 44px. Visible focus ring (2px accent outline, 2px offset).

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
- **Rows** (home): title, a monospace note saying what the row holds, "See
  all" before the cards; at most 8 cards that scroll sideways with
  snapping (220px cards, 158px on phones).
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
- Home (`mockups/catalogue/home.html`, built 2026-10-11): a shorter dark
  hero on a blueprint grid with circuit traces (monospace eyebrow, H1,
  subtitle, search, type chips with real counts, a spec strip of real
  counts) → light body with rows: Featured, New on Robotheca, Easiest to
  build (no robot twice in these three), Beginner picks, Under €200, the
  Collections band, then one row per type with 4 robots or more → dark
  import call-to-action. Replaces the photo hero with the handwritten note,
  "Browse by category" and "How it works" of the first home mockup
  (removed 2026-10-11).
  - Quality floor (built 2026-10-15): Featured keeps its rule (a photo and
    a buildability of 70 or more); every other row holds only robots with a
    buildability of 50 or more (never one not scored yet), and its note
    says so; a type gets a row from 4 robots at 50 or more. "See all" still
    leads to every robot of the list: Explore and collections are unchanged.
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
