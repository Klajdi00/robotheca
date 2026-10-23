# Batch 9: held for the owner (2026-10-23)

Candidates that failed one of the four up-front checks (README vs license
file, unfinished, program files in the repository, whole robots only) or
may not be the uploader's own design. Found by a helper through the
GitHub API; nothing here is in docs/batches/batch-09.json.


Each repository below has real build files and a license file but failed one of the four up-front checks (or is a design that may not be the uploader's own, a remix or copy, or a design from before the 12-month cutoff). Checked on 2026-10-23 through the GitHub API (metadata, full tree, README, license file text); only repositories with a commit on or after 2025-10-23 were searched. Quotes are short extracts. No README contained instructions aimed at this helper; a few repositories ship agent files for their own contributors (AGENTS.md, CLAUDE.md, a ChatGPT hand-off), which were not read or followed.

## Check 1: README vs license file (different, several, or custom license)

- **6-DOF Open-Source Robot Arm**, https://github.com/danieljhand/6_dof_robot_arm. License read: GPL-3.0 (LICENSE). README.md: "licensed under the Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)" and "LICENSE # CC BY-NC 4.0 License file".
- **STM32 Self-Balancing Control**, https://github.com/NhatTran-97/STM32-Balancing-Robot-Control. License read: Apache-2.0 (LICENSE). README.md: "License: MIT License".
- **Axiom Robotics**, https://github.com/urtaste909/Axiom-Robotics. License read: Apache-2.0 (LICENSE). README.md: "MIT License - See LICENSE for details." Also "inspired by the iconic BDX droid from Disney".
- **AI_TARS**, https://github.com/fcolapicchioni/AI_TARS. License read: MIT (LICENSE). README.md: "Hardware, CAD and documentation (hardware/, docs/) | CC BY-NC-SA 4.0" with no such file. Also a TARS (Interstellar) look-alike.
- **SCUT 2023 multifunction robot**, https://github.com/MengyangGao/SCUT-2023-Engineering-Innovation-Training. License read: GPL-3.0 (LICENSE). README.md: "mechanics,electrics and propaganda 按照 CC 4.0 BY-NC 协议发放" (no CC file).
- **Braccio robotico con telecamera**, https://github.com/snckwf/braccio-robotico-telecamera-raspberry-pi. License read: MIT (LICENSE). README.md: "Modelli 3D, schemi, guide e immagini: CC BY-SA 4.0" (no CC file). The README tells human readers to ask Claude for setup steps; not aimed at this helper.
- **4-Axis Robotic Arm (ESP32)**, https://github.com/neilmanfredit/roboticarm. License read: CC BY-NC-SA 4.0 (LICENSE). README.md: "Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 ... derivative works are not permitted".
- **Clawd Mochi**, https://github.com/yousifamanuel/clawd-mochi (780 stars). License read: MIT (LICENSE). README.md: "3D models and media assets are licensed under CC BY-NC-SA 4.0" (no file). Fan project around Anthropic's "Clawd" mascot; a display gadget rather than a moving robot.
- **F11 Robot (Yangu robot dog)**, https://github.com/YanGu-Beijing/YanGu-F11-Robot. License read: BSD-3-Clause (LICENSE). README.md: "URDF 功能包声明为 BSD ... 机械图纸与 PCB 文件的使用条款请以项目发布方的开源协议为准" (the drawings and PCB follow the publisher's own terms).
- **Biomimetic Shark Robot**, https://github.com/hcousin/biomimetic-shark-robot. License read: MIT (LICENSE). README.md also carries "Lizenz: CC-BY-SA 4.0" and "Lizenz: CC BY 4.0" blocks and says to load the shark body OBJ "von Free3D / GrabCAD" (third-party mesh).
- **Modular Six-Servo Bipedal Robot**, https://github.com/mengmengwang86/modular-six-servo-bipedal-robot. License read: a modified MIT text (GitHub: NOASSERTION) that covers only "this repository's original project documentation and independently written example code"; the CAD is not named.
- **SirGrab robotic arm**, https://github.com/Will946/SirGrab. License read: MIT (LICENSE). README.md: the PCA9685 board is "built around Adafruit's Arduino-based PWM servo driver design" and the KiCad schematic names Adafruit; no statement on that design's terms. Check before import.
- **SentryBOT**, https://github.com/WhoIsMrSentry/SentryBOT (11 stars). License read: custom "SentryBOT NC-Atif Lisansi 1.0" ("Ticari Kullanim Yasak", no commercial use).
- **MORI companion robot**, https://github.com/Acoder-a/MORI-companion-robot. License read: custom "MORI 非商业使用许可 / MORI Non-Commercial License". README.md: a "非硬件 MVP" (non-hardware MVP); body STL from VerdureLab.
- **SerialStride Legbot**, https://github.com/39394480ke-sys/serialstride-legbot. License read: custom "SerialStride Legbot - Licensing Notice". README.md: "原创代码使用 MIT License", "文档、日志和媒体资料默认保留版权" (docs and media all rights reserved); a development journal.
- **TerraRockio**, https://github.com/Mihawii/TerraRockio. License read: "TerraRockio — Proprietary License ... All rights reserved." README.md: "Firmware and vision software are in development".
- **Heavy-Core-MK1**, https://github.com/RoboticsUnion/Heavy-Core-MK1. License read: "PROPRIETARY SOFTWARE LICENSE AGREEMENT ... All rights reserved". README.md: "MK1 Beta | 4-6 DOF mechanical prototype | Q3 2026 (estimated)". Also check 3: software/Old_unused_code(Do not start it)/EXE_py_c/Startup.exe.
- **Atlas 6-DOF Robot Arm Control System**, https://github.com/JonathanK-N/mechatronic-robot-arm-control. License read: "PROPRIETARY SOFTWARE LICENSE AGREEMENT ... All Rights Reserved".
- **AutoFAB Robot Hardware**, https://github.com/AutoFAB-dev/Robot-Hardware. License read: custom multi-licence LICENSE ("This repository is multi-licensed") over CERN-OHL-P-2.0, CC BY 4.0 and Apache-2.0 copies of ElRobot and leslider. Also check 2: "The ElRobot-to-carriage adapter is still TODO".
- **Teleoperated Exploration Rover**, https://github.com/dasha-dotcom/teleoperated-exploration-rover. License read: MIT text with "Copyright (c) 2026 [Your Name]"; README.md: "The placeholder copyright holder must be replaced before the first commit."
- **Robot Soccer Kit**, https://github.com/robot-soccer-kit/robot-soccer-kit (49 stars). License read: a two-line CC BY-NC 2.0 notice ("To view a copy of this license, visit ..."), not the licence text. Also check 3: bluetooth/rtl8761b_fw.bin and rtl8761b_config.bin (vendor firmware, no source).
- **Guerreiros de Realengo mini-sumo**, https://github.com/MatheusCortes02/Guerreiros-de-Realengo-Robo-sumo. License read: MIT (LICENSE). README.md: "A licença MIT não cobre o chassi derivado do modelo STL de terceiros (Sarı Yazma Tasarım V2)".
- **ESP32 Robotic Arm (TCC)**, https://github.com/pedro-evan/esp32-robotic-arm. License read: MIT (LICENSE). README.md: the 3D models come from Thingiverse thing:6896222, "Original license: Creative Commons - Attribution - Share Alike".
- **Smart Agricultural Vehicle**, https://github.com/WuWingKit/smart-agricultural-vehicle. License read: LICENSE.md is a CC BY-NC-SA 4.0 notice, not the full text. Also check 2: "autonomous route execution is not yet complete".

## Check 2: unfinished (WIP, not built, files incomplete)

Not built yet or design only:
- **primo**, https://github.com/AlessioPagliai/primo. License read: CC0 (LICENSE.md). README.md: "Still in design, not built yet".
- **Twiglet**, https://github.com/Hewlbern/twiglet. License read: Apache-2.0. README.md: "Status: simulation only. Nothing has been printed or built yet". Also reuses Open Duck Mini v2 parts.
- **Iris robot head**, https://github.com/HeyPCB/iris. License read: CERN-OHL-S-2.0. README.md: "Status: not yet built."
- **MicroDuckling**, https://github.com/itchson/MicroDuckling. License read: Apache-2.0. README.md: "This is an early CAD prototype, not a proven walking kit."
- **Quadruped (salt4king)**, https://github.com/salt4king/quadruped. License read: MIT. README.md: "Verified in CAD, not yet assembled."
- **Meckie bodies**, https://github.com/Meckie-AI/meckie-bodies. License read: CERN-OHL-S-2.0 (LICENSE.md). README.md: "Status: designed, not yet built".
- **Piku desk robot**, https://github.com/Saitejas21/piku-desk-robot. License read: MIT. README.md: "physical printing and fit are still untested".
- **Sparky**, https://github.com/slahiri/sparky. License read: MIT + CC BY-SA (LICENSE.md). README.md: "the v0.2 parts have not been test-printed yet".
- **T.O.M.C.A.T.**, https://github.com/YounghyeonPark/tomcat. License read: Apache-2.0. README.md: "Modelling and design — no hardware built."
- **Zana**, https://github.com/vul-os/zana. License read: MIT. README.md: "Status: prototype-stage reference designs", "no bill of materials, and no assembly guide".
- **Roly**, https://github.com/szf2020/Roly. License read: mixed (LICENSE.md). README.md: "PCB 已布线出 Gerber(JLCPCB DFM 待校验) · 控制已仿真验证" (Gerbers out, DFM not checked, control verified in simulation).
- **TinyBot32**, https://github.com/ZhaoXingPeng/TinyBot32. License read: MIT. README.md: "PCB 布局、固件和外壳建模均未开始" (PCB layout, firmware and enclosure not started).
- **AeroVison Drone**, https://github.com/King-Lewy/AeroVison-Drone. License read: MIT. README.md: "I am still in the design, and buying parts phase of this project".
- **AXIS balancing robot**, https://github.com/MrQuaq/AXIS. License read: MIT. README.md: "What still needs to be done: 3D printing the frame, Ordering the PCB, Final assembly, PID tuning".
- **Drone AI on RV1103**, https://github.com/nguyencanhanh/luckfox-rv1103-drone. License read: MIT + CERN-OHL-P (hardware/LICENSE). README.md: "chưa bay thật" (not flown yet), "Motor chưa bao giờ được cấp lệnh".
- **Robotrola Core**, https://github.com/sudopimp/robotrola. License read: Apache-2.0 + CERN-OHL-S-2.0 (separate files). README.md: "Pitch only what is listed under Proven today", staged "bench → upper body → full body"; described as a "safety-first adult companion humanoid".
- **Astari Selah**, https://github.com/youniquestar/astari-selah. License read: Apache-2.0. "Production-grade" claims but no photo or video of a built arm in the repository.
- **brazo_kuka_mg995**, https://github.com/joseIronMaker/brazo_kuka_mg995_tiktok. License read: MIT. README.md explains "cómo pasar al brazo real"; no sign the arm was built.
- **Kern-4**, https://github.com/lucazsh/kern-4. License read: MIT (LICENCE). "fully designed" arm with renders only; no parts list or electronics.
- **Masaüstü Robot v1**, https://github.com/Marcoss53/masaustu-robot-v1. License read: MIT. README.md: "Görseller OpenSCAD render'ıdır" and "ilk baskıdan sonra ekran ve kamera oturuşunu kontrol et" (check fit after the first print).
- **Omni Wheel Robot (AMR)**, https://github.com/Tamilarasan07-2005/omni-wheel-robot-solidworks-ros. License read: MIT. "SolidWorks CAD design with URDF export for ROS simulation"; no build shown.
- **AndroidTester**, https://github.com/tkleisas/androidtester. License read: MIT. README.md status: proofs run "with no hardware"; "Next: M3 (device nest ...". Also a test gantry rather than a robot (check 4).
- **R Trident**, https://github.com/Arctic17/R_Trident. License read: MIT. README.md: "My objective is to design and build a Rotary Delta kinematic motion system"; images are MATLAB plots, no photo of a built robot.
- **ARIA**, https://github.com/bapngo002/ARIA. License read: MIT. Files named "..._ASSEMBLED_CONCEPT.step"; README is a hand-off for a ChatGPT account.
- **HouseGremlin**, https://github.com/ZachariusSousa/HouseGremlin. License read: Apache-2.0. README.md is a plan ("Robit should be built as two cooperating codebases"); no photos.
- **Ostrich hexacopter**, https://github.com/sbbxiii/The-Ostrich. License read: MIT. "parametric 3D CAD model and complete technical drafting package"; airframe only, no electronics or firmware (also check 4).
- **Seed-Planting Drone**, https://github.com/bangzishu-huang/SeedPlanting-Drone. License read: MIT. README.md: "A 3d printed assembly prototype ... The drone will have multiple movable features".
- **Inverse Kinematics Robot Arm**, https://github.com/arthurolson8/Inverse-kinematics-Robot-Arm. License read: MIT. "Planned Features"; SolidWorks files only.

Work in progress:
- **next-year-robotics mobile robot**, https://github.com/next-year-robotics/mobile-robot. License read: custom summary (LICENSE.md). README.md: "> Work in progress."
- **MambaQuad**, https://github.com/WilliTourt/MambaQuad. License read: GPL-3.0. README.md: "(Developing) 2026.11 to continue", "[ ] ...Physics & PID Tests".
- **DIY-Drone (ESP32-S3)**, https://github.com/starliliko/diy-drone-powered-by-esp32s3. License read: GPL-3.0. README.md: "项目状态：开发中（Work in Progress）"; based on ESP-Drone.
- **mini quadcopter in Rust**, https://github.com/leshow/embassy_quadcopter. License read: MIT. README.md: "currently still a work in progress".
- **Mad_Bot**, https://github.com/Incomprehensible/Mad_Bot. License read: MIT. README.md: "This is an ongoing project, and the repository is under construction!"
- **FabRice**, https://github.com/dev-campusfab/FabRice. License read: MIT. README badge "Distribution v0.3_alpha".
- **CyberGear wheel-legged robot**, https://github.com/huoyiwei4/cybergear-wheel-legged-robot. License read: MIT. README.md: "这是开发中的机器人项目，不代表整机已经完成实机稳定性验收".
- **Arsenal**, https://github.com/shadedvox/arsenal. License read: Apache-2.0. README.md: "Status: in progress" (three stages).
- **RIGEL**, https://github.com/TSP-hork/R.I.G.E.L_Robotic_Manipulator. License read: GPL-3.0 + CC BY-NC (cad/LICENSE_CAD.md, hardware/LICENSE_HARDWARE.md). README.md: "my goal is to build the first working prototype by next summer".
- **ROS Robot Project 2 hardware**, https://github.com/samyarsadat/ROS-Robot-Hardware. License read: GPL-3.0. README.md: "These deigns are at very early stages, they are not complete!"
- **ROS Robot Project**, https://github.com/samyarsadat/ROS-Robot. License read: GPL-3.0. README.md: "as soon as this revision is in a state where it can perform mapping and navigation (SLAM)".
- **Rumi quadruped**, https://github.com/vishcomestrue/rumi-open-source-quadruped. License read: GPL-3.0 (COPYING). README.md: "This project is currently under active development."
- **Zuko robot dog**, https://github.com/sam-black007/zuko-robo-dog. License read: MIT. README.md: "Status: Development — Frame v2.2 is being tested"; software based on spot_mini_mini.
- **Domino quadruped**, https://github.com/Blacksheep909/Domino-ESP32-Quadruped. License read: MIT. README.md: "It is a prototype and not yet a finished kit".
- **quadruped-rl-esp32**, https://github.com/shanshad/quadruped-rl-esp32. License read: MIT. README.md: "Running on the physical robot is still in progress."
- **Hexapod-CPG-RL-VLA**, https://github.com/m0NSYuke/Hexapod-CPG-RL-VLA. License read: MIT. README.md: "Quantitative stable standing | Protocol implemented; not yet passed".
- **MECHO**, https://github.com/kyovchev/educational-robot. License read: MIT. README.md: "It is still under active development."
- **Delta_Robot_Project**, https://github.com/LHCsuper/Delta_Robot_Project. License read: MIT. Description "构建中" (under construction); no README.
- **Robotech SCARA**, https://github.com/RoboTech-URJC/Robot-Scara. License read: Apache-2.0. README.md: "This repository will contain the development of Robotech Scara Robot".
- **scara_arm**, https://github.com/tzf230201/scara_arm. License read: MIT. README.md: "Even though it's still an ongoing project".
- **Autonomous Mini Car**, https://github.com/OfioNN/AutonomousMiniCar. License read: MIT. README.md: "The project is still in active development".
- **Otto garden robot**, https://github.com/avenqo/otto-robot. License read: MIT. README.md: "Lidar, webcam, RP2040 sensor suite: in progress", autonomy "planned".
- **Rubert spider**, https://github.com/jasonle007/Rubert-Spider-Robot. License read: MIT. README.md: "The full robot gait is a work in progress."
- **BÖRÜTAY**, https://github.com/bernamltmyildrm-prog/BORUTAY. License read: MIT. README.md: "Phase 2 — In Progress", "Embedded Controller (Planned)".
- **Echo quadruped**, https://github.com/ArryanR/Echo-Quadruped-Robot. License read: MIT. README.md: "I'll probably get around to working on v4 once I print v3".
- **RobotFactory Pico**, https://github.com/coelho26101009-source/RobotFactory. License read: CERN-OHL-S-2.0. README.md: "V2 paramétrica provisória, ainda não validada com medições e impressão física".
- **DustRunner**, https://github.com/BoujeeEnjinia1701/dustrunner. License read: CERN-OHL-S-2.0 + MIT (LICENSE-SOFTWARE). README badge "TRL 3 of 9" and a "prototype build plan".
- **CAD Arm**, https://github.com/Pranabsssssss/CAD-Arm. License read: MIT. README.md: "Experimental parts", future work "Adding photos of the physical prototype".
- **Educational Robot (Ouchker)**, https://github.com/MohamedAymanOuchker/educational-robot. License read: MIT. README.md: "printable STL exports are still pending".
- **Robotic Arm (ZaidRafi0)**, https://github.com/ZaidRafi0/Robotic-Arm. License read: MIT. README.md: "Work in progress. Full CAD model is complete; currently printing and assembling."
- **Desktop Robotic Arm + Gripper**, https://github.com/tirthsuba15/robot-arm. License read: MIT. README.md: "firmware/ ... in progress", "In progress: forearm link."
- **Roboterarm (LukasPoss)**, https://github.com/LukasPoss/Robotarm. License read: AGPL-3.0. README.md: "[ ] Weboberfläche vollständig mit der Robotersteuerung verbinden", "Steuerung mit Positionsregelung entwickeln".
- **mini-4dof-robotarm**, https://github.com/seanabranilla/mini-4dof-robotarm. License read: MIT. README.md: "this project is a PROTOTYPE", "this github repo is currently under construction". Also check 3: mobileApp/RobotArmController.apk.
- **Mote**, https://github.com/ClachDev/Mote. License read: Apache-2.0. README.md: "This project is still in its early stages".
- **babbage**, https://github.com/RishaanDevz/babbage. License read: Apache-2.0. README.md: "it's still a work in progress".
- **Willy tracked robot**, https://github.com/edo-main/robot_Willy. License read: MIT. README.md: "Status: 🚧 Work in progress".
- **Qonur robotic bear**, https://github.com/fammad/Qonur_Robotic_Bear. License read: Apache-2.0. README.md: "Not yet re-tested after this repo's code fixes ... [PENDING TEST]".
- **TALOS**, https://github.com/chanthul-kannangara/talos-esp32-self-balancing-robot. License read: MIT. README.md: "Status: commissioning and model identification are ongoing."
- **Cubli (samdearing)**, https://github.com/samdearing/cubli-reaction-wheel. License read: MIT. README.md: "Not the finished build; frame tensioning, wiring, and final balancing are still in progress."
- **DUM-E**, https://github.com/cosimoborrello/DUM-E. License read: MIT. README.md: "A detailed bill of materials (BOM) will be added."
- **Balance-car inspection robot**, https://github.com/pierrotto12138-code/balance-car-inspection-robot. License read: MIT. README.md: "上下壳未建模 ... 未做实物打印/试装" (shell not modelled or printed), "MQ-2 模块烧毁待补".
- **MeKathon mini-sumo**, https://github.com/paulmartinezcuenta/MeKathon. License read: MIT. README badge "Status-In_Development".
- **Projeto Robô Sumô**, https://github.com/thgsergio/Projeto_Robo_Sumo. License read: MIT. Description: "os arquivos de modelagem 3D que eu estarei construindo".
- **Bandejito 1.0**, https://github.com/rincode-dev/robo-garcom-iot. License read: MIT. README.md: autonomous waiter is "Fase 5", "Planejada uma 2ª placa (ESP32 DevKit)".
- **Vene 2.0**, https://github.com/Baasonen/Vene2.0. License read: GPL-2.0. README.md spec table: "Radio Range | ?? km", "Runtime | ?? min".
- **Ranger**, https://github.com/MomsFriendlyRobotCompany/ranger. License read: MIT (README also CC BY-SA for hardware). README.md: "New, haven't done anything yet".
- **AMR-BC**, https://github.com/diegogm-03/amr-bc-robot-movil-ros2. License read: MIT. README.md future work: "la implementación de navegación autónoma".
- **YMA Quadruped ROS2**, https://github.com/joschmaCYU/quadruped. License read: GPL-3.0. README.md: "TODO vu éclaté"; hero image file "Gemini_Generated_Image...".
- **Origin**, https://github.com/My-user04/Origin (7 stars). License read: GPL-3.0 (LICENSE) + CC BY-NC-SA 4.0 (LICENSE-HW); README agrees. README.md: "4. Vision Deployment (WIP...)"; hero image file "Gemini_Generated_Image...".
- **Micromouse Robot (rivindu02)**, https://github.com/rivindu02/Micromouse-Robot. License read: MIT. README.md: "The speed run and the path-proving return trip are tested in the simulator only, not yet on the robot." The base robot works; owner decides.
- **Micromouse (wuehr1999)**, https://github.com/wuehr1999/micromouse. License read: MIT. README.md: "Micromouse project (name unclear for now)", "(pattern should be added to the repository)".
- **edmond self-balancing robot**, https://github.com/marlongbs-git/balancing-bot-edmond. License read: MIT. README.md roadmap: "[ ] Battery power", "[ ] Custom Motor Driver and PCB to replace perfboard".
- **MineRoverX**, https://github.com/Kunz5/mine-rover-x. License read: MIT. README.md: "firmware/v3/ is fully tested on host but has not yet been flashed"; pins "proposed, not yet confirmed against the physical wiring". The rover was built in 2025 with the v2 firmware; owner decides.
- **autonomous-drone (MichaelThamm)**, https://github.com/MichaelThamm/autonomous-drone (26 stars). License read: MIT (LICENCE). The drone is built (photos), but the plan still lists "5. Implement computer-vision. 6. Create spatial-awareness and autonomous flight." with no status. Last commit 2025-11-17.
- **Five-Propeller Underwater Robot**, https://github.com/YiyingCai0517/Five-Propeller-Underwater-Robot. License read: MIT. README.md: "The current depth conversion appears to be approximately 10× too small, and active modes do not yet have a LoRa command-loss watchdog."
- **DolphinSH VTOL**, https://github.com/diaxxu/DolphinSH. License read: GPL-3.0. README.md: "the Firmware thats going to run is Inav", "Hover Endurance (est.)", "This project is experimental".
- **iblowy**, https://github.com/iROSLink/iblowy. License read: MIT. README.md: "this is the MVP — a proof of concept"; the autonomous mode needs the beta iroslink iPhone app (TestFlight).
- **R.O.B.E.R.T**, see the cutoff section.

Core files missing, or no build documentation:
- **Hexapod Robot (URJC)**, https://github.com/aquintan4/hexapod_arduino. License read: MIT. README.md: "Core embedded firmware is not publicly included."
- **Octobot**, https://github.com/Deivid-Negoita/octobot. License read: MIT. README.md: "The embedded firmware lives in a separate repository and is not included here."
- **LGDXRobot2 Design**, https://github.com/yukaitung/lgdxrobot2-design. License read: MIT. Chassis (FreeCAD) and controller board only; firmware and software live in other LGDXRobot2 repositories.
- **SubCat hardware**, https://github.com/JunWeiaa/subcat-hw. License read: CC BY-NC-SA 4.0; README agrees. "Mechanical and electrical design files" only; software elsewhere.
- **FrameDog hardware**, https://github.com/FuminoriSugawara/framedog-hardware. License read: CC BY 4.0. README.md: "This is an early hardware release of the printable parts and bill of materials"; no electronics or firmware.
- **uCompute Rover**, https://github.com/JPMichon/uCompute_Rover. License read: CC BY-NC-SA 4.0; README agrees. The controller and radio modules "proviennent de l'écosystème global RP2040 uCompute" (not in this repository).
- **ByByte Nano**, https://github.com/ByByte-diy/ByByteNano. License read: CERN-OHL-S-2.0 (LICENSE-CERN.txt + notice in LICENSE.md). No firmware in the repository (PCB, BOM and a few STL only).
- **TitanBot**, https://github.com/TrueNorthMech/TitanBot. License read: MIT. README.md lists "/Firmware: Arduino sketches" and "/Docs: ... assembly guides", but there is no Firmware folder and Docs holds only BOM.md; "Refer to the Build List in the YouTube descriptions".
- **6-Axis Arm with Wolfrom Gearboxes**, https://github.com/Bryand02/6-Axis-3D-Printed-Robot-Arm-with-Wolfrom-Gearboxes. License read: MIT. README.md: "Mechanical design (STL files to print) | Thingiverse: thing:7423616" (main print files are off-repository).
- **Proxymow Mower**, https://github.com/proxymow/proxymow-mower. License read: MIT. Guidance needs the sister repository proxymow-server; build docs are on proxymow.co.uk.
- **CHUZA**, https://github.com/naveen-rajpurohit/CHUZA. License read: MIT. Only the wheels are in CAD (Wheels/); no chassis or body files.
- **soupypoopy**, https://github.com/WinnyT/soupypoopy. License read: MIT. CAD only; the ESP32-C3 code described in the README is not in the repository.
- **PB3D-CAD**, https://github.com/ScepticalRabbit/PB3D-CAD. License read: GPL-3.0. README.md: "Coming soon."; code in another repository. Last commit 2025-10-25.
- **Nadir biped**, https://github.com/teddyprendergast-pixel/Nadir. License read: MIT. Only "hardware/left leg assembly.SLDASM"; simulation-focused.
- **8DOF WheelLeg RL**, https://github.com/wusi321/8DOF-WheelLeg-RL. License read: MIT. mechanical/CAD/Assembly holds only .gitkeep; RL stack.
- **RoboRaccoon**, https://github.com/mschnuth/RoboRaccoon. License read: MIT. README.md: "Build Animatronic figure (see hardware folder, there's not actually a quick way to do this)"; no assembly guide; the skin is a store-bought hand puppet.
- **Mini-sumo robot (Bartosz-Woj)**, https://github.com/Bartosz-Woj/Mini-sumo-robot. License read: MIT. The custom infrared sensor has no PCB files (only a STEP model); no BOM.
- **Atlas sumo robot**, https://github.com/leonardoward/Atlas-Sumo-Robot. License read: MIT. Drivetrain uses "salvaged BLDC motor + gearbox + reverse-engineered 3-phase driver board" (not rebuildable as documented); robot from 2016.
- **Digi-Home**, https://github.com/vikas-meu/digi-home-hw. License read: GPL-3.0. README.md still has the placeholder "(image={System Overview Diagram ...})"; no photo of the build.
- **Rover vacuum cleaner**, https://github.com/lucashudson-eng/rover-vacuum-cleaner. License read: GPL-3.0. README.md is a component list; no photos, assembly or status.
- **Ballbot truncated sphere**, https://github.com/lucasvcq/BB8-ballbot-truncated-sphere. License read: MIT. SolidWorks files only (no STL/STEP); docs are French course reports.
- **Project OBSERACT (ISRO rover)**, https://github.com/samim-robotix/IRoCU-2024-ISRO-Rover. License read: MIT. An unstructured competition archive ("ISRO Total File", thousands of images and SolidWorks backups); no BOM or assembly guide.
- **Mobile Robot development platform**, https://github.com/mohamed-keshk/Mobile-Robot-development-platform. License read: MIT. README.md shows "A SolidWorks render"; the "custom Low level controller PCB" is not in the repository.
- **Robotic-Arm-5DOF (ryangeng2)**, https://github.com/ryangeng2/Robotic-Arm-5DOF. License read: MIT. STEP parts and an Onshape link only; no code or parts list in the repository.
- **MegaMouse**, https://github.com/KenwoodFox/MegaMouse. License read: MIT. README.md has no build information (a render and clone instructions).
- **MagicAlonso line follower**, https://github.com/JRegi/MagicAlonso-LineFollower. License read: MIT. README.md is two lines; no BOM or build guide.
- **Self-Balancing Robot (How To STEM)**, https://github.com/The-Stem-Academy/Self-Balancing-Robot. License read: MIT. README.md: "This page is deprecated. Please check out the new ... documentation ... on our website".
- **WHSR**, https://github.com/Dirk-/WHSR. License read: GPL-2.0 (COPYING.txt). README.md: "## TODO"; firmware repository, robot PCB not included.
- **MONA-ESP hardware**, https://github.com/ICE9-Robotics/MONA_ESP_hardware. License read: GPL-3.0. README.md is two lines; software in another repository.
- **Marshall-V1**, https://github.com/WSURobotics/Marshall-V1. License read: MIT. CAD only, README one line; no electronics or firmware.
- **One-line READMEs**: https://github.com/Squeack/Rover (Licence.txt is a custom preamble + CC BY-NC-SA 4.0), https://github.com/mwuerms/balancer (GPL-3.0), https://github.com/neo-0007/micromouse_25 (MIT), https://github.com/RDiaz01/CrawlingZombie (MIT), https://github.com/Maxcellrex/FYP_BASE_Peter_RobotArm (MIT, no README), https://github.com/Akrobate/hexapod-robot (GPL-3.0, OpenSCAD only, no BOM or electronics).

## Check 3: program files committed

- **Mini wheel-legged robot (four-bar)**, https://github.com/Mr-A-urora/mini_wheel_legged_four. License read: Apache-2.0. finished/software/controller/flash_download_tool.zip contains flash_download_tool_3.9.9_R1.exe (Espressif's Windows flash tool); also CMSIS DSP .a libraries. Otherwise a finished, well-documented robot (videos, BOMs, SolidWorks/STEP/STL, STM32 firmware); could pass if the zip were removed.
- **Competition robots (EDNAROBOTICS)**, https://github.com/AgustinPrietoValdez/competition-robots. License read: MIT. Codigo/Laberinto/2026/NanoV1/Micromouse/tools/desktop/core/mouse_core.exe; also several robots in one repository.
- **Wheel-legged (dmBots)**, https://github.com/dmBots/wheel-legged. License read: MIT. 硬件/打印件版/仿真/simulation/slprj/raccel/wheel_leg/tbb.dll and CtrlBoard-H7_IMU.hex (Keil project present); README is two lines.
- **balance_robot (轮腿机器人-毕设版)**, https://github.com/zzzkite/balance_robot. License read: Apache-2.0. 20 .hex files (balance_robot_stm.hex and vendor example builds under references/).
- **EMEC Micromouse**, https://github.com/riku-ohyea/EMEC-micromouse. License read: MIT. flash_nuke.uf2, simulator Qt6Core.dll, Qt6Gui.dll, D3Dcompiler_47.dll and more; also "heavily based on the UQMARS starter Micromouse platform".
- **Pet Robot (Interactive Companion Robot)**, https://github.com/RohitRadhakrishnanRR/Interactive-Companion-Robot. License read: MIT. CH341 driver SETUP.EXE, DRVSETUP64.exe, CH341PT.DLL, CH34x_Install_V1.3.pkg; ships the OTTO instructions manual (Otto-based).
- **RL-CAT**, https://github.com/vrrrrs/RL-CAT. License read: Apache-2.0 + CERN-OHL-W-2.0 + CC BY 4.0 (separate files). firmware/tests/host/_crc_probe.exe; also "M2 · Scripted gait | Code complete, not yet run on hardware".
- **Wowing parenting robot**, https://github.com/195516184-a11y/esp32-mcp-parenting-robot. License read: MIT. Pre-built firmware BINs (xiaozhi.bin, bootloader.bin, generated_assets.bin, ...) with no firmware source in the tree.
- **Autonomous seed-planting robot**, https://github.com/HusseinAlwali/autonomous-seed-planting-robot. License read: MIT (GitHub: NOASSERTION). android-app/gradle/wrapper/gradle-wrapper.jar (the standard Gradle wrapper; all else is source). A built, documented graduation project; owner decides whether the wrapper jar is acceptable.
- **E6R-1**, https://github.com/EARodriguezM/E6R-1. License read: GPL-3.0. 2.Firmware/work/Firmware.elf, Firmware.bin, Calibration.elf/.bin and 71 .o object files from Simulink code generation (generated C is present).
- **BallBot (tennis-ball retrieval)**, https://github.com/atticusrussell/ballbot. License read: Apache-2.0. third_party/dofbot-pro/.../libdofbot_kinemarics.so and libkcftracker.so (vendor code); "v2 additions (in progress)".
- **Magnus & Hikaru chess robots**, https://github.com/Momad-Y/Magnus-Hikaru-Chess-Robots. License read: Apache-2.0. hikaru-v2/Dobot/DobotDll.dll, Qt5Core.dll, Qt5Network.dll, Qt5SerialPort.dll, msvcp120.dll, msvcr120.dll; the second robot is a commercial Dobot Magician.
- **RokiCar**, https://github.com/yinbaozong/RokiCar. License read: MIT. 02_software/android_apk/RokiCar-Controller-v1.22-debug.apk, libonnxruntime.so, libsherpa-onnx-jni.so.
- **Arduino Rubik Solver**, https://github.com/EmanGM/Arduino-RubikSolver. License read: Unlicense. 48 program files: android App/gradle/wrapper/gradle-wrapper.jar and OpenCV SDK build/.transforms/*.bin.
- **Airborne RoboCup Rescue Line 2025**, https://github.com/JamesBond6873/Airborne_Rescue_Line_2025. License read: MIT. Ai/libedgetpu/libedgetpu1-max_16.0tf2.15.0-1.bookworm_arm64.deb.
- (Also listed above: Robot Soccer Kit .bin firmware, Heavy-Core-MK1 Startup.exe, mini-4dof-robotarm .apk.)

## Check 4: not sure it is a whole robot

- **Sentinel hardware**, https://github.com/avearobotics/sentinel-hardware. License read: CERN-OHL-P-2.0. "robot accessories"; some CAD "withheld pending license"; "files on main may be drafts".
- **Dash Stem Head**, https://github.com/FECstudios/dash-dot. License read: Apache-2.0. "a compact STEM toy shaped like a robot head" (NeoPixel ring, sensor, speaker, buttons; no actuators).
- **miniVirgil**, https://github.com/agarnung/miniVirgil. License read: GPL-3.0. "Physical voice device ... using a button and a microphone".
- **3-DOF arm digital twin**, https://github.com/MechaMind-Labs/3dof-arm-digital-twin. License read: MIT. "3D-printed 3-DOF arm read by potentiometers" (passive input device, no actuators).
- **Robot Platform (active vision)**, https://github.com/zc-xzc/robot_platform. License read: MIT. "Head-tracking active vision platform for humanoid robots" (a camera gimbal module).
- **Sanjivani**, https://github.com/soham0777/Sanjivani-Humanoid-Robot. License read: MIT. "40+ STL CAD models for complete head, jaw, and neck assembly": a robot head described as a humanoid platform; no photos in the repository.
- **Ranjax**, https://github.com/AniruddhDeepak/Ranjax. License read: MIT. A robotic hand alone; links Instructables "3D-Printed-Robotic-Arm-2".
- **IRIS animatronic eyes**, https://github.com/MadhumithaKolkar/IRIS. License read: MIT. Eyes mechanism only; "originated from an open-source Instructables/GitHub animatronic eye project".
- **Adamaas Nomad**, https://github.com/nickadamaas/adamaas-nomad. License read: CC BY 4.0. "open-source frame files"; electronics sold as a kit.
- **KAHA Lite**, https://github.com/SP-Drones/KAHA-Lite. License read: GPL-3.0. "The remaining components of the KAHA Lite frame are proprietary"; arms derived from OpenRacer.
- **CadDesign drone**, https://github.com/IDPA-IMS/CadDesign. License read: GPL-2.0. "Design files for a 3D-printable drone" (3MF frame parts only).
- **Aria Art Plotter**, https://github.com/gustavomayoral/aria_art_plot (7 stars). License read: GPL-3.0 (software), CERN-OHL-S-2.0 (LICENSE-HARDWARE.txt), CC BY-SA 4.0 (LICENSE-DOCS.txt); README agrees. A finished v1.0 pen plotter with assembly manual and BOM; owner decides whether a plotter counts as a robot.
- **Rotary Inverted Pendulum**, https://github.com/ferrolho/rotary-inverted-pendulum (103 stars). License read: MIT. A well-documented £20 control rig (guided build site, BOM, assembly) rather than a robot; its STL meshes are Git LFS pointers (132 bytes in the tree), so the API does not return the meshes.
- **Inverted pendulum cart**, https://github.com/herrjacob48-ui/inverted-pendulum-project. License read: MIT. A cart-and-pole control rig.
- **build-your-own-arduino-rtos**, https://github.com/iory/build-your-own-arduino-rtos. License read: Apache-2.0. Support site for a Mynavi book; includes a quadruped chapter (BOM, 336 STL).
- **Bratan**, https://github.com/explAIn-channel/bratan-robot. License read: MIT. "built on a used robot-vacuum chassis" (Xiaomi Mi Robot Vacuum-Mop P) with "an Android phone instead of a computer"; README: "treat it as a set of working parts rather than a kit".
- **Autonomous zero-turn mower**, https://github.com/zohebzma2-cmyk/autonomous-mower. "Self-driving zero-turn mower retrofit" of a commercial mower.
- **WLKATA MT4 STL**, https://github.com/wlkata/MT4-STL. License read: Apache-2.0. STL/STEP of a commercial arm "intended for use in Omniverse simulation".
- (Also: AndroidTester test gantry and The Ostrich airframe, listed under check 2.)

## Design may not be the uploader's own, remix, or possible duplicate

- **Spider robot (4Drip)**, https://github.com/4Drip/spider-robot. License read: MIT. "The 3D models of the spider and part of the Arduino code ... were adapted from the public repository by anoochit".
- **Quadruped Spider Robot**, https://github.com/kk-georgiev/quadruped-spider-robot. License read: MIT. "The 3D models are sourced from Robot LK as part of their 3-in-1 Spider Robot".
- **Arduino-powered quadruped**, https://github.com/sidm145/Arduino-powered-quadruped-with-12-servo-driven. License read: MIT. STL names (body_d, body_u, coxa_l/r, femur_1, tibia_l/r, s_hold) match the Robot LK spider files; no credit.
- **Spider Robot (popescuroberta)**, https://github.com/popescuroberta/Spider_Robot. License read: MIT. Assembly guide only, no photos and no statement of where the 8-servo spider design comes from.
- **Jarvis AI Biped Robot**, https://github.com/chiru2409/Jarvis-AI-Biped-Robot (7 stars). License read: MIT. 3Dfiles/README.txt points to xiaozhi-esp32 and a YouTube channel (HDN77) as sources; firmware based on Xiaozhi.
- **Hexarm**, https://github.com/evanapplebaum/hexarm. License read: MIT. "roughly based on the open-source SO-100 design".
- **ros2_robot_arm**, https://github.com/bueche/ros2_robot_arm. License read: Apache-2.0. "based on a modified Koch V1.1 follower arm".
- **SpotMicro (minodori)**, https://github.com/minodori/spotmicro-pi. License read: GPL-3.0 + CC BY 3.0 (STL/LICENSE.txt). 3D models by "원저작자 KDY0523" (SpotMicro).
- **Spider (wall-climbing hexapod)**, https://github.com/xujesse1988-ship-it/spider_robot. License read: MIT. "walking platform derived from the open-source MakeYourPet hexapod" (copied in hardware/makeyourpet-hexapod).
- **Macrodork**, https://github.com/offsideAI/macrodork-docs. License read: Apache-2.0 + CC BY-NC-SA 4.0. "all recovered from publicly released simulation files and source code".
- **IndieDuck**, https://github.com/armature-ai-labs/indieduck. License read: Apache-2.0. "adapted from Open Duck Mini"; "Sensor and power integration is incomplete".
- **dukki**, https://github.com/lachlanhurst/dukki. License read: MIT. "Bipedal robot based on Microduck".
- **sim2real-quad**, https://github.com/KyawLinnKhant/sim2real-quad. License read: MIT with copyright "shaheenbharwani", while the README says "MIT © 2026 Kyaw Linn Khant".
- **ESP32 Drone (Sagaz0501)**, https://github.com/Sagaz0501/esp32-drone. License read: MIT. "Hardware is adapted from the open-source drone_meishi reference design"; README licenses only the firmware.
- **Autonomous RC Car AI Project**, https://github.com/pranavpai/Autonomous-RC-Car-AI-Project. License read: MIT with "Copyright 2024, The University of Melbourne" (course platform).
- **Tachikoma walking robot**, https://github.com/hapx2yuki/Tachikoma. License read: MIT + CC BY-NC-SA 4.0 (LICENSE-MODELS.md). Conversion of a "TACHIKOMA.3mf" figure kit; Ghost in the Shell fan project; audits marked WIP.
- **R1C4**, https://github.com/grigoriev-vladimir/R1C4-Autonomous-Tracking-Robot. License read: MIT. "3/5 scale R2-D2 replica".
- **Robotic Arm (6 DOF), master-arm controlled**, https://github.com/Umerkhalilkk/robotic-arm-6dof. License read: MIT. "Gripper CAD design: third-party design, adapted for this build (source to be added)".
- **Gesture-Controlled Robotic Arm**, https://github.com/Soham12-afk/Robotic-Arm-Controlled-Using-Hand-Gestures. License read: GPL-3.0. Arm files sit in a folder named "_Robotic arm_ arm (part 3_3) - 1838120" (a Thingiverse-style download).
- **Kia arm controller**, https://github.com/OLYPTEA/Kia. License read: MIT. "Baser sur : https://www.youtube.com/watch?v=AIsVlgopqJc".
- **AILamp**, https://github.com/YuGu0358/AILamp. License read: GPL-3.0. "Fork of LeLamp"; "copies 3D print files ... from Human Computer Lab's LeLamp".
- **arduinobot**, https://github.com/andresalemn/arduino-bot. License read: MIT. "inspired by Antonio Brandi's manipulator course" (the course's arduinobot).
- **AlohaMini (kiborg)**, https://github.com/teslaproduuction/kiborg-alohamini. License read: MIT. AlohaMini design from liyiteng/lerobot_alohamini.
- **DesktopBuddyRobot**, https://github.com/AlwaysAbia/DesktopBuddyRobot. License read: MIT. "based on https://hackaday.io/project/185066-robot-buddy".
- **JZSBOT**, https://github.com/CODE-OXYY/JZSBOT. License read: MIT. "a custom desktop robot with the personality of my favorite streamer, including audio and animation"; rights to a real person's likeness and audio are unclear.
- **Copies and refurbished builds of known designs** (not reviewed further): https://github.com/soham0777/sesame-robot ("This fork is maintained by soham0777"), https://github.com/pqphong/foc-wheel-legged-robot and https://github.com/carmedia2016/foc-wheel-legged-robot-master (copies of Skythinker616/foc-wheel-legged-robot), https://github.com/qianen6/microduck-replica-kit ("Microduck 社区复刻"), https://github.com/callisto1232/robotic-arm ("based on Open Source THOR"), https://github.com/MichaelGAglieri/SixTetarm-RoboticArm ("based on Toolboxrobotics project"), https://github.com/hritesh94/6-DOF-Robot- ("open-source TW2KA"), https://github.com/KiwiPlastic/Wall-E_ESP32-C3_BLE_Gamepad_Ctrl ("originaly works by Chillbasket"), https://github.com/shenjason/BaD-Bot ("A (terrible) clone of ... BaBot"), and the ToolKnox/hawkridge-* "Refurbished ..." repositories (Sawppy, ODRI Solo-8, Loki, Kayra, CUBOTino, Koch v1.1, LeKiwi, Stack-chan, Cloudy MK2).

## Finished designs from before the cutoff (the four checks not fully run)

- **Spider Bot (FPGA)**, https://github.com/jamarma/Mecatronica-proyecto. License read: GPL-2.0. Last commit 2021-12-20; 6 stars; FreeCAD + STL, wiki.
- **R.O.B.E.R.T**, https://github.com/8Bit-P/R.O.B.E.R.T. License read: GPL-3.0. Last commit 2025-09-24; also check 2: "gripper coming soon".
- **bzzz quadcopter**, https://github.com/QUB-ASL/bzzz. License read: MIT. Last commit 2024-03-27 (recent push, old commits); STL 16 + Fusion f3d 14, 10 stars.
- **RC Rover (DLR competition)**, https://github.com/TheFlocke/rc-buggy. License read: GPL-3.0. Last commit 2025-10-15; also check 2: "# RC Rover 🌋 (WIP)".
- **RTC Rover**, https://github.com/PeithonKing/RTC-Rover. License read: MIT. Last commit 2023-01-13; "an early, unfinished implementation".
- **Animatronic dragon skull**, https://github.com/jrokalab/animatronic-dragon-skull. License read: MIT. Last commit 2022-05-02.
- **EggbotWireless**, https://github.com/usatiuk/EggbotWireless. License read: MIT. Last commit 2021-07-17.

## Held by the lead after reading the license files (2026-10-23)

The lead read all 35 candidates' license files with `npm run licenses:check`;
32 matched the helper's reading. Seven came out of batch-09.json:

- **OnesArm**, https://github.com/Robusr/OnesArm @ f5d0613. Two root license files: LICENSE.md (MIT, code) and LICENSE-docs.md (CC-BY-4.0, "Documentation, original CAD, photos and diagrams"). The reader takes MIT for the hardware: the page would show the wrong hardware license. Back once the reader splits a code license and a CAD license kept in two root files.
- **Delta robot, ACT vs Diffusion**, https://github.com/KirkEHaskell/delta-robot-act-vs-diffusion @ ec84726. LICENSE (MIT, "Code and firmware") and LICENSE-DATA.md (CC-BY-4.0, "Dataset, CAD files, videos and figures"): the reader gives no license at all. Same fix as OnesArm.
- **Desktop Robot**, https://github.com/Nicolassalazar-pro/desktop-robot @ bcd3b0b. LICENSE.md describes two licenses (software MIT in LICENSES/MIT.txt, `body models/` CERN-OHL-S-2.0); the reader takes CERN-OHL-S-2.0 for the software too. Same fix.
- **nikola825/drone**, https://github.com/nikola825/drone @ 9956c33. MIT, but the README says "Do not use for anything serious" and gives no build guide; hardware/LICENSE says some footprints and 3D models come from UltraLibrarian and SnapEDA under their own terms.
- **A Hexapod Spider Robot 2.0**, https://github.com/vedaprotoshredhq/A-HEXAPOD-SPIDER-ROBOT-2.O. No photo of a built robot.
- **Proto-Rover Edu-Kit**, https://github.com/Bertil001/Proto-Rover-Edu-Kit. No photo of a built rover; a single-day upload.
- **Autonomous Sumo Robot**, https://github.com/sasa262006/Autonomous-Sumo-Robot-System. No parts list or assembly guide; the README names STEP files that are not in the repository; only 2 STL exports.

The license reader was fixed the same day (06a682f, the owner's go):
OnesArm, the delta robot and Desktop Robot come back in
docs/batches/batch-09b.json, imported after that fix is deployed.
