# Batch 5: proposed robots, "appeal first, high pass rate" (2026-10-16)

**Status: a proposal (the owner's standing go for the weekend sprint, 2026-10-16). Nothing is imported, nothing is published.**
Batch 3 sent 24 of 34 robots to review, mostly for license problems. This
batch keeps only robots that pass every check the import makes, as far as
the search could read them: a root license file that the import's own
reader names (`npm run licenses:check`, pinned to a commit), no other
license named in the README's license lines (the import's own
`readmeClaims`/`readmeConflicts`), build files in the repository tree
(STL, STEP, CAD, URDF or PCB; the import's `classifyTree` and
robot-or-module check), no program files, not a fork, not archived, a
commit in the last 12 months, and a photo or clean render of the whole
assembled robot in the repository (each one looked at by eye). Anything a
person would doubt (someone else's design, a remix, a work in progress, a
gadget without motors, a LEGO build) went to "Left out".

Candidates were found on GitHub on 2026-10-16 through its search API
(`gh api`, one request at a time; repository, topic, README and license
searches, active since 2025-10-16, no forks, no archived), curated lists
(maximilienroberti/lerobotdepot, stephane-caron/awesome-open-source-robots,
curieuxjy/Awesome_Quadrupedal_Robots, CyanHaze/Awesome-Dexterous-Hands,
jcarolinares/awesome-social-robots, Growbotics-AI/awesome-open-source-robotics,
the WRO Future Engineers 2025 list) and the repository lists of a few
makers (XRobots, kevinmcaleer, will-cogley, StuckAtPrototype). None is in
`data/known-repos.txt` or in any file under docs/batches or docs/surveys
(778 repositories, compared without case). No github.com page and no other
site was opened by hand; files and photos were read through the API (the
license reader itself downloads the license files the way the import does).
Stars are a notability signal from 2026-10-16, never shown on the site.
B/C/G: a parts list, build files, an assembly guide found in the repository
(Y) or not (·); the import measures them again. Video: a demo video linked
from the README (the first URL is in the entry's notes). Origin is not set:
no entry names both an organisation and its country.

**38 robots** (fewer than the 60 asked for: see "What the lead must
know"). The import file is `batch-05.json` (survey format, `card_name` on
every entry, no `review` field).

By type: other 8, self_driving_scale 7, drone 6, home 5, arm 5, rover 4, quadruped 2, humanoid 1.

- **Demo video linked from the README: 17 of 38.** Every robot has a photo of the
  built robot or a clean render of the whole robot; the picture is a render
  for eXplora, PROBE LX-3, Cenk, JBR-001, SoftRafts, Remi 3 and the Bipedal
  Self-Balancing Robot (its repository also has a photo of the built robot).
- **Commercial use: 38 of 38** (MIT, Apache-2.0, GPL-3.0, BSD-2-Clause, CC0-1.0,
  CC-BY-4.0, CC-BY-SA-4.0, CERN-OHL-S-2.0). No non-commercial, no unknown,
  no custom license.
- **Expected review share: 1 of 38** (eXplora Tailsitter VTOL, marked `wip`
  because its README says "Work in progress"; the review agent publishes such a
  robot with the "In development" label). Bipedal Self-Balancing Robot is
  `unclear` (it balances only a few seconds); the AI may read it as unfinished.

## The robots

| # | Robot | Type | License (hardware / software) | Commercial use | B/C/G | Video | Stars | Last commit | Flag | Commit |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | [Micro Racer Car](https://github.com/StuckAtPrototype/Racer) | self_driving_scale | Apache-2.0 / Apache-2.0 | yes | YY· | Y | 3793 | 2026-02-01 |  | 846dd3e |
| 2 | [eXplora Tailsitter VTOL](https://github.com/robustini/eXploraVTOL) | drone | GPL-3.0-only / GPL-3.0-only | yes | YY· | Y | 171 | 2026-06-07 | wip | 1da97a4 |
| 3 | [PlayBot](https://github.com/GuybrushTreep/PlayBot) | home | MIT / MIT | yes | YYY | Y | 81 | 2026-10-06 |  | 376147d |
| 4 | [STM32 Blackpill Quadcopter](https://github.com/I-M-Robotics-Lab/STM32-Quadcopter) | drone | GPL-3.0-only / GPL-3.0-only | yes | YY· | · | 71 | 2025-11-13 |  | 53a1ec1 |
| 5 | [Balance-Tech Self-Balancing Bike](https://github.com/pxmkv/Balance-Tech) | other | BSD-2-Clause / BSD-2-Clause | yes | ·Y· | · | 66 | 2026-02-03 |  | ea44e93 |
| 6 | [RoBart](https://github.com/trzy/RoBart) | home | GPL-3.0-only / GPL-3.0-only | yes | ·Y· | Y | 46 | 2026-10-14 |  | be740c2 |
| 7 | [JeNo 3 and 3.5 FPV Drone](https://github.com/WE-are-FPV/JeNo-3-3.5) | drone | CC-BY-4.0 / CC-BY-4.0 | yes | YYY | Y | 32 | 2026-06-16 |  | bec3411 |
| 8 | [Seven 3-DOF Robotic Arm](https://github.com/elevenMiles/Robotic_Arm_Seven) | arm | MIT / MIT | yes | YYY | Y | 23 | 2026-07-08 |  | 9d28cc9 |
| 9 | [Kumo 2.5 FPV Drone](https://github.com/kumoishibo/Kumo-2.5) | drone | CC-BY-4.0 / CC-BY-4.0 | yes | ·Y· | Y | 23 | 2026-09-12 |  | f3103fe |
| 10 | [JBR-001 Desktop Companion](https://github.com/syntheticAIdata/JBR-001) | home | CC0-1.0 / CC0-1.0 | yes | ·YY | · | 16 | 2026-10-08 |  | 1e7a7fd |
| 11 | [Endeavor II](https://github.com/ProtoDane/EndeavorHumanoid) | humanoid | MIT / MIT | yes | ·YY | · | 15 | 2026-04-02 |  | 505f148 |
| 12 | [G-Arm](https://github.com/vidalperezbohoyo/g-arm) | arm | CERN-OHL-S-2.0 / CERN-OHL-S-2.0 | yes | ·Y· | · | 14 | 2026-05-24 |  | 506ba11 |
| 13 | [KANI Quadruped](https://github.com/FredJ21/KANI_Quadruped_Bot) | quadruped | MIT / MIT | yes | ·Y· | Y | 13 | 2026-04-09 |  | b7f4323 |
| 14 | [R.O.B.I.N. Ornithopter](https://github.com/Degas01/bio-inspired_ornithopter) | drone | MIT / MIT | yes | YY· | Y | 10 | 2026-08-09 |  | 5452951 |
| 15 | [KMIDS-GFM Self-Driving Car (WRO 2025)](https://github.com/Chayanon-Ninyawee/KMIDS-GFM-Future-Engineer-2025) | self_driving_scale | MIT / MIT | yes | YYY | Y | 9 | 2025-11-29 |  | aebc4ca |
| 16 | [SoftRafts](https://github.com/smile-robotics-lab/SoftRafts) | other | MIT / MIT | yes | ·Y· | · | 9 | 2026-01-15 |  | 08b94d5 |
| 17 | [Hsiwu Bat Flapping-Wing Robot](https://github.com/Robusr/Hsiwu) | other | MIT / MIT | yes | YYY | · | 8 | 2026-06-22 |  | 1d61645 |
| 18 | [Forgevolt Hexapod](https://github.com/forgevolt/Hexapod) | other | MIT / MIT | yes | YY· | Y | 7 | 2026-10-10 |  | 2dc13b2 |
| 19 | [Pegasus Robot Dog](https://github.com/t33devv/pegasus) | quadruped | MIT / MIT | yes | YY· | · | 7 | 2026-08-16 |  | 035b6aa |
| 20 | [Bipedal Self-Balancing Robot](https://github.com/kairobyte/bipedal_self_balance) | other | MIT / MIT | yes | ·Y· | · | 7 | 2026-09-09 | unclear | 9291561 |
| 21 | [HEX-B12 Hexapod](https://github.com/Josh4minee/HEX-B12.V1) | other | MIT / MIT | yes | ·Y· | Y | 6 | 2026-05-27 |  | dd9b695 |
| 22 | [Agipix Quadrotor](https://github.com/SasaKuruppuarachchi/agipix) | drone | CC0-1.0 / CC0-1.0 | yes | YYY | · | 6 | 2026-08-22 |  | 147a736 |
| 23 | [Slef Self-Driving Car (WRO 2025)](https://github.com/ejm22/WRO-FE-XX) | self_driving_scale | MIT / MIT | yes | YYY | Y | 5 | 2025-12-13 |  | 97a78ea |
| 24 | [ARMIKOCHAN V2 8-Axis Arm](https://github.com/kairobyte/armikochan) | arm | MIT / MIT | yes | ·Y· | · | 5 | 2026-09-29 |  | bd9e2d4 |
| 25 | [JAT Self-Driving Car (WRO 2025)](https://github.com/Jayden-boop/WRO-2025) | self_driving_scale | MIT / MIT | yes | YYY | Y | 3 | 2025-10-19 |  | 5f06ce5 |
| 26 | [Open-Yta Hand](https://github.com/gigalgi/open-yta-hand) | other | Apache-2.0 / Apache-2.0 | yes | ·Y· | · | 3 | 2026-03-08 |  | aa3bdf0 |
| 27 | [Agrofelis Agricultural Robot](https://github.com/meltoner/agrofelis) | rover | MIT / MIT | yes | YYY | Y | 3 | 2026-10-06 |  | 3a2ec90 |
| 28 | [DigiArm Prosthetic Hand](https://github.com/deanzadok/digiarm) | other | Apache-2.0 / Apache-2.0 | yes | YYY | · | 2 | 2026-04-01 |  | d16fdb5 |
| 29 | [LazyBot (WRO 2025)](https://github.com/A-N-M-Noor/LazyGo_WRO2025) | self_driving_scale | MIT / MIT | yes | ·YY | Y | 2 | 2025-11-28 |  | 643f82a |
| 30 | [KMIDS Veloz Self-Driving Car (WRO 2026)](https://github.com/phonpaaaa/KMIDS-Veloz-FutureEngineer2026) | self_driving_scale | MIT / MIT | yes | YYY | · | 2 | 2026-09-02 |  | 7aaf78f |
| 31 | [Remi 3 Micromouse](https://github.com/yousseftamer-eng/Ratatouille_3_Micromouse) | rover | MIT / MIT | yes | ·Y· | Y | 2 | 2026-06-28 |  | f57d1c6 |
| 32 | [PROBE LX-3](https://github.com/patmakesapps/PROBE-LX-3) | rover | CC-BY-SA-4.0 / CC-BY-SA-4.0 | yes | YYY | · | 1 | 2026-09-24 |  | 1ed5ff4 |
| 33 | [3D-Printed Arduino Rover](https://github.com/Tpatt97/Differential-Drive-Arduino-Rover) | rover | MIT / MIT | yes | ·Y· | · | 1 | 2026-05-21 |  | 884aa05 |
| 34 | [Cenk AI Desk Robot](https://github.com/Marcoss53/cenk-desktop-robot) | home | MIT / MIT | yes | YY· | · | 1 | 2026-10-13 |  | 84d091d |
| 35 | [CYBERRCORE Self-Driving Car (WRO 2026)](https://github.com/cyberrcore/WRO2026_FE) | self_driving_scale | MIT / MIT | yes | YY· | · | 0 | 2026-06-08 |  | c2fdba2 |
| 36 | [Delta-Bot](https://github.com/MehediEEE45/Delta-Bot) | home | MIT / MIT | yes | YY· | · | 0 | 2026-09-01 |  | 8f51a4c |
| 37 | [CE2T 6-DOF Robotic Arm](https://github.com/Gavinkuo123456/CE2T-6-Axis-Robotic-Arm) | arm | MIT / MIT | yes | YYY | · | 0 | 2026-06-16 |  | 0138353 |
| 38 | [Scribbot](https://github.com/imjbassi/Scribbot) | arm | MIT / MIT | yes | ·YY | · | 0 | 2026-10-15 |  | c2392ae |

### Photos to choose by hand

The import ranks pictures by name and README order. For these robots its
first pick is not the whole robot; the right picture is in the entry's notes:

- **Micro Racer Car**: use `project_pictures/242A1274.png`; the import's first pick, `project_pictures/242A0548.png`, shows bare circuit boards, not the car.
- **PlayBot**: use `images/Robot_Front.jpeg`; the import's first pick, `images/Video.jpg`, is a video thumbnail.
- **STM32 Blackpill Quadcopter**: use `4.Docs/Pictures/full_front_far.jpg`; the import's first pick, `4.Docs/Pictures/IMG_0766.jpg`, may be a detail shot.
- **Balance-Tech Self-Balancing Bike**: use `pics/bike1.png`; the import's first pick, `pics/cad.png`, is a CAD view.
- **RoBart**: use `docs/Readme/Images/grocery_cover.jpg`; the import's first pick, `docs/Readme/Images/how_robart_built_cover.jpg`, is a video cover with the maker's face and text.
- **Seven 3-DOF Robotic Arm**: use `photos/robotic_arm(seven).jpg`; the import's first pick, `photos/2mmX10mm_screws.jpeg`, shows screws.
- **R.O.B.I.N. Ornithopter**: use `robin_source/docs/figures/IMG_6206.jpg`; the import's first pick, `robin_source/docs/figures/IMG_5586.JPG`, shows the flapping mechanism alone.
- **KMIDS-GFM Self-Driving Car (WRO 2025)**: use `v-photos/leftview.jpg`; the import's first pick, `t-photos/team_photo_official.jpg`, is a team photo.
- **Hsiwu Bat Flapping-Wing Robot**: use `media/photos/project/test1.JPG`; the import's first pick, `media/photos/project/front_view.png`, is a line drawing.
- **Pegasus Robot Dog**: use `Photo.png`; the import's first pick, `Fusion360 CAD.png`, is a CAD screenshot.
- **Agipix Quadrotor**: use `assets/images/real.jpg`; the import's first pick, `assets/images/exploded.gif`, is an exploded animation.
- **Slef Self-Driving Car (WRO 2025)**: use `v-photos/front.jpg`; the import's first pick, `t-photos/At_Work/20250717_233419.jpg`, shows a team member at work.
- **DigiArm Prosthetic Hand**: use `mechanical_design/imgs/IMG_6259.JPEG`; the import's first pick, `mechanical_design/imgs/IMG_6151.JPEG`, shows loose parts on a mat.
- **KMIDS Veloz Self-Driving Car (WRO 2026)**: use `assets/robot_views/front_view.jpg`; the import's first pick, `assets/assembly/front_assembly/Finished Front Assembly.png`, shows one sub-assembly.
- **Remi 3 Micromouse**: use `CAD/Remi_3_CAD.png`; the import's first pick, `PCB/3D_Viewer.png`, is a render of the board alone.
- **3D-Printed Arduino Rover**: use `images/Full_Assembly.JPG`; the import's first pick, `images/cad_renders/Main.jpg`, is a CAD render.
- **CE2T 6-DOF Robotic Arm**: use `Images/realthing.jpg`; the import's first pick, `Images/CADdrawing.jpg`, is a CAD drawing.

Never use `media/photos/hsiwu/hsiwu.png` (Hsiwu: a cartoon character) or
`docs/Readme/Images/sealab.jpg` (RoBart: a TV cartoon still).

### Notes a person may want to read

- **Bought parts**: PlayBot needs a Panic Playdate console; RoBart is built
  on a bought hoverboard; KMIDS-GFM and LazyBot use LEGO parts beside the
  printed ones; Cenk needs a Windows PC for its AI.
- **Credited inspiration (own design by the README)**: KANI (a redesign of
  bq3D's KAME), HEX-B12 (dimensions inspired by Make Your Pet's Chipo).
- **Families**: JeNo 3/3.5 is a sibling of JeNo 5.1, already known; KMIDS-GFM
  and KMIDS Veloz are two teams of the same school.
- **Costly builds**: Forgevolt Hexapod (18 Dynamixel servos), Agipix (3D
  LiDAR), Agrofelis (welded farm vehicle).
- **WRO Future Engineers**: six small self-driving cars from the 2025 and
  2026 seasons (KMIDS-GFM, Slef, JAT, LazyBot, KMIDS Veloz, CYBERRCORE); with
  Micro Racer Car they make the seven self_driving_scale entries. Their
  repositories follow the competition's layout (v-photos, t-photos, models,
  src). None mentions RoboMaster or combat, so the import adds no
  "competition" label.

## What the lead must know

- **38, not 60.** Most well-known open robots on GitHub are already known
  to Robotheca (778 repositories), and three probe rounds (256 repositories
  read) found about one robot in seven that passes every check and survives a
  look at its README and photos. Appeal is lower than batch 3: the
  headliners are Micro Racer Car (3.8k stars), eXplora VTOL (171), PlayBot
  (81), the STM32 Quadcopter (71), Balance-Tech (66) and RoBart (46); about
  half have under 10 stars.
- **The third probe round was stopped by the system for low memory** after
  32 of 44 repositories; it was not started again. The 12 unread ones are
  listed under "Not read".
- **Photos**: for 17 robots the import's first-ranked picture is
  wrong (boards, a person, a drawing, a CAD screenshot); see "Photos to
  choose by hand".

## Left out, with the reason

218 repositories were read by the probe and left out. 12 more were on
the list when the probe was stopped by the system (low memory) and were not
read at all; they are listed last for a later batch.

### Left out after reading the README or the photos

| Repository | Stars | Why not now |
|---|---|---|
| [AI-FanGe/Microduck-build-tutorial](https://github.com/AI-FanGe/Microduck-build-tutorial) | 1269 | a build tutorial for Pollen Robotics' Microduck: the design is Pollen's (its folder carries CC-BY-NC-SA-4.0 beside the root MIT), and the printable parts are simulation meshes |
| [iuliaferoli/robot_arm](https://github.com/iuliaferoli/robot_arm) | 57 | a learning series that ends on the SO-101 arm, already known to Robotheca |
| [WE-are-FPV/JeNo-7](https://github.com/WE-are-FPV/JeNo-7) | 41 | same family as JeNo 5.1 (known) and JeNo 3/3.5 (in); no assembly manual of its own yet |
| [thinking0things/AlbertPro](https://github.com/thinking0things/AlbertPro) | 35 | pictures are simulation renders; one printable body part |
| [hpsaturn/quadpod](https://github.com/hpsaturn/quadpod) | 29 | a remix of another maker's SG90 spider robot from Thingiverse (README) |
| [takaki-maeda-99/GEM-4](https://github.com/takaki-maeda-99/GEM-4) | 25 | a wearable assistant prototype from bought parts (cameras, Jetson, arm); the CAD holds mounts and a data-collection device |
| [PonderlyRobotics/esp_flipbuddy](https://github.com/PonderlyRobotics/esp_flipbuddy) | 22 | a time-tracking cube, not a robot (no actuators); hardware CC-BY-NC-SA-4.0 |
| [samrobotech/Tobi-esp32-robot](https://github.com/samrobotech/Tobi-esp32-robot) | 21 | no motors: a desk gadget with animated OLED eyes and a touch pad |
| [MarkMakies/Roverling-Mk-II](https://github.com/MarkMakies/Roverling-Mk-II) | 16 | the README calls it a work in progress; the build tutorial is on Hackaday.io (not accessed) |
| [runeharlyk/Hexapod](https://github.com/runeharlyk/Hexapod) | 13 | the only STL files are the web app's 3D models; no build files for the hexapod |
| [SamuelAlexander/face-following-robot-uno-q](https://github.com/SamuelAlexander/face-following-robot-uno-q) | 11 | one printed part on a bought chassis |
| [anwarminarso/ESP32-SelfBalancing](https://github.com/anwarminarso/ESP32-SelfBalancing) | 9 | the only printable file is a PCB bracket; the chassis is not in the repository |
| [ukmars/gemini](https://github.com/ukmars/gemini) | 9 | a new version of UKMARSBOT, already known to Robotheca; the only picture is a mock-up |
| [SebBarrio/RobotArm](https://github.com/SebBarrio/RobotArm) | 7 | too thin to rebuild: STL and code, but no parts list or assembly guide (CAD on an external link) |
| [Saybrone/Cakatech-wro2026-fe](https://github.com/Saybrone/Cakatech-wro2026-fe) | 6 | one printed part (a camera mount); the car is not in the repository |
| [MrDavidAlv/TATTOTRONIX](https://github.com/MrDavidAlv/TATTOTRONIX) | 5 | simulation-first project; no photo of a built arm |
| [gouravoswal26/Robotic-Dog](https://github.com/gouravoswal26/Robotic-Dog) | 4 | work in progress (README: active development, first walking test) |
| [rizkyfad70/Wemos-RC-Track-Tank](https://github.com/rizkyfad70/Wemos-RC-Track-Tank) | 3 | the chassis is another maker's Thingiverse model (README) |
| [RoboTech-URJC/Mano-Zeus](https://github.com/RoboTech-URJC/Mano-Zeus) | 3 | the documentation shows the InMoov project (Doc/fig/InMoov_project.png) and the parts are a hand and forearm: they may be InMoov's non-commercial parts released as CC0; a person should check |
| [Wamotech/Wamoduck](https://github.com/Wamotech/Wamoduck) | 3 | the physical robot is still being assembled; pictures are renders of the simulation |
| [XLNC-Deoxys/WRO-FE25](https://github.com/XLNC-Deoxys/WRO-FE25) | 3 | two printed parts; the car itself is not in the repository |
| [berkemutluu/Flame-WRO-FE](https://github.com/berkemutluu/Flame-WRO-FE) | 2 | a LEGO build with three printed parts |
| [caizonglin/HumanaOpen](https://github.com/caizonglin/HumanaOpen) | 2 | identical copy of OneRobotAI/HumanaOpen (left out, see that row) |
| [Janga786/hexapod-cpg](https://github.com/Janga786/hexapod-cpg) | 2 | the hexapod skeleton is another maker's design (Mark W., projectsofdan.com, README) |
| [mbit237/wro-2026-galaxy-raiders-future-engineers](https://github.com/mbit237/wro-2026-galaxy-raiders-future-engineers) | 2 | no photo of the car; four printed parts |
| [zhal8403/Chebyshev-Linkage-Quadruped-Robot](https://github.com/zhal8403/Chebyshev-Linkage-Quadruped-Robot) | 2 | based on another maker's Chebyshev linkage model (README) |
| [GauthamCodes/PAAMB-Bioinspired-Robotic-Snake-for-Pipeline-Surveillance](https://github.com/GauthamCodes/PAAMB-Bioinspired-Robotic-Snake-for-Pipeline-Surveillance) | 1 | built on WillDonaldson's snake CAD (README asks to check that license) |
| [giraycevher/GO2B-12-DoF-Bipedal-Robot](https://github.com/giraycevher/GO2B-12-DoF-Bipedal-Robot) | 1 | mostly a simulation (README title) |
| [GoTouchGra55/J.O.L.T](https://github.com/GoTouchGra55/J.O.L.T) | 1 | README title: 'Under Active Development' |
| [KalebSabo/thermal-robot-eragon](https://github.com/KalebSabo/thermal-robot-eragon) | 1 | work in progress: two printed parts and progress photos |
| [OneRobotAI/HumanaOpen](https://github.com/OneRobotAI/HumanaOpen) | 1 | arms are TheRobotStudio's open-arms-mini and grippers Pollen's PincOpen (README); their own licenses need a person's check before Apache-2.0 can cover the robot; caizonglin/HumanaOpen is an identical copy |
| [ProMineGG/Open-Humanoid-180](https://github.com/ProMineGG/Open-Humanoid-180) | 1 | not a robot yet: CAD of connectors and photos of aluminium casting |
| [Rynnat/project-eye](https://github.com/Rynnat/project-eye) | 1 | an animatronic eye mechanism, not a whole robot |
| [skiokk/jarvis](https://github.com/skiokk/jarvis) | 1 | a voice assistant in a printed case, no moving parts |
| [EduardoAG33/WRO-2025-Future-Engineers](https://github.com/EduardoAG33/WRO-2025-Future-Engineers) | 0 | a LEGO build (LEGO set BOM) with one printed part |
| [kevinmcaleer/cyberpup](https://github.com/kevinmcaleer/cyberpup) | 0 | README is only a title: no parts list or instructions |
| [MarcoZorn/parallax-arm](https://github.com/MarcoZorn/parallax-arm) | 0 | only renders; nothing shows the arm has been built |
| [mihaipriboi/WRO_Future_Engineers_2025](https://github.com/mihaipriboi/WRO_Future_Engineers_2025) | 0 | the differential is another maker's design from Printables (terms not read) and the car is built on LEGO parts |
| [QBao-Buc/Self-Balancing-Robot](https://github.com/QBao-Buc/Self-Balancing-Robot) | 0 | two printed parts and one picture; CAD is mostly vendor models |
| [tech-nickk2/Friday](https://github.com/tech-nickk2/Friday) | 0 | a firmware port of xiaozhi-esp32 for a bought board; photos are of other boards |

### Left out by the automatic checks

| Reason | Repositories |
|---|---|
| no build files in the repository (no STL, STEP, CAD, URDF or PCB) | [SmallPond/D-BOT](https://github.com/SmallPond/D-BOT), [ros-mobile-robots/diffbot](https://github.com/ros-mobile-robots/diffbot), [SimpleAutomationOrg/SimpleAutomation](https://github.com/SimpleAutomationOrg/SimpleAutomation), [mekion/the-bimo-project](https://github.com/mekion/the-bimo-project), [techwithanant/saras_ai_robot_v2](https://github.com/techwithanant/saras_ai_robot_v2), [generalroboticslab/DukeHumanoidv1](https://github.com/generalroboticslab/DukeHumanoidv1), [AbdulsalamAbbod/Akno](https://github.com/AbdulsalamAbbod/Akno), [cifertech/ESP32-Drone](https://github.com/cifertech/ESP32-Drone), [hpy666666/xiaozhi-esp32-pet](https://github.com/hpy666666/xiaozhi-esp32-pet), [agri-cruiser/agri-cruiser](https://github.com/agri-cruiser/agri-cruiser), [SukunDev/ESP32-Pet-Robot](https://github.com/SukunDev/ESP32-Pet-Robot), [PPML-Group/LiberHand_V1](https://github.com/PPML-Group/LiberHand_V1), [THMOS2025/MOS-9-Open-Source-Humanoid-Robot](https://github.com/THMOS2025/MOS-9-Open-Source-Humanoid-Robot), [hopkira/k9](https://github.com/hopkira/k9), [ispaik06/Panbot](https://github.com/ispaik06/Panbot), [patchx2027/Patchx-OpenDeskRobot](https://github.com/patchx2027/Patchx-OpenDeskRobot), [Abaymelethil/esp32_oled_desk_bot](https://github.com/Abaymelethil/esp32_oled_desk_bot), [Whan000/CARVER-GEN3](https://github.com/Whan000/CARVER-GEN3), [OpenDrone-hw/OpenFrame-5F](https://github.com/OpenDrone-hw/OpenFrame-5F), [Jizai-inc/palmimo-devkit](https://github.com/Jizai-inc/palmimo-devkit), [downingbots/ALSET](https://github.com/downingbots/ALSET), [colepuls/2Will](https://github.com/colepuls/2Will), [syedzayed-i2p/Ares_01](https://github.com/syedzayed-i2p/Ares_01), [google-gemma/dinodesk-ai-companion](https://github.com/google-gemma/dinodesk-ai-companion), [derdacavga/quadruped-robot](https://github.com/derdacavga/quadruped-robot), [ripred/Mimic](https://github.com/ripred/Mimic), [Teraen/CyberCrawlerMPY](https://github.com/Teraen/CyberCrawlerMPY), [kevinmcaleer/cubie-1](https://github.com/kevinmcaleer/cubie-1), [ruoguliii/handroid](https://github.com/ruoguliii/handroid), [XRobots/YouCanBuildBallBot](https://github.com/XRobots/YouCanBuildBallBot), [Bas-vE/DeskRobot](https://github.com/Bas-vE/DeskRobot), [jeffliulab/open-cleaning-robot](https://github.com/jeffliulab/open-cleaning-robot), [XRobots/YouCanBuildHexpod](https://github.com/XRobots/YouCanBuildHexpod), [DMNENGINE/apolo](https://github.com/DMNENGINE/apolo), [Stothe/nigel](https://github.com/Stothe/nigel), [JorgeEspiau/argos-robot](https://github.com/JorgeEspiau/argos-robot), [keynight/ClawDog](https://github.com/keynight/ClawDog), [MarkOmez/DeskBuddyRobot](https://github.com/MarkOmez/DeskBuddyRobot), [pointer29/DEBU](https://github.com/pointer29/DEBU), [proknowdiy/desk_robot_nimo](https://github.com/proknowdiy/desk_robot_nimo), [Sndcooper/Bipedal-Robot-Balancing](https://github.com/Sndcooper/Bipedal-Robot-Balancing), [uzzwarr/Rocky-Quadropod-With-AI](https://github.com/uzzwarr/Rocky-Quadropod-With-AI), [farouk15160/SENTINELARM-6](https://github.com/farouk15160/SENTINELARM-6), [mzhnk/ai-pet-robot](https://github.com/mzhnk/ai-pet-robot), [Dierumox/Two-axis-thrust-vectoring-Y6-drone](https://github.com/Dierumox/Two-axis-thrust-vectoring-Y6-drone), [omartronics/OmArm-One](https://github.com/omartronics/OmArm-One), [SaurabhKhimesra/EMG-BIONIC-ARM](https://github.com/SaurabhKhimesra/EMG-BIONIC-ARM), [VJPatz/VArm6](https://github.com/VJPatz/VArm6), [AbhishekVicky/Bionic-Hand](https://github.com/AbhishekVicky/Bionic-Hand), [Astheria23/bit-ty](https://github.com/Astheria23/bit-ty), [CainPatel/petbot](https://github.com/CainPatel/petbot), [celina-labs/deskbuddy-ai](https://github.com/celina-labs/deskbuddy-ai), [CursedPrograms/IDA-Robot-v00](https://github.com/CursedPrograms/IDA-Robot-v00), [IS-Robotics/is-robotic-arm](https://github.com/IS-Robotics/is-robotic-arm), [LucasGabrielfl0/Quadcopter-Hadware](https://github.com/LucasGabrielfl0/Quadcopter-Hadware), [poconoco/mantis-hexapod](https://github.com/poconoco/mantis-hexapod), [Rachit-Ingole/WebberTheSpiderBot](https://github.com/Rachit-Ingole/WebberTheSpiderBot), [sbgisen/cube_petit_diy](https://github.com/sbgisen/cube_petit_diy), [SteinRobotics/ros2_hexapod_rumblex](https://github.com/SteinRobotics/ros2_hexapod_rumblex), [TopWRO/Top_WRO-2025-documentation](https://github.com/TopWRO/Top_WRO-2025-documentation), [XRobots/Mid-Walker](https://github.com/XRobots/Mid-Walker), [ZerunW/8-DoF-Quadruped-Robot](https://github.com/ZerunW/8-DoF-Quadruped-Robot), [Aniketp143/ASTER-Humanoid-Robot](https://github.com/Aniketp143/ASTER-Humanoid-Robot), [armanneysi89/octopodTheHexapod](https://github.com/armanneysi89/octopodTheHexapod), [aymankhayat/tendra-h1-robotic-hand](https://github.com/aymankhayat/tendra-h1-robotic-hand), [gmahfood/pip-f411](https://github.com/gmahfood/pip-f411), [HoangTrieuVy/Zingu](https://github.com/HoangTrieuVy/Zingu), [johnsmith-uni/johnbot2](https://github.com/johnsmith-uni/johnbot2), [johnsonfarmsus/tankbot-platform](https://github.com/johnsonfarmsus/tankbot-platform), [kutilz/robotic-arm](https://github.com/kutilz/robotic-arm), [lhyauwd/EMG-RoboticHand](https://github.com/lhyauwd/EMG-RoboticHand), [open-ict/OpenDrone-VTOL](https://github.com/open-ict/OpenDrone-VTOL), [openpawrobot/openpaw-ballbot](https://github.com/openpawrobot/openpaw-ballbot), [ShahroodRC/WRO2026-FE-ShahroodRC](https://github.com/ShahroodRC/WRO2026-FE-ShahroodRC), [whaoran729/Project-Aegis](https://github.com/whaoran729/Project-Aegis), [Zone-of-Engineering-Newcomers/wro2025-fe-ZEN](https://github.com/Zone-of-Engineering-Newcomers/wro2025-fe-ZEN) |
| no license file | [StuckAtPrototype/Thumbtroller](https://github.com/StuckAtPrototype/Thumbtroller) (README names one), [thinking0things/AlbertMicro](https://github.com/thinking0things/AlbertMicro), [nturmose21/MK2-Czmo](https://github.com/nturmose21/MK2-Czmo), [midnightmake/mbee-drone-downloads](https://github.com/midnightmake/mbee-drone-downloads), [mantisrobot/SPOOLBOT](https://github.com/mantisrobot/SPOOLBOT), [EDISON-SCIENCE-CORNER/DESKBUDDY-2.0](https://github.com/EDISON-SCIENCE-CORNER/DESKBUDDY-2.0), [GeorgeChiou/MiniPlan-V6](https://github.com/GeorgeChiou/MiniPlan-V6), [HaoranLi-Data/Tactile_SoftHand_A](https://github.com/HaoranLi-Data/Tactile_SoftHand_A), [Rayan7717/Focus_Bot_Desktop_Pet_Based_on_esp32C3](https://github.com/Rayan7717/Focus_Bot_Desktop_Pet_Based_on_esp32C3) (README names one), [LouisD18/18-DOF-Hexapod](https://github.com/LouisD18/18-DOF-Hexapod), [LucaDiLorenzo98/robotic_arm_arduino_uno_q](https://github.com/LucaDiLorenzo98/robotic_arm_arduino_uno_q), [RobotsMadeSimple/ASTRO](https://github.com/RobotsMadeSimple/ASTRO), [MoCsabi/WRO2025-FE-StormsNGR](https://github.com/MoCsabi/WRO2025-FE-StormsNGR), [atharvaphadnis-ai/esp_nrf24_drone](https://github.com/atharvaphadnis-ai/esp_nrf24_drone), [chaBotsMX/chaBots-NERV-WRO-Future-Engineers-2025](https://github.com/chaBotsMX/chaBots-NERV-WRO-Future-Engineers-2025) (README names one), [lisiheng142857-spec/LLM-LAMP](https://github.com/lisiheng142857-spec/LLM-LAMP), [StarCycle/MM-Hand](https://github.com/StarCycle/MM-Hand), [jacobutermoehlen/SCOUT_RobotDog](https://github.com/jacobutermoehlen/SCOUT_RobotDog), [matthewthomasbeck/Robot_Dog_Athena](https://github.com/matthewthomasbeck/Robot_Dog_Athena), [MukhitKwo/Hexapod-Parker](https://github.com/MukhitKwo/Hexapod-Parker), [stairmoss/OREO-robot_dog](https://github.com/stairmoss/OREO-robot_dog), [will-cogley/RobotHead](https://github.com/will-cogley/RobotHead), [Spiderm-gh/spider-robot](https://github.com/Spiderm-gh/spider-robot) (README names one), [xxmentesxx/ROBOTOP](https://github.com/xxmentesxx/ROBOTOP), [charlie8612/DuckLite](https://github.com/charlie8612/DuckLite) (README names one), [Divyanshi4635/companion-robot-kickstarter](https://github.com/Divyanshi4635/companion-robot-kickstarter), [OsamaIM/EDRO-16](https://github.com/OsamaIM/EDRO-16), [tomwhipple/biped-robot](https://github.com/tomwhipple/biped-robot), [WayneKennedy/koala-bot](https://github.com/WayneKennedy/koala-bot) (README names one) |
| license text not recognised, or several license files the reader cannot assign | [JoyandAI/OpenMicroDuck](https://github.com/JoyandAI/OpenMicroDuck), [JatinPatil2003/AutoNav](https://github.com/JatinPatil2003/AutoNav), [will-cogley/EyeMech_Epsilon](https://github.com/will-cogley/EyeMech_Epsilon), [EstellaHumanoids/Humanoid-Robot](https://github.com/EstellaHumanoids/Humanoid-Robot), [opsobot/yeah-hand](https://github.com/opsobot/yeah-hand), [vistorx/CatWandConnect](https://github.com/vistorx/CatWandConnect), [FelixLiu339/bmo_AI_project](https://github.com/FelixLiu339/bmo_AI_project), [TokimiSpace/tokimi-rover](https://github.com/TokimiSpace/tokimi-rover), [kariagepompadour/KariPom](https://github.com/kariagepompadour/KariPom), [hparaujo-UFABC/Tapejara](https://github.com/hparaujo-UFABC/Tapejara), [IDSCETHZurich/klask_hardware](https://github.com/IDSCETHZurich/klask_hardware), [miraclewhite-tech/armdojo-hardware](https://github.com/miraclewhite-tech/armdojo-hardware) |
| license files only in sub-folders, none at the root | [alexozer/jankdrone](https://github.com/alexozer/jankdrone), [verlab/hero_common](https://github.com/verlab/hero_common), [ToolKnox/Quadruped-II](https://github.com/ToolKnox/Quadruped-II) |
| program files (.exe, .apk) in the repository | [input-inc/OpenSaint](https://github.com/input-inc/OpenSaint), [ShahroodRC/WRO2025-FE-ShahroodRC](https://github.com/ShahroodRC/WRO2025-FE-ShahroodRC), [mike-tr/Hexapod](https://github.com/mike-tr/Hexapod), [K0nradG/self-balancing-robot](https://github.com/K0nradG/self-balancing-robot), [OpenSpace-Lab/OS-Rover](https://github.com/OpenSpace-Lab/OS-Rover), [alex309-duarte/WRO_Future_Engineers_Queretaro_CSS](https://github.com/alex309-duarte/WRO_Future_Engineers_Queretaro_CSS) |
| no photo of the robot in the repository | [XRobots/YouCanBuildBiPed](https://github.com/XRobots/YouCanBuildBiPed), [JoshuaStanleyRobotics/ChessBot-V1](https://github.com/JoshuaStanleyRobotics/ChessBot-V1), [BYAUGUSTUS/6-DOF-Voice-Controlled-Robotic-Arm](https://github.com/BYAUGUSTUS/6-DOF-Voice-Controlled-Robotic-Arm), [moieboy9999/Micro_Dog](https://github.com/moieboy9999/Micro_Dog), [DroneBlocks/dexi-3d-prints](https://github.com/DroneBlocks/dexi-3d-prints), [Pretlei/AVA](https://github.com/Pretlei/AVA), [pbhutia111/self-balancing-robot](https://github.com/pbhutia111/self-balancing-robot), [RDK550W/RDK550P-MOSS](https://github.com/RDK550W/RDK550P-MOSS), [EnzoRap117/RoboHandDIY](https://github.com/EnzoRap117/RoboHandDIY), [Jan5366x/rocker-bogie-rover](https://github.com/Jan5366x/rocker-bogie-rover), [migit/AI-Autonomous-Room-Rover-Robot-A2R3](https://github.com/migit/AI-Autonomous-Room-Rover-Robot-A2R3), [danielhany987-cloud/Nova](https://github.com/danielhany987-cloud/Nova), [samueladamus/robo-dog](https://github.com/samueladamus/robo-dog), [jordojordo/lawndon](https://github.com/jordojordo/lawndon), [XRobots/One-Ball-Bike](https://github.com/XRobots/One-Ball-Bike), [Aidan-Gildea/robot-arm-3dof](https://github.com/Aidan-Gildea/robot-arm-3dof), [brit666/hexEcho](https://github.com/brit666/hexEcho), [a-arslan0/MimicHand-v0](https://github.com/a-arslan0/MimicHand-v0), [Creative-Dhanush/LAMP_ROBOTIC_AUTOCAD](https://github.com/Creative-Dhanush/LAMP_ROBOTIC_AUTOCAD), [tszyihuang/Wheeled-Legged-Robot](https://github.com/tszyihuang/Wheeled-Legged-Robot), [3rr0r404w4sn0tf0und-sys/ModuDrone-Labs](https://github.com/3rr0r404w4sn0tf0und-sys/ModuDrone-Labs), [DarkKing5/tiger-robotics-mk2](https://github.com/DarkKing5/tiger-robotics-mk2), [owais03321-glitch/Self-Balancing-Robot1](https://github.com/owais03321-glitch/Self-Balancing-Robot1), [rookidroid/movens](https://github.com/rookidroid/movens), [Sandy-909/Robotic-Arm-ESP32-WiFi-Control-Panel-](https://github.com/Sandy-909/Robotic-Arm-ESP32-WiFi-Control-Panel-), [SebE585/forcair](https://github.com/SebE585/forcair) |
| the README names another license than the license files | [ziloai/OpenZilo](https://github.com/ziloai/OpenZilo) (README CERN-OHL-W-2.0; files MPL-2.0), [Polymorph-Intelligence/RoninHand](https://github.com/Polymorph-Intelligence/RoninHand) (README CC-BY-4.0; files Apache-2.0), [SyrNitram/recon-ground-drone](https://github.com/SyrNitram/recon-ground-drone) (README GPL-3.0; files MIT), [N-B-Studio/openarm-foc](https://github.com/N-B-Studio/openarm-foc) (README CERN-OHL-S-2.0, CERN-OHL-P-2.0; files Apache-2.0), [adhnan-e/FlutterMind](https://github.com/adhnan-e/FlutterMind) (README Apache-2.0, CC-BY-NC-4.0; files MIT), [SphericalCowww/CubicDoggo](https://github.com/SphericalCowww/CubicDoggo) (README Apache-2.0; files MIT), [shritankomm/7-DOF-3DP-Open-Arm](https://github.com/shritankomm/7-DOF-3DP-Open-Arm) (README CERN-OHL-S-2.0, CC-BY-4.0; files MIT), [z0nathan/BasicEdgeNode](https://github.com/z0nathan/BasicEdgeNode) (README Apache-2.0; files CERN-OHL-W-2.0, MIT), [ZnFr60/ESP32C3-Desk-pet](https://github.com/ZnFr60/ESP32C3-Desk-pet) (README BSD; files GPL-3.0-only), [m-esm/Parviz](https://github.com/m-esm/Parviz) (README CC-BY-SA, CC-BY-NC; files Apache-2.0), [tiuksenia/mao-flexible-spine-rl-mujoco](https://github.com/tiuksenia/mao-flexible-spine-rl-mujoco) (README CC-BY-4.0; files MIT), [v0vchyk/mimo-bot](https://github.com/v0vchyk/mimo-bot) (README CC-BY-NC-SA; files MIT), [Yang-Ci/Rebot-Arm](https://github.com/Yang-Ci/Rebot-Arm) (README Apache-2.0; files CERN-OHL-W-2.0), [Eugene109/IRIS](https://github.com/Eugene109/IRIS) (README MIT; files GPL-3.0-only), [KiraFlux/botix](https://github.com/KiraFlux/botix) (README CC-BY-SA-4.0; files CERN-OHL-S-2.0, GPL-3.0-only), [NHK-DOT/delta_on_quadrotorUAV](https://github.com/NHK-DOT/delta_on_quadrotorUAV) (README MIT; files GPL-3.0-only), [itsebuka/3-DOF-Robotic-Arm](https://github.com/itsebuka/3-DOF-Robotic-Arm) (README CC-BY-NC-SA, GPL-3.0; files MIT), [themechanics7710/ZoMa-V2-Public](https://github.com/themechanics7710/ZoMa-V2-Public) (README GPL-3.0; files CC-BY-NC-SA-4.0), [tyler-bartunek/KICK-Robot](https://github.com/tyler-bartunek/KICK-Robot) (README MIT; files Apache-2.0), [AIBRens/OmniFriend](https://github.com/AIBRens/OmniFriend) (README MIT; files Apache-2.0), [skydragon320/ScoutBot](https://github.com/skydragon320/ScoutBot) (README LGPL-3.0, CERN-OHL-W-2.0; files LGPL-2.1-only), [tgreen-fe/so101-legs](https://github.com/tgreen-fe/so101-legs) (README MIT; files CC-BY-SA-4.0), [unswei/l1-gt](https://github.com/unswei/l1-gt) (README CERN-OHL-W-2.0, Apache-2.0; files CC-BY-4.0) |
| no hardware or no software license read from the files | [uastw-embsys/comet](https://github.com/uastw-embsys/comet) |
| inactive: last commit before 2025-10-16 | [DavDori/TRIP-Tracked-Robot](https://github.com/DavDori/TRIP-Tracked-Robot) |
| only electronics files: a board, not a robot | [studiosanka/sixeyes](https://github.com/studiosanka/sixeyes) |

### Not read (probe stopped)

[purticra/bionic-frog](https://github.com/purticra/bionic-frog), [vukasinbucur-stack/gardencrawler](https://github.com/vukasinbucur-stack/gardencrawler), [biesiadeckiwiktor/Theseus-rover](https://github.com/biesiadeckiwiktor/Theseus-rover), [mrk-fox/FloatingFace](https://github.com/mrk-fox/FloatingFace), [yuange250/baodou-robot](https://github.com/yuange250/baodou-robot), [Adnanosman9/Rover](https://github.com/Adnanosman9/Rover), [jacob-rn-wallace/megadroid](https://github.com/jacob-rn-wallace/megadroid), [tszyihuang/Robotic-arm-1](https://github.com/tszyihuang/Robotic-arm-1), [tszyihuang/Robotic-arm-2](https://github.com/tszyihuang/Robotic-arm-2), [wrqaxjm/robot-ARM](https://github.com/wrqaxjm/robot-ARM), [SamedVossberg/RatBot](https://github.com/SamedVossberg/RatBot), [Thayslm30/Three-D-Printed-Affordable-Robotic-Arm](https://github.com/Thayslm30/Three-D-Printed-Affordable-Robotic-Arm).

## Parts and modules

Found by the search; not robots, licenses not all read.

| Repository | What it is |
|---|---|
| [Thumbtroller (StuckAtPrototype)](https://github.com/StuckAtPrototype/Thumbtroller) | the Micro Racer Car's handheld remote (no license file) |
| [Ironless QDD Actuator](https://github.com/CKraft11/Ironless-QDD-Actuator) | a 3D-printed quasi-direct-drive actuator |
| [RAFT teleoperation arm (Source Robotics)](https://github.com/Source-Robotics/RAFT-teleoperation-arm) | a force-feedback teleoperation arm (CERN-OHL-S-2.0) |
| [seed-mango (StarFruit Lab)](https://github.com/StarFruit-Lab/seed-mango) | a cycloidal actuator for humanoids and robot dogs |
| [3D-Printed Planetary Gearbox (Nikodem Bartnik)](https://github.com/NikodemBartnik/3D-Printed-Planetary-Gearbox) | a gearbox with a test stand |
| [OpenFrame 5F and 3F (OpenDrone-hw)](https://github.com/OpenDrone-hw/OpenFrame-5F) | FPV frames whose STEP files are only in releases |
| [LEVIA-H7](https://github.com/piecol/LEVIA-H7) | an open-hardware STM32H7 flight controller |
