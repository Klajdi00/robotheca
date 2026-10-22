# Batch 8: held for the owner (2026-10-22)

Candidates that failed one of the four up-front checks (README vs license
file, unfinished, program files in the repository, whole robots only) or
may not be the uploader's own design. Found by a helper through the
GitHub API; nothing here is in docs/batches/batch-08.json.


Each repository below has real build files and a license file but failed one of the four up-front checks (or is a design that may not be the uploader's own, a possible duplicate, or a finished design from before the cutoff). Checked on 2026-10-22 through the GitHub API (metadata, full tree, README, license file text). Quotes are short extracts.

## Check 1: README vs license file (different, several, or custom license)

- **Mimo Bot**, https://github.com/v0vchyk/mimo-bot. License read: MIT (LICENSE). README.md: "Firmware / source code: MIT License" and "3D models, renders, and media files: CC BY-NC-SA". Also a desk gadget with a display, no moving parts.
- **Parviz**, https://github.com/m-esm/Parviz. License read: Apache-2.0 (LICENSE). README.md: bundled `reference/` meshes are "CC BY-SA" and "CC BY-NC", so "redistributing the repo as a whole is non-commercial while those files are present"; tank-track geometry comes from Thingiverse thing:3062624 (CC BY).
- **Botix**, https://github.com/KiraFlux/botix. License read: no root license; folder licenses only (docs/LICENSE CC BY-SA 4.0, ecad/LICENSE CERN-OHL-S-2.0, mcad/LICENSE, botix-esp32/LICENSE, tools/LICENSE). README table "Repository Structure & Licensing" gives a different license per folder; "pybotix – host Python API (coming soon)".
- **simple-robot**, https://github.com/1-rafael-1/simple-robot. License read: MIT (LICENSE) plus misc/chassis/proto-tank/LICENSE.txt. README.md: firmware MIT "(see LICENSE-MIT.md)", chassis "Based on the Proto-Tank Chassis by fustyles, licensed under CC BY-SA 4.0", schematic and docs CC BY-SA 4.0. Also not wholly the author's design; development continues in another repository.
- **Balance Robot (Pi 5 + iOS remote)**, https://github.com/takyonxxx/BalanceRobotQT-Raspberry. License read: GPL-3.0 (LICENSE). README.md "## License": "MIT."
- **3-DOF Robotic Arm**, https://github.com/itsebuka/3-DOF-Robotic-Arm. License read: MIT (LICENSE). README.md: "MIT License (or "GPL-3.0" / "CC BY-NC-SA" depending on your preference)". Also check 2: "(eventually) the electronics schematics and firmware".
- **Wheel-Legged Biped Robot (10-DoF)**, https://github.com/Vesto-Design/wheel-legged-biped-robot. License read: custom ("Wheel-Legged Biped Robot — Custom Use License"). README.md: "Custom — see LICENSE. Contact author for publication or commercial use." Mostly a MuJoCo/URDF model.
- **OpenArm-FOC**, https://github.com/N-B-Studio/openarm-foc. License read: Apache-2.0 (LICENSE). README.md: "Hardware: CERN-OHL-S v2 or CERN-OHL-P v2"; also "Youtube: todo".
- **Hex**, https://github.com/ManufacturedMotion/Hex. License read: GPL-3.0 (LICENSE). README.md: "CAD/PCBs: Open Community License (OCL)" and "MIT LICENSE" for other parts; "Hex4 is currently under development".
- **Hexapod CPG**, https://github.com/Janga786/hexapod-cpg. License read: MIT text with an added paragraph (GitHub: NOASSERTION): "The mechanical CAD files distributed in this repository derive from a hexapod chassis design originally published by Mark W." Custom terms and not wholly the author's design.
- **MiniRHex**, https://github.com/robomechanics/MiniRHex. License read: license.txt, a BSD-3-Clause text with a line missing ("...FOR A PARTICULAR PURPOSE ARE / DIRECT, INDIRECT..."), so not a recognisable standard text. Last commit 2025-03-10 (finished CMU design, 89 stars).
- **Quaddle**, https://github.com/AlphaBeta07/Quaddle. License read: GPL-3.0 (LICENSE). README badge: "license-MIT". Also check 3: QuaddleApp/Quaddle.apk.
- **ZoMa**, https://github.com/themechanics7710/ZoMa-V2-Public. License read: custom "ZoMa Dual Open Source License (Non-Commercial & Copyleft)". README: mechanical CC BY-NC-SA 4.0, code GPL v3; robot can "eventually navigate".
- **LineaScribe Robot**, https://github.com/vskarleas/LineaScribe-Robot. License read: MIT (LICENSE). README.md "License Information": "licensed under the Creative Commons Attribution-NonCommercial 4.0".
- **ORION**, https://github.com/Tesis-ORION/orion_common. License read: BSD-3-Clause (root LICENSE) but orion_assets/LICENSE (the CAD folder) says "Creative Commons Attribution 4.0 International (CC BY 4.0)"; README names only "BSD 3-Clause" for the source code. Two licenses for the hardware.

## Check 2: unfinished (WIP, not built, files incomplete)

- **Marvin**, https://github.com/entireio/marvin. License read: MIT (LICENSE) + CERN-OHL-S-2.0 (LICENSE-hardware); README agrees. README: "For the active development slice, start with the current development checkpoint"; hardware/electronics/pcb, power and schematics contain only .gitkeep ("future PCB design area").
- **CERBRUS**, https://github.com/Mandred009/CERBRUS-OpenSource-Quadruped. License read: MIT. README.md: "This project is currently in active development".
- **Lawndon Lite**, https://github.com/jordojordo/lawndon. License read: Apache-2.0. README.md: "Lawndon is a WIP"; "## TODO".
- **HexaRescue**, https://github.com/Yosukeaaa/HexaRescue-Mountain_rescue_hexapod. License read: MIT. Hardware incomplete: Hardware/3D_models holds only 4 STEP parts (Camera Arm, Dome V2, Embouts pattes, LegV5); the metal frame and stacked layers are not in the files.
- **Parallax Arm**, https://github.com/MarcoZorn/parallax-arm. License read: MIT. docs/05-verifiche.md: "nessun pezzo è ancora stato stampato o provato su hardware" (nothing printed or tested on hardware yet).
- **PID Self-Balancing Robot**, https://github.com/pbhutia111/self-balancing-robot. License read: MIT. README.md: "<!-- Drop a photo of the robot at media/cover.jpg -->" and points to media/ "Photos and videos of the build", but media/ is not in the tree (last commit "Delete docs directory").
- **Rocker Bogie Rover**, https://github.com/Jan5366x/rocker-bogie-rover. License read: MIT. README.md: "### Hardware List - WIP", "### Software used - WIP/planned"; design "heavily inspired by" wildwillyrobots.
- **MONGEYA**, https://github.com/HABBOUBY/MONGEYA_. License read: MIT. README.md: "It is not a functional prototype — no electronics, sensors, or motors are installed".
- **Robotic Dog (12-DOF)**, https://github.com/gouravoswal26/Robotic-Dog. License read: MIT. README.md: "Project Status: Active Development"; "The current gait is experimental".
- **reduced-dof-humanoid**, https://github.com/hijimasa/reduced-dof-humanoid. License read: Apache-2.0 (+ CC BY-NC-SA 4.0 for Microban-derived parts). README.md: "Status: experimental, not yet built"; derived from Rhoban's Microban (already known).
- **J.O.L.T**, https://github.com/GoTouchGra55/J.O.L.T. License read: MIT. README title: "🚧 Under Active Development 🚧".
- **Bioscara**, https://github.com/DALSA-Lab/bioscara. License read: MIT. The only assembly manual is hardware/Bioscara_v2_manual_preliminary.pdf ("preliminary"); unsure, the README itself has no WIP wording.
- **bot (20-DOF humanoid)**, https://github.com/cufelix/bot. License read: MIT (+ duck/LICENSE-open-duck-mini). README.md: walking "works in simulation (ideal servos...). Expect to tune gains on hardware" (no sign of a built robot).
- **Serenity UAV**, https://github.com/Stab-Rabbit-coding/Serenity-UAV. License read: CERN-OHL-W-2.0 (+ MIT software, CC BY-SA docs). README badge "status: Rev T — Phase 5 build"; "re-render pending (see TODO.md)". Also a replica of a fictional spaceship.
- **IceDrone**, https://github.com/icepaule/IceDrone. License read: Apache-2.0. README.md: "For the temporary perfboard build use..."; toroidal propeller "is experimental"; flight firmware comes from Open32Drone (not in the repository).
- **Forcair**, https://github.com/SebE585/forcair. License read: CERN-OHL-S-2.0 (LICENSE-HARDWARE) + MIT (LICENSE-SOFTWARE). README "Project Status": "Phase 0 | In progress | Manual brush testing"; "Phase 1 | Planned | Wheeled base".
- **Bugsy**, https://github.com/SamuelNoesslboeck/Bugsy. License read: CERN-OHL-P-2.0. README links "code/README.md", which is not in the repository; README section "## Idea" describes a concept.
- **Crabsy**, https://github.com/SamuelNoesslboeck/Crabsy. License read: CERN-OHL-P-2.0. documentation/README.md has empty "Construction" and "Electronics" sections ("version 0.1.0"); CAD mostly Solid Edge .par files.
- **Giorgio**, https://github.com/VenetoStato/giorgio. License read: Apache-2.0 + CERN-OHL-S-2.0 (LICENSE-HARDWARE) + CC BY 4.0 (LICENSE-DOCS). README.md: "Work in progress: design and simulation only. Giorgio has not been built."
- **Robot Arm Project**, https://github.com/EmanuelKaefer/Open-robot-arm. License read: CERN-OHL-S-2.0 (LICENSE-HARDWARE). README.md: "an ongoing project"; README names LICENSE-SOFTWARE (GPL-3.0), which is not in the tree.
- **RoboCore Zambia / Gypul**, https://github.com/FreDrickMwepu/Gypul_The_Balancing_Robot. License read: MIT. README.md: "What's Not Working", "What's Still in Development"; also a development platform (board) rather than one robot (check 4).

## Check 3: program files committed

- **Self-Balancing Robot (nRF52840)**, https://github.com/K0nradG/self-balancing-robot. License read: Apache-2.0 (LICENSE) + CERN-OHL-P-2.0 (Schematic/LICENSE); README agrees. Program file: 3rdParty/smpmgr/smpmgr.exe.
- (Quaddle, listed under check 1, also has QuaddleApp/Quaddle.apk.)

## Check 4: not sure it is a whole robot

- **Mini-Air**, https://github.com/darshg321/Mini-Air. License read: CERN-OHL-W-2.0. The original work is a custom flight-controller PCB; the frame is a bought HGLRC Talon (BOM.csv); only renders, no photo of a built drone.
- **picar-cad**, https://github.com/KarimAziev/picar-cad. License read: GPL-3.0. README: "3D model source files for a four-wheeled robot chassis and steering system"; electronics and software live elsewhere.

## Design may not be the uploader's own, remix, or possible duplicate

- **HEI ReBot Lift**, https://github.com/lipengdong/hei-rebot-lift. License read: Apache-2.0, but the LICENSE text starts "Copyright 2024 The Hugging Face team" (LeRobot's file). Built on LeRobot and ReBot arms (seeed-projects/rebot-devarm is already known).
- **PAAMB snake robot**, https://github.com/GauthamCodes/PAAMB-Bioinspired-Robotic-Snake-for-Pipeline-Surveillance. License read: MIT. README.md: "review the license of the upstream WillDonaldson components ... when redistributing derived CAD files".
- **ArmDojo 5-axis arm**, https://github.com/miraclewhite-tech/armdojo-hardware. License read: CC BY-NC-SA 4.0 (+ LICENSE-Apache-2.0-upstream.txt). README.md: "partly derived from SO-ARM100"; "## Software (coming soon)".
- **SABR**, https://github.com/Pharez-Ajibade/SABR---A-SELF-BALANCING-ROBOT-. License read: MIT. README.md: "3D modelled and printed frame inspired by Aaed Musa's Impulse robot"; several build versions in one repository.
- **Low-Cost Robot Arm (Koch v1.0)**, https://github.com/AlexanderKoch-Koch/low_cost_robot. License read: MIT. Famous (3,423 stars) but last commit 2024-09-21, and its v1.1 (jess-moss/koch-v1-1) is already in Robotheca: possible duplicate.
- **SAMI**, https://github.com/shareresearchteam/SAMI-Robot. License read: MIT. README.md: "based on the Aster robot, which is a modified Poppy".
- **Balance-robot Kidbuild**, https://github.com/Eisbaeeer/Balance-Robot_Kidbuild. License read: GPL-2.0. README.md: "Based on jjrobots and bluino.com".
- **gidget**, https://github.com/buff0k/gidget. License read: MIT. README.md: "A hexapod robot based on the project by markwtech on Instructables".
- **SCARA Drawing Robot**, https://github.com/TuanLinh05/SCARA-Robot. License read: GPL-3.0. README.md: "The frame and arm mechanics originate from madl3x/X-SCARA".
- **mini-rover**, https://github.com/arpm511/mini-rover. License read: MIT (LICENSE). README.md: "built on the Wild Willy mechanical design"; hardware "Creative Commons Attribution-ShareAlike 4.0" (differs from LICENSE); "PID motor control (in development)".
- **Sobang-I firefighting humanoid**, https://github.com/promaaa/firefighter-robot. License read: MIT. README.md: "built on the legs of the open-source Berkeley Humanoid Lite" (already known); "CAD files and documents: CC BY-SA 4.0" (differs from LICENSE).
- **CopperPilot Drone**, https://github.com/CopperPilot/CopperPilotDronePCB. License read: CERN-OHL-P-2.0. README.md: "builds upon the foundational architecture of the open-source Circuit-Digest ESP-Drone reference design"; only DRC/ERC badges, no sign it was fabricated or flown.
- **AutoSort-ESP32**, https://github.com/itspdp/AutoSort-ESP32-Robotic-Arm. License read: MIT. README.md: "Originally built from an educational robotic arm kit and extensively re-engineered".
- **Movens**, https://github.com/rookidroid/movens. License read: MIT (Copyright (c) 2016 BCN3D Technologies). README.md: "a heavily modified fork of the BCN3D Moveo" (Moveo is known).
- **MABEL**, https://github.com/robotmabel/MABEL. License read: MIT. README.md: "2× 7-DOF arms (OpenArm-derived) + 2× 17-DOF ORCA tendon-driven hands"; built from other open designs.

## Finished designs from before the cutoff (the four checks not fully run)

- **dARM**, https://github.com/JesseDarr/dARM. License read: GPL-3.0. Last commit 2025-06-23; 135 stars; complete 6-DOF ODrive arm with BOM.xlsx, STEP and 3MF. Owner decides whether it counts as well known.
- **X-SCARA**, https://github.com/madl3x/x-scara. License read: GPL-3.0. Last push 2021-10-25; 195 stars; STL 30, OpenSCAD source. Owner decides whether it counts as well known.
