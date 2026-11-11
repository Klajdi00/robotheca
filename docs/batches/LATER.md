# Robots for later

The owner, 2026-11-05: new robots wait until every feature of the build
plan is finished (docs/BUILD_PLAN.md); then the work is adding robots and
partnerships. Each entry keeps what is already known, so its import starts
from there. Nothing here is imported or fetched before then.

## Solo-8, the original (open-dynamic-robot-initiative/open_robot_actuator_hardware)

- What it is: the Open Dynamic Robot Initiative's torque-controlled
  quadruped, 8 degrees of freedom (mechanics/quadruped_robot_8dof_v2),
  from the New York University and Max Planck Gesellschaft labs. The same
  repository holds 18 other designs under mechanics/ (the actuator
  module, 12-dof quadrupeds, bipeds, legs, fingers, test stands), so the
  import picks Solo-8's folder, not the whole repository. Its folder:
  README.md, details, images, solidworks_files, stl_files,
  stl_files_for_visualization (GitHub API, 66af152).
- Read 2026-11-05 at 66af152 (for the Thingiverse pilot): LICENSE
  BSD-3-Clause, "Copyright (c) 2019, New York University and Max Planck
  Gesellschaft. All rights reserved." Repository created 2019-08-20, last
  pushed 2022-09-06, not archived, 1,516 stars (GitHub API, 2026-11-05).
- Photo: mechanics/quadruped_robot_8dof_v2/images/solo8_v2_3.jpg, by
  Felix Grimminger and the Open Dynamic Robot Initiative (already credited
  in src/lib/robots/photo-licenses.ts for the remix's copy).
- On Robotheca today: only as "Based on" text on the unlisted Thingiverse
  remix (thing:7424257, src/lib/robots/thingiverse.ts); its electronics,
  the ODRI Master Board, is in the software catalogue
  (/software/odri-master-board). Once imported, the remix's "Based on"
  becomes a link to it (src/lib/robots/based-on.ts).
- Not read yet: its parts list and prices, the build guide, whether a
  URDF exists (none in its folder), the score.

## Asimov 1 (asimovinc/asimov-1 and menloresearch/asimov-1)

- One repository, not two: asimovinc/asimov-1 redirects to
  menloresearch/asimov-1 (the same GitHub id, 1204739178; GitHub API,
  2026-11-05). Created 2026-04-08, last pushed 2026-11-04, 1,394 stars.
- **Already on Robotheca**: https://robotheca.org/robots/asimov-1, from
  menloresearch/asimov-1; hardware CERN-OHL-S-2.0, software GPL-2.0-only;
  "Buildable with some effort", no stated cost; its README's sensor row
  names a monocular camera and IMUs, with lidar and a 360° camera in
  another column (docs/sensors/dry-run-2026-11-05.md); the worker's MuJoCo
  check loads its URDF.
- So the later step is a re-read, not an import: the repository changed
  after Robotheca's commit (pushed 2026-11-04); read it again at a new
  pinned commit, and if the organisation's new name (asimovinc) is the
  creator's home now, show it where the creator is credited.

## From LeRobot v0.7.0 (released 2026-11-05; the owner, 2026-11-06)

Read on 2026-11-06 from the release notes (GitHub API, tag v0.7.0 =
410c095) and the release blog (huggingface.co/blog/lerobot/
lerobot-release-v070). Licences are read from each project's own files
and model cards at import, never from the blog.

Robots (only if their hardware is open):
- **reBot B601 (Seeed)**: already on Robotheca as reBot DevArm B601-DM
  (Seeed-Projects/reBot-DevArm, hardware CERN-OHL-W-2.0, software
  Apache-2.0, published). New in v0.7.0: LeRobot drives it natively
  (src/lerobot/robots/rebot_b601_follower, the `rebot` extra), with
  RobStride motors (B601-RS) as well as Damiao. Later: link it to LeRobot
  ("Works with", with that folder as the source), and check whether the
  B601-RS variant is a separate design in the same repository.
- **YAM (I2RT)**: not added. Its repository (i2rt-robotics/i2rt, MIT)
  holds the SDK and simulation models (URDF and meshes under
  i2rt/robot_models/), no files to make the arm; the blog does not call
  its hardware open. Look again only if I2RT publishes its CAD.

AI models (licence to check on each model card and code repository):
- **FLUX 3 Action** (Black Forest Labs): new; has an SO-101 checkpoint
  (black-forest-labs/flux-3-action-so101). LeRobot extra `flux3`.
- **FineART-VLA** (credited to Scale AI and Hugging Face in the blog):
  new. Extra `fineart_vla`.
- **LaWAM** (the RLinf team; RLinf itself is on Robotheca, Apache-2.0):
  new. Extra `lawam`.
- **Long-WAM** (NVIDIA's LongLive team): new. Extra `longwam`.
- **Wall-OSS-0.5** (X Square Robot; its X-Planner and X-Tokenizer are on
  Robotheca): new. Extra `wall_oss_05`.
- **Cosmos 3 Nano and Edge** (NVIDIA): "Cosmos 3" is published
  (/software/cosmos) with the Edge weights (OpenMDW-1.1); add Nano's
  model card and read its licence. Extra `cosmos3`.
- **G0.5** (OpenGalaxea): a draft, "Galaxea G0 and G0.5" (weights
  CC-BY-NC-SA-4.0, G0.5 under its own non-commercial Community License);
  the blog names an SO-101 checkpoint in the G0.5 collection: read its
  card. Extra `g05`.
- **LingBot-VLA 2.0** (Robbyant): already published as LingBot-VLA
  (weights robbyant/lingbot-vla-v2-6b, Apache-2.0); nothing to add but
  "runs in LeRobot" (extra `lingbot_vla_v2`).
- **DM0.5** (Dexmal): a draft, DM0.5 (OpenDM) (code Apache-2.0, weights
  under the Gemma terms); now runs in LeRobot (extra `dm05`).

## Added 2026-11-08 (the owner's message; read through GitHub's API, nothing imported)

- **OpenRoboKit** (github.com/openrobokit, announced 6 November by
  Jianglong Ye): software for the catalogue.
  - **RoboKit** (openrobokit/robokit): LICENSE "MIT License",
    "Copyright (c) 2025 OpenRoboKit"; newest push 2026-11-06, 64 stars.
    README: "a high-performance, general-purpose toolkit for versatile
    robotic tasks. It scales from one problem to thousands in parallel"
    (inverse kinematics, motion planning, retargeting, grasping, MPC and
    reinforcement learning in simulation); the README's citation is a CoRL
    2026 paper, Jianglong Ye first author.
  - **RetargetingKit** (openrobokit/retargetingkit): LICENSE "MIT
    License", same copyright; newest push 2026-11-06, 16 stars. README:
    "maps live or recorded human motion to robot hands, arms, and
    humanoids", for real-time teleoperation and offline retargeting.
  - Robots they name that are on Robotheca: ORCA Hand (orcahand),
    Berkeley Humanoid Lite (berkeley_humanoid_lite), ToddlerBot
    (toddlerbot_2xc), in RoboKit's docs/guide/assets.md; LEAP Hand only as
    the robot entry "LEAP ROS2" (to check it is the same hand). Not on
    Robotheca as robots: Unitree G1, Franka, xArm (software entries only),
    Inspire, Allegro. SO-101 is not named. Their robot model files are on
    Hugging Face, not read (Robotheca waits for Hugging Face's answer).
  - The org also has graspkit and roboskills: not read yet.
- **Reachy Mini** (Pollen Robotics, pollen-robotics/reachy_mini): on
  Robotheca only as software ("Reachy Mini SDK", /software/reachy-mini).
  LICENSE "Apache License Version 2.0" (the code); the README says
  "Hardware design files are licensed under Creative Commons BY-SA-NC",
  with no licence file for them, and no CAD, STEP or parts list in the
  repository (only simulation meshes under
  src/reachy_mini/descriptions/). Not a robot entry until its hardware
  files are published with their licence: a person checks the hardware
  documentation first (its pages point to Hugging Face, not opened).
- **Microduck** (Pollen Robotics): on Robotheca twice, neither from
  Pollen: "MicroDuck" (laotawayer/microduck, an unofficial copy) and
  "Microduck Replica" (fanhao375/microduck-replica-cad, CAD and parts
  folders, no licence file at the root). Pollen's own:
  pollen-robotics/microduck (the robot's software, LICENSE Apache-2.0,
  newest push 2026-11-06) and pollen-robotics/microduck_rl (training,
  LICENSE Apache-2.0; LICENSE-MODELS.md puts the STL meshes under
  src/mjlab_microduck/robot/microduck/assets/ under "Creative Commons
  Attribution-NonCommercial-ShareAlike 4.0 International License (CC
  BY-NC-SA 4.0)"); no editable CAD or parts list published. The owner's
  decision: point "MicroDuck" to Pollen's repositories, or add them as an
  entry of their own (labelled Non-commercial for the meshes).

## The X scout of 2026-11-08 (Grok; every fact read from the creators' files)

YUBI (Toyota/yubi-hw) was published that day: docs/batches/scout-1108-report.md.

- **ART-Glove** (linchangyi1/ART-Glove, "Articulated Tactile Glove for
  Contact-Grounded Dexterous Interaction Capture", newest push
  2026-11-07): no licence file; the README says "Licensing details will be
  announced later". Added when a licence file appears.
- **Stringman** (Neufangled, Nathaniel Nifong; OSHWA US002788): held, the
  licence statements disagree. nhnifong/cranebot3-firmware has LICENSE
  Apache-2.0 (Python control code, hardware/bill_of_materials.csv);
  nhnifong/stringman-pcbs (KiCad) has no licence file; the OSHWA page says
  "The license on everything is Apache-2.0"; the site's downloads page
  (nhnifong.github.io/neufangled-site-2/downloads/) puts the hardware under
  CERN-OHL-W 2.0 "with the following addendum" (the user's responsibility
  for injury or loss), and neufangled-site-2's LICENSE is CC BY-SA 4.0 (the
  documentation). The printed parts are a zip on Amazon S3 and the CAD is
  in Onshape, not in a repository. Unblocked by: the maker naming one
  hardware licence, with a licence file in stringman-pcbs (a message is the
  owner's decision).
- **ALVE** (Cults3D): not read. cults3d.com/robots.txt answered 403 on
  2026-11-08, so the page was not opened.
- Stringman: the owner's question to the maker is open:
  https://github.com/nhnifong/stringman-pcbs/issues/1 (2026-11-08).

## The second X scout of 2026-11-08

- **reBot DevArm** (Seeed-Projects/reBot-DevArm): already on Robotheca as
  reBot DevArm B601-DM, from that repository. Both arms are in it
  (hardware/reBot_B601_DM and hardware/reBot_B601_RS). Its only licence
  file, LICENSE, is CERN-OHL-W 2.0; the software's Apache-2.0 on the page
  comes from the README's licence section ("Firmware Code © 2026 Seeed
  Studio Co., Ltd. — open sourced under Apache-2.0"), not from a file.
- **MiNI-Q**: its design files are not released yet (the owner). No
  repository by that name found on GitHub on 2026-11-08. Check again
  around 29 November.

## The scout's trial of 2026-11-08

- **ESP32-Robot** (codejeroo/ESP32-Robot): the one find of the scout's
  trial that may be a real robot (a URDF, six STL files, a Webots
  model). No licence file and no licence named in the repository
  (GitHub's API, 2026-11-08: license null, 0 stars, last push
  2026-10-15), so it can't go on Robotheca (the owner, 2026-11-08). It
  stays new in /admin/survey. Check again when a licence appears.

## The X scout of 2026-11-09 (Grok; the owner's checks, the licences read from the files)

- **Specialist** (handheld and actuated grippers, Hybrid Robotics, UC
  Berkeley): its docs site (specialist-ai.github.io/specialist-docs/, no
  robots.txt) states no licence; it links PDF manuals, a STEP zip, an
  Onshape document and print plates, and a parts list (/bom/, no
  prices). The GitHub organisation specialist-ai has six repositories,
  MIT where a licence file exists (specialist at da29719c,
  specialist_description at 56985a8b with 96 STL meshes: "MIT License /
  Copyright (c) 2026 Hybrid Robotics"), but no licence is stated for the
  hardware (the STEP files, the Onshape document). Later list (the
  owner): check again when the hardware has a stated licence (its paper
  is "coming soon").
- **Project Caribou** (Arrow-air/project-caribou at 0559836, 2026-10-22):
  a LICENSE file is there after all, at the root: "CERN Open Hardware
  Licence Version 2 - Strongly Reciprocal", and the README says the same
  (CERN-OHL-S-2.0). But the airframe CAD is not in the repository
  (engineering/cad/build123d/ holds only .gitkeep files; the Fusion 360
  workspace is kept outside) and the only parts lists are per circuit
  board, none for the drone. Later list (the owner): check again when
  the airframe files and a whole parts list are there. A civilian cargo
  and agriculture drone, not a weapon (the owner, 2026-11-09).
- **bot-reborn** (beasaltfish/bot-reborn at fb4858a, 2026-11-09; "MIT
  License / Copyright (c) 2026 beasaltfish"): software only (no CAD, STL
  or boards), a workbench that turns "a $4 toy robot" (a Silverlit Maze
  Breaker, a commercial toy) into a talking AI robot with an old Android
  phone and an FT232H board, or an ESP32-S3 board; its brain runs on
  your computer but needs API keys for speech-to-text, a chat model and
  text-to-speech (any OpenAI-compatible provider). It includes "a tarot
  reader". Not a robot for the catalogue. **Left out of the software
  catalogue too** (the owner, 2026-11-09): its tarot mode falls under the
  halal filter.

## The X scout checks of 2026-11-10 (the owner's item 7; GitHub's API only)

- **RP1** (Roboparty): **a new robot, not Roboto Origin** (the owner: if
  new, a draft). Roboto Origin (/robots/roboto-origin, Roboparty/
  roboto_origin at c71fd92) is "RPO", formerly Atom01 (RENAME_PLAN.md;
  rpo_hardware's README: "the RPO / Roboto Origin humanoid"); RP1 has its
  own hardware repository, model numbers (RP1.3.4) and parts, and its
  README lists roboto_origin as another project. Only the deployment
  software is shared (roboparty_deploy: "Deployment framework for RPO and
  RP1"). **Draft, for the owner's OK before any import:**
  - Name RP1; type humanoid ("24, 28, 30 and 42 DoF variants"); level
    advanced (CNC-machined parts, 14 custom boards and harnesses,
    SolidWorks CAD).
  - Hardware: CERN-OHL-W-2.0, Roboparty/RP1_hardware at c595061
    (2026-10-26): root LICENSE, and LICENSES.md puts the CAD, drawings,
    PCB files, BOMs and release files under it. Documentation: CC-BY-SA-4.0
    by LICENSES.md (no CC licence text file in the repository: a note).
  - Software: GPL-3.0 (LICENSE in RP1 at d675307, RP1_firmware at 1cfbe77,
    roboparty_deploy at 95be350); RP1_test Apache-2.0 (3eacb00); the
    joint modules ROMOMO CC BY 4.0 (a9140df). **No licence file**:
    RP1_description (the URDF/MJCF, 8c12d13: no 3D viewer or Sim-ready
    from it) and roboparty_train (53b411a). **The hand** rp_dexhand
    (338b53f): no LICENSE, LICENSES.md "No standalone repository license
    has been selected", its ROS package says "Proprietary": a closed part.
  - Build files in RP1_hardware: 185 STEP files (113 CNC, 51 printed, 8
    rubber, 13 boards), 325 PDF drawings, Gerbers, harness drawings,
    whole-robot BOMs in 04_BOM (5-DoF and 7-DoF arms) and per-kind BOMs;
    release v0.1.0 with the SolidWorks sources and a Parasolid model. No
    STL; no assembly guide yet (the README promises "assembly SOPs").
  - Creator: the RoboParty organisation (GitHub location empty; the
    roboto_origin README names "Shanghai RoboParty Technology Co., Ltd.",
    as for Roboto Origin's page).
- **Project Caribou** (Arrow-air/project-caribou): unchanged since
  0559836 (2026-10-22), on both branches: engineering/cad/build123d/ still
  holds only .gitkeep files ("Add setup and export commands here once the
  first build123d model is committed"). Stays on this list; nothing ties
  it to defence or weapons in its 37 docs (stated use: "cargo logistics
  and precision agriculture").
- **ART-Glove** (linchangyi1/ART-Glove): build files now (13317a0,
  2026-11-07: a 3MF print plate, a STEP zip, DXF cutting files,
  doc/bom.md and doc/guide.md; newest commit 7e210b8), but still no
  licence file ("Licensing details will be announced later"). Stays on
  this list; check again around 10 December (the owner: in a month).

## From the weekly look (the owner, 2026-11-11)

- **The new drones in Hiromichi123/quadcopter_model** (KESTREL Q5 Lite,
  KESTREL Q8 Lite, SCALLOP Q5-JT16, added 28 October to 8 November):
  the 400 mm quadcopter's page stays at c3170d5 (MIT at the root then);
  at 3ffaac1 the root has no licence file, the 400 mm frame sits in
  9-10寸/ with its own MIT LICENSE, and the old root LICENSE moved into
  8寸-电赛/KESTREL_Q8/参考模型/Jetson_AGX_Orin/. Each new drone would need
  a licence file that covers its own folder, read at a pinned commit.

## From the Awesome Open Source Robots list and Grok's X finds (the owner, 2026-11-11)

- **Maknae** (next-year-robotics/mobile-robot, Next Year Robotics): its
  LICENSE.md splits hardware CERN-OHL-P-2.0, software and firmware
  Apache-2.0, documentation CC BY 4.0, but there is no parts list or
  assembly guide yet, and where its CAD comes from is unclear. No draft
  for now; **check again around 25 November to 2 December** (the owner:
  in 2 to 3 weeks). If it comes in, credit Next Year Robotics and link it
  to SO-101.
- **RobotX** (XRobots/RobotX, James Bruton): only 3 STEP files and code,
  no parts list or guide (its LICENSE at 3f0bb95 is LGPL-3.0; the
  Awesome list says GPL-3.0 for the hardware).
- **Duke Humanoid** (generalroboticslab/DukeHumanoidv1, Duke University):
  its hardware is on a Notion wiki, whose licence is unknown.
- **Sowbot** (Agroecology-Lab/Sowbot): a ROS 2 software stack; its README
  says the reference hardware is "under development" on sowbot.co.uk.

## AgiPIX's new cost (the creator, issue #21, edited 2026-11-09)

- The creator gives about €4,620 with the battery, €4,520 without, and
  about €5,340 with the optional cameras (prices checked 2026-11-07), and
  says the repository update comes "before 10/12/2026". bom/BOM.md at
  de75b5e (11 November) still says ~€4,430, ~€4,330 and ~€5,150. The
  page's figure is a hand correction (src/lib/robots/cost-corrections.ts,
  read at 8ad9c03) that wins over the file at every commit: **check
  bom/BOM.md around 10 December and update the hand correction** to what
  the file then says, its line quoted.
