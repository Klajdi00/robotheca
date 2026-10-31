# Batch moonshots-1: report (2026-10-31)

Written by `npm run batch:import` on 2026-10-31 19:16 UTC (started 2026-10-31 19:15 UTC), from `docs/batches/moonshots-1.json`.
Mode: **dry run**. Nothing was published: "Would be published" lists what `--publish` would publish.

## Counts

| | Number |
|---|---|
| Candidates (GitHub) | 7 |
| Would be published | 0 |
| Sent to review | 4 |
| Failed | 0 |
| Already known | 3 |

Sent to review or failed: 4 of 4 (100%). **More than 20%: the /import-batch skill says to stop and ask the owner before the next batch.**

## Would be published

None.

## Sent to review

Each waits for an admin on /admin/survey ("Waiting for you"); `module` marks the boards and modules ("Parts and modules").

| Repository | Name | Why |
|---|---|---|
| [HybridRobotics/berkeley-humanoid-lite](https://github.com/HybridRobotics/berkeley-humanoid-lite) | Berkeley Humanoid Lite | no build files found in the repository: no printable parts, CAD of a body or URDF, no electronics; README says CC-BY-SA-4.0, the license file says MIT; held for review by the batch file: Conflicting licence statements: the repository's LICENCE is MIT, its README says the CAD and print files are CC BY-SA 4.0, and those files are on GitBook/Onshape, not in the repository. A person decides which applies before it is published. |
| [LoCO-AUV/loco\_config](https://github.com/LoCO-AUV/loco_config) | LoCO AUV | several licenses for the hardware: GPL-3.0-only, CC-BY-SA-4.0; several licenses for the software: GPL-3.0-only, CC-BY-SA-4.0; license stated only in the README \(CC-BY-SA-4.0, GPL-3.0\); held for review by the batch file: Two licence files the reader cannot assign \(GPL for software, CC BY-SA for the design, per the README\), and complete CAD in the repository not confirmed: a person checks before it is published. |
| [naubiomech/OpenExo](https://github.com/naubiomech/OpenExo) | OpenExo | license text not recognised: LICENSE.md; may be a board or module: the README title “Teensy Nano Board” says “Board”; check it is a whole robot; programs to install or run in the repository \(1\): Andriod\_App/gradle/wrapper/gradle-wrapper.jar; held for review by the batch file: Licence unclear: LICENSE.md is not a recognised licence text and its LGPL v3.0 wording links to GPL-3.0. Worn on the body: needs the experimental note and the creator's use disclaimer before it is published. |
| [Nate711/StanfordDoggoProject](https://github.com/Nate711/StanfordDoggoProject) | Stanford Doggo | no build files found in the repository: no printable parts, CAD of a body or URDF, no electronics |

## Failed

None.

## Already known

| Repository | Name | Why |
|---|---|---|
| [Vector-Wangel/XLeRobot](https://github.com/Vector-Wangel/XLeRobot) | XLeRobot | already a candidate of the survey “china-2026-10-05” |
| [Chestnut-Robotics/aero-hand-open](https://github.com/Chestnut-Robotics/aero-hand-open) | Aero Hand Open | already a candidate of the survey “batch-03” |
| [open-dynamic-robot-initiative/open\_robot\_actuator\_hardware](https://github.com/open-dynamic-robot-initiative/open_robot_actuator_hardware) | ODRI Solo quadrupeds \(Open Robot Actuator Hardware\) | already a candidate of the survey “batch-07” |

## Cost

- AI during this run (LlmSpend, batch scope, rows written between the start and the end): **$0.0494** in 8 call(s) (card fill-ins $0.0021, guide.check $0.0231, guide.write $0.0242).
- All batch spend so far: $4.5457 of the $20.80 budget (`BATCH_BUDGET_USD`).
- The worker goes on describing the published robots after this report: `npm run robots:describe -- --report` shows the rest.
- GitHub: 12 API calls during the run (GitHub's counter for the token: the worker's calls and any other use of the same token).

## The owner's sample

Nothing would be published: nothing to sample.
