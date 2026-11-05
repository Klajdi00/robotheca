# Six robots' licences, frozen until the owner decides

The owner, 2026-11-04 (night): "leave them as they are, and freeze them so
no re-read changes their licence until I decide."

**Why**: MABEL's import showed that a library's LICENSE deep in a code folder
was read as the robot's software licence. Since fc1e2a6 a software licence
comes only from its own folder or file name, so on their next read these six
robots would take their root LICENSE as the software licence (the XLeRobot
rule of 2026-10-06: the root licence applies to the robot, a sub-folder's
own licence to that folder). Hardware readings do not change.

**The freeze**: src/lib/import/frozen-licenses.ts. Every read (an import, an
edit, a guide) keeps the "Now" column below, the one the pages show; the
files are still read and listed. Removing an entry lets the rule apply.

"Now" was read on each live page on 2026-11-04; the licence files were read
with `npm run licenses:check` at the commit each page is pinned to (GitHub
API). The spinal quadruped has no public page (a draft or waiting for
review): its files were read at its current commit.

| Robot | Commit read | Now (hardware / software) | Under the rule (hardware / software) | Licence files (path = licence) |
|---|---|---|---|---|
| [Escornabot Makech](https://robotheca.org/robots/escornabot-makech) (ElectronicCats/Escornabot-Makech, a fork) | caecd08 | CERN-OHL-1.2 / **GPL-2.0-only** | CERN-OHL-1.2 / **AGPL-3.0-only** | `LICENSE` = AGPL-3.0-only; `LICENSE_HARDWARE` = CERN-OHL-1.2; `Makech/firmware/Escornabot/LICENSE.txt` = GPL-2.0-only; `Ogaki/software/Ogaki_ArduinoMicro/LICENSE.txt` = GPL-2.0-only; `Ogaki/software/Ogaki_ArduinoNano/LICENSE.txt` = GPL-2.0-only |
| [NormaCore](https://robotheca.org/robots/normacore) (norma-core/norma-core) | 0d17bb3 | Apache-2.0 / **Apache-2.0** | Apache-2.0 / **MIT** | `LICENSE` = MIT; `hardware/elrobot/LICENSE` = Apache-2.0; `hardware/lamp/LICENSE` = Apache-2.0; `hardware/pgripper/LICENSE` = Apache-2.0; `shared/gremlin_go/LICENSE` = MIT; `software/ai/smolvla_py/LICENSE.md` = Apache-2.0 |
| opensource-spinal-quadruped (fedecomi04/opensource-spinal-quadruped), no public page | 41dab01 (current) | Apache-2.0 / **Apache-2.0** (the import's reading) | Apache-2.0 / **MIT** | `LICENSE` = MIT; `ros2_ws/src/hardware_check/LICENSE` = Apache-2.0; `ros2_ws/src/leg_command/LICENSE` = Apache-2.0; `ros2_ws/src/mujoco_interface/LICENSE` = Apache-2.0; `ros2_ws/src/spine_roll_inclined_plane/LICENSE` = Apache-2.0; `ros2_ws/src/trot/LICENSE` = Apache-2.0 |
| [TRLC-DK1](https://robotheca.org/robots/trlc-dk1) (robot-learning-co/trlc-dk1) | 12f5368 | Apache-2.0 / **MIT** | Apache-2.0 / **Apache-2.0** | `LICENSE` = Apache-2.0; `lerobot_robot_trlc_dk1/motors/DM_Control_Python/LICENSE` = MIT |
| [Zuko](https://robotheca.org/robots/zuko) (reubenstr/zuko) | 0d6733c | MIT / **BSD-3-Clause** | MIT / **MIT** | `LICENSE` = MIT; `quad_ws/src/quad_udrf/LICENSE` = BSD-3-Clause |
| [FinsROV](https://robotheca.org/robots/finsrov) (IWIN-FINS/FinsROV-An-Underwater-Camera-Based-Multi-Robot-Platform) | 1bc38e8 | MIT / **GPL-3.0-only** | MIT / **MIT** | `LICENSE` = MIT; `Code/Lower_Level_Controller/LICENSE` = GPL-3.0-only |

Notes for the decision:
- The spinal quadruped's "hardware" reading comes from a ROS package named
  `hardware_check` (code, not a design): the rule keeps it, a person may not.
- Commercial use stays "Allowed" under both readings for all six.
