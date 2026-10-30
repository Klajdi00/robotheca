# Robotheca "Moonshots": research notes (2026-10-30)

This is research only. Nothing was added, published or changed anywhere.

**How the checks were done**
- Licences: I read the licence file through the GitHub API (`gh api repos/OWNER/REPO/contents/<file>`, base64-decoded), never the badge or `spdx_id`. All files were read on 2026-10-30.
- Already in Robotheca: I compared owner/repo (case-insensitive) and names against `known-robots.txt` and `known-software-and-models.txt`. None of the 20 below appears in either file.
- Other websites: I read robots.txt first. Pages I read were: opensourceleg.org, theopenexo.nau.edu, lite.berkeley-humanoid.org, ruka-hand.github.io, esa-prl.github.io, loco-auv.github.io, docs.agopengps.com, agile.human2humanoid.com, videomimic.net, extreme-parkour.github.io, robot-parkour.github.io, kungfubot.github.io, gmargo11.github.io and taohuang13.github.io. Each had no robots.txt (404) or one that allows everything. I also read arxiv.org/abs, which arXiv allows.
- Footage: I did not watch the videos. Each link comes from the creator's own README or project page unless the entry says otherwise. The titles and descriptions come from search results.
- "Rebuildable" and costs: I quote a cost only when the creator states one. I never estimate.

---

## Top 20 new moonshots (best first)

### 1. Berkeley Humanoid Lite
- **Link:** https://github.com/HybridRobotics/berkeley-humanoid-lite (GitHub), with assets at https://github.com/HybridRobotics/berkeley-humanoid-lite-assets and the site at https://lite.berkeley-humanoid.org/
- **What:** A full-size open humanoid that you can 3D-print, including its 22 cycloidal gearboxes, on a desktop printer.
- **Why it's impressive:** It is a walking humanoid with hardware, firmware, and RL training and deployment all open. The creators state its cost as "sub-$5,000" (README). The site says "total hardware cost under $5,000 (based on U.S. market prices)".
- **Licences:** The code is MIT (file `LICENCE` in the main repo). The assets (URDF/MJCF/USD) are CC BY-SA 4.0 (file `LICENCE` in the assets repo). The README says "other assets", which includes CAD and print files, are CC BY-SA 4.0. Read 2026-10-30.
- **Footage:** https://youtu.be/dIdJGkMDFl4 (README "Video" link) and the playlist https://www.youtube.com/watch?v=5qgEJpEf3pQ&list=PLkKPImegJQxMdfrARhSdNrf62fLh3uQC- (site). The site's captions include bipedal locomotion, a Rubik's Cube, writing, and blocks.
- **Rebuildable today:** Yes. CAD and 3D-print files are on the GitBook releases page (https://berkeley-humanoid-lite.gitbook.io/docs/releases), and the docs cover hardware setup. Cost as quoted above.
- **Doubts:** The CAD lives on GitBook/Onshape, not in the repo, so a person should confirm that the CC BY-SA statement covers the CAD downloads. The press calls walking "work in progress". Last push 2026-03-10. Only the BHL **Arm** (`berkeley-humanoids/berkeley-humanoid-lite-arm`) is in Robotheca, not the full humanoid.

### 2. OpenExo (Northern Arizona University)
- **Link:** https://github.com/naubiomech/OpenExo (GitHub), site https://theopenexo.nau.edu/
- **What:** An open, modular, untethered powered exoskeleton framework for the hip, knee, ankle and elbow, with single or multiple joints.
- **Why it's impressive:** It is a complete build-your-own powered exoskeleton (mechanics, electronics, firmware, apps and control) published in *Science Robotics* in 2025. The site says each actuated joint costs "$1-2k" in materials, "depending on the motor selection and transmission type".
- **Licences:** Hardware is CERN-OHL-P v2.0 and software is LGPL v3.0 (file `LICENSE.md`, read 2026-10-30).
- **Footage:** The "OpenExo Trailer" at https://www.youtube.com/watch?v=EJrUkC757W8, plus the official getting-started playlist https://www.youtube.com/playlist?list=PLxrxxMbEWCcp3vH4_ugtBaPfmUENY3SIX linked from the site. A person should confirm the trailer shows the exo worn while walking. I only saw its title.
- **Rebuildable today:** Yes. The site lists a wiki with mechanical and electrical BOMs and build guides, plus the repo.
- **Experimental, check your local rules** (it is worn on the body and is a medical-type device).
- **Doubts:** `LICENSE.md` says "LGPL v3.0" but links to the GPL-3.0 page, so the two wordings disagree. The site disclaimer says "not FDA-approved and is not intended for personal, medical, or commercial use. Use at your own risk." That is a use disclaimer, not a licence term, but it should be shown.

### 3. Open Source Leg (OSL), University of Michigan
- **Link:** https://github.com/neurobionics/opensourceleg (SDK), site https://opensourceleg.org/ with CAD on Onshape (linked from https://opensourceleg.org/hardware)
- **What:** A robotic knee and ankle prosthesis that research labs build and share.
- **Why it's impressive:** It is a powered bionic leg that people with amputations have walked on over level ground, ramps and stairs (Nature Biomedical Engineering, 2020). The site says it is "trusted by 25+ research institutions worldwide". The cost on the hardware page is "approximately $10,500 to $23,000, depending on degrees of freedom and sensing options".
- **Licences:** The SDK is LGPL-2.1 (file `LICENSE`, read 2026-10-30). Hardware is CERN-OHL-P v2.0 according to https://opensourceleg.org/about/. There is no hardware licence file in the SDK repo.
- **Footage:** The animated banner in the creator's README (`assets/images/banner.gif`), the creator's YouTube channel https://www.youtube.com/@opensourceleg, and the partner video "Humotech & U-Michigan: The Open-Source Leg" at https://www.youtube.com/watch?v=-1PiJizAOhM. The paper's supplementary video (https://pmc.ncbi.nlm.nih.gov/articles/PMC7581510) shows patients walking.
- **Rebuildable today:** Yes. Onshape CAD, downloads, a cost breakdown, and machined-part ordering are covered.
- **Experimental, check your local rules** (it is worn by a person and is a medical device).
- **Doubts:** The software licence version is unclear. The repo file says LGPL-2.1, the about page says LGPL v2.1, and a search snippet said a /license page listed LGPL v3, but that page now returns 404. I did not see a hardware licence file, only the website statement.

### 4. ASAP: agile humanoid whole-body skills (CMU LeCAR Lab and NVIDIA)
- **Link:** https://github.com/LeCAR-Lab/ASAP (GitHub), site https://agile.human2humanoid.com/
- **What:** A sim-to-real method that teaches a real Unitree G1 humanoid athlete-style moves.
- **Why it's impressive:** A real G1 does a 1.3 m side jump, 0.85 m and 1.5 m forward jumps, kicks, and dance. It also does clips labelled with Cristiano Ronaldo, Kobe Bryant and LeBron James moves. A learned "delta action" model closes the sim-to-real gap.
- **Licence:** MIT (file `LICENSE`, read 2026-10-30).
- **Footage:** https://www.youtube.com/watch?v=tu7LSNYWDTs (README and site).
- **Rebuildable today:** Software only. It needs a Unitree G1, which is a commercial robot.
- **Doubts:** Built on HumanoidVerse with IsaacGym, IsaacSim or Genesis. Last push 2026-01-06.

### 5. Stanford Doggo
- **Link:** https://github.com/Nate711/StanfordDoggoProject (GitHub)
- **What:** An open quadruped of about 5 kg that jumps, flips and trots.
- **Why it's impressive:** The README says it "currently holds the record (among all robots) for the highest vertical jumping agility and can jump twice as high as any existing quadruped robot!" It is built from 3D-printed and waterjet parts with ODrive controllers.
- **Licence:** MIT (file `LICENSE`, read 2026-10-30).
- **Footage:** https://www.youtube.com/watch?v=6PL3aur4g4c, https://www.youtube.com/watch?v=aZylPK7SbV0 and https://www.youtube.com/watch?v=cJxotk4lR90 (README).
- **Rebuildable today:** Partly to yes. A Fusion 360 CAD model is linked from the Hardware folder, and the BOM is a "work-in-progress" Google Sheet. No cost is stated for Doggo. The "Roughly $1000 BOM" in the README is for the newer Pupper v3, not Doggo.
- **Doubts:** The README has an "End-of-life notice" because the team moved to Pupper v3. Last push 2024-07-08.

### 6. TUM Autonomous Motorsport racing stack (Roborace and Indy Autonomous Challenge)
- **Link:** https://github.com/TUMFTM/GraphBasedLocalTrajectoryPlanner and https://github.com/TUMFTM/global_racetrajectory_optimization (GitHub)
- **What:** The open planning code from TU Munich's driverless race-car team.
- **Why it's impressive:** The README says the planner "was used on a real race vehicle during the Roborace Season Alpha and achieved speeds above 200kph". TUM's sister control repo reports 270 km/h at the Indy Autonomous Challenge, which TUM won at Indianapolis.
- **Licences:** Both repos are LGPL-3.0 (file `LICENSE` in each, read 2026-10-30).
- **Footage:** Roborace at Monteblanco https://www.youtube.com/watch?v=-vqQBuTQhQw (planner README). Indy Autonomous Challenge https://www.youtube.com/watch?v=uVF_JVhOrU4 and https://www.youtube.com/watch?v=df9f4Qfa0uU (from the README of TUMFTM/mod_vehicle_dynamics_control).
- **Rebuildable today:** No. It is software that needs a full-size race car.
- **Experimental, check your local rules** (full-size vehicle; closed tracks only).
- **Doubts:** The controller repo `TUMFTM/mod_vehicle_dynamics_control` has **no licence file**, although its README says "See the license", so only the planner and race-line repos qualify. Last pushes were 2023. The README warns the code "has not been subject to a certified safety validation".

### 7. Learning High-Speed Flight in the Wild (UZH Robotics and Perception Group)
- **Link:** https://github.com/uzh-rpg/agile_autonomy (GitHub)
- **What:** A learned onboard planner that flies a quadrotor fast through cluttered real places using only onboard sensing.
- **Why it's impressive:** The *Science Robotics* (2021) abstract says it flies "at high speeds" with zero-shot sim-to-real "in dense forests, snow-covered terrain, derailed trains, and collapsed buildings".
- **Licence:** GPL-3.0 (file `LICENSE`, read 2026-10-30).
- **Footage:** https://youtu.be/m89bNn6RFoQ (narrated video, README).
- **Rebuildable today:** Software only. The drone build is not documented in the repo.
- **Doubts:** Last push 2023-01-23 on a ROS1-era stack. I could not find a top speed in the abstract. The drone's weight was not stated in what I read, so I could not tell whether rule 4 applies.

### 8. Robot Parkour Learning
- **Link:** https://github.com/ZiwenZhuang/parkour (GitHub), site https://robot-parkour.github.io
- **What:** A vision-based RL parkour policy for low-cost quadrupeds (Unitree A1 and Go1), with the code that runs onboard.
- **Why it's impressive:** Small robots climb high obstacles, leap gaps, crawl under bars and squeeze through slits using one depth camera. The project page notes the robot only fails at 0.8 m, "three times the robot height".
- **Licence:** MIT (file `LICENSE`, read 2026-10-30).
- **Footage:** https://youtu.be/M7lDCSF0KP0 (project page).
- **Rebuildable today:** Software only. It needs a Unitree A1 or Go1.
- **Doubts:** CoRL 2023. Last push 2025-10-26.

### 9. Extreme Parkour (CMU)
- **Link:** https://github.com/chengxuxin/extreme-parkour (GitHub), site https://extreme-parkour.github.io
- **What:** RL parkour on "a small low-cost robot with imprecise actuation and a single front-facing depth camera".
- **Why it's impressive:** The project page says the robot does "a high jump on obstacles 2x its height" and a "long jump across gaps 2x its length". The README says you can train it "in less than 20 hours".
- **Licence:** **Non-commercial.** CC BY-NC 4.0 (file `LICENSE`, read 2026-10-30).
- **Footage:** https://youtu.be/cuboZYHGiMc (project page).
- **Rebuildable today:** Software only. It needs a Unitree A1-class robot.
- **Doubts:** The code is under a CC (non-software) licence. Last push 2023-11-28.

### 10. VideoMimic (UC Berkeley)
- **Link:** https://github.com/hongsukchoi/VideoMimic (GitHub), site https://www.videomimic.net/
- **What:** A pipeline that turns ordinary monocular human videos into whole-body humanoid skills.
- **Why it's impressive:** A real G1 climbs up and down stairs, sits on and stands up from chairs and benches, and crosses slopes, all learned from "casually capture[d]" videos. It won the CoRL 2025 Best Student Paper award.
- **Licence:** MIT (file `LICENSE`, read 2026-10-30).
- **Footage:** https://www.videomimic.net/ (embedded real-robot videos; no YouTube link on the page).
- **Rebuildable today:** Software only. It needs a Unitree G1.
- **Doubts:** Last push 2025-11-25.

### 11. XLeRobot
- **Link:** https://github.com/Vector-Wangel/XLeRobot (GitHub), docs https://xlerobot.readthedocs.io
- **What:** A dual-arm mobile home robot built on SO-101 arms and the LeKiwi base, with VR teleop and LeRobot integration.
- **Why it's impressive:** It is a practical two-armed household robot. The README says it "Starts from $660 cost and <4hrs total assembly time" ("Cost excludes 3D printing, tools, shipping, and taxes"). It has about 5.6k GitHub stars.
- **Licence:** Apache-2.0 (file `LICENSE`, read 2026-10-30). The `XLeVR/` subfolder has its own `LICENSE`.
- **Footage:** https://www.youtube.com/watch?v=upB1CEFeOlk and https://www.bilibili.com/video/BV1AGWFzUEJf/ (README).
- **Rebuildable today:** Yes. Hardware files are in the repo and the docs have assembly guides. Cost as quoted above.
- **Doubts:** One Apache-2.0 file covers hardware too, which is unusual but allowed. It builds on SO-101 and LeKiwi, which are already in Robotheca.

### 12. Aero Hand Open (TetherIA, now Chestnut Robotics)
- **Link:** https://github.com/Chestnut-Robotics/aero-hand-open (GitHub)
- **What:** A 3D-printed, tendon-driven, simulation-ready dexterous robot hand.
- **Why it's impressive:** The README says "Affordable — complete kit for $314 USD". Creator clips claim it lifts a 5-gallon water jug and holds a 10 N fingertip load.
- **Licences:** Software (firmware and SDK) is Apache-2.0. **Hardware files and docs are non-commercial**, under CC BY-NC-SA 4.0 (file `LICENSE.md`, "Last updated 2026-09-11", read 2026-10-30).
- **Footage:** "Introducing Aero Hand Open" https://www.youtube.com/watch?v=w1GwRfy01Ag, the jug lift https://www.youtube.com/shorts/YquX4tnEGGk, and the fingertip load https://www.youtube.com/shorts/5dC3mGMH704 (creator channel @TetherIA_ai).
- **Rebuildable today:** Yes. CAD, BOM, PCB and Gerbers are in `hardware/`. Cost as quoted above.
- **Doubts:** The company renamed itself in 2026. It sells kits, and printing parts to sell needs a paid "Commercial Manufacturing License". tetheria.ai blocks AI crawlers, so I used GitHub only.

### 13. AgOpenGPS
- **Link:** https://github.com/AgOpenGPS-Official/AgOpenGPS (GitHub). Boards are at https://github.com/AgOpenGPS-Official/Boards
- **What:** A farmer-made open RTK-GPS guidance and autosteer system that steers real tractors, combines and sprayers.
- **Why it's impressive:** It is a self-driving kit that people actually run on full-size farm machines worldwide. It started as one Canadian farmer's DIY project and is now translated into many languages.
- **Licences:** Software is Apache-2.0 (file `LICENSE`, "Copyright [2014] [Brian Tischler]", read 2026-10-30). The **Boards repo has no licence file** at its root.
- **Footage:** The official training playlist https://www.youtube.com/playlist?list=PL1N2N2XFHWW1fIDhb7koOa7hxH0LGppYc and channel https://www.youtube.com/@AgOpenGPS (linked from docs.agopengps.com). Community field clips include https://www.youtube.com/watch?v=xJ4xwzn9Ads and https://www.youtube.com/watch?v=loWPwwjr2y0. Those two are by users, not the creator.
- **Rebuildable today:** Partly. PCB designs and firmware are in the Boards repo, but the parts list is in the docs and the creator states no cost.
- **Experimental, check your local rules** (it steers a vehicle with a person on board).
- **Doubts:** The README says "Maintenance Mode … final development stage (April 2026)", and new work moved to AgOpenWeb and Avalonia. The Boards repo is unlicensed. A press article said the docs once called it simulation-only. I did not see that wording in the current README.

### 14. ODRI Solo-12 (and Solo-8 and the Bolt biped), Open Dynamic Robot Initiative
- **Link:** https://github.com/open-dynamic-robot-initiative/open_robot_actuator_hardware (GitHub)
- **What:** An open torque-controlled quadruped (Solo-12, 2.5 kg) plus actuators, a biped and finger robots from MPI-IS, NYU and LAAS.
- **Why it's impressive:** It is a research-grade, jumping, torque-controlled legged robot with full step-by-step build docs. Creator clips show a 65 cm vertical jump from a 24 cm standing height and box jumps.
- **Licence:** BSD-3-Clause (file `LICENSE`, "Copyright (c) 2019, New York University and Max Planck Gesellschaft", read 2026-10-30).
- **Footage:** Vertical jump https://www.youtube.com/watch?v=Kd8lOkEBcnc, box jump https://www.youtube.com/watch?v=MkXU-5Oupg4, and Solo-12 walking https://www.youtube.com/watch?v=1sePHzq7RmM. ODRI channel: https://www.youtube.com/channel/UCx32JW2oIrax47Gjq8zNI-w (README).
- **Rebuildable today:** Yes. Mechanics, electronics, machined and printed parts, wiring and calibration guides are all in the repo. No cost is stated in the README.
- **Doubts:** Last commit 2022-09-06. The ODRI master board software is already in Robotheca, but the robot hardware is not.

### 15. LoCO AUV (University of Minnesota)
- **Link:** https://github.com/LoCO-AUV/loco_config (GitHub wiki and config), site https://loco-auv.github.io/
- **What:** A low-cost, open autonomous underwater vehicle that follows divers using vision.
- **Why it's impressive:** It is a real ocean-capable AUV for "approximately $4000 USD worth of off-the-shelf and custom parts" (site), against commercial AUVs that cost far more. Its paper appeared at IROS 2020.
- **Licences:** Software is GPL-3.0 (file `LICENSE_GPLV3`) and design is CC BY-SA 4.0 (file `LICENSE_SHAREALIKE`), both read 2026-10-30. The README confirms the split.
- **Footage:** "LoCO AUV Introduction Video" https://www.youtube.com/watch?v=H-QTr7PriZs (from the site's Videos page).
- **Rebuildable today:** Partly. There is a wiki with build docs and a `models/` folder. I did not confirm that complete CAD is included.
- **Doubts:** Most repos date from 2021 to 2023, with last activity 2025-07-01. The lab page irvlab.cs.umn.edu returned 403 for robots.txt, so I did not read it.

### 16. ExoMy (ESA's 3D-printed Mars rover)
- **Link:** https://github.com/0xD0M1M0/ExoMy (successor) and https://github.com/esa-prl/ExoMy (original, archived; GitHub)
- **What:** A small, six-wheeled, 3D-printed copy of the ExoMars Rosalind Franklin rover for education.
- **Why it's impressive:** It is an ESA-designed Mars rover you can print at home. The site states the price as "250-500€". ESA uses it in workshops.
- **Licence:** GPL-3.0 (file `LICENSE` in both repos, read 2026-10-30). It covers the repo, including the mechanical and electrical design folders.
- **Footage:** ESA video "3D print your own Mars rover with ExoMy": https://www.esa.int/ESA_Multimedia/Videos/2020/11/3D_print_your_own_Mars_rover_with_ExoMy (link only; I did not read esa.int).
- **Rebuildable today:** Yes. Mechanical and electrical design and the wiki assembly instructions are in the repo. Cost as quoted above.
- **Doubts:** The original repo is archived and points to the successor, whose last push was 2024-03-13. Hardware under GPL is unusual but valid. JPL OSR and Sawppy, two similar rovers, are already in Robotheca.

### 17. HoST: Humanoid Standing-up Control
- **Link:** https://github.com/InternRobotics/HoST (GitHub)
- **What:** An RL controller that makes a real humanoid get up from almost any fallen or seated posture.
- **Why it's impressive:** A real G1 stands up from lying prone or on its side, from a sofa, a chair, a slope, grass and stone roads. Robustness tests include pushes and a 6 kg payload. It was an RSS 2025 Best Systems Paper finalist.
- **Licence:** MIT (file `LICENSE`, read 2026-10-30).
- **Footage:** https://www.youtube.com/watch?v=Yruh-3CFwE4 and https://www.bilibili.com/video/BV1o2KPeUEob/ (README and project page).
- **Rebuildable today:** Software only. It needs a Unitree G1 or H1.
- **Doubts:** Last push 2025-06-17. Its page does not say which robustness tests ran on hardware and which ran in simulation.

### 18. AutoRally (Georgia Tech)
- **Link:** https://github.com/AutoRally/autorally (software) and https://github.com/AutoRally/autorally_platform_instructions (build; GitHub)
- **What:** A 1:5-scale autonomous rally car built for aggressive off-road driving research.
- **Why it's impressive:** It slides and races on a dirt track under model-predictive (MPPI) control. A complete chassis and compute-box build guide and a parts list are public.
- **Licences:** **No licence file at the repo root.** The sub-packages `autorally_description/LICENSE.md` and `autorally_gazebo/LICENSE.md` are Apache-2.0, and source headers say Apache-2.0 (read 2026-10-30). The build-instructions repo has **no licence file**.
- **Footage:** https://www.youtube.com/watch?v=FbcGs-XoiUw and https://www.youtube.com/watch?v=1AR2-OHCxsQ ("GT AutoRally" videos). Creator channel: https://www.youtube.com/channel/UCSt0P1uqi4zU5RX2DZC_Qvg (README).
- **Rebuildable today:** Yes on paper (PDF instructions, parts spreadsheet, models), though parts may be dated. The creator's parts list gives prices, but I did not open the spreadsheet, so I quote no total.
- **Doubts:** Maintenance has stopped: software last pushed 2023 (ROS Melodic) and instructions 2019. `package.xml` says "BSD" while the files say Apache-2.0. The instructions repo is unlicensed. Flag before listing.

### 19. Flightmare (UZH Robotics and Perception Group)
- **Link:** https://github.com/uzh-rpg/flightmare (GitHub)
- **What:** A quadrotor simulator with a fast physics engine and photorealistic Unity rendering, built for drone RL and agile flight.
- **Why it's impressive:** It runs many drones in parallel for learning, with configurable sensors. It came from the lab behind the agile-flight work in entry 7.
- **Licence:** MIT (file `LICENSE`, read 2026-10-30).
- **Footage:** https://youtu.be/8JyrjPLt8wo and https://youtu.be/m9Mx1BCNGFU (README).
- **Rebuildable today:** Not applicable (software).
- **Doubts:** The renderer runs on Unity, a proprietary engine, which is a separate download. Last push 2024-06-14.

### 20. Walk These Ways (MIT Improbable AI Lab)
- **Link:** https://github.com/Improbable-AI/walk-these-ways (GitHub)
- **What:** One RL policy that gives a Unitree Go1 many gaits you can steer live.
- **Why it's impressive:** From a single network it does "crouching, hopping, high-speed running, stair traversal, bracing against shoves, rhythmic dance, and more" (project page).
- **Licence:** MIT (file `LICENSE`, read 2026-10-30). The `LICENSES/` folder holds the inherited legged_gym and rsl_rl licences.
- **Footage:** The project page https://gmargo11.github.io/walk-these-ways/ has a Google Drive video, https://drive.google.com/uc?export=download&id=1wD68yt3XImCQdMwLyUS8umXYuuuHPGrq.
- **Rebuildable today:** Software only. It needs a Unitree Go1.
- **Doubts:** Last push 2024-06-16. The footage is hosted on Google Drive, not a video site.

---

## Already in Robotheca, would fit the collection (home-page ideas)
- **F Prime** (nasa/fprime): the flight software framework that flew the Ingenuity helicopter on Mars.
- **JPL Open Source Rover** (nasa-jpl/open-source-rover) and **Sawppy** (Roger-random/Sawppy_Rover): rebuildable Mars rovers.
- **Project Quiver** (Arrow-air/project-quiver): Arrow Air's open cargo multicopter. Arrow originally pitched an open eVTOL.
- **SUPER MAV** (hku-mars/SUPER-Hardware): fast MAV through clutter. Note that the software repo hku-mars/SUPER has no licence file.
- **Fast-Drone-250** and **EGO-Planner swarm** (ZJU-FAST-Lab): drone swarms flying through forests.
- **BeyondMimic**: its tracking code repo `HybridRobotics/whole_body_tracking` is archived and says it "lives on in mjlab", which is already listed. Its footage of a G1 doing highly dynamic motions is at https://youtu.be/RS_MtKVIAzY.
- **openDog V3**, **Barkour**, **Upkie**, **Open Duck Mini v2**, **ToddlerBot**, **HOPEJr**, **Asimov 1**, **AgiBot X1**, **Qmini**: legged and humanoid hardware.
- **openpilot**, **Autoware**, **Apollo**, **F1TENTH**, **Donkeycar**: self-driving.
- **Genesis**, **Newton**, **MuJoCo Playground**, **Isaac Lab**, **mjlab**, **GR00T Whole-Body Control**, **TWIST**: simulators and humanoid control.
- **AmazingHand**, **ORCA Hand**, **OpenArm**, **SO-101**, **LeKiwi**: hands, arms and the base of XLeRobot.

## A person must check by eye
- **InMoov** (life-size 3D-printed humanoid, inmoov.fr): robots.txt blocks ClaudeBot and GPTBot, so I read nothing there. Its files are mainly on Thingiverse, which I am also not allowed to read. A person should check the licence (often reported as CC BY-NC, unverified) and footage.
- **tetheria.ai** (Aero Hand docs and shop) blocks AI crawlers. I used only the GitHub repo.
- **irvlab.cs.umn.edu** (LoCO AUV lab): robots.txt returned HTTP 403, so I did not read it.
- **OpenExo trailer** (EJrUkC757W8) and the **OSL** channel and Humotech video: confirm they show a person walking with the device. I only saw titles and descriptions.
- **AgOpenGPS**: pick one creator-made video of a real tractor auto-steering. The field clips I found are by community users.
- **kscale.dev** did not respond, which fits reports that K-Scale Labs shut down.

## Needs a site's permission
- **InMoov**: Thingiverse and inmoov.fr (see above).
- **Exo ALICE** (low-cost lower-limb exoskeleton, Hackaday.io): known only from search results. Logs mention a gait video, and no repo was confirmed.
- **AUV-E1** (open AUV built on NASA F', Hackaday.io): search results say it is still at the roadmap stage, so it is probably vaporware for now.

## Rejected (or held back) and why
- **Person-carrying eVTOL or multicopter:** none found with a real licence file and footage. Arrow Air moved from an open eVTOL to the cargo Quiver, which is already listed. A high-school "passenger-capable eVTOL" guide and Uniqopter had no licence or footage that I could find.
- **Heavy-lift drones:** libdrone (CERN-OHL-S, 6 stars, no payload figure or footage verified) is too small and unverified. MiniHawk-VTOL withheld its source CAD at times.
- **Agilicious** (uzh-rpg): no licence file, and the code is given on request.
- **HumanPlus** (MarkFzp/humanplus): no licence file at the root.
- **Humanoid-Gym** (roboterax/humanoid-gym, 2.1k stars, real XBot walking): no root licence file, only an inherited legged_gym BSD-3 file in `humanoid/envs/base/`. It is very notable; list it only after the creators add a licence.
- **ABS / Agile But Safe** (LeCAR-Lab/ABS): no licence file.
- **SUPER planner software** (hku-mars/SUPER): no licence file. The hardware is already listed.
- **TUM `mod_vehicle_dynamics_control`**: no licence file (see entry 6).
- **K-Bot** (kscalelabs/kbot): the README says software is GPL v3 but the `LICENSE` file is MIT (hardware `LICENSE-HW` is CERN-OHL-S). The company shut down in November 2025 according to press, and I verified no footage link.
- **iRonCub** (jet-powered flying humanoid, IIT): `gbionics/ironcub-mk1-software` is BSD-3, but it covers Mk1 simulation and controllers. The famous 2025 lift-off is iRonCub3, and the robot is not rebuildable. It is a near-miss, worth a "watch this" mention only.
- **KungfuBot / PBHC** (TeleHuman/PBHC): non-commercial (CC BY-NC 4.0). The real G1 demos include punches, kicks and a "fighting combo". It is not a weapon, but I held it back for an owner decision.
- **OmniH2O / Human2Humanoid** (LeCAR-Lab/human2humanoid): CC BY-NC 4.0. ASAP from the same lab is MIT and covers the same story.
- **LEAP Hand** (leap-hand): the `LICENSE` file says CC BY-NC 4.0, but the README says code is MIT and CAD is CC BY-NC-SA. Hold it until that is clarified.
- **RUKA / RUKA-v2** (NYU hands): the code is MIT, but no licence is stated for the CAD on Onshape. The creators state a cost of "less than $1300" and have creator video https://www.youtube.com/watch?v=cxGoSdTX7QU (v2). It is a good candidate once the hardware licence is confirmed.
- **OSCC** (PolySync, drive-by-wire Kia Soul): hardware is CC BY-SA 4.0 and software MIT (sections of `LICENSE.md`). I found no creator footage, the code is stale since 2019, and the vendor sold a commercial DriveKit.
- **OpenROV**: hardware is CC BY-NC-SA 4.0 (hardware README) and software MIT. The project ended around 2019–2020. LoCO AUV was chosen instead.
- **NVIDIA PhysX 5** (NVIDIA-Omniverse/PhysX): BSD-3 (`LICENSE.md`) and a strong engine under Isaac Sim, but I verified no creator footage link. Its README also says subfolders have their own licences. It would be a good addition with a demo link.
- **Stanford Pupper v3**: the full build instructions are "coming" and I verified no licence file.
- **MyoSuite** (Apache-2.0): a musculoskeletal simulator, but no robot footage. Kept as a reserve.
- **comma body**: GPL-3 firmware with STL files, but it is not a moonshot and I did not check footage.

## What I could not verify
- I watched no videos. All footage descriptions come from creator pages, READMEs, or search-result titles.
- For CAD hosted outside GitHub (Berkeley Humanoid Lite on GitBook, OSL and RUKA on Onshape, the OpenExo wiki), I did not open the files. Rebuildability is based on what the creators say.
- Licence of website-only hardware (OSL): I read only the website statement, because there is no hardware licence file in a repo.
