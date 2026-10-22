# Batch batch-07: report (2026-10-22)

Written by `npm run batch:import` on 2026-10-22 18:03 UTC (started 2026-10-22 18:02 UTC), from `docs/batches/batch-07.json`.
Mode: **dry run**. Nothing was published: "Would be published" lists what `--publish` would publish.

## Counts

| | Number |
|---|---|
| Candidates (GitHub) | 24 |
| Would be published | 12 |
| Sent to review | 12 |
| Failed | 0 |
| Already known | 0 |

Sent to review or failed: 12 of 24 (50%). **More than 20%: the /import-batch skill says to stop and ask the owner before the next batch.**

## Would be published

| Robot | Type | Level | Repository | Commercial use |
|---|---|---|---|---|
| Andino | rover | intermediate | [Ekumen-OS/andino](https://github.com/Ekumen-OS/andino) | yes |
| Autonomous Self-Balancing Vehicle | self\_driving\_scale | advanced | [LuckyYoon/autonomous-self-balancing-vehicle](https://github.com/LuckyYoon/autonomous-self-balancing-vehicle) | yes |
| Manuel 1.0 | arm | advanced | [mattweidman/Manuel-1.0](https://github.com/mattweidman/Manuel-1.0) | yes |
| Micro Dog | quadruped | advanced | [moieboy9999/Micro\_Dog](https://github.com/moieboy9999/Micro_Dog) | no (non-commercial) |
| NOVA2 rover | rover | advanced | [AstroX-OpenRover/NOVA2](https://github.com/AstroX-OpenRover/NOVA2) | no (non-commercial) |
| ODRI Solo quadrupeds \(Open Robot Actuator Hardware\) | quadruped | advanced | [open-dynamic-robot-initiative/open\_robot\_actuator\_hardware](https://github.com/open-dynamic-robot-initiative/open_robot_actuator_hardware) | yes |
| POKRION high-speed micro quadcopter | drone | advanced | [pokrc/POKRION-Speed-Drone](https://github.com/pokrc/POKRION-Speed-Drone) | no (non-commercial) |
| ProtoBot | rover | beginner | [microbotsio/ProtoBot](https://github.com/microbotsio/ProtoBot) | no (non-commercial) |
| Roverling Mk II | rover | advanced | [MarkMakies/Roverling-Mk-II](https://github.com/MarkMakies/Roverling-Mk-II) | yes |
| STM32 6-DOF Dynamixel Robot Arm | arm | advanced | [Ramahabir/6-DOF-Robotics-Arm-Dynamixel](https://github.com/Ramahabir/6-DOF-Robotics-Arm-Dynamixel) | yes |
| TVC \(Thrust Vector Control\) Drone | drone | advanced | [fdiwth/tvc-drone](https://github.com/fdiwth/tvc-drone) | yes |
| Viam Rover \(VR1\) | rover | intermediate | [viamrobotics/Rover-VR1](https://github.com/viamrobotics/Rover-VR1) | yes |

## Sent to review

Each waits for an admin on /admin/survey ("Waiting for you"); `module` marks the boards and modules ("Parts and modules").

| Repository | Name | Why |
|---|---|---|
| [berkeley-humanoids/berkeley-humanoid-lite-arm](https://github.com/berkeley-humanoids/berkeley-humanoid-lite-arm) | Berkeley Humanoid Lite Arm \(BHL v1.5\) | a work in progress \(the survey or robot.yaml says so\) |
| [IERoboticsAILab/botzo](https://github.com/IERoboticsAILab/botzo) | BOTZO robot dog | a work in progress \(the survey or robot.yaml says so\) |
| [Source-Robotics/CM6\_COBOT\_ROBOT](https://github.com/Source-Robotics/CM6_COBOT_ROBOT) | CM6 cobot robot arm | no build files found in the repository: no printable parts, CAD of a body or URDF, no electronics |
| [mrk-fox/FloatingFace](https://github.com/mrk-fox/FloatingFace) | FloatingFace | a work in progress \(the survey or robot.yaml says so\) |
| [britcruise9/GrowBot](https://github.com/britcruise9/GrowBot) | GrowBot | license text not recognised: LICENSE |
| [minhazislamnafi/HACK-FLY-32](https://github.com/minhazislamnafi/HACK-FLY-32) | HACK FLY 32 | README says MIT, the license file says CERN-OHL-S-2.0 |
| [JakobLeander/hexapod](https://github.com/JakobLeander/hexapod) | Hexapod \(Jakob Leander\) | programs to install or run in the repository \(1\): hexapod-app/HexapodController/Assets/Plugins/Android/classes.jar |
| [mike-tr/Hexapod](https://github.com/mike-tr/Hexapod) | Hexapod Robot \(mike-tr\) | programs to install or run in the repository \(8\): hexapod/lib/python3.11/site-packages/setuptools/cli-32.exe, hexapod/lib/python3.11/site-packages/setuptools/cli-64.exe, hexapod/lib/python3.11/site-packages/setuptools/cli-arm64.exe; a work in progress \(the survey or robot.yaml says so\) |
| [AndreaFavero71/mirrorballbot](https://github.com/AndreaFavero71/mirrorballbot) | MirrorBallBot | README says GPL-3.0, the license file says CC-BY-NC-SA-4.0 |
| [openAMRobot/openamr-platform-hw](https://github.com/openAMRobot/openamr-platform-hw) | OpenAMRobot mobile base | README says CC-BY-4.0, MIT, the license file says CERN-OHL-P-2.0 |
| [jiz322/tiptoe-biped](https://github.com/jiz322/tiptoe-biped) | TipToe point-foot biped | several licenses for the hardware: MIT, CC-BY-4.0; several licenses for the software: MIT, CC-BY-4.0; license stated only in the README \(MIT, BSD-3-Clause, CC-BY-4.0\); a work in progress \(the survey or robot.yaml says so\) |
| [ukmars/ukmarsbot](https://github.com/ukmars/ukmarsbot) | UKMARSbot | programs to install or run in the repository \(1\): resources/serial data control and logging/Serial\_data\_logger.exe |

## Failed

None.

## Already known

None.

## Cost

- AI during this run (LlmSpend, batch scope, rows written between the start and the end): **$0.0152** in 24 call(s) (card fill-ins $0.0152).
- All batch spend so far: $1.7855 of the $20.80 budget (`BATCH_BUDGET_USD`).
- The worker goes on describing the published robots after this report: `npm run robots:describe -- --report` shows the rest.
- GitHub: 72 API calls during the run (GitHub's counter for the token: the worker's calls and any other use of the same token).

## The owner's sample

Seed **1719917357**: 5 of 12 robots that would be published (10%, at least 5), drawn at random. The same seed draws the same robots from the same list: `npm run batch:import -- docs/batches/batch-07.json --seed 1719917357`.

1. [Andino](https://github.com/Ekumen-OS/andino) ([Ekumen-OS/andino](https://github.com/Ekumen-OS/andino))
2. [NOVA2 rover](https://github.com/AstroX-OpenRover/NOVA2) ([AstroX-OpenRover/NOVA2](https://github.com/AstroX-OpenRover/NOVA2))
3. [Micro Dog](https://github.com/moieboy9999/Micro_Dog) ([moieboy9999/Micro\_Dog](https://github.com/moieboy9999/Micro_Dog))
4. [Autonomous Self-Balancing Vehicle](https://github.com/LuckyYoon/autonomous-self-balancing-vehicle) ([LuckyYoon/autonomous-self-balancing-vehicle](https://github.com/LuckyYoon/autonomous-self-balancing-vehicle))
5. [Manuel 1.0](https://github.com/mattweidman/Manuel-1.0) ([mattweidman/Manuel-1.0](https://github.com/mattweidman/Manuel-1.0))
