# Parts lists in Google Sheets (survey, 2026-10-23)

Step "read public Google Sheets parts lists" (docs/STATUS.md, 2026-10-21).
Nothing changed on the site.

## Allowed
- docs.google.com/robots.txt: `Allow: /spreadsheet` (beats `Disallow: /`),
  `Crawl-delay: 1`. A shared sheet's CSV (`/spreadsheets/d/<id>/export?format=csv&gid=<gid>`,
  or `/d/e/<id>/pub?output=csv` for a published one) redirects to
  `*-sheets.googleusercontent.com`, which has no robots.txt (404: no rules).
  Google's terms point to robots.txt. Read with RobothecaBot/1.0, 1 s apart.

## Which robots (README at the pinned commit, GitHub API; 409 of 435 READMEs read)
11 live robots link a sheet; 8 are whole parts lists:

| Robot | Sheet | What our reader gets today | The creator's own figure |
|---|---|---|---|
| Open Duck Mini v2 (seed) | one tab | 29 lines, € priced, sum €432.34: the "Expression package" extras after the sheet's "Total" row are counted | Sheet "Total 398,1" €; README "under $400" |
| Q8bot | three build scenarios in one tab, each with a subtotal | 20 lines, sum $1,007.36: the three alternatives added together | Scenario 1 $311.55 ($337.29 with tax and shipping); README $300-400 |
| AmazingHand | BOM tab + 3D-printed tab + Chinese BOM | 23 lines, no prices (no currency in the price columns) | "TOTAL 116,89 €", then a controller table, then "OR" an alternative controller |
| Roomi | sections, prices per line | nothing (title rows above the header) | "TOTAL $727.00"; first block "Price (CAD)", others "Price" with "$" |
| AlohaScorpion | sections, a header per arm | nothing (an exchange-rate row above the header) | "Total Price (without leader) 107768.78 jpy"; prices under "Unit Cost(JP)" |
| FinsROV | English tab | nothing (two tables side by side, prices in CNY) | none |
| Holy Guacamole | one tab | nothing (the names are in a column headed "link") | none |
| Open Quadruped | — | the sheet is gone (HTTP 410) | — |

Not parts lists: Kumo 2.5 (a sheet of past versions), SoftRobotETF (one
board's parts and commands); four-legged-robot's sheet is a list of shops
(its repository already gives 13 parts).

## What reading them would take
General reader rules, each with a unit test: a header below title rows; a
row with one text cell is a section heading; a subtotal row ends a block (a
block repeating an earlier one is an alternative, skipped); "OR" before a
block makes it an alternative; parts after the last "Total" row are
extras; a "$" is never USD when the column header names another currency
(CAD). Then the re-read script takes a sheet linked from the README or
external_links when the repository has no parts file, and the robot page
says "read from the creator's Google Sheet on <date>" (a sheet is not
pinned to a commit). With those rules, Q8bot and Open Duck Mini v2 would
read right; the other five need a person or per-sheet rules.

## Smaller step
The robot page already shows "The parts list for this robot is kept
outside its repository" with a link, for robots with an external `bom`
link. Adding the sheet as that link for the robots that lack it is a
small data change (with a backup).
