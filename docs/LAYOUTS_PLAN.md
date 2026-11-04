# Clearer page layouts: the plan (item 22.21)

The owner's request of 2026-11-04: robot pages organised the way OSHWHub
organises a project, software and AI model pages the way Hugging Face
organises a model page (their structure, never their look), in the
"Assembly manual" design. Prototype first, nothing live without the
owner's go.

## The prototype (local branch layouts-1104, e0cdbaf, never pushed)

Screenshots at 360 px, 390 px and desktop, light theme, sent 2026-11-04
(no page scrolls sideways at 360 px).

- **Robot page (SO-101)**: a section bar that stays at the top (Overview,
  3D, Build guide, Parts (BOM), Files, Licence and credits, and
  Simulation when Try it in the browser works), the section in view
  underlined; on phones one "Jump to" button opens the list. On desktop a
  column beside the sections stays in view: cost, level, licence,
  commercial use, buildability with the Ready to build stamp; Download,
  Fork on GitHub, Favourite; 5 related robots. The build guide comes
  before the parts; a new "Licence and credits" section. Every section
  stays on one page (Google and visitors without JavaScript keep it all).
- **Software and AI model pages (LeRobot, OpenVLA)**: a header with kind,
  name, maker and source, the tags as one plain line, the summary, every
  label as a ruled notice, the note, Open on GitHub and Favourite; Facts
  and Licenses on the side (under the header on phones); sections
  A Overview, B Files and versions, C Works with, D Use it.
- Real data only. Not stored yet, so shown as a designed empty state:
  Hugging Face parameters, downloads and likes; GPU memory as a figure;
  ROS 2 distributions; the README or model card itself; the install
  command. GitHub stars come from the stored check, with their day.

## Effort to finish (after the owner's go on the structure)

| Step | What | Effort |
|---|---|---|
| 1 | Robot page: the bar, the side column, the new sections, both themes, browser tests updated (the "On this page" tests, the header's key facts) | 1 day |
| 2 | Software and AI model pages: the layout as prototyped, both themes, browser tests ("Robots that can run it" becomes "Works with") | 1 day |
| 3 | Hugging Face figures (parameters, downloads, likes): its API terms and robots.txt read first, a cached job within its limits | 1 day |
| 4 | Install commands and loading snippets: copied word for word from each creator's docs with the page they come from, checked by a person, the most-viewed entries first | 2 days for the first 100 |
| 5 | README or model card in Overview, credited, under its licence (as robot READMEs are), only when the licence allows | 1–2 days |

Steps 1 and 2 can go out together; 3 to 5 follow, one go each.

## Decisions for the owner

1. The structure itself: robot page as prototyped (recommended: yes).
2. On desktop, the key facts both in the header and in the side column,
   or in the side column only (recommended: side column only, the header
   keeps the photo, name and summary).
3. README or model card text in Overview: docs/SOFTWARE_PLAN.md says
   "linked, never copied"; showing it means copying it under its licence
   (recommended: yes, only under licences that allow it, as for robots).
4. Install commands: copied from the creator's docs and checked by a
   person (recommended: yes, top 100 first).
