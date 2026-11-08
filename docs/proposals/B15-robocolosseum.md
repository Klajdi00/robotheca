# B15: RoboColosseum on Robotheca: research and a proposal

For the owner, 2026-11-08 (track A). **Research and a proposal only:
nothing is built or on any page.** This session may not read outside
sites (docs/tracks/README.md), so what follows is what the repository
already records, what Robotheca can do with it, and the exact list of
pages the lead reads (robots.txt first, on its own, for each site)
before anything is built.

## What we know today (from the owner's message of 2026-11-04)

From docs/OWNER_QUEUE.md (item 22.26, Part B, 15), in the owner's words:
RoboColosseum launched on 2026-11-04, an open real-world robot
evaluation by Hugging Face, BitRobot Network, the Singapore Embodied
Intelligence Center and Jiafei Duan; 100+ real robots such as SO-101,
Unitree G1, YAM and Franka; 140+ scenes; every rollout open on the
Hugging Face Hub; paper arxiv.org/abs/2611.02497.

None of this has been read from the sources by Robotheca yet. Nothing
below repeats a figure on a page until the lead has read it at its
source.

## What exists in Robotheca that this can use

- **The software catalogue** has a type for tools (SoftwareType TOOL), a
  platform for sources outside GitHub (SoftwarePlatform OTHER), and
  separate licences for code, model weights and assets (codeLicense,
  weightsLicense, assetsLicense), each read from the project's own files.
  An evaluation tool fits as a catalogue entry without any change.
- **Hugging Face is already read** through its official API for AI model
  figures (src/lib/software/hub.ts: huggingface.co/robots.txt allows
  everything, read on 2026-11-06; /bot names it). Reading a results page
  would be a new use: /bot's promises are read first, and the new source
  added there before any job reads it (lessons).
- **Robot and AI model pages** can hold links an admin adds after
  checking them (as "Order this board" does, Robot.orderLinks), but there
  is no place for "tested in the real world" links yet.
- **arXiv**: export.arxiv.org's robots.txt disallows every robot (the
  lead, 2026-11-08, docs/tracks/b-sim-scout.md). The paper is linked,
  never read by a script; a person reads it in a browser.

## The proposal

### (a) RoboColosseum in the software catalogue

A catalogue entry, as an evaluation tool (type TOOL, category "Humanoids
and learning"), made the usual way: its source pinned to a commit, its
licences read from its own licence files (code, and separately the
results' licence when the rollouts are a dataset), its organisations
named. If its code is on GitHub, the weekly software check covers it like
any entry; if not, platform OTHER and a check by hand.

**Effort: ¼ day** once the lead has read its repository and licence
files (below).

### (b) "Tested in the real world" on robot and AI model pages

One line, only on pages with results:

> **Tested in the real world:** RoboColosseum evaluated SO-101
> [see the results on Hugging Face].

- **Links only**: no score, ranking, success rate or any number from the
  results, until the licence of the results is known and allows it (the
  brief: "no data or numbers copied").
- **Only when results exist** for that robot or model, each link checked
  by a person before it shows (an admin adds it, like "Order this
  board"), with the day it was checked. Robots match by what RoboColosseum
  names (SO-101), never guessed from a similar name (lessons: match a
  robot by its repository).
- On AI model pages, the same line for the policies it evaluated, when
  the model's page on Robotheca is the same model (same Hugging Face
  repository).
- The weekly link check (src/lib/links/) can watch these links, once
  huggingface.co is added to its allow-list after a person reads the
  terms (its rule today).

**Effort: 1 day**: a small table of checked links (robot or entry, the
address, the label, who checked it and when), the line on both pages, the
admin's form, tests, phone checks. It touches the robot page (a shared
file: one component of my own, one import, the lines that place it).

**Total: 1¼ days**, after the lead's reading.

## For the lead: what to read first, and what to note

For each site, its robots.txt first, on its own; a block on AI crawlers
is a no (a person then reads in a browser):

1. **RoboColosseum's own site** (its address is in the paper or on
   Hugging Face): what it is, who runs it, its terms of use.
2. **Its code** (GitHub or elsewhere): the repository, its licence file
   at a commit, its organisation. Needed for (a).
3. **The results on the Hugging Face Hub**: the organisation and the
   datasets of rollouts, each dataset card's licence. Needed before any
   number is ever shown, and to know whether the results pages may be
   linked per robot.
4. **The list of robots and policies evaluated**: their exact names, to
   match SO-101 and the others to Robotheca's pages by repository, and
   the models to Robotheca's AI model pages by Hugging Face repository.
5. **The paper** (arxiv.org/abs/2611.02497): read by a person in a
   browser (arXiv disallows robots), only for what the pages above do not
   say.

Note for each: the address, the day read, the licence as the file states
it, and anything unclear (never a legal claim).

## Questions for you

1. **(a) the catalogue entry**: yes, once the lead has read its licence
   files? *Recommended: yes.*
2. **(b) "Tested in the real world" links**: yes, links only, each added
   by a person after a check? *Recommended: yes.*
3. **Numbers later**: if the results' licence allows reuse, should pages
   one day show a result (a success rate, with its date and a link)? A
   later proposal; *recommended: links only until then*.
