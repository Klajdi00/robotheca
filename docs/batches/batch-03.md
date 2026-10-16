# Batch 3: proposed robots, "appeal first" (2026-10-16)

**Status: a proposal (the owner's standing go for the weekend sprint, 2026-10-16). Nothing is imported, nothing is published.**
Candidates found on GitHub on 2026-10-16, chosen for appeal first: well
known or trending, active in the last 12 months (newest commit on the
default branch), with a real photo of the built robot or a demo video, in
the categories the owner asked for (humanoids, desk robots, robot dogs,
LeRobot-style AI arms, home robots), headliners first. None is in
`data/known-repos.txt` (372 repositories, compared without case). GitHub was
read through its API only (`gh api`, one request at a time, searches at
most 30 a minute); no github.com page, no raw file, no other source was
fetched. Awesome lists (stephane-caron/awesome-open-source-robots,
maximilienroberti/lerobotdepot, hobofan/collected-robotic-arms,
jk4e/list-ai-humanoid-robots, mjyc/awesome-robotics-projects,
msadowski/awesome-weekly-robotics, jonyzhang2023/awesome-humanoid-learning)
served for discovery only; every project was checked at its own repository.
Every license below was read by the import's own reader (`npm run
licenses:check`) at the commit shown, never from GitHub's badge; the README
lines about licenses were compared by hand. None is a fork, none is
archived. Stars are a notability signal from 2026-10-16, never shown on the
site. B/C/G: a parts list, CAD files, an assembly guide found in the
repository (Y) or not (·), as the search saw them (a README parts table
counts as a parts list); the import measures them again. Video: a demo or
build video linked from the README (the URL is in the entry's notes).
Origin is given only where the repository names an organisation and its
country: none of these does both, so the column is empty.

**34 robots.** The import file is `batch-03.json` (survey format,
`card_name` set on every entry). The rules changed since batch 2:
non-commercial licenses are now allowed (labelled, never kits), so several
robots batches 1 and 2 left out for that reason are back; custom or
conflicting licenses come in with `review: "<why>"`.

By type: other 8 (4 hands, a biped, TARS, a ball balancer, a wheel-legged
robot), home 6, arm 6, humanoid 4, quadruped 3, rover 3, drone 2,
self_driving_scale 2.

- **Demo video linked from the README: 15 of 34.** Most of the others show
  photos or GIFs of the built robot; HOPE Jr shows neither in its README,
  StackForce has a video but no photo, Nanosaur only a banner photo, and
  OOMWOO only renders (it is not built yet).
- **Commercial use, as the reader reads it and with no other statement
  against it: 14** (RP1, LeLamp, Tiny Engineer, OOMWOO, AM-ARM200,
  OpenEAI-Arm, Faze4, Amazing Hand, Q8bot, Ball-Balancing Robot, StackForce,
  MOSS, TatamiRacer, ANTi). Non-commercial: 10 (Microban, OpenMower, Coglet,
  Doly, TARS-AI, Primo, Aero Hand, RAPID Hand, LiteWing, Obo Mouse).
  Conflicting statements: 4 (ToddlerBot, TRLC DK1, Barkour, Nanosaur). No
  license file or not settled by the reader: 6 (HOPE Jr, MeArm, Flix,
  BiDexHand, mjbots quad A1, Zowi).
- **Marked for a person (`review`): 22 of 34**, by design (the owner's
  rule for custom and conflicting licenses); one of them is also a work in
  progress (OOMWOO). The 12 others pass every check as far as the search
  could see. This is well over `/import-batch`'s 20% stop line: the batch
  will stop and ask unless the owner accepts the review share up front.

## The headliners, one by one

| Headliner | Outcome |
|---|---|
| Pollen Robotics' Reachy Mini | **Left out.** pollen-robotics/reachy_mini (1.6k stars, Apache-2.0) is the SDK; it holds only the simulation meshes (URDF/MJCF STL) and a hardware datasheet. The README says "Hardware design files are licensed under Creative Commons BY-SA-NC", but no hardware design file (CAD, STEP, BOM, assembly guide) is in any Pollen repository on GitHub; the robot is sold as a kit. |
| Roboto Origin's successor, "RP1" | **In (row 2).** RP1 is RoboParty's new full-size humanoid (overview Roboparty/RP1, 217 stars, GPL-3.0, no files); its hardware is Roboparty/RP1_hardware (CERN-OHL-W-2.0, 185 STEP files, BOMs, PCB data, harness drawings, created 2026-09-30). A distinct robot, not a version of Roboto Origin. Roboparty/rpo_hardware is Roboto Origin's own hardware library (a duplicate of the robot already on Robotheca), left out. |
| "Microban" | **Identified and in (row 1).** Microban is a real open robot: Rhoban/microban, a 30 cm fully 3D-printable humanoid by Marc Duclusaud (Rhoban team, LaBRI, University of Bordeaux), with BOM, assembly guide and a walking video. License CC-BY-NC-SA-4.0 (non-commercial); the README calls the software GPL-3.0, hence `review`. Not to be confused with Pollen's Microduck (left out, below). |
| OpenMower (ClemensElflein) | **In with `review` (row 3).** 6.7k stars, active, demo video; but the central repository holds no hardware files: the robot is a bought YardForce-class mower with OpenMower's mainboard (xtech/hw-openmower-yardforce, CC-BY-4.0) and software; the build guide is on openmower.de; the repository's own license is CC-BY-NC-SA-4.0. The owner decides whether it belongs on Robotheca as a robot. |
| K-Scale Labs (Z-Bot, K-Bot, Stompy) | **None qualifies.** kscalelabs/kbot (398 stars, last commit 2025-11-07) has CERN-OHL-S-2.0 and MIT license files, but its mechanical CAD is on Onshape and the electrical design on K-Scale's docs site: the repository has no hardware files. Z-Bot (zeroth-robotics/zeroth-bot, 839 stars, MIT, last commit 2025-05-24; K-Scale's copy is a fork) has no mechanical files either. Stompy has no repository of its own (only old teleoperation and simulation code, 2024). |

## The robots

| # | Robot | Type | License (hardware / software) | Commercial use | B/C/G | Video | Stars | Last commit | Origin as stated | Flag | Commit |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | [Microban](https://github.com/Rhoban/microban) | humanoid | CC-BY-NC-SA-4.0 / CC-BY-NC-SA-4.0 | no | YYY | Y | 557 | 2026-09-10 |  | review | d0a128d |
| 2 | [RoboParty RP1](https://github.com/Roboparty/RP1_hardware) | humanoid | CERN-OHL-W-2.0 / CERN-OHL-W-2.0 | yes | YY· | · | 13 | 2026-10-15 |  |  | 99c17ac |
| 3 | [OpenMower](https://github.com/ClemensElflein/OpenMower) | home | CC-BY-NC-SA-4.0 / CC-BY-NC-SA-4.0 | no | ··· | Y | 6732 | 2026-09-03 |  | review | 0e11044 |
| 4 | [ToddlerBot](https://github.com/hshi74/toddlerbot) | humanoid | MIT / MIT | conflict | YYY | Y | 785 | 2026-04-19 |  | review | e337f3b |
| 5 | [HOPE Jr](https://github.com/TheRobotStudio/HOPEJr) | humanoid | NONE / NONE | none | YY· | · | 837 | 2026-05-04 |  | review | 0a60df1 |
| 6 | [LeLamp](https://github.com/humancomputerlab/LeLamp) | home | GPL-3.0-only / GPL-3.0-only | yes | ·YY | · | 593 | 2026-08-17 |  |  | 4a0ef2c |
| 7 | [Tiny Engineer](https://github.com/jamro/tiny-engineer) | home | CERN-OHL-S-2.0 / MIT | yes | ·YY | Y | 692 | 2026-10-13 |  |  | 738d8d6 |
| 8 | [Coglet](https://github.com/will-cogley/Coglet) | home | CC-BY-NC-4.0 / CC-BY-NC-4.0 | no | YY· | Y | 424 | 2026-10-16 |  |  | 84b6612 |
| 9 | [Doly](https://github.com/robotdoly/DOLY-DIY) | home | NONE / NONE | no | YYY | · | 552 | 2026-10-15 |  | review | dc6f9c6 |
| 10 | [OOMWOO](https://github.com/makerspet/oomwoo) | home | Apache-2.0 / Apache-2.0 | yes | Y·Y | · | 11936 | 2026-10-15 |  | review, wip | 5f03656 |
| 11 | [TARS-AI](https://github.com/TARS-AI-Community/TARS-AI) | other | CC-BY-NC-4.0 / CC-BY-NC-4.0 | no | YYY | · | 621 | 2026-04-13 |  | review | 7593f8c |
| 12 | [AM-ARM200](https://github.com/liyiteng/AM-ARM) | arm | Apache-2.0 / Apache-2.0 | yes | YYY | · | 84 | 2026-06-18 |  |  | 5b03af1 |
| 13 | [TRLC DK1](https://github.com/robot-learning-co/trlc-dk1) | arm | Apache-2.0 / MIT | conflict | ·Y· | · | 806 | 2026-06-19 |  | review | 12f5368 |
| 14 | [OpenEAI-Arm](https://github.com/eai-yeslab/OpenEAI-Arm) | arm | BSD-3-Clause / BSD-3-Clause | yes | YY· | · | 139 | 2026-09-19 |  | review | be3ea1e |
| 15 | [Faze4 Robotic Arm](https://github.com/Source-Robotics/Faze4-Robotic-arm) | arm | CERN-OHL-S-2.0 / CERN-OHL-S-2.0 | yes | YYY | Y | 910 | 2025-12-28 |  | review | 674f46c |
| 16 | [Primo Robot Arm](https://github.com/CreaRobotics/Primo) | arm | NONE / NONE | no | YYY | · | 99 | 2026-03-04 |  | review | a3a5328 |
| 17 | [MeArm](https://github.com/MeArm/MeArm) | arm | NONE / NONE | none | ·YY | Y | 215 | 2026-07-03 |  | review | 3539845 |
| 18 | [Amazing Hand](https://github.com/pollen-robotics/AmazingHand) | other | Apache-2.0 / Apache-2.0 | yes | YYY | Y | 2438 | 2026-04-03 |  | review | 3e82410 |
| 19 | [Aero Hand Open](https://github.com/Chestnut-Robotics/aero-hand-open) | other | CC-BY-NC-SA-4.0 / Apache-2.0 | no | YYY | · | 1000 | 2026-09-15 |  | review | 7bb2f23 |
| 20 | [RAPID Hand](https://github.com/SYSU-RoboticsLab/RAPID-Hand) | other | CC-BY-NC-SA-4.0 / CC-BY-NC-SA-4.0 | no | YYY | · | 57 | 2026-04-21 |  |  | 1767d5b |
| 21 | [BiDexHand](https://github.com/wengmister/BiDexHand) | other | MIT / NONE | unknown | YY· | Y | 264 | 2025-11-23 |  | review | 6cd2c75 |
| 22 | [Barkour](https://github.com/google-deepmind/barkour_robot) | quadruped | Apache-2.0 / Apache-2.0 | conflict | YYY | · | 380 | 2024-07-15 |  | review | e7c0f6f |
| 23 | [mjbots quad A1](https://github.com/mjbots/quad) | quadruped | NONE / NONE | unknown | ·Y· | · | 107 | 2026-06-17 |  | review | 8ce3bc4 |
| 24 | [Q8bot](https://github.com/EricYufengWu/q8bot) | quadruped | MIT / MIT | yes | ··Y | Y | 392 | 2026-10-10 |  | review | 1e50952 |
| 25 | [Zowi](https://github.com/JavierIH/zowi) | other | NONE / NONE | unknown | YY· | · | 165 | 2026-10-16 |  | review | 2dad901 |
| 26 | [Ball-Balancing Robot](https://github.com/I-M-Robotics-Lab/Ball-Balancing-Robot) | other | GPL-3.0-only / GPL-3.0-only | yes | YYY | Y | 68 | 2026-09-29 |  |  | d06e5fd |
| 27 | [StackForce Wheel-Legged Robot](https://github.com/Seeed-Projects/Stackforce_Mini_Wheeled_Legged_Robot) | other | Apache-2.0 / Apache-2.0 | yes | YY· | Y | 3 | 2026-03-17 |  |  | 63540ab |
| 28 | [Flix](https://github.com/okalachev/flix) | drone | NONE / NONE | none | YYY | Y | 2294 | 2026-09-21 |  |  | 1f5b268 |
| 29 | [LiteWing](https://github.com/jobitjoseph/LiteWing) | drone | CC-BY-NC-SA-4.0 / CC-BY-NC-SA-4.0 | no | YY· | · | 54 | 2026-05-29 |  |  | 4069683 |
| 30 | [MOSS Litter-Picking Rover](https://github.com/metrox-eth/moss) | rover | CERN-OHL-S-2.0 / Apache-2.0 | yes | Y·Y | · | 38 | 2026-10-16 |  | review | 6d4ea12 |
| 31 | [Nanosaur](https://github.com/rnanosaur/nanosaur) | rover | MIT / MIT | conflict | ·Y· | · | 272 | 2026-06-19 |  | review | 0b33149 |
| 32 | [Obo Mouse](https://github.com/RoboticGen/obo-mouse-v4) | rover | CC-BY-NC-SA-4.0 / CC-BY-NC-SA-4.0 | no | YY· | · | 42 | 2026-04-08 |  | review | 85234a6 |
| 33 | [TatamiRacer](https://github.com/covao/TatamiRacer) | self_driving_scale | MIT / MIT | yes | YYY | Y | 28 | 2025-10-26 |  |  | 9aa07f5 |
| 34 | [ANTi Self-Driving Car](https://github.com/atakanersoy/WRO2025_FE_ANTi) | self_driving_scale | AGPL-3.0-only / AGPL-3.0-only | yes | ·Y· | Y | 17 | 2025-11-25 |  |  | 2631c62 |

"Commercial use": yes / no as the reader reads the files; "conflict" when
the README says otherwise (ToddlerBot, Barkour and Nanosaur: the design or
printed parts are non-commercial by the README or a folder license; TRLC
DK1: "All rights reserved"); "none" for no license file; "unknown" when the
reader could not settle it (all three would likely be commercial once read
by hand).

### The doubtful ones (also in each entry's notes and `review`)

- **License conflicts (README against the files)**: Microban (software
  GPL-3.0 vs CC-BY-NC-SA file), ToddlerBot (design CC BY-NC-SA vs MIT
  file), TRLC DK1 ("All rights reserved" vs Apache-2.0), Faze4 (MIT vs
  CERN-OHL-S-2.0), Amazing Hand (mechanical CC BY 4.0 vs Apache-2.0, both
  commercial), Barkour (non-software CC BY-NC 4.0 vs Apache-2.0), Nanosaur
  (printed parts CC BY-NC-SA vs root MIT), Obo Mouse (firmware GPL-3.0 vs
  CC-BY-NC-SA), MOSS (docs CC BY 4.0 beside the files). RP1 has no
  `review`, but its README names CC BY-SA 4.0 for documentation on the same
  line as the hardware license: the batch's README check may send it to
  review too.
- **Custom or unrecognised license texts**: Doly (a CC BY-NC-SA notice the
  reader does not recognise), Primo (Crea Robotics' own CROHL, non-
  commercial), Aero Hand Open (custom root LICENSE.md), mjbots quad A1 (the
  short Apache-2.0 notice), BiDexHand and Zowi (several license files the
  reader cannot assign).
- **No root license, but notable**: HOPE Jr (Apache-2.0 only in Humanoid/),
  MeArm (README says CC BY-SA 3.0), Flix (no license at all; no `review`,
  it would show "Well documented, no license").
- **Files not in the repository tree**: OpenMower (submodules and
  openmower.de), Q8bot (GitHub Releases), MOSS (a release zip), OOMWOO
  (CAD in makerspet/oomwoo-cad), Faze4 (mostly in zips).
- **Other**: OpenEAI-Arm ships a DynamixelSDK .dll; TARS-AI is a fan
  replica of a film robot whose original CAD is by Charlie Diaz; OOMWOO is
  not buildable yet by its own README (`wip`); Barkour's last commit is
  2024-07-15 (outside the 12 months, kept for its fame and documentation);
  RP1 is a costly full-size robot with no step-by-step guide yet; Coglet's
  and Doly's parts lists point to the makers' shops; Tiny Engineer's name
  and logo are trademarks.
- **Thin on appeal signals**: StackForce (3 stars, Chinese only, no
  photo), ANTi (17 stars), TatamiRacer (28 stars), Obo Mouse (42),
  LiteWing (54).

## Left out, with the reason

For the owner's review list or later batches. "No license file" means the
reader found none at the root; a robot without one comes in only when
notable.

| Repository | Type | Stars | Why not now |
|---|---|---|---|
| [Reachy Mini (Pollen)](https://github.com/pollen-robotics/reachy_mini) | other | 1560 | headliner: SDK and simulation meshes only; the hardware design files the README mentions (CC BY-NC-SA) are not on GitHub |
| [Microduck (Pollen)](https://github.com/pollen-robotics/microduck) | other | 9473 | the robot's onboard software ("get yours here"); no hardware files |
| [K-Bot (K-Scale)](https://github.com/kscalelabs/kbot) | humanoid | 398 | headliner: CAD on Onshape, electrical design on K-Scale's docs; no hardware files in the repository |
| [Zeroth-01 / Z-Bot](https://github.com/zeroth-robotics/zeroth-bot) | humanoid | 839 | headliner: no mechanical files in the repository (kscalelabs/zeroth-bot is a fork); last commit 2025-05 |
| K-Scale Stompy | humanoid |  | headliner: no repository of its own (teleop-old, ksim_wasm: 2024 software) |
| [RPO hardware](https://github.com/Roboparty/rpo_hardware), [RPO appearance](https://github.com/Roboparty/rpo_appearance) | humanoid | 150 | Roboto Origin's own hardware and shells: the robot is already on Robotheca |
| [RP1 overview](https://github.com/Roboparty/RP1) | humanoid | 217 | the overview repository (no files); the entry uses RP1_hardware |
| [XGO-Duck](https://github.com/LuwuDynamics/xgoduck_hardware) | other | 643 | no license file (LICENSING.md says terms are pending) and, by its own UPSTREAM.md, a substantial adaptation of Pollen's Microduck without a file-level rights audit |
| [Berkeley Humanoid Lite](https://github.com/HybridRobotics/berkeley-humanoid-lite) and its [assets](https://github.com/HybridRobotics/berkeley-humanoid-lite-assets) | humanoid | 1980 | code; the assets submodule holds simulation descriptions; CAD on Onshape |
| [RX1](https://github.com/Red-Rabbit-Robotics/rx1) | humanoid | 158 | ROS package with URDF meshes; last commit 2025-02 |
| [Alia humanoid](https://github.com/aliahumanoid/alia-humanoid-core) | humanoid | 12 | phase 0: one leg built; hardware CC BY-NC-ND (no derivatives) and several software license files |
| [Dropbear](https://github.com/Hyperspawn/Dropbear) | humanoid | 34 | 62 program files (.exe); LICENSE read as MIT but README says a non-commercial Hyperspawn License |
| [Sprite (open_sprite)](https://github.com/BeijingDynamics/open_sprite) | humanoid | 27 | simulation descriptions; Sprite's FreeCAD hardware is already known |
| [Sigmaban](https://github.com/Rhoban/Sigmaban) | humanoid | 2 | no license file; last commit 2016 |
| [STRIDE](https://github.com/well-robotics/STRIDE), [WangWen biped](https://github.com/WangWen-Believer/Biped-Robot-project) | other | 69 | no root license file |
| [TipToe biped](https://github.com/jiz322/tiptoe-biped) | other | 10 | two root license files the reader cannot assign; 10 stars |
| [Star Arm 102](https://github.com/servodevelop/Star-Arm-102) | arm | 53 | LICENSE.md says no repository-wide license grant exists yet for the hardware |
| [Moss arms](https://github.com/jess-moss/moss-robot-arms) | arm | 88 | the maker recommends SO-100 instead; deprecated |
| [qubit](https://github.com/0xaiwhisperer/qubit), [6AR arm](https://github.com/fabien-prog/6AR-Open-Source-6-Axis-Robot), [Navbot EN01, ES02](https://github.com/fuwei007/Navbot-EN01), [Orion Quadruped](https://github.com/AshishA26/Orion-Quadruped), [Sourccey hardware](https://github.com/vulcan-forge/sourccey-hardware), [tabbie](https://github.com/lloyd-december/tabbie), [duckbert](https://github.com/thinking0things/duckbert), [explorer-robot](https://github.com/1-rafael-1/explorer-robot), [vigicad](https://github.com/vigibot/vigicad), [RobotDuck head](https://github.com/AI-FanGe/RobotDuck_Head_Esp32) | various | 301 | no license file and not (yet) notable |
| [ElectroPup](https://github.com/reubenstr/ElectroPup) | quadruped | 255 | no license file; .exe and .jar in the repository |
| [TOPS](https://github.com/aaedmusa/TOPS), [miniKame](https://github.com/JavierIH/miniKame), [HACKberry](https://github.com/mission-arm/HACKberry), [uStepper arm](https://github.com/uStepper/Robot-Arm-Rev-4) | various | 543 | no license file and inactive (last commits 2018-2025-06) |
| [Stanford Doggo](https://github.com/Nate711/StanfordDoggoProject), [Pupper v3 code](https://github.com/Nate711/pupperv3-monorepo) | quadruped | 2566 | Doggo is end-of-life with hardware in a submodule; Pupper v3's hardware docs are on readthedocs, the monorepo is code |
| [TNY-360](https://github.com/TNY-Robotics/TNY-360) | quadruped | 351 | non-commercial (now allowed), but CAD/ and PCBs/ only say "coming soon for V2": no hardware files today |
| [OpenCat (Petoi)](https://github.com/PetoiCamp/OpenCat-Quadruped-Robot) | quadruped | 5457 | software framework for Petoi's kits; program files |
| [mjbots hoverbot](https://github.com/mjbots/hoverbot) | other | 63 | unrecognised license notice; last commit 2025-05 |
| [DexHand V1.0](https://github.com/TheRobotStudio/V1.0-Dexhand) | other | 580 | non-commercial (now allowed), but inactive since 2024-07 and the README says tendon routing is not final |
| [DexHand v2](https://github.com/TheRobotStudio/V2_DexHand) | other | 73 | CERN-OHL-S-2.0, but the README calls it a private early-access repository for NVIDIA and asks for no redistribution |
| [LEAP Hand API](https://github.com/leap-hand/LEAP_Hand_API) | other | 176 | software only |
| [Open-Biomanual-Manipulation-System](https://github.com/newdexterity/Open-Biomanual-Manipulation-System) | arm | 37 | license file not recognised (README: CC BY-NC 4.0); last commit 2025-08 |
| [NimbRo-OP2](https://github.com/NimbRo/nimbro-op2), [SUSTAINA-OP](https://github.com/SUSTAINA-OP/SUSTAINA-OP), [Sciurus17](https://github.com/rt-net/sciurus17_Hardware), [CRANE-X7](https://github.com/rt-net/crane_x7_Hardware), [DexHand (IoT Design Shop)](https://github.com/iotdesignshop/dexhand-mechanical-build) | various | 62 | non-commercial (now allowed), but inactive (last commits 2018-2024) |
| [Ardumower](https://github.com/Ardumower/ardumower) | home | 282 | license files not recognised; 125 program files; last commit 2022 |
| [Acorn rover](https://github.com/Twisted-Fields/acorn-precision-farming-rover) | rover | 279 | software only |
| [TidyBot++](https://github.com/jimmyyhwu/tidybot2), [YOR](https://github.com/YOR-robot/YOR) | home | 620 | need a commercial arm (Kinova, AgileX Piper); last TidyBot commit 2025-03 |
| [OpenAMRobot base](https://github.com/openAMRobot/openamr-platform-hw) | rover | 27 | an industrial logistics base, "experimental"; README names other licenses beside the file (low appeal for this batch) |
| [Blossom](https://github.com/hrc2/blossom-public), [Wall-E replica](https://github.com/chillibasket/walle-replica) | home | 456 | no printable files in the repository (Blossom also ships an .exe); last commits 2022 and 2024 |
| [Roversa](https://github.com/Roversa-Robotics/roversa2) | rover | 0 | non-commercial, complete, active, but 0 stars: a later batch |
| [POKRION](https://github.com/pokrc/POKRION-Speed-Drone) | drone | 110 | non-commercial; no photo or video in the repository (one SVG); "experimental" |
| [Autonomous Self-Balancing Vehicle (Olin)](https://github.com/LuckyYoon/autonomous-self-balancing-vehicle) | self_driving_scale | 272 | Apache-2.0 with STEP, STL and BOMs, but no photo or video in the repository and the documentation is being rewritten: next batch |
| [Jumper (KingKong Robotics)](https://github.com/KingKongRobotics/jumper) | other | 2722 | a commercial crab robot's AI toolkit (skins, motions); the hardware page is a specification sheet |
| [Lock-Picking Robot](https://github.com/etinaude/Lock-Picking-Robot) | other | 388 | a lock-picking device (GPL-3.0): not a robot in Robotheca's sense, and a person should decide on the security angle |
| [GrowBot](https://github.com/britcruise9/GrowBot) | other | 257 | the project is the phone app; the body is a Pico with two servos; PolyForm Noncommercial license not recognised |
| [Stringman crane (cranebot3)](https://github.com/nhnifong/cranebot3-firmware), [OmArm Zero](https://github.com/omartronics/OmArm-Zero) | home | 106 | code only; build guide off-site and kits sold (Stringman); CAD sold separately (OmArm) |
| [TARS (TarsGPT)](https://github.com/metaforismo/TarsGPT), [BDX-R CAD](https://github.com/BDX-R/BDX-R-CAD), [GPTARS](https://github.com/poboisvert/GPTARS_Interstellar) | other | 452 | one STEP file each, or no license file (GPTARS) |
| [AutoDRIVE](https://github.com/Tinker-Twins/AutoDRIVE), [WRO team J.E.E.P.](https://github.com/batstateu-is/2025-BatstateU-IS) | self_driving_scale | 301 | no CAD in the repository (last AutoDRIVE commit 2024-12); J.E.E.P. is a LEGO build |
| [simple-robot](https://github.com/1-rafael-1/simple-robot) | rover | 52 | chassis from a Thingiverse design (not accessed); superseded by explorer-robot |
| [sesame-robot-micro](https://github.com/dorianborian/sesame-robot-micro) | other | 210 | a smaller experiment of Sesame, already on Robotheca |
| [Curio](https://github.com/srmainwaring/curio), [AutoRally](https://github.com/AutoRally/autorally), [Vorpal Hexapod](https://github.com/vorpalrobotics/VorpalHexapod), [RobotX](https://github.com/XRobots/RobotX), [EvoArm](https://github.com/AliShug/EvoArm), [HALO arm](https://github.com/koaldesigns/HALO), [SpotMicroJetson](https://github.com/Road-Balance/SpotMicroJetson), [Annin AR2](https://github.com/Chris-Annin/AR2) | various | 1457 | software only or inactive (last commits 2017-2023) |
| [ExoMy (ESA)](https://github.com/esa-prl/ExoMy) | rover | 294 | archived; its successor is a fork |
| [MUR](https://github.com/scottmayberry/MUR) | other | 69 | several license files; last commit 2025-03 |
| [soccerbot](https://github.com/utra-robosoccer/soccerbot), [lidarbot](https://github.com/TheNoobInventor/lidarbot), [Lenna Mobile Robot ONE](https://github.com/Lenna-Robotics-Research-Lab/Lenna-Mobile-Robot-ONE), [TortoiseBot](https://github.com/rigbetellabs/tortoisebot), [linorobot2 hardware](https://github.com/linorobot/linorobot2_hardware), [orne-box](https://github.com/open-rdc/orne-box) | rover | 232 | software, URDF descriptions or firmware; no mechanical files (TortoiseBot's license also unrecognised) |
| [Open Spiral Robots](https://github.com/ZhanchiWang/Open-Spiral-Robots), [tongdou](https://github.com/solitary-dev-50/tongdou) | other | 86 | license not recognised or several license files; tongdou's CAD is in a zip |
| [QBIT](https://github.com/SeanChangX/QBIT), [desk-robot](https://github.com/cgro00/desk-robot), [Mac-AI-Buddy](https://github.com/AyhanSh/Mac-AI-Buddy), [groki-bot](https://github.com/JosssphZhou/groki-bot), [manbo robot dog](https://github.com/RussellCooper-DJZ/manbo-robot-dog), [centauri](https://github.com/TimHanewich/centauri), [OttoClaw](https://github.com/FlashCat-Jordan/OttoClaw), [xhhRobot](https://github.com/SomeOvO/xhhRobot), [BABOT](https://github.com/JohanLink/BABOT), [PR2-Platform](https://github.com/pr2-humanoid/PR2-Platform), [AUTinyDane](https://github.com/JensLajordMunk/AUTinyDane), [sabo quadruped](https://github.com/YounghyeonPark/sabo-quadruped), [black_first](https://github.com/littleblack650/black_first) | various | 139 | no hardware files in the repository (black_first also ships program files) |
| [WRO 2025 ANTi's peers](https://github.com/World-Robot-Olympiad-Association/fe-2025-links) | self_driving_scale | 11 | a list of other WRO Future Engineers repositories, for a later self-driving batch |

## Parts and modules

Boards, actuators, grippers, teleoperation devices and add-ons found by
the search: not robots. Licenses were not read for all of them.

| Repository | What it is |
|---|---|
| [hw-openmower-yardforce (xtech)](https://github.com/xtech/hw-openmower-yardforce) | OpenMower's mainboard for YardForce mowers (CC-BY-4.0, read at c6de16b); also hw-openmower-sabo, hw-openmower-universal and the hw-module-* boards |
| [oomwoo-pcb (Maker's Pet)](https://github.com/makerspet/oomwoo-pcb) | the OOMWOO vacuum's I/O board |
| [ROMOMO (RoboParty)](https://github.com/Roboparty/ROMOMO), [rp_dexhand](https://github.com/Roboparty/rp_dexhand) | RP1's joint modules and its dexterous hand |
| [elec_RPI_Robot_HAT (Pollen)](https://github.com/pollen-robotics/elec_RPI_Robot_HAT) | Raspberry Pi HAT for small robots (IMU, Dynamixel) |
| [YHorizon-JM](https://github.com/YHorizon-Robot/YHorizon-JM) | open joint motor (planetary, 48 V), CC-BY-NC-SA-4.0 hardware |
| [quasi-direct-drive-actuator](https://github.com/JeongSeoJin/quasi-direct-drive-actuator), [servomotor](https://github.com/tomrodinger/servomotor), [Vectorfoc](https://github.com/Kitjesen/Vectorfoc), [iFOC](https://github.com/Matrixchung/iFOC) | actuators and motor drivers |
| [EN02-OP (Westwood)](https://github.com/Westwood-Robotics/EN02-OP), [bananaHand](https://github.com/bananaHand-project/bananaHand), [MSG stepper gripper](https://github.com/Source-Robotics/MSG-compliant-AI-stepper-gripper), [Open-Gripper-mini](https://github.com/N-B-Studio/Open-Gripper-mini), [aloha4franka](https://github.com/TUM-LSY/aloha4franka) | end effectors and grippers |
| [open-source-leader-arm](https://github.com/Matheshwaranpitchai/open-source-leader-arm), [open-arms-mini](https://github.com/pkooij/open-arms-mini), [YUBI (Toyota)](https://github.com/Toyota/yubi-hw), [Grabette (Pollen)](https://github.com/pollen-robotics/grabette) | teleoperation and data-recording devices |
| [AB-SO-BOT](https://github.com/Mr-C4T/AB-SO-BOT) | aluminium body for the SO-ARM100 (a variant of a known robot) |
| [OpenCrane (Menlo)](https://github.com/menloresearch/opencrane) | a support crane for humanoid robots |
| [ODRI master board](https://github.com/open-dynamic-robot-initiative/master-board) | Solo quadruped's master board |
| [espflight hardware](https://github.com/espflight/hardware), [Kestrel](https://github.com/HeyPCB/kestrel), [skypilot](https://github.com/19379353560/skypilot), [CH32V307 flight controller](https://github.com/012345kxy/ch32v307-multirotor-flight-controller) | drone flight controllers and ESCs |
