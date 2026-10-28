# The claude.ai/design prototype, kept

A copy of every file of the claude.ai/design project "Robotheca site rebuild
prototype" (f3a0c8ad-5f35-452e-8376-f27ec7ca9814), saved on 2026-10-28 at
the owner's request: standalone Claude Design closes by 14 December 2026.
The redesign built from it is planned in docs/REDESIGN_PLAN.md.

## What is here

- **Turn 3, the one to build** ("Assembly manual, everyday version"):
  `Robotheca Overview.dc.html` (the board), `Robotheca Home.dc.html`,
  `Robotheca Explore.dc.html`, `Robotheca SO-101.dc.html`,
  `Robotheca Design System.dc.html`, and the pieces they use:
  `Manual Header.dc.html`, `Catalogue Card.dc.html`.
- **Earlier turns**: `Directions.dc.html` (turn 1: Bibliotheca, Assembly
  manual, Exhibition) with `Library *`, `Manual *` and `Exhibition *`;
  turn 2 with `Home`, `Explore`, `Robot Page`, `Hub *`, `Robot Card`,
  `Score Bar`, `Site Header`, `Site Footer`.
- **Data and runtime**: `hub-data.js` and `robotheca-data.js` (live data of
  27 October 2026, copied into the prototype), `support.js` (the .dc.html
  runtime: it loads React 18.3.1 and Babel 7.29.0 from unpkg.com, nothing
  from Claude Design).
- **The owner's brief and references**: `uploads/robotheca-pack-claude-design/`
  (`PROMPT-CLAUDE-DESIGN.md`, the two logo SVGs, five reference images).
- `.thumbnail`: the project's thumbnail (WebP).

## How the copy was made

Every file was read with Claude Code's DesignSync tool and written byte for
byte from what it returned (no retyping). That tool stops at 196,608 bytes,
so the five reference PNGs came back cut; each was taken from the owner's
own pack (Downloads/robotheca-pack-claude-design.zip) only after its first
196,608 bytes were found identical to the project's. The brief is identical
to the pack's. The two logo SVGs are the project's versions (they carry a
content-credentials block that the pack's 552-byte files do not).

## Opening it

The pages need a web server (they load each other by relative address):
from this folder, `python -m http.server 3130`, then open
http://127.0.0.1:3130/Robotheca%20Overview.dc.html. Checked on 2026-10-28:
Home (390 px), Explore and SO-101 (1440 px) render with no error.

Lint ignores this folder (eslint.config.mjs); Prettier ignores docs/.
