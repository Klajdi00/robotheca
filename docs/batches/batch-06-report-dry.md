# Batch batch-06: report (2026-10-21)

Written by `npm run batch:import` on 2026-10-21 12:35 UTC (started 2026-10-21 12:35 UTC), from `docs/batches/batch-06.json`.
Mode: **dry run**. Nothing was published: "Would be published" lists what `--publish` would publish.

## Counts

| | Number |
|---|---|
| Candidates (GitHub) | 8 |
| Would be published | 5 |
| Sent to review | 3 |
| Failed | 0 |
| Already known | 0 |

Sent to review or failed: 3 of 8 (38%). **More than 20%: the /import-batch skill says to stop and ask the owner before the next batch.**

## Would be published

| Robot | Type | Level | Repository | Commercial use |
|---|---|---|---|---|
| Four-Legged Robot | quadruped | intermediate | [one-for-all/four-legged](https://github.com/one-for-all/four-legged) | yes |
| LibreRover | rover | beginner | [buchbergerd/LibreRover](https://github.com/buchbergerd/LibreRover) | yes |
| LogoBot | rover | intermediate | [swindonmakers/LogoBot](https://github.com/swindonmakers/LogoBot) | yes |
| Pico Mars Rover | rover | intermediate | [NikodemBartnik/Mini-Mars-Rover](https://github.com/NikodemBartnik/Mini-Mars-Rover) | yes |
| Robotling 2 | other | intermediate | [teuler/robotling2](https://github.com/teuler/robotling2) | yes |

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

- AI during this run (LlmSpend, batch scope, rows written between the start and the end): **$0.0043** in 8 call(s) (card fill-ins $0.0043).
- All batch spend so far: $1.6913 of the $20.80 budget (`BATCH_BUDGET_USD`).
- The worker goes on describing the published robots after this report: `npm run robots:describe -- --report` shows the rest.
- GitHub: 24 API calls during the run (GitHub's counter for the token: the worker's calls and any other use of the same token).

## The owner's sample

Seed **1812032161**: 5 of 5 robots that would be published (10%, at least 5), drawn at random. The same seed draws the same robots from the same list: `npm run batch:import -- docs/batches/batch-06.json --seed 1812032161`.

1. [Pico Mars Rover](https://github.com/NikodemBartnik/Mini-Mars-Rover) ([NikodemBartnik/Mini-Mars-Rover](https://github.com/NikodemBartnik/Mini-Mars-Rover))
2. [LogoBot](https://github.com/swindonmakers/LogoBot) ([swindonmakers/LogoBot](https://github.com/swindonmakers/LogoBot))
3. [LibreRover](https://github.com/buchbergerd/LibreRover) ([buchbergerd/LibreRover](https://github.com/buchbergerd/LibreRover))
4. [Four-Legged Robot](https://github.com/one-for-all/four-legged) ([one-for-all/four-legged](https://github.com/one-for-all/four-legged))
5. [Robotling 2](https://github.com/teuler/robotling2) ([teuler/robotling2](https://github.com/teuler/robotling2))

## Notes

- 7 import(s) read again.
