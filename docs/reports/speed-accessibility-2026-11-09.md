# Speed and accessibility before the press week (track C, 9 November 2026)

The brief's item 5: the public pages, those lighthouserc.cjs checks and
those it leaves out, on a **local production build** (`next build`, `next
start`) of the screenshot database (made-up robots and software, named
"Test …"). No GitHub minutes used.

## In short

- **Accessibility**: axe (WCAG 2.0, 2.1 and 2.2, levels A and AA) on 29
  pages at 390 px light, 390 px dark and 1440 px: **no violation in 87
  page views**; no sideways scroll; keyboard focus visible on the first 12
  stops of every page; one link under 44 px, fixed.
- **Speed**: under Lighthouse's own phone conditions, every page's largest
  paint is **under 1.1 s** and its layout shift **at most 0.002** (after
  one fix: Explore's was 0.106). The blocking time while the page's script
  starts is 117 to 308 ms (Google's "good" is under 200 ms): the one figure
  to watch, on the home page, Explore and robot pages.
- **Two fixes**, both in track C's own code: the currency picker now holds
  its place from the first paint (it pushed Explore's results down on
  phones), and "At a glance"'s "Where it comes from" link is 44 px tall.

## Not Lighthouse itself

Lighthouse is not installed in the repository: GitHub's check fetches it
(`npx --yes @lhci/cli@0.15.1`), and running that here was refused by this
session's safety rules. So the same measures were taken directly in
Chromium (Playwright, already installed), under Lighthouse's mobile
conditions: a 412 px phone, slow 4G (150 ms, 1.6 Mbit/s down, 750 kbit/s
up) and a CPU four times slower. These are the figures Lighthouse's
performance score is made of, not the score. **To have the scores**: run
the scratch config of this pass (24 pages) with Lighthouse on the owner's
computer, or add the missing pages to lighthouserc.cjs for one run of
GitHub's check with `lighthouse: true` (about 15 minutes of the check).

What these figures cannot show:

- **Photos**: robot photos come from GitHub through Next's image service;
  here they were answered at once from local placeholder photos (no
  request leaves this machine), so a real photo's download time is not in
  the largest paint. On the live site a robot photo is resized once, then
  kept 30 days (docs/load-tests/2026-11-09-report.md).
- **Real data**: the screenshot database holds 16 made-up robots and two
  software entries; the live lists hold 491 robots and 913 software and AI
  model pages. Explore, /whats-new and the software lists are paged (24 a
  page), so their size does not grow with the library, but /whats-new
  links every robot and software page (2.5 MB of HTML live, the Search
  Console review): worth one live measurement.
- **Signed-in pages** (/account, /account/workshop, /admin): not part of
  this pass (not public).

## Speed, page by page

Phone: Lighthouse's mobile conditions. Desktop: no slowing. "Sent": all
the bytes of the page's first load on a phone, compressed, and of them the
scripts.

| Page | Phone: first paint / largest paint | Phone: shift | Phone: blocking | Desktop: largest paint / blocking | Sent (KB, of which script) |
|---|---|---|---|---|---|
| / | 0.98 s / 0.98 s | 0.002 | 274 ms | 0.15 s / 0 ms | 532 (162) |
| /explore | 0.95 s / 0.95 s | 0 | 236 ms | 0.14 s / 0 ms | 515 (161) |
| /explore/robot-arms | 0.88 s / 0.88 s | 0 | 272 ms | 0.15 s / 0 ms | 443 (161) |
| /explore?q=arm | 0.86 s / 0.86 s | 0 | 274 ms | 0.17 s / 0 ms | 455 (161) |
| /robots/test-arm-1 | 1.07 s / 1.07 s | 0 | 308 ms | 0.16 s / 0 ms | 505 (250) |
| /robots/test-hexapod-5 | 0.95 s / 0.95 s | 0 | 257 ms | 0.15 s / 0 ms | 499 (250) |
| /parts | 0.84 s / 0.84 s | 0 | 186 ms | 0.12 s / 0 ms | 390 (165) |
| /import | 0.86 s / 0.86 s | 0 | 146 ms | 0.10 s / 0 ms | 405 (161) |
| /privacy | 0.86 s / 0.86 s | 0 | 117 ms | 0.08 s / 0 ms | 396 (158) |
| /collections | 0.86 s / 0.90 s | 0 | 241 ms | 0.15 s / 0 ms | 517 (163) |
| /collections/under-200 | 0.91 s / 0.91 s | 0 | 134 ms | 0.14 s / 0 ms | 492 (161) |
| /press | 0.87 s / 0.87 s | 0 | 137 ms | 0.17 s / 0 ms | 608 (161) |
| /numbers | 0.84 s / 0.84 s | 0 | 270 ms | 0.09 s / 0 ms | 389 (158) |
| /robotheca-yaml | 0.98 s / 0.98 s | 0 | 165 ms | 0.12 s / 0 ms | 414 (159) |
| /software | 0.86 s / 0.86 s | 0 | 174 ms | 0.11 s / 0 ms | 392 (161) |
| /ai-models | 0.84 s / 0.84 s | 0 | 134 ms | 0.12 s / 0 ms | 386 (161) |
| /software/screens-pathfinder | 0.90 s / 0.90 s | 0 | 189 ms | 0.12 s / 0 ms | 501 (207) |
| /search?q=arm | 0.88 s / 0.88 s | 0 | 146 ms | 0.15 s / 0 ms | 432 (161) |
| /guides | 0.85 s / 0.85 s | 0.001 | 117 ms | 0.08 s / 0 ms | 418 (161) |
| /guides/cheapest-humanoids | 0.84 s / 0.84 s | 0 | 159 ms | 0.10 s / 0 ms | 396 (158) |
| /whats-new | 0.84 s / 0.84 s | 0 | 126 ms | 0.10 s / 0 ms | 380 (158) |
| /start | 0.84 s / 0.84 s | 0 | 119 ms | 0.13 s / 0 ms | 388 (161) |
| /score | 0.84 s / 0.84 s | 0 | 121 ms | 0.08 s / 0 ms | 379 (158) |
| /about | 0.86 s / 0.86 s | 0 | 195 ms | 0.08 s / 0 ms | 399 (161) |

One run per page (the blocking time varies by about 30 to 50 ms from run
to run; Explore's measured 204 ms in the first run, 236 ms in the second).

## Accessibility

29 pages: the 24 above, /terms, /legal, /login, an unused software page
and the "Page not found" page; each at 390 px light, 390 px dark and 1440
px light, signed out.

- **axe**: tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa: 0 violations.
- **Sideways scroll**: none.
- **Targets under 44 px** (the project's rule; WCAG 2.2 asks 24 px): one,
  "Where it comes from" in a software page's "At a glance" (23 px),
  **fixed**. The collection cards' titles measure 20 px but their link
  covers the whole card (a stretched link): not a finding. Links inside a
  sentence are exempt, as WCAG's inline exception says.
- **Keyboard**: the first 12 stops of every page at 1440 px each show a
  focus outline.

## Findings and fixes

1. **Fixed: Explore's results moved down on phones** (a layout shift of
   0.106, Google's limit is 0.1). The currency picker beside Sort (item 2,
   4C) appeared only once the page's script ran, and on a phone it takes
   two lines. It now holds its place from the first paint, inactive until
   the script runs (src/components/robots/currency.tsx). Explore's shift
   after the fix: none.
2. **Fixed: "Where it comes from"** in "At a glance" was 23 px tall; now
   44 px (src/components/software/at-a-glance.tsx).
3. **To watch, not fixed: the blocking time on phones** (236 to 308 ms on
   the home page, Explore, its category pages and robot pages). It is the
   page's script starting on a slow phone: about 160 KB of script on every
   page, 250 KB on robot pages (the 3D viewer's panel, the parts list's
   filters and the currency). Below 600 ms it costs a few points of
   Lighthouse's score, no more; lowering it means loading parts of the
   robot page's script later, a change for after the press week.

## How it was run

The scratch scripts (not in the repository; track C's scratchpad):
perf.cjs (the speed figures), a11y.cjs (axe, sideways scroll, targets,
focus), shift.cjs (which elements move). The build: `npm run build`, then
`npm run start` on port 3100, with DATABASE_URL set to the screenshot
database.
