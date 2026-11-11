# Batch awesome-1111: report (2026-11-11)

Written by `npm run batch:import` on 2026-11-11 12:43 UTC (started 2026-11-11 12:42 UTC), from `docs/batches/awesome-1111.json`.
Mode: **dry run**. Nothing was published: "Would be published" lists what `--publish` would publish.

## Counts

| | Number |
|---|---|
| Candidates (GitHub) | 4 |
| Would be published | 3 |
| Sent to review | 1 |
| Failed | 0 |
| Already known | 0 |

Sent to review or failed: 1 of 4 (25%). **More than 20%: the /import-batch skill says to stop and ask the owner before the next batch.**

## Would be published

| Robot | Type | Level | Repository | Commercial use |
|---|---|---|---|---|
| BipedRobot \(Sir Servington\) | other | advanced | [AsterisCrack/BipedRobotHardware](https://github.com/AsterisCrack/BipedRobotHardware) | yes |
| Low-Cost Robot Arm | arm | intermediate | [AlexanderKoch-Koch/low\_cost\_robot](https://github.com/AlexanderKoch-Koch/low_cost_robot) | yes |
| Rotary Inverted Pendulum | other | intermediate | [ferrolho/rotary-inverted-pendulum](https://github.com/ferrolho/rotary-inverted-pendulum) | yes |

## Sent to review

Each waits for an admin on /admin/survey ("Waiting for you"); `module` marks the boards and modules ("Parts and modules").

| Repository | Name | Why |
|---|---|---|
| [mjbots/hoverbot](https://github.com/mjbots/hoverbot) | Hoverbot | license text not recognised: LICENSE; license stated only in the README \(Apache-2.0\); held for review by the batch file: LICENSE is Apache's short notice, not recognised by the reader; the README says only "most files" are Apache 2.0: the owner decides \(read it by hand, or ask mjbots which files are not\). |

## Failed

None.

## Already known

None.

## Cost

- AI during this run (LlmSpend, batch scope, rows written between the start and the end): **$0.0021** in 4 call(s) (card fill-ins $0.0021).
- All batch spend so far: $17.2905 of the $20.80 budget (`BATCH_BUDGET_USD`).
- The worker goes on describing the published robots after this report: `npm run robots:describe -- --report` shows the rest.
- GitHub: 12 API calls during the run (GitHub's counter for the token: the worker's calls and any other use of the same token).

## The owner's sample

Seed **1183000931**: 3 of 3 robots that would be published (10%, at least 5), drawn at random. The same seed draws the same robots from the same list: `npm run batch:import -- docs/batches/awesome-1111.json --seed 1183000931`.

1. [Rotary Inverted Pendulum](https://github.com/ferrolho/rotary-inverted-pendulum) ([ferrolho/rotary-inverted-pendulum](https://github.com/ferrolho/rotary-inverted-pendulum))
2. [Low-Cost Robot Arm](https://github.com/AlexanderKoch-Koch/low_cost_robot) ([AlexanderKoch-Koch/low\_cost\_robot](https://github.com/AlexanderKoch-Koch/low_cost_robot))
3. [BipedRobot \(Sir Servington\)](https://github.com/AsterisCrack/BipedRobotHardware) ([AsterisCrack/BipedRobotHardware](https://github.com/AsterisCrack/BipedRobotHardware))
