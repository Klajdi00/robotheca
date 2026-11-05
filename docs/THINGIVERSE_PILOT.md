# Thingiverse pilot (2026-11-05): one robot page built their way

The owner's request of 2026-11-05: before Thingiverse (MyMiniFactory) gives
Robotheca an API key, show them one real robot page built on their
condition: Robotheca keeps the full build information (guide, photos,
parts list), but every file link and download of a Thingiverse design goes
to that design's page on Thingiverse. **Local only, nothing live without
the owner's go.** No request was made to thingiverse.com: its facts are
the owner's copy of the page.

## The design

"Solo-8 Open Torque-Controlled Quadruped Robot",
https://www.thingiverse.com/thing:7424257, by TomKnox, published
2026-10-19. Its source files: github.com/ToolKnox/hawkridge-odri-solo8-
open-quadruped-robot (read at e039d92, GitHub API, 2026-11-05); a remix of
Solo-8 (Quadruped Robot 8dof v2), open-dynamic-robot-initiative/
open_robot_actuator_hardware (read at 66af152).

## What was found

- **Licences**: both repositories' LICENSE is BSD-3-Clause, and the
  remix's file is the original's, byte for byte ("Copyright (c) 2019, New
  York University and Max Planck Gesellschaft. All rights reserved.").
  Thingiverse lists the design as "licensed under the BSD License"
  (BSD-2-Clause). The page shows the files' BSD-3-Clause, says what
  Thingiverse lists beside it, and keeps the original's notice.
- **The creator**: GitHub login ToolKnox, name "Tom", no bio or link; the
  README never mentions Thingiverse. Not confirmed to be Thingiverse's
  TomKnox: each name is credited where it appears, and the page says
  Robotheca has not confirmed they are one person.
- **The photo**: the remix's images/cover.jpg is the original Solo-8 photo,
  resized (open_robot_actuator_hardware mechanics/quadruped_robot_8dof_v2/
  images/solo8_v2_3.jpg): credited to Felix Grimminger and the Open Dynamic
  Robot Initiative, BSD-3-Clause, with the original file
  (src/lib/robots/photo-licenses.ts).
- **Solo-8 is not on Robotheca**: the page says "Remix of Solo-8 (Quadruped
  Robot 8dof v2)" and "Based on" links to the original's GitHub. Importing
  Solo-8 itself is a separate step.
- **No priced parts list on GitHub**: the BOM is a PDF on Thingiverse only.
  "What to buy" says so and links there; no cost is invented, so the page
  is not "Ready to build" (score 63, "Buildable with some effort").
  Placeholders for what is only on Thingiverse: the build guide PDF, the
  BOM PDF, the 32 STL files, the Thingiverse photos.

## How it is built (local preview: THINGIVERSE_PILOT=1)

- src/lib/robots/thingiverse.ts: the design typed by hand (thing id,
  creator, date, licence as listed, what is only there), matched by its
  GitHub repository; off unless THINGIVERSE_PILOT=1 (the server never sets
  it).
- src/lib/robots/links.ts: every file, folder, zip and fork link of such a
  design goes to its Thingiverse page, also inside the 3D viewer (filesOn);
  images still load from GitHub.
- The page: "Download on Thingiverse", "Source files on GitHub", a
  text-only "Partner: Thingiverse" badge (no logo until their brand rules),
  "Source: Thingiverse, thing:7424257, by TomKnox (published 19 October
  2026)". The issues and pull-requests links stay on the creator's GitHub;
  the 3D view loads the creator's files from GitHub to show them, as images
  do.
- Imported into the local database only (docs/batches/
  thingiverse-pilot-solo8.json, never run on the server).

## The real import, once Robotheca has the key (estimate, to confirm with their documentation)

- **Calls per design**, as their API is usually described (to confirm
  against their documentation once we have it; none read today): the
  thing (name, creator, licence, dates, remix flag), its files (names,
  sizes; the downloads stay links), its images, its remix ancestors (to
  credit the original), the creator's profile (name and page). About 5
  calls per design, once, then again only when the change feed says it
  changed.
- **The change feed (their Tier 2)**: a worker job every hour reads the
  feed; a design deleted or made private is taken off Robotheca within 24
  hours (unpublished, its record kept for the reports' history), a changed
  licence goes back to a person before the page shows it, a changed file
  list is read again.
- **Crediting creators**: the creator's Thingiverse name exactly as shown,
  linked to their Thingiverse profile; the remix's originals credited by
  name with their own licences and notices; a GitHub account named only
  when the creator links it; photos credited to whoever made them; the
  badge as their brand rules say.
- **What it needs from the owner**: a new source platform (THINGIVERSE) on
  robots, a new data format; the API key in the server's .env (the owner
  adds it); Thingiverse's terms for showing their images (re-encoded like
  GitHub's, or loaded from their servers) and for the feed.
- **Effort**: about 5 to 6 days. The platform and the design's record
  (1 day), the importer from their API with the licence and photo rules
  (2 days), the change feed and removal within 24 hours (1 day), credits
  and the badge (half a day), tests and a dry run on 20 designs read by a
  person (1 day).

## Their condition, applied (2026-11-05, evening)

The owner, after the first live version: every link that leaves Robotheca
goes to the design's page on Thingiverse; no 3D viewer on Robotheca. The
rule holds for every Thingiverse design (thingiverse.ts), with a browser
test (tests/e2e/thingiverse.spec.ts: on such a page, no link to github.com,
every link leaving goes to thing:… or a licence's text on spdx.org, no 3D
viewer or Try it, and its files and Try it pages send the visitor on).

**Before** (the live page, deploy e398f80), links leaving Robotheca:
"Source files on GitHub" and the source line (the repository, twice), the
creator @ToolKnox (github.com/ToolKnox), "Issues on GitHub" and "Pull
requests on GitHub", Solo-8's repository (the remix and the photo's
authors), the original's LICENSE file and its photo file on GitHub; the
3D viewer showed the files on Robotheca (a stored preview, and the
originals from GitHub on request); "pinned to commit" and "at commit" on
the page.

**After**: thing:7424257 seven times (Download on Thingiverse, twice; View
in 3D on Thingiverse; Ask the creator on Thingiverse; the source line;
the parts list and files notes) and spdx.org three times (BSD-3-Clause).
Names as text: TomKnox, ToolKnox on GitHub (not confirmed to be one
person), Felix Grimminger and the Open Dynamic Robot Initiative, the
original's notice in full. No commit, no "Last checked on GitHub". The
parts list's shops, the creator's other links and the order board show no
link on a Thingiverse design. Its files and Try it pages redirect to the
design's page. "Open source · free files" is back (the page now reads its
own summary, listed or not).

Still loaded from GitHub, for display only: the photo (through Robotheca's
image service), and the photos of the "Other quadrupeds" robots at the
bottom (other robots, not this design). The site footer keeps Robotheca's
own accounts (GitHub, Instagram, TikTok, X), as on every page.

Software it names: ODRI's Master Board is in the catalogue
(/software/odri-master-board): an editor's link to it, without a file
reference (which would link to GitHub). ODRI's control interface
(odri_control_interface) is not in the catalogue: named, not linked.
