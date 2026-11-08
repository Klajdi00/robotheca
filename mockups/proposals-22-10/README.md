# Item 22.10: proposals (track C, 2026-11-08)

Three options for each of the four parts of item 22.10, for the owner to
choose from. Static mockups in the site's tokens (docs/DESIGN.md) and its
font (Archivo, SIL Open Font License, in `fonts/`); light theme. Nothing
here is built yet.

- Screenshots: `screenshots/<option>-desktop.jpg` (1440 px) and
  `<option>-phone.jpg` (390 px), both at scale 2.
- Mockups: `<option>.html`. Open them in a browser.
- **Examples, not data.** The images are the mockups' AI-made placeholders
  (`../assets`: never shipped), and the robot names and most counts are
  made up. The home figures (479 robots, 36 "Ready to build", 808 software
  projects, 79 AI models) are the last ones recorded in docs/HANDOFF.md and
  docs/STATUS.md (4 Nov 2026). The currency figures use the ECB rates in
  tests/fixtures/ecb-eurofxref-daily.xml (2 Oct 2026). Once built, every
  figure is read live, the way /numbers reads it.
- Rebuild: `node tools/gen.mjs <this folder>`, then
  `node tools/shoot.mjs <this folder>` (writes PNGs to `png/`; the
  committed files were converted to JPEG to keep the repository light).

| # | Part | Option |
|---|---|---|
| 1A | Numbers band | One line on a light band, under the headline |
| 1B | Numbers band | Ruled rows like the robot page's spec sheet, after the three steps |
| 1C | Numbers band | A ruled table of four figures, above the three steps |
| 2A | Collection cards | One photo on top of each card |
| 2B | Collection cards | A small photo at the side, text beside it |
| 2C | Collection cards | Three small photos across the top of each card |
| 3A | Collections search | Narrows the cards as you type |
| 3B | Collections search | Searches all robots; results open in Explore |
| 3C | Collections search | One box: narrows the cards, and "Search robots" opens Explore |
| 4A | Currency picker | In the rate note at the bottom of priced pages |
| 4B | Currency picker | A button in the header (inside the Menu on phones) |
| 4C | Currency picker | In the catalogue toolbar beside Sort, and "Change currency" on robot pages |

The options, their trade-offs and my recommendations are in
docs/tracks/c-site.md (Status, 2026-11-08).
