# Batch batch-06: report (2026-10-21)

Written by `npm run batch:import` on 2026-10-21 12:38 UTC (started 2026-10-21 12:38 UTC), from `docs/batches/batch-06.json`.
Mode: **publish**. Robots that passed every check were published by Robotheca (the terms of use, "Publishing"); the others wait for an admin on /admin/survey ("Waiting for you").

## Counts

| | Number |
|---|---|
| Candidates (GitHub) | 8 |
| Published | 5 (5 by Robotheca's checks, 0 by an admin) |
| Sent to review | 3 |
| Failed | 0 |
| Already known | 0 |

Sent to review or failed: 3 of 8 (38%). **More than 20%: the /import-batch skill says to stop and ask the owner before the next batch.**

## Published

| Robot | Repository | Licenses (hardware / software) | Commercial use | Score | Photo | By |
|---|---|---|---|---|---|---|
| [four-legged-robot](https://robotheca.org/robots/four-legged-robot) | [one-for-all/four-legged](https://github.com/one-for-all/four-legged) | MIT / MIT | yes | 63, Buildable with some effort | shown | Robotheca |
| [librerover](https://robotheca.org/robots/librerover) | [buchbergerd/LibreRover](https://github.com/buchbergerd/LibreRover) | CERN-OHL-P-2.0 / MIT | yes | 79, Buildable with some effort | shown | Robotheca |
| [logobot](https://robotheca.org/robots/logobot) | [swindonmakers/LogoBot](https://github.com/swindonmakers/LogoBot) | MIT / MIT | yes | 63, Buildable with some effort | shown | Robotheca |
| [pico-mars-rover](https://robotheca.org/robots/pico-mars-rover) | [NikodemBartnik/Mini-Mars-Rover](https://github.com/NikodemBartnik/Mini-Mars-Rover) | MIT / MIT | yes | 50, Buildable with some effort | shown | Robotheca |
| [robotling-2](https://robotheca.org/robots/robotling-2) | [teuler/robotling2](https://github.com/teuler/robotling2) | MIT / MIT | yes | 63, Buildable with some effort | shown | Robotheca |

## Sent to review

Each waits for an admin on /admin/survey ("Waiting for you"); `module` marks the boards and modules ("Parts and modules").

| Repository | Name | Why |
|---|---|---|
| [paulemccabe1/DirtCheapRobot](https://github.com/paulemccabe1/DirtCheapRobot) | DirtCheapRobot | no build files found in the repository: no printable parts, CAD of a body or URDF, no electronics |
| [LevinTamir/MARPY](https://github.com/LevinTamir/MARPY) | MARPY | no build files found in the repository: no printable parts, CAD of a body or URDF, no electronics |
| [triwaca/openDecabot](https://github.com/triwaca/openDecabot) | openDecabot | README says CC-BY-NC-SA-4.0, CC-BY, the license file says CC-BY-NC-4.0; held for review by the batch file: License statements differ: LICENSE.md is CC BY-NC 4.0, the README says CC BY-NC-SA 4.0 \(non-commercial either way\). Ask the maker which applies, or publish with the file's license and a note. |

## Failed

None.

## Already known

None.

## Cost

- AI during this run (LlmSpend, batch scope, rows written between the start and the end): **$0.0006** in 1 call(s) (robot facts $0.0006).
- All batch spend so far: $1.6919 of the $20.80 budget (`BATCH_BUDGET_USD`).
- The worker goes on describing the published robots after this report: `npm run robots:describe -- --report` shows the rest.
- GitHub: 6 API calls during the run (GitHub's counter for the token: the worker's calls and any other use of the same token).

## The owner's sample

Seed **1199443583**: 5 of 5 published robots (10%, at least 5), drawn at random. The same seed draws the same robots from the same list: `npm run batch:import -- docs/batches/batch-06.json --publish --seed 1199443583`.

1. [Robotling 2](https://robotheca.org/robots/robotling-2) ([teuler/robotling2](https://github.com/teuler/robotling2))
2. [Four-Legged Robot](https://robotheca.org/robots/four-legged-robot) ([one-for-all/four-legged](https://github.com/one-for-all/four-legged))
3. [LogoBot](https://robotheca.org/robots/logobot) ([swindonmakers/LogoBot](https://github.com/swindonmakers/LogoBot))
4. [LibreRover](https://robotheca.org/robots/librerover) ([buchbergerd/LibreRover](https://github.com/buchbergerd/LibreRover))
5. [Pico Mars Rover](https://robotheca.org/robots/pico-mars-rover) ([NikodemBartnik/Mini-Mars-Rover](https://github.com/NikodemBartnik/Mini-Mars-Rover))

## After publishing (2026-10-21, lead)

- Run after the owner's Anthropic credit top-up. The first dry run (10:02
  UTC) had no AI (HTTP 400, credit too low); `--read-again` read the 7
  again with the AI at 12:35 (dry run: `batch-06-report-dry.md`), with
  MARPY added after the parser fix (6ad9e99).
- Backup first: `backups/pre-batch6-20261021-1237.dump` (147 MB, 23
  tables with data, read back).
- Scores after the worker read each README: four-legged-robot 69,
  librerover 79, logobot 69, pico-mars-rover 56, robotling-2 69 (all
  "Buildable with some effort"). All 5 are described (Robotheca's facts).
- Levels are the AI's: only LibreRover is "beginner"; the other four
  need soldering, many printed parts, or have no written guide
  (Pico Mars Rover), and are "intermediate". The Beginner collection has
  22 robots; Ready to build is 25, unchanged.
- Photos: all 5 looked at by eye on the live pages. LogoBot's pick was
  loose printed parts: `docs/photos/photo-fix-2026-10-21-batch-06.json`
  set `hardware/images/LogoBot_view.png` (dry run, then applied: 1
  changed), checked on the live page. The other 4 are real photos or a
  clean render of the whole robot.
- `robots:origin` run (no organisation among the 5: origins stay empty);
  `known:export`: 1,295 repositories.
- Review share 3 of 8: one held on purpose by the batch file (Open
  Decabot), and two found by the "build files" check. The filter is not
  wrong; the owner decides the three:
  - **Dirt Cheap Robot**: a cardboard body, so no CAD or printable parts,
    but a complete priced parts list (read: 9 lines, $22.15 against the
    stated $22.13), a PDF guide, a schematic and the code. If published,
    set the photo `IMG_2322-min.jpeg` (the import's pick shows the
    breadboard alone).
  - **MARPY**: the print files are on MakerWorld (linked from
    docs/bom.md), not in the repository; its model is xacro only. Its
    quantities now read right (1 to 14), but its "Est. Price" column is
    the price of the whole line (14 screws at $1), which the reader takes
    per piece: $143 against the stated $40-55. Not ready.
  - **Open Decabot**: LICENSE.md says CC BY-NC 4.0, the README CC
    BY-NC-SA 4.0 (non-commercial either way).
- AI: $1.6575 before the top-up, $1.6962 after the 28 descriptions and
  this batch, of the $20.80 budget.
- Live after the batch: 407 robots, 646 software, 71 AI models (1,124).
- The owner's decisions (2026-10-21, 13:19 UTC, backup
  `pre-held6-20261021-1319.dump` first, read back): **Dirt Cheap Robot**
  published, its photo set to `IMG_2322-min.jpeg` (photo-fix file, dry run
  then applied; checked by eye on the live page); **Open Decabot**
  published under its license file's terms (CC BY-NC 4.0), with the note
  "The license file (LICENSE.md) says CC BY-NC 4.0; the README says CC
  BY-NC-SA 4.0" in its license box (photo withheld: non-commercial);
  **MARPY** waits (later: the parts reader checks a "price per line"
  column against the stated total). Live: 409 robots, 1,126 entries;
  Beginner 24.
