# Batch 6: proposed robots, "beginners first" (2026-10-21)

**Status (lead, 2026-10-21): RUN with 7 robots.** The helper proposed 10
(below). Held from this run, to keep the review share under the import
skill's 20%: **MARPY** (the parser read its `#` column as the quantity:
next batch, after the parser fix is deployed), **LynXP** (assembly guide
"will be added later": wait for it; the only complete priced list, €143)
and **ESP Line Follower** (no photo, no steps). `batch-06.json` now holds
the 7; the helper's 10 entries are kept in the scratchpad
(`sprint/batch-06/batch-06-helper-10.json`).

**Published 2026-10-21 12:38 UTC** with MARPY added after the parser fix
(6ad9e99): 5 published, 3 on /admin/survey (MARPY, Dirt Cheap Robot, Open
Decabot). See `batch-06-report.md`.

Helper's status line: PROPOSED, not imported (10 robots, survey format,
`card_name` on every entry, 4 with `review`).

Why this batch: a beginner with a 3D printer and about €200 found no
"Ready to build" robot for a first build. Priorities, in order: beginner
level; total cost under €200; a parts list in the repository with
quantities (prices and shop links better); an assembly guide; a real
photo of the assembled robot; licenses read from files.

## How it was done (2026-10-21)

- GitHub only, through its API (`gh api` and the project's own reader).
  No other site was opened. The OSHWA directory was read from the local
  files only (`oshwa-robotics.json`, `oshwa-education.json`), no OSHWA API.
- About 195 GitHub searches (repository, topic, README and code searches
  for beginner robots and for parts lists with servos, N20/TT motors,
  prices and shop links), then quick looks at about 105 repositories and
  the import's own analysis (`analyseRepo`: licenses, parts list read with
  `parseBom`, files, photo ranking) on 67 of them. Every proposed robot
  was checked with `npm run licenses:check`, its photo downloaded through
  the API and looked at by eye
  (scratch: `...\scratchpad\sprint\batch-06\photos-2026-10-21\`).
- Known repositories skipped: the live site (`known-live-2026-10-21.txt`)
  and `known-strict.txt` (earlier batch files and rejects), compared
  without case; renamed repositories were caught after the first call
  (Escornabot Makech, Pedro, Stack-chan).
- GitHub API: 5,000 core requests at the start, 4,711 left at the end
  (gh token); search limit untouched at the end.

## The robots (10)

Cost is what the repository states, with its file. Parts list = what the
import's `parseBom` reads: lines / with quantity / with price / with a
shop link. Photo = the file looked at by eye.

| # | Robot | Repository | Level | Stated cost (file) | Parts list (parseBom) | Guide | Photo | Licenses (files) | Review |
|---|---|---|---|---|---|---|---|---|---|
| 1 | LibreRover | [buchbergerd/LibreRover](https://github.com/buchbergerd/LibreRover) | beginner (workshop robot) | ~17 to 27 € (README.md) | README.md: 9 / 7 / 9 / 0, EUR | 7 steps in README + workshop PDF | render of the whole robot | CERN-OHL-P-2.0 / MIT | |
| 2 | LogoBot | [swindonmakers/LogoBot](https://github.com/swindonmakers/LogoBot) | beginner ("ages 6 - 100") | <£20 (README.md) | none read; per-part costs and links in hardware/docs/LogoBotSourcingGuide.md | hardware/docs/LogoBotAssemblyGuide.md + printing guide | render of the whole robot (set by hand, see below) | MIT / MIT | |
| 3 | Dirt Cheap Robot | [paulemccabe1/DirtCheapRobot](https://github.com/paulemccabe1/DirtCheapRobot) | beginner (no soldering, cardboard) | $25 (README), $22.13 (BOM csv) | DirtCheapRobot_BOM.csv: 9 / 9 / 9 / 0, USD | Instructions PDF | real photo (set by hand, see below) | Apache-2.0 / Apache-2.0 | |
| 4 | MARPY | [LevinTamir/MARPY](https://github.com/LevinTamir/MARPY) | beginner for ROS 2 | $40-55 (docs/bom.md) | docs/bom.md: 30 / 29 / 22 / 14, USD (quantities wrong, see below) | docs/assembly.md, wiring, firmware | real photo | MIT / MIT | yes: parser |
| 5 | Four-Legged Robot | [one-for-all/four-legged](https://github.com/one-for-all/four-legged) | beginner (4 servos, Nano) | not stated | README.md: 13 / 12 / 0 / 0 (+ linked sheet) | "Assembly, in order" in README | real photo | MIT / MIT | |
| 6 | Pico Mars Rover | [NikodemBartnik/Mini-Mars-Rover](https://github.com/NikodemBartnik/Mini-Mars-Rover) | beginner (kids) | not stated | none (8 linked parts, no quantities) | none in repo (video) | real photo | MIT / MIT | |
| 7 | Robotling 2 | [teuler/robotling2](https://github.com/teuler/robotling2) | beginner to intermediate (solder a board) | not stated | none (BOM PDFs, wiki) | GitHub wiki (DE/EN) | real photo | MIT / MIT | |
| 8 | LynXP | [vgroenhuis/LynXP](https://github.com/vgroenhuis/LynXP) | beginner to intermediate | €143 (README.md) | README.md: 17 / 17 / 17 / 17, EUR (complete) | none yet ("will be added later") | real photo | MIT / MIT | yes: wip |
| 9 | Open Decabot | [triwaca/openDecabot](https://github.com/triwaca/openDecabot) | beginner ("the easiest 3D printed robot") | not stated | none (bullet list with quantities) | GitHub wiki | real photo | CC-BY-NC-4.0 / CC-BY-NC-4.0 (NC) | yes: license |
| 10 | ESP Line Follower (OSHWA US002057) | [nochkin/esp-line-follower](https://github.com/nochkin/esp-line-follower) | beginner | about $20 (README.md) | none read ("Qnty" header); by eye 7 lines, all priced and linked | none (parts list + diagram) | **none in the repository** | MIT / MIT | yes: no photo |

By type: rover 8, quadruped 1, other 1 (hexapod). Commercial use: 9 of
10 (Open Decabot is non-commercial). Stars are a signal only: 0 to 142.

- **Beginner: 8 of 10** (Robotling 2 and LynXP: beginner to intermediate).
- **Stated cost under €200: 6 of 10** (LibreRover, LogoBot, Dirt Cheap
  Robot, MARPY, LynXP, ESP Line Follower); the other 4 state no cost.
- **Complete priced parts list read by the import: 1 of 10** (LynXP: every
  line with quantity, price and shop link). Dirt Cheap Robot has every
  line priced but no links; ESP Line Follower's table is complete by eye
  but not read; MARPY is read with wrong quantities.
- **As the files stand, none would reach "Ready to build"**: none has
  every parts line priced and linked together with STL and CAD, a guide
  and both licenses. The closest are LynXP (once its guide is in; STEP
  but no STL) and LibreRover (STEP but no STL, no shop links).

## What the lead must do first

1. **Review share is 4 of 10 (40%)**, above the skill's 20% stop line.
   MARPY's review is a parser bug (point 3): fixed first, it drops to 3
   of 10. If the owner also leaves out ESP Line Follower (no photo) and
   waits for LynXP's guide: 8 robots, 1 review (Open Decabot's license).
2. **Photos to set by hand** (the import's first pick is wrong):
   - LogoBot: use `hardware/images/LogoBot_view.png`. The photo filter
     (`src/lib/robots/photos.ts`, the `logo` word) drops it because the
     name contains "logo"; the import would show
     `hardware/images/OptionalExtras_view.png`, loose parts.
   - Dirt Cheap Robot: use `IMG_2322-min.jpeg`; the first pick
     `IMG_2293-min.jpg` shows only the breadboard.
3. **Parser gaps found** (each needs a unit test before a re-read,
   lessons 2026-10-21):
   - a `#` row-number column is read as the quantity even when a `Qty`
     column exists (MARPY docs/bom.md: quantities 1 to 30, sum $456
     against the stated $40-55);
   - the header `Qnty` (ESP Line Follower) and `Qtd` (Project Neon's
     Sloth, left out) are not recognised as quantity, so the table is
     not read;
   - prices written `A$16.80` are not read (itchson/MicroDuckling, left
     out);
   - per-part tables under a heading with no name column ("Unit Cost |
     Source | Notes", LogoBot's sourcing guide) are not read, and the
     import does not look at `*SourcingGuide.md` files.

## Left out, with the reason

### OSHWA Certification Directory (education and robotics lists, local file)

| Project (UID) | Repository | Reason |
|---|---|---|
| ESP Line Follower (US002057) | nochkin/esp-line-follower | proposed (review) |
| OLIMEX Minibot (BG000025) | OLIMEX/Minibot | README of 288 characters and 8 board files: no printed parts, parts list, guide or photo |
| Robot Study Companion (EE000003) | RobotStudyCompanion/MechDesign, RSC2023 | no license file in the repositories (the directory lists CERN-OHL-S-2.0 / Apache); RSC2023 is archived; not notable enough for "no license" |
| RoverXR (EE000002) | mbz4/RoverXR | built on a bought M5Stack RoverC Pro; teleoperation software and mounts |
| RoBug (DE000175) | defstone/RoBug | GPL-3.0, but the 9 STL are Webots simulation meshes; no printed parts, parts list, guide or photo in the repository |
| crabik (RU000003) | kekcheburec/crabik.ru | the repository is the project's website |
| Rosmo (UK000062) | rosmo-robot/rosmo | already known |
| Escornabot Makech (MX000009) | ElectronicCats/escornabot | already known (renamed Escornabot-Makech) |
| Pedro Robot (FR000025) | almtzr/Pedro | already known (renamed Pedro3DFiles) |
| Stack-chan (JP000014, JP000017) | meganetaaan/stack-chan | already known (stack-chan/stack-chan) |
| MAP6 (IN000031), Escornabot boards, Kevinbot Core, Grove Motor Drive and other boards | | boards or a badge, not robots |
| BEATRIX (UK000065), Otto DIY (CZ000001), MeArm (UK000047) | | not on GitHub, or covered below |

### Batch 5 leads

| Repository | Reason |
|---|---|
| microbotsio/ProtoBot | hardware CC-BY-NC-SA-4.0 / software Apache-2.0; no photo of the robot in the repository (diagrams only), no parts list; the electronics are the maker's own boards (CodeCell, MotorCell); user guide PDFs present |
| DDeGonge/MiniBot | chess mini-bots on a custom SMD board (README: about $4 per bot excluding the board); STEP only, no photo of a robot (plots only); not a beginner build |
| Seeed-Projects/Co-Create_ESP-FLY | a kit you buy from Seeed; no PCB, CAD or printable files, no images; firmware only |

### Beginner survey of 2026-10-11 (rows never imported)

| Repository | Reason |
|---|---|
| eellak/gsoc2019-diyrobot | archived; README names CC BY-NC 4.0 and BY-SA 4.0 beside the MIT file; its successor eellak/fossbot says "Work in progress" and has no printed parts in the repository |
| fraisasghar/Arduino-4WD-Bluetooth-Controlled-Robotic-Vehicle | bought chassis, no printed parts; parts list read with quantities but no prices |
| ArminJo/Arduino-RobotCar, ArminJo/QuadrupedControl, nkmakes/SMARS-esp32 | software for bought or other makers' chassis |
| PacktPublishing/Robotics-at-Home-with-Raspberry-Pi-Pico | the build steps are in a paid book |
| Freenove (3 kits), sunfounder/picar-x, SunFounder_PiCar-V, pidog | kits you buy; hardware not open (Freenove NC) |
| ANM-P4F/ESP32-CAM-ROBOT, 42Bots/Arduino-Line-Follower | no parts list or wiring in the repository; old |
| OttoDIY/OttoNinja | code only; MIT file against GPLv3 badge and CC-BY-SA section |
| britcruise9/GrowBot, autorope/donkeycar | already in the strict known list |

### Found by the searches, read and left out

| Repository | Reason |
|---|---|
| JavierIH/kame32 | README of 116 characters; parts list and guide only on the maker's blog (another repository); README names CC-BY-SA-4.0 beside the GPL-3.0 file |
| itchson/MicroDuckling | README: "Early prototype", a "proposed build" (A$100–110 estimate); renders only; inspired by Microduck |
| xoan/escornabot, escornabot/3dmodel, escornabot/3d-bumper, escornabot/escornaflex, maynej/Escornabot-STEMFIE, rafacouto/3d-escornabot | Escornabot printed parts with READMEs of 191–934 characters; parts list and guide on the Escornabot wiki outside GitHub; pushes 2017–2019 (STEMFIE 2024 is an adapter); rafacouto has no root license; the Makech variant is already known |
| ni500/montessori-robot | the body is built from LEGO bricks (left out like LEGO builds in batch 5); materials list not a table |
| wcrl/Build-the-Bot | combat-league platform: no printable parts, no photo of the robot (motor-driver photos only); its electronics list is priced and linked (24 lines) |
| risestem/stem-kits | several kits in one repository (drawing bot, plotter, arm, game console); drawing bot priced at $21.54 but no photo in the repository |
| arthurlawson/self-balancing-robot-v2 | no photo in the repository; hardware/BOM.md not a readable table |
| romilly/anastasia-bot | micro:bit robot from parts at hand (2020); no printed parts; assembly instructions "will add shortly" |
| kikeelectronico/pepperoni | 1-lb combat robot with a weapon; README of 146 characters; parts list not readable |
| doeswork/desk_buddy | README still has placeholders ("URL_to_desk_buddy_image"); parts list without prices; guide on YouTube only |
| Bhardwaj-16/Quadruped-Bot | README of 554 characters, no photo in the tree, parts list without prices |
| ESTIASYSTEM/Kubot | guide only in the GitHub wiki, no parts list; last push 2022 |
| amor-mouh/Otto-ESP32-Wi-Fi-Control | Otto DIY remix with Otto's STL and PDF copied in: not the maker's design |
| ChrisEd0/ESP32_QuadPod_robot, PingguSoft/esp32_quadruped, dblanding/Pico-MicroPython-smart-car, tdorssers/Robot2, draexx/robot-seguidor-lineas, bocaletto-luca/Rover4WD | no printable or CAD files in the repository (bought chassis or files elsewhere) |
| Juicymo/iot-probee, TaniWanKenobi/MyFirstRobot, well-it-wasnt-me/RON, SRA-VJTI/Wall-E_v2.1, sbgisen/cube_petit, ELISAVADevelopmentLab/MOTUS | too thin: a README of 88 characters, or no hardware files and no photo |
| BotInABoxER/codercar, spikonado/variobot, makerspet/makerspet_mini, makerspet/makerspet_fido, makerspet/mini_design | no photo of the robot in the repository (makerspet Loki and Snoopy are already known) |
| ibmtjbot/tjbot (and the fork tjbot-ce/tjbot) | no longer supported by IBM; design files and assembly guide outside the repository; needs IBM Watson cloud services |
| eellak/fossbot | README: "Work in progress"; printed parts not in the repository |
| russhughes/turtleplotbot3, russhughes/TurtlePlotBot | guide and parts list on an outside site; needs a board assembled by JLCPCB; 2020 |
| robocre8/mobo_bot, Hypha-ROS/hypharos_minibot | Raspberry Pi + lidar ROS 2 robots: over budget (hypharos states about 300 USD) |
| microsoft/gestureBotDesignKit | README: about $350 in servos and parts, plus a Windows PC |
| mattweidman/Manuel-1.0 | README total $2,309.72 |
| momysnow/Momy-Desk-Robot | non-commercial; camera, microphone and screen desk robot with no cost or parts list in the repository |
| ipepe/esp-quadruped-robot | NC, 2019, adapted from Jason Workshop's design (not the maker's), render only |
| Rhoban/Metabot | license file not recognised by the reader; 2019 |
| kamalkantsingh10/OLAF | work in progress; README names Apache-2.0 beside the MIT file |
| project-neon/Sloth | competition line follower on an mbed board with a custom PCB; 2020 |
| samiul-hoque/open-omnibot | hardware/bom.csv sources "TODO", STL "not yet committed"; UWB anchors; intermediate |
| Animan-AI/DuckBuddy, cufelix/bot, ucmoprj/Robot_dog | derivatives of Microduck / Open Duck Mini / Microban (Rhoban license file) |
| shurillu/AUGC_Tank_Battle | based on SMARS and Tank Go! from Thingiverse; "alpha release" |
| Grupo-de-Control-Inteligente/RayOpen | a university social-robot research platform, not a first build |
| pyladiesams/robotics-with-micropython-jan2026 | a workshop, no hardware files |
| evildmp/BrachioGraph, dorianborian/penbot-mini | pen plotters, not robots |
| PetoiCamp/OpenCatEsp32-Quadruped-Robot, mangdangroboticsclub/mini_pupper | frames not open (Petoi) or over budget (Mini Pupper) |
| BennytheBomb/pibot, plomek/Axon-Robot, zackfuchtel/CAKE, marols27/Atlas, liwei3699/Arduino-ultrasonic-car, Pako3549/MinioBot, vinbot28/4-axis-arm, ElCayi/PepoBot, shadmehr1/Desk-Cleaning-Robot, ItzJannis/CoRoSoN-Package_Draft | no printable or CAD files, no photo, an xlsx-only parts list, or a draft |
| Scott170c/Quadrumini, mhered/mibot, vaibhavchandhok2006-code/Autonomous-Line-Follower, nguterresn/battlebutbot, MukeshSankhla/Compact-Robot-Arm, n1ghtBl00d/801Bot, dish-glitch/Philobot, Laroto/antsy, i-amdroid/smars-rover, garciamathias/OpenRoboticDog, TheDeepLogic/Logo-Turtle-Bot, dialgorithm/argiope, dialgorithm/turnt, dialgorithm/kivo, Pnav22/QuadPod-Shooter, ali-farhat1/AI-Robot-Arm, anadskman/Automatic-Soldering-Helper, kermitsgonnakermicide/spooderbot, relaxchen309-stack/quadruped-desk-pet, hu-zza/uBot, Ninjadude01/NinjaArm, darshg321/TopArm, nathantsai1/inverted-pentapod, Taran-the-Idiot/taranium-rover, regular030/SaturnArm, Nikhil1059/Radar-Rover, ElectronicCats/OttoCat, slantconcepts/LittleArm-2C, AYUSH-pro-grammer/robo-dog-esp32, creativeux/wall-e-circuitpy, FabianMkocheko/roboticrover, ksgat/bram, juanfranciscobenavides/VorpalHexapod | no license file at the root, and not notable |
| Open-STEM/V1.0-XRP-3D-Printing-Files | the XRP is notable, but this repository has no license file and the robot is a bought kit around SparkFun's control board |
| 9Akshit1/RoboArm, flushloll/MIST, Amronos/omni_arm, ILikeMice/xenox, DhairyaAPImaster/The-Robot-Trick-Dog | looked at by file counts only (student design projects: an arm of a robot hand, no printable files, or no robot photo); not probed |

### Named by the owner or found earlier (2026-10-17, unchanged)

| Candidate | Reason |
|---|---|
| Otto DIY (OttoDIY organisation) | 7 repositories, none holds build files (OttoNinja: 47 files, no STL/CAD, no image; license conflict); Otto ESP32 variants already known |
| MeArm | MeArm/MeArm (batch 3) still has no root license file; the other official repositories are code or boards |
| Sesame (dorianborian/sesame-robot) | already known |
| Reachy Mini, Microduck, Jumper, K-Scale K-Bot, Z-Bot | no build files on GitHub (SDK, software, simulation meshes) |
| Microban, OpenMower | already in batch 3, sent to review |
| Roboto Origin, RP1 | already on Robotheca |

Scratch files (not in the repository):
`C:\Users\klajd\AppData\Local\Temp\claude\C--Users-klajd\082c42d1-5822-4104-8870-6f9395928c8e\scratchpad\sprint\batch-06\`
(`b6\` scripts and search results, `probe-2026-10-21\` one analysis per
repository, `photos-2026-10-21\` the photos looked at).
