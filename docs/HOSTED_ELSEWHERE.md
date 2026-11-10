# Robots hosted outside GitHub: plan (2026-10-24)

**2026-11-09 (the owner): the nine OSHWHub listings are hidden** (status
DRAFT, nothing deleted; backup pre-oshwhub-hide-20261109-0955): OSHWHub
and JLCPCB must get each creator's authorization before their projects
are shared. Nothing from OSHWHub goes on Robotheca until its creator
agrees through the OSHWHub team (docs/REVIEW_RULES.md, rule 10). The
MakerWorld listing (Dolphin Arm) is not concerned.

**Later the same day (the owner):** EDA-Robot Dog is OSHWHub's own
official project (the OSHWHub team), so it comes back as **the sample
page for OSHWHub**: its main link the OSHWLab page the team gave
(https://oshwlab.com/oshwhub.com/eda-robot-robot-dog; OSHWLab is
OSHWHub's international site, named "OSHWLab" on the page), the
oshwhub.com page as a second link (relatedRepos), and their video course
"EasyEDA Training: Smart Robot-dog" as its build videos (externalLinks,
type video, a YouTube playlist link). The credit, as the OSHWHub team
wrote it (Bob, 2026-11-09): **"EasyEDA / OSHWLab / JLCPCB"** (the
listing's creator name and robot.yaml's maintainers; its profile link
unchanged), set with the same change. The owner checks the licence on
OSHWLab themselves (no script reads either site). An "Order this PCB at JLCPCB"
button is not built: proposed to the owner first, no affiliate code.

**The JLCPCB button (the owner, 2026-11-09): the look approved, built
only once Bob gives the order address.** The look of "Order this board"
(src/components/robots/order-board.tsx), under "Build files": an outlined
button "Order this PCB at JLCPCB ↗", the line "JLCPCB makes this board
from the project's own design files.", then "No referral or affiliate
code: Robotheca earns nothing from this link." Shown only where a person
added the link. If Bob says ordering happens on OSHWLab itself: no
button ("Open on OSHWLab" goes there). If the address he gives carries a
referral or tracking code: Robotheca's usual affiliate disclosure
(src/lib/links/affiliate.ts) instead of "earns nothing", the affiliate
rules (nothing on non-commercial robots; EDA-Robot Dog's commercial use
reads "Unknown", so how the rule reads for it is the owner's call), and
the owner's go before it goes live. Waiting for Bob.

**Two buttons (the owner, 2026-11-09, after Bob's answer):** the OSHWHub
team sends separate ordering links for JLCPCB (the board) and JLC3DP
(JLCPCB's 3D-printing service, the printed parts). The block holds both,
with the same look and rules: "Order this PCB at JLCPCB" (with "JLCPCB
makes this board from the project's own design files.") and "Order the
3D-printed parts at JLC3DP" (proposed line: "JLC3DP prints these parts
from the project's own design files."); no code unless the owner says
so; Robotheca's affiliate disclosure, the affiliate rules and the owner's
go if a link carries a referral code. Built once the owner passes on
Bob's two links. The owner, 2026-11-10: JLCPCB pays no commission, so
the line "Robotheca earns nothing from this link." stays under both.
The other eight stay hidden. Otto's "Also on OSHWHub" link and ESP-FLY's
mention of OSHWHub stay (the owner): their files are on GitHub.

The owner's request (2026-10-24): list the Chinese robots of
`docs/batches/asia-robots-2026-10-24.md`, section B, whose files are on
OSHWHub or MakerWorld, without ever reading those sites automatically.

1. A "robot hosted outside GitHub" entry: a link to the original page, the
   license exactly as the page states it, the creator credited, the date the
   facts were read instead of a commit, no files hosted on Robotheca. The
   plan and one example page first, before the others.
2. OSHWHub is never read by a script (its robots.txt blocks AI agents by
   name). The entries are typed by hand from the research file; the owner
   checks each original page by eye in a browser before it is published.
3. Photos: the existing rule (non-commercial license: no photo, as T-Top).
4. Each entry passes the usual checks (a whole robot, real build files, a
   license) and the 20% review stop.

## What a listing is

A robot page like any other in the catalogue (cards, search, categories,
stars, builds, reports), whose files stay on the creator's page. Robotheca
keeps only the facts a person typed in, with the day they were read, and
the original page's address. No script ever fetches OSHWHub or MakerWorld:
not the page, not its images, not its files.

## Data (database only; robot.yaml is unchanged)

| Field | For a listing |
|---|---|
| `Robot.sourcePlatform` (new) | `OSHWHUB` or `MAKERWORLD`; `GITHUB` for every other robot (the default) |
| `Robot.listing` (new, JSON) | `creator` { name, profileUrl }, `licenseAsStated` (the page's words, unchanged), `offers` (the kinds of build files the page offers, as read), `readAt` (the day the facts were read), `readFrom` (the research file and entry), `checked` { by, at } (the owner's check by eye) |
| `sourceRepo` | the original page, e.g. `https://oshwhub.com/<user>/<project>` |
| `sourceOwner` | empty (it is a GitHub login elsewhere) |
| `sourceRef` | empty: there is no commit |
| `robotYaml` | written by Robotheca from the entry (robot.yaml v0.1 already allows any https `source.repository` and no `ref`); not served at `/robots/<slug>/robot.yaml`, since it is not the creator's file |

## The license

- Shown in the page's own words ("License, as OSHWHub states it: CC BY-NC-SA
  3.0"), with the SPDX id beside it only when the words name exactly one
  SPDX license (`src/lib/robots/listing.ts` holds the table; anything else
  goes to review, never guessed).
- One license covers the whole page, so the hardware and the software carry
  the same one; commercial use follows from it as for every robot (non-
  commercial: "Not allowed", never "buy a kit").
- Not listed: no license stated, "all rights reserved", no-derivatives terms,
  MakerWorld's "Standard Digital File License" (personal use only).
- OSHWHub: the research found that every OSHWHub page says its projects are
  for learning, not commercial sale. Beside a license that allows commercial
  use (GPL 3.0), that is a conflicting statement: commercial use shows
  "Unknown", with a note naming both (the entry's `commercial_use` and
  `commercial_use_note`), never "Allowed". A non-commercial license stays
  "Not allowed".

## The checks (all must pass, otherwise the entry waits for review)

1. The address is an original project page of its platform
   (`https://oshwhub.com/<user>/<project>`,
   `https://makerworld.com[.cn]/[<lang>/]models/<number>`).
2. A whole robot, as the research file says (a board, a module or a single
   part is not one).
3. Real build files, as the research file says: mechanical files (CAD, STEP
   or printable STL) and at least one of electronics (PCB, schematic), a
   parts list or an assembly guide. Without mechanical files: not listed
   (the qinzr arm).
4. A license the table knows, which lets anyone share and modify the files
   (non-commercial allowed, labelled).
5. Not a duplicate: not the same address, not the same name from the same
   creator, not a project already published from GitHub.
6. The owner's check by eye recorded (`checked`) before it is published.

The 20% stop: when 3 or more of the 12 fail or wait for review, the work
stops and the owner decides.

## The page

- Name, summary, category, tags, and a "Files on OSHWHub" tag.
- "Created by <name> on OSHWHub. The files stay on its page; Robotheca
  hosts none of them. Facts read on 24 October 2026." (How they were
  checked is kept in `listing.checked`, in the owner's words.)
- The main button: "Open on OSHWHub" (no Fork, no Download).
- The license block: the page's words, the SPDX id, commercial use and its
  note.
- The photo panel: the neutral placeholder, "See the photos on OSHWHub".
- "On the original page": the kinds of files offered, as read on that day.
- Project information: level, cost only when the page states it.
- Community: "Questions go to the creator's page on OSHWHub", report.
- Not on a listing: 3D, files browser, parts table, build guide and its
  translation, buildability score, build assistant, "Manage this robot"
  (claiming needs GitHub), robot.yaml.

## Photos

No photo on any listing in this first version. Non-commercial licenses
withhold photos by the rule. For a license that allows commercial use,
showing one would mean copying it from OSHWHub or MakerWorld, which no
script reads; the placeholder says where the photos are.

## Jobs and scripts

The GitHub jobs leave listings alone: the score (it would measure nothing
and show a low score), descriptions and translations, 3D previews, daily
repository counts, photo reports, order links, the build assistant's index.
Origin: OSHWHub and makerworld.com.cn are Chinese platforms (China, by the
platform rule); a makerworld.com page stays empty unless an admin sets it.

## Steps

1. Build the listing and the page, with tests (done in this step, locally).
2. One example page on this computer, at 390 px, for the owner.
3. The owner approves the plan and the example.
4. The 12 entries typed by hand into `docs/batches/asia-robots-2026-10-24.json`;
   `npm run robots:listing -- <file>` checks them and writes the report,
   with one line per robot for the owner's check by eye.
5. The owner checks each original page and confirms or corrects each line.
6. Full local check, backup, deploy (after the owner's go), then
   `npm run robots:listing -- <file> --publish <ids> --checked-by owner`
   on the server.

## The first file: asia-robots-2026-10-24 (section B)

`docs/batches/asia-robots-2026-10-24.json`, typed from section B of the
research file; report in `asia-robots-2026-10-24-report.md`. 14 entries
(the qinzr arm left out before the checks): 10 ready, 4 held (29%, above
the 20% stop, so nothing saved):

- B3 Dream No.1 Smart Car: no mechanical files listed.
- B10 WALL-E Tracked Robot: mechanical files unconfirmed; "Public Domain"
  names no exact license.
- B13 ottoRobot: the same creator's Otto robots are published from GitHub
  (otto-diy-humanoid-robot, otto-esp32): probably a duplicate.
- B14 Dolphin Arm (MakerWorld): Dolphin Robot Arm is published from GitHub
  (nikezi623/dolphin_robot_arm); no creator named; the license words carry
  no version.

One example page (B1, STM32 Smart Desktop Pet) exists in the local
development database only, marked localOnly.

The owner's decisions (2026-10-24): the plan, the page and the /terms
wording approved; "Unknown" for OSHWHub's conflicting statement approved.

- B3 left out (no mechanical files).
- B13 is the same design as otto-diy-humanoid-robot (its docs,
  txp666/ottodiy-docs, link to oshwhub.com/txp666/ottorobot for the board
  and parts list): no second entry; the OSHWHub page becomes an "Also on
  OSHWHub" link on that robot (relatedRepos, which now takes OSHWHub and
  MakerWorld project pages).
- B10 WALL-E: listed only if the owner finds mechanical files on its page;
  then "Public Domain" as written (license_ref
  LicenseRef-OSHWHub-Public-Domain), commercial use Unknown.
- B14 Dolphin Arm: a link on dolphin-robot-arm only if it is the same
  design. Still open: that robot's README says its maker learned it from
  a paid video course (阿奇设计分享); the owner reads who made the
  MakerWorld page first.

Later the same day the owner accepted the research of 2026-10-24 as the
check (each page was opened and read that day; recorded as "checked from
the research of 2026-10-24, accepted by the owner"; Robotheca still never
opens OSHWHub), gave the creators' display names, held B9 (chassis: a
file or a bought part?) and B10, and decided B14: 阿奇 is the original
designer, so the MakerWorld page is listed as 阿奇's own robot (license as
written, LicenseRef-MakerWorld-CC-BY-NC-SA, commercial use not allowed).
The GitHub Dolphin Robot Arm (nikezi623/dolphin_robot_arm) names no
designer (阿奇 appears only in a course link's search words) and is MIT
("Copyright (c) 2025 nikezi623", STL files included): hidden until it is
clear, as the owner asked. To publish: B1, B2, B4, B5, B6, B7, B8, B11,
B12 and B14.

## Done with the owner's approval (2026-10-24)

- `/terms`: "Each robot page describes a project whose files stay with its
  creator, in a repository on GitHub or on the project's own page (such as
  OSHWHub or MakerWorld): Robotheca links to them, at a fixed version for
  GitHub, …" (dated 24 October 2026).
- CLAUDE.md: downloads point to GitHub at a commit, or a listing's
  original page with the day its facts were read; OSHWHub is never
  accessed by a script.

## Never linked

- **oroca.org** (the owner, 2026-11-10): now a gambling site ("Live
  Casino Guides & Betting Tips"), under the halal filter. Never linked
  from any page, even where OROCA's own GitHub profile still links it
  (docs/reports/japan-korea-2026-11-10.md).
