# The 25 projects waiting in /admin/survey: review (2026-10-10)

All 25 are "Started" (QUEUED). The worker read each repository on
2026-10-06 between 22:18 and 22:24 UTC. Each one stopped at "Needs attention",
either because the license is unclear or because the robot card is
incomplete. Robotheca's own suggestions only go to /admin/suggestions when
both are fine. Facts below come from the local database (the import
analyses) and from GitHub's API on 2026-10-10.

## How to act in /admin/survey: today, you can't

(Out of date since then: /admin/survey now has Publish, Skip, "Read the
license by hand" and the full card for these imports; noted on
2026-10-14.)

- **The admin pages can't act on these 25:**
  - In /admin/survey the checkboxes of started projects are disabled.
  - **Skip selected** only works on projects still marked New.
  - The card pages (`/import/<id>` and `/import/<id>/review`) open only for
    the account that started the import, which is the Robotheca system
    account.
  - /admin/suggestions lists only complete suggestions.
- **Every recommendation below needs a small code change first**, which
  needs your OK:
  1. An admin edit form for Robotheca's own waiting imports: name, summary,
     category, level, both licenses and labels. Saving a complete card sends
     the import to /admin/suggestions.
  2. A **Skip** for started projects.
  3. The license fix below, then a second read of the affected
     repositories.
- **License finding: a bundled library's license becomes the robot's.**
  When a repository has no license file at its root, the import takes the
  license file of a third-party library bundled inside it as the license of
  the whole robot. The cause is `assignLicenses` in
  `src/lib/import/licenses.ts`: with no root license, any general license
  file anywhere covers both hardware and software. Examples:
  - LZU_ASCENTO shows Apache-2.0 from STM32's `Drivers/CMSIS` folder;
  - NodeHexa shows MIT from the ArduinoJson library;
  - mick_robot_chassis shows BSD-2-Clause from the lwip network library.

  Your 2026-10-06 rule says the root license applies to the robot, and a
  sub-folder's license only to that folder. Under that rule these robots
  have no license: NONE for hardware and software, with the library licenses
  shown as folder notes. The fix makes 8 of the 9 "publish after fix"
  projects valid on their own (all except Panthera-HT).
- **One published robot has the same problem.** `roverlite32` shows MIT,
  taken from `roverlite/lib/ArduinoJson/LICENSE.md`.
- **Hardware-only repositories need a rule.** Robotheca records two
  licenses, but BluePower_OpenHardware and the Zhuge kart contain no
  software at all. You need to decide what their software license shows.
- **Values available:**
  - categories: arm, rover, humanoid, quadruped, drone, self_driving_scale,
    home, other;
  - levels: beginner, intermediate, advanced;
  - labels: "Work in progress", "Competition robot".
- **Precedents among published robots:**
  - wheel-legged robots are rover and advanced;
  - balance cars are rover and intermediate;
  - hexapods are quadruped;
  - the hand exoskeleton is arm;
  - the contest board `smartcar-unicycle-q-car-hardware-20th` is
    self_driving_scale and advanced.

## The 25

"NONE" means "No license: all rights reserved", as for the 70 unlicensed
robots already published.

| # | Project | Repository | What it is | License as read | Why it waits | Recommendation and exact fix |
|---|---|---|---|---|---|---|
| 1 | 105_rov_undersea | TubeChip404/105_rov_undersea | Student underwater ROV: control programs and two circuit boards; no mechanical files found | No license file | No README, so the card is empty | **Skip.** No README and no build information; electronics and code only; last change 2018-08-30. |
| 2 | AgiBot X1 (Lingxi X1) | AgibotTech/agibot_x1_hardware | AgiBot's open modular humanoid, 1,075 stars. Three dated releases (2024-10-24, 2025-01-08, 2025-03-07) holding STEP, SolidWorks 2022 sources, drawings and the assembly SOP as zip archives (up to 99 MB each), plus a full BOM and a tool list as .xlsx | No license file | No README, so the card is empty | **Your judgement.** To publish: name "AgiBot X1 (Lingxi X1)", summary from the repo description ("The hardware design for AgiBot X1."), category humanoid, level advanced, NONE/NONE. Link AgibotTech/agibot_x1_train and agibot_x1_infer as its code. Or wait and ask AgiBot for its terms. Caveat: the files are zips and the BOM is .xlsx, which the import does not read, so the page would have no 3D preview, no parts list and no browsable files. |
| 3 | BluePower_OpenHardware | BluePowerRobotics/BluePower_OpenHardware | "Selected hardware models" (FreeCAD, SolidWorks) from a Shanghai high-school FTC team's 2024 and 2025 season robots | Hardware CERN-OHL-S-2.0 (root `LICENCE.md`); no software in the repo | License unclear (no software license); level missing | **Your judgement, leaning skip.** It's a collection of parts from two competition robots, not one complete robot. If published: category other, label "Competition robot", a level, and the hardware-only rule above. |
| 4 | ControlBoard | ZhouZiyuBIT/ControlBoard | One flight-controller board (STM32F405): schematic, PCB, datasheets. Its README says the code will come later | No license file | Level missing | **Skip.** A single circuit board, not a drone, and no code; last change 2019-06-01. |
| 5 | ECUST-412 | yienMaster/ECUST-412 | A university smart-car team's archive: nine different contest cars in one folder (20th national contest) | No license file | Level missing | **Skip** as one robot: it holds nine cars, not one. |
| 6 | ESP-FLY | mixiaojiediy/ESP-FLY | ESP32 quadcopter based on Crazyflie: 3D frame, MCU firmware, phone app, PC software; work in progress; active (2026-05-08) | GPL-3.0-only from `3.Firmware/ESP-FLY-MCU/LICENSE` (firmware folder only); nothing for the hardware, app or PC software | License unclear (no hardware license) | **Publish after fix.** NONE/NONE under the root rule, with the firmware's GPL-3.0 as a folder note; keep "Work in progress"; drone, intermediate, as filled. |
| 7 | Fast-Drone-250 | ZJU-FAST-Lab/Fast-Drone-250 | ZJU FAST Lab's 250 mm autonomous teaching quadrotor, 2,528 stars: frame plates, purchase list (.xlsx), firmware, full ROS autonomy stack, English README | No root license. The import found licenses of five bundled modules (px4ctrl, VINS-Fusion, realsense-ros, DecompROS, drone_detect: BSD-3-Clause, GPL-3.0, Apache-2.0) and stopped at "several" | License unclear | **Publish after fix.** NONE/NONE, with the module licenses as folder notes; drone, intermediate, as filled. Last change 2022-11-09. |
| 8 | Fourier N1 | FFTAI/fourier-grx-N1 | The documentation site of Fourier's GRX-N1 SDK. Its README says it is not even the SDK source; no hardware files | MIT (root `LICENSE`) | Category and level missing | **Skip.** No hardware here, so nothing to build from this repository. It could go in a software catalogue later. |
| 9 | Hoverboard | EPIPsunny/Hoverboard | Self-balancing car: STM32 code and a PCB; the README is one line | No license file | Level missing | **Your judgement, leaning skip.** One-sentence README, no mechanical files or steps, 2 stars, last change 2022-08-23. If published: rover, intermediate, NONE/NONE. |
| 10 | HyperCar | Liu-Curiousity/HyperCar | Altium board project (core, power, charger, peripheral boards) for a contest car | No license file | No README, so the card is empty | **Skip.** Electronics only, no README, no mechanics. |
| 11 | LQR_phc | Hawking-z/LQR_phc | LQR-controlled two-wheel balancing car, 50 stars: STM32F103 code, driver board, mechanical model, MATLAB, pictures | No root license. CMSIS (Apache-2.0) and STM32 HAL (BSD-3-Clause) driver licenses made it "several" | License unclear | **Publish after fix.** NONE/NONE; category **rover** (the card says self_driving_scale); intermediate. Last change 2022-09-08. |
| 12 | LZU_ASCENTO | hpzhaozhao/LZU_ASCENTO | Graduation project copying the Ascento wheel-legged jumping robot: STM32H7 code, mechanics, thesis, defence slides | Card shows Apache-2.0, which is wrong: it comes from the bundled CMSIS folder. No root license; the STM32 HAL license file was not recognised | License unclear | **Publish after fix.** NONE/NONE; category **rover** (the card says quadruped); advanced. |
| 13 | MiniFlyer | ZhangKe-EE-world/MiniFlyer | FreeRTOS quadcopter flight controller (STM32F405): code and one board design, 31 stars | No license file | No README, so the card is empty | **Skip.** A flight-controller board without a README, not a whole drone; last change 2022-03-16. |
| 14 | NodeHexa | ViolinLee/NodeHexa | ESP32 hexapod with a quadruped mode and voice control, 211 stars, active (2026-09-15): STL mechanism, PCB, firmware, English README. Same creator as PiHexa V1 (published) | The README says "Licensed under GPL-3.0" and links to a `LICENSE` that is not in the repository. The card's MIT comes from ArduinoJson, so it is wrong | License unclear | **Your judgement.** Publish now as NONE/NONE (we read licenses from files only), or ask ViolinLee to add the missing LICENSE and then read it again; it would become GPL-3.0. Category quadruped, as for published hexapods; intermediate. |
| 15 | Panthera-HT arm | HighTorque-Robotics/Panthera-HT_Model | HighTorque's robot arm: SolidWorks 2024 sources, STEP, a BOM folder; uses HighTorque's own (commercial) actuators; active (2026-09-04) | MIT (root `LICENSE`) | Level missing; category "other" | **Publish after fix.** Category **arm**, level **advanced**; link the docs repository HighTorque-Robotics/Panthera-HT_Main. |
| 16 | REAL_DRONE_400 | NEU-REAL/REAL_DRONE_400 | Northeastern University's 400-class autonomous quadrotor (an upgrade of Fast-Drone-250), 280 stars: frame and power-kit files, a free assembly course | No root license; bundled module licenses made it "several". The README sends commercial enquiries to the lab | License unclear | **Publish after fix.** NONE/NONE; drone, intermediate, as filled. Last change 2025-11-17. |
| 17 | RS_modulary_exoskeleton | ZUST-7Lab/RS_modulary_exoskeleton | Modular exoskeleton ("Ruishi"): joint and slip-ring modules (STL, STEP, SolidWorks), a hardware list, a joint-motor list, installation examples | MIT (root `LICENSE`) | No README, so the card is empty | **Your judgement.** To publish, fill the card by hand: name "RS Modular Exoskeleton", category arm (as for the published hand exoskeleton), level advanced, MIT/MIT. With no README the page has files but no guide. Last change 2024-12-02. |
| 18 | Tdrone | ShenZhenAccelerationTechCo/Tdrone | Coaxial twin-rotor drone, 381 stars: PCBs, BOM, models, OpenPilot-based firmware, ground station, long README | No root license; only OpenPilot's own license inside `software/` (not recognised) | License unclear | **Publish after fix.** NONE/NONE, with OpenPilot's license as a folder note; drone, intermediate, as filled. Last change 2018-11-29. |
| 19 | Two-Wheel-RC-Smart-Car | ace-trump-tech/Two-Wheel-RC-Smart-Car | Two-wheel remote-control car kit in numbered folders: schematic, PCB screenshots, program, soldering tutorial, manual, how it works | No license file | No root README, so the card is empty | **Your judgement.** To publish, fill the card by hand: name "Two-Wheel RC Smart Car", rover, beginner (it has a soldering tutorial), NONE/NONE. Its documents are pictures in folders, so there is no written guide. |
| 20 | Wheel-legged-robot--Main_Code | Multivac11/Wheel-legged-robot--Main_Code | Wheel-legged robot built by one person, 57 stars: STM32H723 code, design report (.docx), MATLAB, pictures, long README. The survey notes its mechanics repository is still empty | Card shows Apache-2.0, which is wrong (CMSIS); no root license | License unclear | **Publish after fix.** NONE/NONE; rover, advanced, as filled. Last change 2025-04-02. |
| 21 | Zhuge kart smart-car hardware | OuYang-187569/- | A university contest kart's LCEDA Pro board projects with PDF schematic and PCB; electronics only | Hardware CERN-OHL-P-2.0 (root `LICENSE`); no software in the repo | License unclear (no software license) | **Your judgement.** Publish like the published contest board `smartcar-unicycle-q-car-hardware-20th` (self_driving_scale, advanced) once the hardware-only rule is decided; otherwise skip as electronics only. |
| 22 | mick_robot_chassis | RuPingCen/mick_robot_chassis | ROS mobile chassis, 271 stars, active (2026-08-15): control and power boards, 3D models, STM32 code, assembly PDF; now extended with a 7-DOF arm | Card shows BSD-2-Clause, which is wrong (lwip inside `STM32_Code`); no root license. The README says the boards are for personal learning only, not commercial use | License unclear | **Publish after fix.** NONE/NONE; rover, intermediate, as filled. |
| 23 | microduck | laotawayer/microduck | Hobbyist recreation of the MicroDuck mini biped's 3D model: SolidWorks (three versions), STEP, renders, a build photo. Model only, no electronics or code | `LICENSE.md` is a custom "MicroDuck Non-Commercial Source-Available License 2.0": non-commercial use, changes and sharing allowed with credit; commercial use needs written permission | License not recognised (not an SPDX license) | **Your judgement.** Robotheca records only SPDX licenses or NONE. Either list it as NONE (stricter than its real terms), or add support for custom licenses (a code change) and show it as non-commercial. It is the same design as Microduck Replica, which is already published. |
| 24 | microduck-replica | fanhao375/microduck-replica | The main repository of the **Microduck Replica already on Robotheca**, 1,133 stars: assembly drawings, electronics plan, training code, BOM, build log. The published robot comes from the companion CAD repository fanhao375/microduck-replica-cad, published as NONE/NONE | Root `LICENSE` not recognised. It is dual: Apache-2.0 for `scripts/` and `tools/`, CC-BY-NC-SA-4.0 for documentation and for geometry derived from Pollen Robotics' Microduck models (`NOTICE.md`) | License unclear | **Skip as a second robot**, since it is the same robot, and link it from the existing Microduck Replica page as its code and docs. Your judgement: should that page also say the derived geometry is CC BY-NC-SA, as this repository's LICENSE states? |
| 25 | swashplateless_twin_rotors | Ncerzzk/swashplateless_twin_rotors | Swashplateless twin-rotor aircraft from a thesis: flight-controller hardware and software, a FOC motor board, SolidWorks mechanics, the thesis PDF. **Archived** by its creator; work in progress | Card shows Apache-2.0, which is wrong (CMSIS); no root license | License unclear | **Your judgement, leaning skip.** Archived, unfinished, last change 2021-08-10, and the README is a three-line folder list. If published: NONE/NONE, "Work in progress", drone, advanced. |

## Counts

| Recommendation | Projects |
|---|---|
| Publish as is | 0 |
| Publish after fix | 9: ESP-FLY, Fast-Drone-250, LQR_phc, LZU_ASCENTO, Panthera-HT arm, REAL_DRONE_400, Tdrone, Wheel-legged-robot--Main_Code, mick_robot_chassis |
| Your judgement | 9: AgiBot X1, BluePower_OpenHardware (leaning skip), Hoverboard (leaning skip), NodeHexa, RS_modulary_exoskeleton, Two-Wheel-RC-Smart-Car, Zhuge kart, microduck, swashplateless_twin_rotors (leaning skip) |
| Skip | 7: 105_rov_undersea, ControlBoard, ECUST-412, Fourier N1, HyperCar, MiniFlyer, microduck-replica (as a second robot) |

Of the 9 "publish after fix", 8 need only the license fix and a second read.
Their cards are otherwise complete, so they would go straight to
/admin/suggestions; LQR_phc and LZU_ASCENTO also need their category changed
to rover. Panthera-HT needs only category and level.
