# Batch awesome-1111: report (2026-11-11)

Written by `npm run batch:import` on 2026-11-11 13:11 UTC (started 2026-11-11 13:11 UTC), from `docs/batches/awesome-1111.json`.
Mode: **publish**. Robots that passed every check were published by Robotheca (the terms of use, "Publishing"); the others wait for an admin on /admin/survey ("Waiting for you").

## Counts

| | Number |
|---|---|
| Candidates (GitHub) | 4 |
| Published | 3 (3 by Robotheca's checks, 0 by an admin) |
| Sent to review | 1 |
| Failed | 0 |
| Already known | 0 |

Sent to review or failed: 1 of 4 (25%). **More than 20%: the /import-batch skill says to stop and ask the owner before the next batch.**

## Published

| Robot | Repository | Licenses (hardware / software) | Commercial use | Score | Photo | By |
|---|---|---|---|---|---|---|
| [bipedrobot](https://robotheca.org/robots/bipedrobot) | [AsterisCrack/BipedRobotHardware](https://github.com/AsterisCrack/BipedRobotHardware) | CERN-OHL-P-2.0 / CERN-OHL-P-2.0 | yes | 77, Buildable with some effort | shown | Robotheca |
| [low-cost-robot-arm](https://robotheca.org/robots/low-cost-robot-arm) | [AlexanderKoch-Koch/low\_cost\_robot](https://github.com/AlexanderKoch-Koch/low_cost_robot) | MIT / MIT | yes | 76, Buildable with some effort | shown | Robotheca |
| [rotary-inverted-pendulum](https://robotheca.org/robots/rotary-inverted-pendulum) | [ferrolho/rotary-inverted-pendulum](https://github.com/ferrolho/rotary-inverted-pendulum) | MIT / MIT | yes | 84, Ready to build | shown | Robotheca |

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

- AI during this run (LlmSpend, batch scope, rows written between the start and the end): **$0.0013** in 1 call(s) (robot facts $0.0013).
- All batch spend so far: $17.2918 of the $20.80 budget (`BATCH_BUDGET_USD`).
- The worker goes on describing the published robots after this report: `npm run robots:describe -- --report` shows the rest.
- GitHub: 3 API calls during the run (GitHub's counter for the token: the worker's calls and any other use of the same token).

## The owner's sample

Seed **1183000931**: 3 of 3 published robots (10%, at least 5), drawn at random. The same seed draws the same robots from the same list: `npm run batch:import -- docs/batches/awesome-1111.json --publish --seed 1183000931`.

1. [Rotary Inverted Pendulum](https://robotheca.org/robots/rotary-inverted-pendulum) ([ferrolho/rotary-inverted-pendulum](https://github.com/ferrolho/rotary-inverted-pendulum))
2. [BipedRobot](https://robotheca.org/robots/bipedrobot) ([AsterisCrack/BipedRobotHardware](https://github.com/AsterisCrack/BipedRobotHardware))
3. [Low-Cost Robot Arm](https://robotheca.org/robots/low-cost-robot-arm) ([AlexanderKoch-Koch/low\_cost\_robot](https://github.com/AlexanderKoch-Koch/low_cost_robot))
