# Batch 2: proposed robots (2026-10-15)

**Status: a proposal, waiting for the owner's approval. Nothing is imported.**
Candidates found on GitHub on 2026-10-15, South Korea and Japan first
(IMPORT_PLAN §2), then robots from the rest of the world, none already in
`data/known-repos.txt` (332 repositories, compared without case) nor in batch
1's "left out" list. GitHub was read through its API only; awesome lists
(stephane-caron/awesome-open-source-robots, adafruit/awesome-open-source-robotic-arms,
mjyc/awesome-robotics-projects, jcarolinares/awesome-social-robots) served for
discovery only, every project was checked at its own repository. Every license
below was read by the import's own reader (`npm run licenses:check`) at the
commit shown, not from GitHub's badge, and every README was checked with the
import's own README-license reader (`readmeClaims`): no entry below has a
README that names another license than its files. All 40 allow commercial use.
None is a fork, none is archived, none holds program files (.exe, .dll, .apk,
.jar…). Stars are a notability signal from 2026-10-15, never shown on the site.
B/C/G: a parts list, CAD files, an assembly guide found in the repository (Y)
or not (·), as the search saw them (a README parts table counts as a parts
list); the import measures them again. Origin is given only where the
repository names an organisation and its country; individuals get none.

**40 robots: 10 from Japan, 3 from South Korea, 27 from the rest of the world.**
The import file is `batch-02.json` (survey format, `card_name` set on every
entry). Three entries are marked `wip` and will wait in the review list by
design (KOROBO 2.1, GBot, Zuko).

By type: quadruped 9, rover 9, other 12, home 5, arm 3, humanoid 1, drone 1,
self_driving_scale 0.

| # | Robot | Group | Type | License (hardware / software) | B/C/G | Stars | Origin as stated | Commit |
|---|---|---|---|---|---|---|---|---|
| 1 | [PrintPupper](https://github.com/r9kawai/PrintPupper) | JP | quadruped | MIT | ·Y· | 29 |  | e86f61b |
| 2 | [M5Stack QSpider](https://github.com/tomorrow56/M5Stack_QSpider) | JP | quadruped | MIT | YY· | 24 |  | 07778c2 |
| 3 | [KOROBO 2.1](https://github.com/KORokoro-rOBOt-project/KOROBO_2-1) | JP | other | CC-BY-SA-4.0 | YY· | 21 |  | 16168ac |
| 4 | [Puguette](https://github.com/haruto89610/puguette) | JP | quadruped | MIT | ·Y· | 14 |  | 2694b12 |
| 5 | [OpenK Arm](https://github.com/CleanKDev/OpenK) | JP | arm | Apache-2.0 | ·Y· | 10 |  | 26b149e |
| 6 | [Reasonable Outdoor Mobile Robot](https://github.com/hijimasa/reasonable-outdoor-mobile-robot) | JP | rover | MIT | YY· | 5 |  | c09d5a7 |
| 7 | [AKARI](https://github.com/AkariGroup/akari_hardware) | JP | other | CC-BY-4.0 | YY· | 4 |  | b55dc34 |
| 8 | [smabo](https://github.com/smabo-smartphone-robot/smabo-hardware) | JP | other | MIT | ·Y· | 0 |  | 308d763 |
| 9 | [PicomniRover](https://github.com/eyr1n/PicomniRover) | JP | rover | MIT | YY· | 0 |  | cc992a0 |
| 10 | [FCS 4-DOF Robot Hand](https://github.com/knaga-rgj/fcs4hand2310) | JP | other | Apache-2.0 | YY· | 0 |  | 2f344bc |
| 11 | [GBot Quadruped](https://github.com/bakchanyeop/DreamingRobot) | KR | quadruped | GPL-3.0-only | YY· | 13 |  | 594d6ca |
| 12 | [HRVL-Gbot](https://github.com/ohora23/HRVLGbot_CadFiles) | KR | rover | GPL-3.0-only | ·Y· | 1 | South Korea (HRVL, Daejeon University) | 7a8c737 |
| 13 | [THING Tendon Hand](https://github.com/SeMinKong/THING) | KR | other | Apache-2.0 | YYY | 0 |  | 4b39eab |
| 14 | [BCN3D Moveo](https://github.com/BCN3D/BCN3D-Moveo) | World | arm | MIT | YYY | 2000 |  | 0866a92 |
| 15 | [Thor](https://github.com/AngelLM/Thor) | World | arm | CC-BY-SA-4.0 | ·Y· | 1619 |  | 286b081 |
| 16 | [Langostino](https://github.com/swarm-subnet/Langostino) | World | drone | MIT | YYY | 538 |  | 035b334 |
| 17 | [Really Useful Robot](https://github.com/XRobots/ReallyUsefulRobot) | World | rover | MIT | YY· | 222 |  | b3bb368 |
| 18 | [ORCA Hand](https://github.com/orcahand/orcahand_hardware) | World | other | CC-BY-4.0 | YYY | 215 |  | 37b71dc |
| 19 | [Venom](https://github.com/chinmaynehate/Venom) | World | quadruped | MIT | ·Y· | 159 |  | 5244581 |
| 20 | [B-Robot](https://github.com/JJulio/b-robot) | World | other | GPL-2.0-only | YY· | 157 |  | 39b6990 |
| 21 | [ArachnoBot](https://github.com/robs-tech-workbench/hexapod_spiderbot_model) | World | other | MIT | YYY | 98 |  | d2eb5f1 |
| 22 | [Desk Roomba](https://github.com/jareddilley/Desk-Roomba) | World | home | MIT | ·Y· | 81 |  | 44728b1 |
| 23 | [Zippy](https://github.com/elkayem/ZippyTheBalancingRobot) | World | other | GPL-3.0-only | ·Y· | 76 |  | 7040419 |
| 24 | [Physical Ant](https://github.com/Openmind-Research-Institute/open-ant) | World | quadruped | MIT | YY· | 75 |  | a3c5a38 |
| 25 | [Bumperbot](https://github.com/AntoBrandi/Bumper-Bot) | World | rover | Apache-2.0 | ·Y· | 60 |  | ffb3948 |
| 26 | [D1 Quadruped](https://github.com/NavBotHub/D1) | World | quadruped | GPL-3.0-only | YY· | 57 |  | 696df69 |
| 27 | [Zuko](https://github.com/reubenstr/zuko) | World | quadruped | MIT / BSD-3-Clause | YY· | 51 |  | 0d6733c |
| 28 | [LeRobot Humanoid Biped](https://github.com/huggingface/lerobot-humanoid-hardware) | World | other | Apache-2.0 | YYY | 39 |  | 8171f57 |
| 29 | [ArduPod](https://github.com/jgromes/ArduPod) | World | other | MIT | ·Y· | 37 |  | 60f45c9 |
| 30 | [Maker's Pet Snoopy](https://github.com/makerspet/makerspet_snoopy) | World | home | Apache-2.0 | ·Y· | 31 |  | d035f95 |
| 31 | [PSI1 Quadruped](https://github.com/tokirobot/PSI1_Hardware) | World | quadruped | BSD-3-Clause | YY· | 30 |  | 83b5180 |
| 32 | [Open Mobile Robotic Manipulator](https://github.com/MilosRasic98/OpenMobileRoboticManipulator) | World | rover | GPL-3.0-only | ·Y· | 25 |  | 4026ce0 |
| 33 | [AlohaScorpion](https://github.com/k1000dai/AlohaScorpion) | World | home | Apache-2.0 | ·Y· | 19 |  | cea96ee |
| 34 | [Icebot](https://github.com/Obijuan/icebot) | World | rover | LGPL-3.0-only | ·YY | 14 |  | d56222a |
| 35 | [Acrobot Workshop Bot](https://github.com/hapiel/workshop_bot) | World | other | CC-BY-4.0 | YY· | 13 |  | 9a2e5f4 |
| 36 | [Minibots](https://github.com/samir-souza/minibots) | World | rover | CC-BY-SA-4.0 / GPL-3.0-only | YYY | 12 |  | 45b1f2f |
| 37 | [OnionBot](https://github.com/onionbot/OnionBot-Hardware) | World | home | CERN-OHL-S-2.0 | ·Y· | 10 |  | 355eee3 |
| 38 | [OmniRobot](https://github.com/GioSunrider/OmniRobot) | World | rover | CC-BY-SA-4.0 | YY· | 5 |  | 18f5f08 |
| 39 | [Grasshopper](https://github.com/sarnold04/Grasshopper) | World | home | CC-BY-SA-4.0 | ·Y· | 3 |  | 9d29b42 |
| 40 | [FORRC Robot Car](https://github.com/codingwithsomeguy/forrc) | World | rover | CERN-OHL-S-2.0 | YY· | 0 |  | f4aa2e8 |

### The doubtful ones (also in each entry's notes)

- **Marked `wip`, will go to review**: KOROBO 2.1 (no assembly guide yet),
  GBot (README says the build was under way), Zuko ("V2.2 frame nearly ready
  for replication").
- **Thin documentation**: HRVL-Gbot (SolidWorks files only, no BOM or guide),
  smabo (the README lists parts; the robot and its assembly are on the
  project's site, not opened), AKARI (one-line README; manual in
  AkariGroup/docs), OnionBot (8 STL here, the rest in other repositories),
  Venom (Fusion 360 only).
- **Close to robots already on Robotheca**: AlohaScorpion (inspired by
  AlohaMini, XLeRobot and Dual Scorpion; check it is its own design),
  Maker's Pet Snoopy (same maker as Loki, a different robot), Really Useful
  Robot (same maker as openDog).
- **Built on a design from Thingiverse (not accessed, license unchecked)**:
  Desk Roomba (from SMARS), Grasshopper (from the Arctic X concept).
- **Other**: Physical Ant (README points to `hardware/rev3`, the repository
  holds `rev0`); Zuko (software license read from the URDF package folder,
  root LICENSE is MIT); Bumperbot (tied to the maker's paid online courses);
  Langostino (bought carbon frame, the printed parts are mounts); LeRobot
  Humanoid Biped (legs only, hence "other"; full CAD on Onshape); FORRC (0
  stars; kits sold near cost by a makers' guild).

## Left out, with the reason

For the owner's review list or later batches. "No license file" means the
reader found none at the root; under batch 1's rule these wait.

**ROBOTIS (the brief's first target): no ROBOTIS robot qualifies.** The
ROBOTIS-GIT organisation (155 repositories) and ROBOTIS-JAPAN-GIT were listed
in full: TurtleBot3, OpenMANIPULATOR-X/OMY and OP3 hardware files are not on
GitHub (ROS packages with URDF meshes only; the CAD is on Onshape and the
e-Manual). The one real hardware set, ROBOTIS-OP-Series-Data, has no license
file.

| Repository | Group | Type | Stars | Why not now |
|---|---|---|---|---|
| [ROBOTIS-OP-Series-Data](https://github.com/ROBOTIS-GIT/ROBOTIS-OP-Series-Data) | KR | humanoid | 12 | OP3 STEP, DARwIn-OP assembly and fabrication manuals, but no license file |
| [open_manipulator (ROBOTIS)](https://github.com/ROBOTIS-GIT/open_manipulator) | KR | arm | 669 | ROS packages and description meshes (OMX, OMY); hardware CAD not in the repository |
| [turtlebot3 (ROBOTIS)](https://github.com/ROBOTIS-GIT/turtlebot3) | KR | rover | 2076 | ROS packages; hardware not on GitHub (already left out in batch 1's sense) |
| [MEVIUS](https://github.com/haraduka/mevius) | JP | quadruped | 256 | MIT, notable sheet-metal quadruped, but hardware files on Google Drive, the repository has ROS code and URDF meshes |
| [MEVIUS2](https://github.com/haraduka/mevius2) | JP | quadruped | 176 | same: hardware outside the repository |
| [MEVITA](https://github.com/haraduka/mevita) | JP | other | 106 | biped (legs only), same: hardware on Google Drive |
| [MEVION](https://github.com/haraduka/mevion) | JP | other | 31 | dual-arm data-collection system; hardware outside the repository |
| [PLEN2](https://github.com/plenprojectcompany/PLEN2) | JP | humanoid | 364 | license only in the arduino/ folder (MIT): no root license |
| [CIT Brains Open Platform](https://github.com/citbrains/OpenPlatform) | JP | humanoid | 14 | archived; no license file |
| [Mujina (original)](https://github.com/noriakinakagawa/Mujina_Hardware) | JP | quadruped | 4 | CC-BY-SA-4.0; the original of rt-net/Mujina_Hardware (already known, in review as a fork): the owner chooses which one to keep |
| [INNURobo](https://github.com/r9kawai/INNURobo_redesigned_StanfordQuadruped) | JP | quadruped | 2 | earlier Pupper redesign by the PrintPupper maker; superseded |
| [M5Stack Otto DIY](https://github.com/mongonta0716/M5Stack-OttoDIY) | JP | other | 10 | CC-BY-SA-4.0, but a remix of Otto DIY for M5Stack, not a distinct robot |
| [NanoDuck](https://github.com/gurimaruking/NanoDuck) | JP | other | 0 | redesign of Pollen's MicroDuck whose shells are scaled MicroDuck meshes; mesh license unclear |
| [Self-Rising Robot](https://github.com/homemadegarbage/SelfRisingRobot) | JP | other | 62 | no license file |
| [NX15A, NX25, NX23, M5Atom walking robots](https://github.com/RoboTakao/NX15A) | JP | quadruped | 31 | RoboTakao's small robots: no license file in any of them |
| [Bipedal Robot Hardware (open-rdc)](https://github.com/open-rdc/Bipedal_Robot_Hardware) | JP | humanoid | 6 | rich hardware (Inventor, STL, KiCad), no license file |
| [Linetracer2](https://github.com/KAIT-EDTC/Linetracer2) | JP | rover | 0 | complete kit with guide, no license file |
| [RoboCup Junior 2026 robot data](https://github.com/Gamu2124/RoboCupJunior2026-RobotDatas) | JP | rover | 1 | no license file |
| [INUWASHI](https://github.com/Blend-RCJJ/INUWASHI-Hardware) | JP | rover | 1 | no license file |
| [ex-machina humanoid](https://github.com/TaikiTsuno/ex_machina_hardware) | JP | humanoid | 8 | license only in the README; one leg published |
| [Disaster-response platform](https://github.com/yanagi-kimuralab/opensource-platform) | JP | rover | 0 | license only in the README; CAD in a zip |
| [SOBIT PRO](https://github.com/TeamSOBITS/sobit_pro) | JP | home | 9 | README says MIT, the license file says BSD-3-Clause; ROS packages with meshes |
| [HACKberry hand](https://github.com/mission-arm/HACKberry) | JP | other | 522 | no license file; README describes a dual licence (non-profit vs. other use) |
| [Training Tracer V1, V2 (RT)](https://github.com/rt-net/TrainingTracer_V2_Hardware) | JP | rover | 2 | older versions of Training Tracer V3 (already on Robotheca) |
| [Robot arm (Kohaku912)](https://github.com/Kohaku912/robotarm), [fable-feetech-arm](https://github.com/neka-nat/fable-feetech-arm), [bamboo-arm](https://github.com/neka-nat/bamboo-arm) | JP | arm | 0 | 2026 designs generated with AI tools; no sign they were built |
| [Inha hexapod](https://github.com/twwawy/Hexapod-Robot) (and its copy [robot-research-club-rrc/HEXAPOD-ROBOT](https://github.com/robot-research-club-rrc/HEXAPOD-ROBOT)) | KR | other | 5 | no root license (MIT only in HW/urdf) |
| [SCONE hexapod](https://github.com/hayward2007/SCONE) | KR | other | 9 | archived |
| [TWLR wheel-legged robot (KAU)](https://github.com/muneunhyeok/capstone-design_TWLR_KAU) | KR | other | 0 | no license file |
| [TILT biped](https://github.com/jaebin401/TILT) | KR | other | 0 | no license file (same maker as RAVEN) |
| [Hybrid wheeled-legged robot (HBNU)](https://github.com/HBNU-SWUNIV/INDPRJ22-hybrid-wheeled-legged-robot) | KR | rover | 1 | MIT, but SolidWorks parts only, no BOM or guide |
| [Bipedal wheel robot](https://github.com/eorua8801/bipedal-wheel-robot-hardware) | KR | other | 2 | CAD only in GitHub releases; no license file in the repository |
| [Wall-climbing robot](https://github.com/HyunJemmI/WallCl), [Meal-assist robot](https://github.com/kimsh039/Meal-Assist-Robot) | KR | other | 2 | no license file |
| [micro-x](https://github.com/hwkim3330/micro-x), [micro-cat](https://github.com/hwkim3330/micro-cat) | KR | other | 0 | 2026 designs with "measured" claims but no sign of a built robot |
| [ToddlerBot](https://github.com/hshi74/toddlerbot) | World | humanoid | 783 | README: design CC BY-NC-SA, LICENSE file MIT (conflict; design non-commercial) |
| [HOPEJr](https://github.com/TheRobotStudio/HOPEJr) | World | humanoid | 835 | no root license (Apache-2.0 only in Humanoid/) |
| [Microduck](https://github.com/pollen-robotics/microduck) | World | other | 9439 | software only; hardware not in the repository |
| [Reachy Mini](https://github.com/pollen-robotics/reachy_mini) | World | other | 1558 | SDK; hardware not in the repository |
| [TNY-360](https://github.com/TNY-Robotics/TNY-360) | World | quadruped | 351 | non-commercial license |
| [TOPS](https://github.com/aaedmusa/TOPS) | World | quadruped | 299 | no license file; CAD in a zip |
| [3D-Printed Robot Dog (ARES)](https://github.com/aaedmusa/3D-Printed-Robot-Dog) | World | quadruped | 98 | CC0, but the CAD is only inside a zip |
| [Orion Quadruped](https://github.com/AshishA26/Orion-Quadruped) | World | quadruped | 281 | rich hardware, no license file |
| [ElectroPup](https://github.com/reubenstr/ElectroPup) | World | quadruped | 255 | no license file; an .exe and a .jar in the repository |
| [EvoArm](https://github.com/AliShug/EvoArm) | World | arm | 167 | license only in the README |
| [openDog V2](https://github.com/XRobots/openDogV2) | World | quadruped | 244 | CAD mostly inside zips |
| [YouCanBuildDog](https://github.com/XRobots/YouCanBuildDog), [miniDog V2](https://github.com/XRobots/miniDogV2), [Ball-Bike](https://github.com/XRobots/Ball-BIke) | World | quadruped | 96 | one STEP and code, README nearly empty |
| [RobotX](https://github.com/XRobots/RobotX) | World | humanoid | 131 | LICENSE file LGPL-3.0, README says GPL3 |
| [RPO humanoid](https://github.com/Roboparty/rpo_hardware) | World | humanoid | 150 | README names GPL-3.0 beside the CERN-OHL-W-2.0 file (would go to review) |
| [MOSS litter rover](https://github.com/metrox-eth/moss) | World | rover | 38 | README names CC-BY-4.0 beside the files (would go to review) |
| [OpenAMRobot base](https://github.com/openAMRobot/openamr-platform-hw) | World | rover | 27 | README names CC-BY-4.0 and MIT beside CERN-OHL-P-2.0 (would go to review) |
| [OpenEAI-Arm](https://github.com/eai-yeslab/OpenEAI-Arm) | World | arm | 139 | BSD-3-Clause, but a DynamixelSDK .dll in third_party (would go to review) |
| [Star Arm 102](https://github.com/servodevelop/Star-Arm-102) | World | arm | 53 | custom "license scope" file not recognised |
| [TipToe biped](https://github.com/jiz322/tiptoe-biped) | World | other | 10 | two licenses (MIT, CC-BY-4.0) for both hardware and software |
| [XGO-Duck](https://github.com/LuwuDynamics/xgoduck_hardware) | World | other | 625 | no license file; adapted from Pollen's MicroDuck |
| [qubit dual-arm desk robot](https://github.com/0xaiwhisperer/qubit) | World | arm | 143 | README badge MIT, no license file |
| [DOLY DIY](https://github.com/robotdoly/DOLY-DIY), [HALO arm](https://github.com/koaldesigns/HALO), [Roversa](https://github.com/Roversa-Robotics/roversa2), [obo-mouse](https://github.com/RoboticGen/obo-mouse-v4), [POKRION drone](https://github.com/pokrc/POKRION-Speed-Drone), [Alia humanoid](https://github.com/aliahumanoid/alia-humanoid-core) | World | various | 552 | non-commercial licenses (CC BY-NC-SA / BY-NC-ND) |
| [uStepper Robot Arm Rev 3 and 4](https://github.com/uStepper/Robot-Arm-Rev-4) | World | arm | 97 | no license file; README shows CC BY-NC-SA |
| [Open Source Turtle Robot](https://github.com/aspro648/OSTR), [ArduSkybot](https://github.com/CarlosGS/ArduSkybot), [GNBot](https://github.com/CarlosGS/GNBot), [Dextra hand](https://github.com/Alvipe/Dextra), [Anansi hexapod](https://github.com/BryceCronin/AnansiHexapodRobot) | World | various | 88 | license only in the README |
| [printbots (bq)](https://github.com/bq/printbots) | World | rover | 30 | three robots in one repository, licenses only in their folders |
| [zaphod-bot](https://github.com/Scottapotamas/zaphod-bot), [eyepot](https://github.com/paullouisageneau/eyepot), [LilBro](https://github.com/BroboticsInc31/LilBro), [Chip-E](https://github.com/robotgeek/Chip-E), [FLORES](https://github.com/ZhichengSong6/FLORES), [Siedmiu hexapod](https://github.com/Siedmiu/Hexapod), [OpenDoge](https://github.com/OpenDogeRobotics/OpenDoge_hardware), [Arlok](https://github.com/Settorezero/Arlok) | World | various | 53 | no license file (Arlok also ships an .apk) |
| [Tilly FarmBot](https://github.com/specollective/Tilly-FarmBot), [UKMARSBOT](https://github.com/ukmars/ukmarsbot) | World | rover | 137 | program files (.exe) in the repository |
| [NeoRacer V2](https://github.com/Neobotics-Foundation-Inc/neoracer-v2) | World | self_driving_scale | 41 | CAD only inside zip and 7z archives |
| [Fred robot arm](https://github.com/thomashiemstra/fred) | World | arm | 113 | CAD only inside a 7z archive |
| [ZeroBug Lite](https://github.com/CoretechR/ZeroBug-Lite) | World | other | 26 | variant of ZeroBug (already on Robotheca); CAD in the original project |
| [OxRAM Robot Arm](https://github.com/OxRAMSociety/RobotArm) | World | arm | 19 | the arm is the RBX1 design; its CAD is not in the repository |
| [4-legged robot model](https://github.com/miguelasd688/4-legged-robot-model) | World | quadruped | 262 | 3D files only linked, not in the repository |
| [ESP32 self-balancing robot](https://github.com/trandi/esp32-self_balancing_robot) | World | other | 87 | one-line README |
| [Stewart platform ESP32](https://github.com/NicHub/stewart-platform-esp32) | World | other | 67 | motion platform with one plate drawing; build documented outside |
| [Rollbot](https://github.com/wjxway/Rollbot), [OpenHand](https://github.com/AleksaHeler/OpenHand), [CERBRUS](https://github.com/Mandred009/CERBRUS-OpenSource-Quadruped), [ondroid](https://github.com/em0sh/ondroid), [roTechnic arm](https://github.com/roTechnic/Robot-Arm), [akabot](https://github.com/TheNoobInventor/akabot) | World | various | 83 | work in progress by their own README |
| [HyperDog](https://github.com/NDHANA94/hyperdog_ros2), [innobot](https://github.com/inomech/innobot), [Kraby](https://github.com/erdnaxe/kraby) | World | various | 147 | ROS packages or meshes; mechanical files not in the repository |
| [Blacky](https://github.com/blackbox114/Blacky) | World | quadruped | 99 | Pupper derivative, still being calibrated |
| [Clawrophyll](https://github.com/SamuelAlexander/clawrophyll) | World | home | 5 | a houseplant pot with a pincer: more gadget than robot |
| [MABEL (robotmabel)](https://github.com/robotmabel/MABEL) | World | home | 2 | very new (2026), mostly third-party parts; doubtful as a finished build |
| [Kaya robot (NVIDIA)](https://github.com/nvidia-isaac/kaya-robot), [Bertram arm](https://github.com/Toglefritz/Bertram_Robot_Arm) | World | rover | 109 | archived |

## Parts and modules

Boards, actuators, grippers and add-ons found by the search: not robots.
Licenses were not read for all of them.

| Repository | What it is |
|---|---|
| [OpenCR-Hardware (ROBOTIS)](https://github.com/ROBOTIS-GIT/OpenCR-Hardware) | robot controller board (BOM, Gerbers); no license file |
| [XelNetwork_Hardware (ROBOTIS)](https://github.com/ROBOTIS-GIT/XelNetwork_Hardware) | communication, power and sensor modules |
| [cad-data (ROBOTIS Japan)](https://github.com/ROBOTIS-JAPAN-GIT/cad-data) | Dynamixel frame STLs |
| [3DPrintCrawler (UGOKU Lab)](https://github.com/UGOKU-Lab/3DPrintCrawler) | printed tracked drive unit for Tamiya parts (CC-BY-SA-4.0) |
| [Anthropomimetic middle finger (TogoLab)](https://github.com/TogoLab/anthropomimetic-middle-finger-robot) | a single robot finger (CC-BY-4.0) |
| [HITC open robot finger](https://github.com/techakodateDev/hitc-open-robot-finger) | a single robot finger |
| [Stack-chan Takao Base](https://github.com/akita11/Stack-chan_Takao_Base), [stack-chan 360 unit](https://github.com/washishi/stack-chan_360unit) | Stack-chan sub-board and rotation unit |
| [Meridian TWIN / LITE](https://github.com/Ninagawa123/Meridian_TWIN) | humanoid control boards |
| [FreeServoProject](https://github.com/noriakinakagawa/FreeServoProject) | open DC motor driver |
| [RoboSweep ball mechanism (RT)](https://github.com/rt-net/rt_robosweep) | add-on for the Raspberry Pi Mouse |
| [MAX-E1 remodelling](https://github.com/noriakinakagawa/MAX-E1_Remodeling) | add-on parts for a ROBOTIS kit |
| [ORIS quadruped payloads](https://github.com/Korea-Robot/ORIS-quadruped-payloads) | payload modules for a quadruped |
| [PincOpen (Pollen)](https://github.com/pollen-robotics/PincOpen), [SO-ARM parallel gripper](https://github.com/roboninecom/SO-ARM100-101-Parallel-Gripper) | grippers |
| [OpenQDD, Capstan Drive, Internal Cycloidal Actuator (aaedmusa)](https://github.com/aaedmusa/OpenQDD-V1), [robot-actuator-esp32-v8](https://github.com/chilipeppr/robot-actuator-esp32-v8), [CycloidalDrive (XRobots)](https://github.com/XRobots/CycloidalDrive) | actuators and gearboxes |
| [Acorn rover electronics](https://github.com/Twisted-Fields/acorn-robot-electronics) | the Acorn farm rover's boards only |
| [cortex](https://github.com/sergiovirahonda/cortex), [Open-ESPilot](https://github.com/Tomas-Kuchta-FPV/Open-ESPilot) | drone flight controllers |
| [Tobor v00](https://github.com/evezor/tobor_v00), [SRA board](https://github.com/SRA-VJTI/sra-board-hardware-design) | robot controller boards |
