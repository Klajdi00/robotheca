# Software catalogue: what to import first (Phase 10)

Prepared on 2026-10-14 for the owner's review and **approved the same day**
with the answers under "The owner's answers" below (five entries added, a
ninth category, a ROS 1 entry). Nothing has been imported yet. Plan: `docs/SOFTWARE_PLAN.md` (approved 2026-10-11).
Licenses and status come from the survey (`reports/Open source robotics
software survey.md`, figures read on 2026-10-07) unless an entry says
otherwise. Robot links come from the development database (196 published
robots on 2026-10-14). Method and limits: "How this list was made" at the
end.

**41 entries.** 33 are used by at least one robot on Robotheca, 3 have only
candidate robots, 5 are beginner essentials no robot uses yet. 33 come
from the survey's tables, all licensed and active or maintained (so all are
in the plan's first 161). 6 are **not in the survey**, added by the owner
on 2026-10-14: Arduino IDE, Arduino core for ESP32, PlatformIO, ESP-IDF and
MicroPython, what most small robots here are built with (in the new ninth
category, "Microcontrollers and firmware tools"), and ROS 1 (end of life),
so the 14 robots that run it link somewhere. On 2026-10-15 the owner
added MoveIt for ROS 1 and Gazebo Classic the same way (entries 40 and 41).

Order: first the software that robots on Robotheca run on, by how many
robots use it and how much a first-time builder needs it; then the beginner
essentials no robot uses yet.

## Summary

Status is the survey's (newest default-branch commit as of 2026-10-07:
active = within 90 days, maintained = within 12 months). "Added
2026-10-14": not in the survey, added by the owner; status not checked yet. Robots: published robots that use it; "+N cand." =
candidates an editor must confirm (see the details).

| # | Software | Repository | Code license | Status | Category | Robots on Robotheca | Labels |
|---|---|---|---|---|---|---|---|
| 1 | Arduino IDE | [arduino/arduino-ide](https://github.com/arduino/arduino-ide) | AGPL-3.0 (read 2026-10-14) | added 2026-10-14 | Microcontrollers and firmware tools | 49 | — |
| 2 | ROS 2 | [ros2/ros2](https://github.com/ros2/ros2) | per package (rclcpp Apache-2.0) | active | Middleware | 21 | — |
| 3 | LeRobot | [huggingface/lerobot](https://github.com/huggingface/lerobot) | Apache-2.0 | active | Humanoids and robot learning | 6 +2 cand. | Non-commercial weights (pi0/pi0.5 ports) |
| 4 | PlatformIO Core | [platformio/platformio-core](https://github.com/platformio/platformio-core) | Apache-2.0 (read 2026-10-14) | added 2026-10-14 | Microcontrollers and firmware tools | 16 | — |
| 5 | MuJoCo | [google-deepmind/mujoco](https://github.com/google-deepmind/mujoco) | Apache-2.0 | active | Simulators | 11 | — |
| 6 | Arduino core for ESP32 | [espressif/arduino-esp32](https://github.com/espressif/arduino-esp32) | LGPL-2.1 (read 2026-10-14) | added 2026-10-14 | Microcontrollers and firmware tools | 0 +20 cand. | — |
| 7 | ESP-IDF | [espressif/esp-idf](https://github.com/espressif/esp-idf) | Apache-2.0 (read 2026-10-14) | added 2026-10-14 | Microcontrollers and firmware tools | 11 | — |
| 8 | OpenCV | [opencv/opencv](https://github.com/opencv/opencv) | Apache-2.0 | active | Perception | 10 | — |
| 9 | PX4 Autopilot | [PX4/PX4-Autopilot](https://github.com/PX4/PX4-Autopilot) | BSD-3-Clause | active | Drones and boats | 6 +1 cand. | — |
| 10 | MicroPython | [micropython/micropython](https://github.com/micropython/micropython) | MIT, third-party parts listed (read 2026-10-14) | added 2026-10-14 | Microcontrollers and firmware tools | 4 +1 cand. | — |
| 11 | MoveIt 2 | [moveit/moveit2](https://github.com/moveit/moveit2) | BSD-3-Clause | active | Robot arms and industry | 4 | — |
| 12 | Gazebo (gz-sim) | [gazebosim/gz-sim](https://github.com/gazebosim/gz-sim) | Apache-2.0 | active | Simulators | 0 +11 cand. (Classic-era files) | — |
| 13 | ros2_control + ros2_controllers | [ros-controls/ros2_control](https://github.com/ros-controls/ros2_control) | Apache-2.0 | active | Robot arms and industry | 4 | — |
| 14 | Nav2 | [ros-navigation/navigation2](https://github.com/ros-navigation/navigation2) | mixed per package (Apache-2.0 default; LGPL-2.1-or-later; BSD-3-Clause) | active | Navigation and mapping | 4 | — |
| 15 | SimpleFOC | [simplefoc/Arduino-FOC](https://github.com/simplefoc/Arduino-FOC) | MIT | active | Robot arms and industry | 2 +1 cand. | — |
| 16 | micro-ROS | [micro-ROS/micro_ros_setup](https://github.com/micro-ROS/micro_ros_setup) + [Agent](https://github.com/micro-ROS/micro-ROS-Agent) | Apache-2.0 | active | Middleware | 2 | — |
| 17 | ESP-Drone | [espressif/esp-drone](https://github.com/espressif/esp-drone) | GPL-3.0 | maintained | Drones and boats | 3 +1 cand. | — |
| 18 | Crazyflie firmware | [bitcraze/crazyflie-firmware](https://github.com/bitcraze/crazyflie-firmware) | README LGPL-3.0 vs LICENSE.txt GPL-3.0 | active | Drones and boats | 4 (bundled copies) | Conflicting license statements |
| 19 | ExpressLRS | [ExpressLRS/ExpressLRS](https://github.com/ExpressLRS/ExpressLRS) | GPL-3.0 | active | Drones and boats | 4 | — |
| 20 | Betaflight | [betaflight/betaflight](https://github.com/betaflight/betaflight) | GPL-3.0 | active | Drones and boats | 2 | — |
| 21 | QGroundControl | [mavlink/qgroundcontrol](https://github.com/mavlink/qgroundcontrol) | Apache-2.0 OR GPL-3.0 | active | Drones and boats | 2 | — |
| 22 | MAVLink | [mavlink/mavlink](https://github.com/mavlink/mavlink) | generator (L)GPL v3; generated code MIT | active | Drones and boats | 4 | — |
| 23 | MAVROS | [mavlink/mavros](https://github.com/mavlink/mavros) | triple BSD / GPLv3 / LGPLv3 | active | Drones and boats | 1 | — |
| 24 | OMPL | [ompl/ompl](https://github.com/ompl/ompl) | BSD-3-Clause text | active | Robot arms and industry | 4 (via MoveIt configs) | — |
| 25 | Pinocchio | [stack-of-tasks/pinocchio](https://github.com/stack-of-tasks/pinocchio) | BSD-2-Clause | active | Robot arms and industry | 3 | — |
| 26 | RTAB-Map | [introlab/rtabmap](https://github.com/introlab/rtabmap) | BSD-3-Clause text | active | Navigation and mapping | 1 | — |
| 27 | ODrive | [odriverobotics/ODrive](https://github.com/odriverobotics/ODrive) | MIT | maintained | Robot arms and industry | 2 +1 cand. | — |
| 28 | Ultralytics YOLO | [ultralytics/ultralytics](https://github.com/ultralytics/ultralytics) | AGPL-3.0 + paid Enterprise licence | active | Perception | 1 +5 cand. | — (AGPL note) |
| 29 | rsl_rl | [leggedrobotics/rsl_rl](https://github.com/leggedrobotics/rsl_rl) | BSD-3-Clause text | active | Humanoids and robot learning | 2 | — |
| 30 | mjlab | [mujocolab/mjlab](https://github.com/mujocolab/mjlab) | Apache-2.0 | active | Humanoids and robot learning | 1 | — |
| 31 | Isaac Lab | [isaac-sim/IsaacLab](https://github.com/isaac-sim/IsaacLab) | BSD-3-Clause | active | Humanoids and robot learning | 1 | Closed core (Isaac Sim's NVIDIA components) |
| 32 | ManiSkill | [mani-skill/ManiSkill](https://github.com/mani-skill/ManiSkill) | Apache-2.0 | active | Simulators | 1 | — |
| 33 | Donkeycar | [autorope/donkeycar](https://github.com/autorope/donkeycar) | MIT | active | Cars | 0 | — |
| 34 | ArduPilot | [ArduPilot/ardupilot](https://github.com/ArduPilot/ardupilot) | GPL-3.0 | active | Drones and boats | 0 +1 cand. | — |
| 35 | Webots | [cyberbotics/webots](https://github.com/cyberbotics/webots) | Apache-2.0 | active (release lag) | Simulators | 0 | — |
| 36 | Robotics Toolbox for Python | [petercorke/robotics-toolbox-python](https://github.com/petercorke/robotics-toolbox-python) | MIT | active | Robot arms and industry | 0 | — |
| 37 | MAVSDK | [mavlink/MAVSDK](https://github.com/mavlink/MAVSDK) | BSD-3-Clause | active | Drones and boats | 0 | — |
| 38 | F1TENTH system | [f1tenth/f1tenth_system](https://github.com/f1tenth/f1tenth_system) | MIT | active (jazzy-devel branch) | Cars | 0 | — |
| 39 | ROS 1 (end of life) | [ros/ros_comm](https://github.com/ros/ros_comm) | per package (not read yet) | end of life 2025-05-31 (added 2026-10-14) | Middleware | 14 | Discontinued, successor ROS 2 |
| 40 | MoveIt for ROS 1 (end of life) | [moveit/moveit](https://github.com/moveit/moveit) | BSD-3-Clause (read 2026-10-15) | ROS 1 only (added 2026-10-15) | Robot arms and industry | 3 | Discontinued with ROS 1, successor MoveIt 2 |
| 41 | Gazebo Classic (end of life) | [gazebosim/gazebo-classic](https://github.com/gazebosim/gazebo-classic) | Apache-2.0 (read 2026-10-15) | end of life, archived (added 2026-10-15) | Simulators | 0 +11 cand. | Discontinued, successor Gazebo |

## The owner's answers (2026-10-14)

The three questions asked with this list, and the owner's answers:

- **Q1. The five entries outside the survey** (1, 4, 6, 7, 10): **added.**
  Their licenses were read from the LICENSE file on the default branch on
  2026-10-14, not yet at a pinned commit, and their status was not checked:
  the import reads both, as for every entry.
- **Q2. Their category:** **a ninth category, "Microcontrollers and firmware
  tools"** (docs/SOFTWARE_PLAN.md, decision 8 as changed on 2026-10-14).
- **Q3. The 14 ROS 1 robots** (robot.yaml `framework: ros`): **a "ROS 1
  (end of life)" entry** (39), with a note recommending ROS 2 for new
  projects. Asked with it and not answered yet: the same treatment for
  MoveIt (ROS 1) and Gazebo Classic (see "Considered but not first").

## Details

How each robot link was found:
- **robot.yaml**: the creator's `software.framework` (a CREATOR link in
  the plan).
- **file list**: a file name in the robot's stored file list at its pinned
  commit. Only names were read, not contents (one exception, HomeBot,
  entry 28). These are leads for an editor (EDITORIAL links), not the
  plan's automatic FOUND links, which need the dependency file's contents.
- **notes**: Robotheca's notes on the robot (the `about` facts written from
  the repository's documents). Also editor leads.
- Excluded on purpose: copies of other projects bundled inside a
  repository (a "vendor" folder), and file names that only look like a
  match (listed under each entry).

### 1. Arduino IDE
- **Repository:** https://github.com/arduino/arduino-ide
- **License:** AGPL-3.0 (LICENSE.txt read on 2026-10-14 at the default
  branch; not in the survey). This is the IDE's license. What goes onto the
  robot is compiled with a board core, which has its own license (the
  ESP32 core is entry 6; the AVR core for Uno and Nano was not read).
- **Status:** not in the survey (added by the owner on 2026-10-14); to be
  checked at import.
- **Category:** Microcontrollers and firmware tools; type: tool.
- **Robots: 49** use the Arduino framework.
  - robot.yaml `framework: arduino` (41): 4dof-robot-arm,
    6-dof-articulated-robot-arm-v1, creative-mini-car-modification,
    dengfoc-balance-bot, dengfoc-inverted-pendulum, desktop-robot-arm,
    doubibot, drawbot, easy-quadruped-robot, eezybotarm, electronbot-3,
    ezrover, forge-1, h1-6-axis-3d-printed-manipulator, hand-exoskeleton,
    hyun, kunpeng, linco-robot-arm, mcar, mcdgf-self-balancing-car,
    mech-butterfly, micro-wheeled-leg-robot, mindpaw, minirover,
    mybalancecar, nodehexa, openkidcar-ganbei-no-1, otto-esp32,
    papaya-pathfinder, protobot, py-apple-bldc-quadruped-robot,
    roboticarm-of-ur5-like, roverlite32, sesame-robot,
    simplefoc-balance-car,
    smart-dexterous-hand-gesture-recognition-music-control-system, vls-agv,
    whalebot, woodpecker-writing-machine, x-bot, xuan-bike.
  - file list, `.ino` sketches (7): arduinobot, hexapod-robot-2, humblearm,
    openbot, openmover, t-robot, wuhu-takeoff-quadcopter.
  - notes (1): cube-solver ("Arduino IDE").
  - Of all published robots, 20 have notes that name the Arduino IDE
    itself; several of the 49 build their Arduino code with PlatformIO
    instead (entry 4). The entry would hold the alias `arduino` for
    robot.yaml.
- **Why it matters for beginners:** often the first program a builder
  installs: open the robot's sketch, pick the board and port, press Upload.
  Arduino code runs 49 of the 196 published robots, from servo arms to
  balance cars.
- **Labels:** none.

### 2. ROS 2
- **Repository:** https://github.com/ros2/ros2
- **License:** per package (for example rclcpp is Apache-2.0); the
  meta-repository has no LICENSE file.
- **Status:** active (last commit 2026-10-05; release-lyrical-20260807).
  Supported: Lyrical (EOL May 2031), Jazzy (May 2029), Humble (May 2027),
  Kilted (December 2026). The survey recommends linking Jazzy or Lyrical.
- **Category:** Middleware; type: framework.
- **Robots: 21.**
  - robot.yaml `framework: ros2` (20): aharobot, arduinobot, el-a3,
    gldrone, hexapod-ros, hightorque-minidog, just1, leap-ros2, mickrobot,
    mini-pupper, mockway-robot, rc-wheelleg, rebot-devarm-b601-dm,
    roboto-origin, super-mav, t-robot, uniquad,
    wheel-legged-robot-balance-leg-v2, wheelleg-fullstack-challenge-robot,
    zifly-quadcopter-flight-controller. 12 of them also have a package.xml
    in their file list.
  - notes (1): parol6 ("Supports ROS2 and MoveIt simulation").
  - 14 more robots state ROS 1 (entry 39).
- **Why it matters for beginners:** the common language of bigger robots:
  drivers, arms, navigation and simulation all talk through it. A beginner
  installs a supported release on Ubuntu, does the tutorials, then runs a
  robot's launch file.
- **Labels:** none (Kilted and Humble entries would carry their end-of-life
  dates).

### 3. LeRobot
- **Repository:** https://github.com/huggingface/lerobot
- **License:** code Apache-2.0. Weights (Hugging Face model cards, survey):
  SmolVLA Apache-2.0; the pi0 and pi0.5 ports carry Gemma terms.
- **Status:** active (last commit 2026-10-06; v0.6.1, 2026-08-03).
- **Category:** Humanoids and robot learning; type: framework. Role: runs
  on hardware you can build (SO-101).
- **Robots: 6, plus 2 candidates.**
  - robot.yaml `framework: lerobot` (6): bambot, koch-v1-1, lekiwi, so-101,
    so-arm-102, veilink-arm. The notes of five of them also name LeRobot
    (veilink-arm pins `lerobot==0.5.1`).
  - candidates (2): open-duck-mini-v2 (file list: an `experiments/LeRobot/`
    folder); rebot-devarm-b601-dm (LeRobot's README lists "reBot B601"
    among supported hardware, per the survey; its robot.yaml says ros2).
- **Why it matters for beginners:** the software behind the SO-101 and
  LeKiwi. A builder calibrates the arms, moves the follower with the leader
  arm, records demonstrations and trains a first policy, from a laptop or a
  Raspberry Pi 5 (lekiwi's notes).
- **Labels:** Non-commercial weights (the pi0/pi0.5 ports under Gemma
  terms, as the plan lists them). The code is unaffected.

### 4. PlatformIO Core
- **Repository:** https://github.com/platformio/platformio-core
- **License:** Apache-2.0 (LICENSE read on 2026-10-14 at the default
  branch; not in the survey).
- **Status:** not in the survey (added by the owner on 2026-10-14); to be
  checked at import.
- **Category:** Microcontrollers and firmware tools; type: tool.
- **Robots: 16.**
  - file list, `platformio.ini` (15): desktop-robot-arm, electronbot,
    electronbot-2, ezrover, foc-dual-wheel-legged-robot,
    mcdgf-self-balancing-car, mindpaw, nodehexa, openkidcar-ganbei-no-1,
    otto-esp32, parol6, roverlite32, rush-mog, simplefoc-balance-car,
    t-robot. Most of their notes also say "PlatformIO".
  - notes (1): openmover ("Arduino IDE or PlatformIO").
  - Excluded: nanoloong-bipedal (its platformio.ini files are inside a
    bundled copy of a test library).
- **Why it matters for beginners:** builds and flashes microcontroller
  firmware from VS Code, with the board and library versions written in
  `platformio.ini`, so the firmware builds the same way on your computer as
  on the creator's.
- **Labels:** none.

### 5. MuJoCo
- **Repository:** https://github.com/google-deepmind/mujoco
- **License:** Apache-2.0.
- **Status:** active (last commit 2026-10-07; 3.15.0, 2026-10-05).
- **Category:** Simulators; type: simulator.
- **Robots: 11.**
  - notes (2): 6-dof-robotic-arm (installs `mujoco`, runs a MuJoCo demo;
    also an MJCF file), openzero ("Validates gaits across Isaac Lab and
    MuJoCo").
  - file list, MJCF models or MuJoCo scripts (9): hightorque-minidog
    (`xml/scene.xml`), homebot (`URDF/SO101/scene.xml`), miniloong
    (`run_mujoco.sh`), nanoloong-bipedal (`scene.xml`, `MUJOCO_LOG.TXT`),
    open-duck-mini-v2 (`experiments/mujoco/`; its robot.yaml summary says
    its policies are trained in MuJoCo), rc-wheelleg (`mjcf/`; robot.yaml
    summary names MuJoCo), rebot-devarm-b601-dm (`meshes/mujoco_collision/`),
    roboto-origin (`mjcf/rpo.xml`), so-101 (`Simulation/SO101/scene.xml`).
  - Excluded: alexbot (a reference paper PDF), u-arm (inside a bundled
    ManiSkill copy).
  - Robotheca itself: the "Try it" page runs MuJoCo in the browser
    (`src/components/simulate/engine.ts`, package `@mujoco/mujoco`).
- **Why it matters for beginners:** a free physics simulator. Load a
  robot's model and watch it move before buying parts; open-duck-mini-v2
  and rc-wheelleg train their walking policies in it.
- **Labels:** none.

### 6. Arduino core for ESP32
- **Repository:** https://github.com/espressif/arduino-esp32
- **License:** LGPL-2.1 (LICENSE.md read on 2026-10-14 at the default
  branch; not in the survey).
- **Status:** not in the survey (added by the owner on 2026-10-14); to be
  checked at import.
- **Category:** Microcontrollers and firmware tools; type: framework.
- **Robots: 0 confirmed, 20 candidates**: robots with `framework: arduino`
  whose notes name an ESP32 board: desktop-robot-arm,
  easy-quadruped-robot, electronbot-3, ezrover, hand-exoskeleton, kunpeng,
  mcdgf-self-balancing-car, mech-butterfly, micro-wheeled-leg-robot,
  minirover, nodehexa, otto-esp32, papaya-pathfinder,
  roboticarm-of-ur5-like, roverlite32, sesame-robot, simplefoc-balance-car,
  smart-dexterous-hand-gesture-recognition-music-control-system, whalebot,
  xuan-bike. Not all will hold: easy-quadruped-robot's ESP32-CAM runs
  MicroPython, and electronbot-3's notes say to install ESP-IDF. A link
  needs the board package or `platform = espressif32` read at the pinned
  commit.
- **Why it matters for beginners:** it is what lets the Arduino IDE or
  PlatformIO program ESP32 boards, the cheap Wi-Fi and Bluetooth boards
  that 20 of the Arduino robots here name in their notes.
- **Labels:** none (LGPL-2.1 is weak copyleft).

### 7. ESP-IDF
- **Repository:** https://github.com/espressif/esp-idf
- **License:** Apache-2.0 (LICENSE read on 2026-10-14 at the default
  branch; not in the survey).
- **Status:** not in the survey (added by the owner on 2026-10-14); to be
  checked at import.
- **Category:** Microcontrollers and firmware tools; type: framework.
- **Robots: 11.**
  - file list, `sdkconfig` or `idf_component.yml` (8): 4t-pom-x4,
    atlas-rover-mk-1 (notes: ESP-IDF v5.5.2), esp-drone (notes:
    release/v5.0), esp-drone-2 (notes: release/v4.4), esp-fly,
    nanoloong-bipedal (its ESP32 teleoperation board), robotic-arm,
    tiny-drone (notes: v5.5.3).
  - notes (3): electronbot-3, foc-dual-wheel-legged-robot,
    otto-diy-humanoid-robot.
  - Excluded: otto-esp32 (the file is inside a bundled LVGL copy).
- **Why it matters for beginners:** Espressif's own toolkit for ESP32
  chips. ESP-Drone and other small drones and rovers here are built with
  `idf.py build flash`; harder than Arduino, but it is what their guides
  use.
- **Labels:** none.

### 8. OpenCV
- **Repository:** https://github.com/opencv/opencv
- **License:** Apache-2.0.
- **Status:** active (last commit 2026-10-07; 5.0.0, 2026-06-06).
- **Category:** Perception; type: library.
- **Robots: 10.**
  - notes (4): ezrover (OpenCV.js), finsrov (installs opencv-python),
    mini-pupper ("OpenCV AI tasks"), rc-wheelleg (libopencv-dev).
  - dependency file (1): homebot (`requirements.txt` line 3,
    `opencv-python>=4.8.0`, read at commit 7c17ed6 on 2026-10-14).
  - file list (5): electronbot and electronbot-2 (`OpenCV_lib.zip`, OpenCV
    DLLs), jetbot (`opencv_gst_camera.py`),
    smart-dexterous-hand-gesture-recognition-music-control-system
    (`cv2_fingers_5f_V1.3.py`), woodpecker-writing-machine
    (`opencv_sketch.py`).
  - Excluded: roboto-origin (a demo inside a bundled board build system).
- **Why it matters for beginners:** the standard library for camera work:
  read frames, find colours, lines, faces and markers. Most "robot that
  sees" projects start with `pip install opencv-python`.
- **Labels:** none.

### 9. PX4 Autopilot
- **Repository:** https://github.com/PX4/PX4-Autopilot
- **License:** BSD-3-Clause.
- **Status:** active (last commit 2026-10-07; v1.17.0, 2026-05-13).
- **Category:** Drones and boats; type: firmware.
- **Robots: 6, plus 1 candidate.**
  - notes and file list: fast-drone-250 (`firmware/px4_fmu-v5_default.px4`;
    notes: v1.11.0), real-drone-400 (notes: flash PX4 1.14 beta through
    QGroundControl), zifly-quadcopter-flight-controller (notes: `px4_msgs`
    release/1.17; `仿真/px4_ros_ws/`).
  - notes (3): gldrone ("Clone the modified PX4-Autopilot repository"),
    super-mav, uniquad (PX4-based Nxt-FC).
  - candidate: omninxt (notes: "Nxt-FC flight controller supporting PX4 and
    Ardupilot firmware").
  - Excluded: esp-drone-2, miniloong, moco-8,
    oldx-fc-open-source-multicopter-flight-controller (their `px4` files
    are sensor drivers, not PX4).
- **Why it matters for beginners:** open flight-control firmware for
  drones, flashed onto a Pixhawk-class board with QGroundControl. Under
  BSD, a kit seller may keep changes closed (survey).
- **Labels:** none.

### 10. MicroPython
- **Repository:** https://github.com/micropython/micropython
- **License:** MIT for the repository unless stated otherwise; the LICENSE
  file lists third-party parts under other licenses (BSD, Apache-2.0,
  Zlib, ST's Liberty licence, one folder marked "NONE"; the (L)GPL parts
  are used only during the build, it says). Read on 2026-10-14 at the
  default branch; not in the survey.
- **Status:** not in the survey (added by the owner on 2026-10-14); to be
  checked at import.
- **Category:** Microcontrollers and firmware tools; type: firmware.
- **Robots: 4, plus 1 candidate.**
  - robot.yaml `framework: micropython` (2): nodequad-v1, spider-robot.
  - notes (1): easy-quadruped-robot (flash MicroPython to the ESP32-CAM).
  - file list (1): py-apple-dog (`V6.8 MicroPython 固件/micropython.bin`).
  - candidate: py-apple-bldc-quadruped-robot (notes: a Pyboard; file
    `PyBoard 测试程序/main.py`).
- **Why it matters for beginners:** Python on a microcontroller. Flash it
  once, then copy `.py` files to the board and change them without a
  compiler.
- **Labels:** none.

### 11. MoveIt 2
- **Repository:** https://github.com/moveit/moveit2
- **License:** BSD-3-Clause.
- **Status:** active (last commit 2026-09-29; releases through ROS).
- **Category:** Robot arms and industry; type: framework.
- **Robots: 4.** arduinobot (notes: "MoveIt 2 configuration"; folder
  `arduinobot_moveit/`), el-a3 (`el_a3_moveit_config/`; notes: "For ROS2
  MoveIt"), mockway-robot (notes: "Install ROS2 Jazzy and MoveIt";
  `moveit_mockway_config/`), parol6 (notes: "Supports ROS2 and MoveIt
  simulation"). Three ROS 1 arms use MoveIt 1 (see "Considered but not
  first").
- **Why it matters for beginners:** plans collision-free arm motions from
  the robot's URDF. Its Setup Assistant makes the `*_moveit_config`
  package that these arms ship.
- **Labels:** none.

### 12. Gazebo (gz-sim)
- **Repository:** https://github.com/gazebosim/gz-sim
- **License:** Apache-2.0.
- **Status:** active (last commit 2026-10-07; gz-sim10 10.0.0,
  2025-10-14). Pairs: Harmonic with Jazzy, Jetty with Lyrical.
- **Category:** Simulators; type: simulator.
- **Robots: 0 confirmed on the new Gazebo; 11 candidates** with Gazebo
  files or notes from the older line: hexapod-ros (notes: "Gazebo 11",
  the Classic line), humblearm and yao (notes, ROS 1), and `gazebo.launch`
  files in aharobot, arduinobot (`gazebo.launch.py`), hightorque-minidog,
  miniloong, nanoloong-bipedal, openzero, panther-robot-arm, parol6. Which
  Gazebo they target was not read except for hexapod-ros.
- **Why it matters for beginners:** the simulator that goes with ROS 2:
  test a rover or arm with simulated sensors before wiring it. New builds
  should use the new Gazebo; Gazebo Classic files belong to older guides.
- **Labels:** none.

### 13. ros2_control + ros2_controllers
- **Repository:** https://github.com/ros-controls/ros2_control (and
  https://github.com/ros-controls/ros2_controllers)
- **License:** Apache-2.0.
- **Status:** active (last commit 2026-10-05).
- **Category:** Robot arms and industry, as in the survey (it also drives
  legged and wheeled robots; an editor may prefer Middleware); type:
  framework.
- **Robots: 4.** arduinobot (`arduinobot_ros2_control.xacro`; notes:
  "Controlled through ROS 2 Control"), el-a3 (`el_a3_ros2_control.xacro`),
  hexapod-ros (`hexapod_ubtech_ros2_control` package), mockway-robot
  (`ros2_controllers.yaml`, `.ros2_control.xacro`). Excluded: u-arm
  (inside a bundled OpenArm description).
- **Why it matters for beginners:** the layer between ROS 2 and the
  motors: write one hardware interface for your robot, then use
  ready-made controllers. MoveIt 2 moves arms through it.
- **Labels:** none.

### 14. Nav2
- **Repository:** https://github.com/ros-navigation/navigation2
- **License:** mixed per package: Apache-2.0 by default, some packages
  LGPL-2.1-or-later or BSD-3-Clause.
- **Status:** active (last commit 2026-10-06; 1.5.2, 2026-09-16).
- **Category:** Navigation and mapping; type: framework.
- **Robots: 4.** just1 (`nav2_params.yaml`; notes: "Uses SLAM (RTAB-Map)
  and Nav2"), rc-wheelleg (`sim2real_nav2` package; notes install
  `ros-humble-navigation2`), roboto-origin (`nav2_localization_adapter`
  package), hexapod-ros (notes: "autonomous navigation ... with
  Navigation2"). Excluded: miniloong and moco-8 (`nav2.c` firmware files,
  unrelated).
- **Why it matters for beginners:** makes a robot drive from A to B on a
  map while avoiding obstacles; usually paired with a SLAM package that
  makes the map.
- **Labels:** none.

### 15. SimpleFOC
- **Repository:** https://github.com/simplefoc/Arduino-FOC
- **License:** MIT.
- **Status:** active (last commit 2026-10-04; v2.4.0).
- **Category:** Robot arms and industry (motor control, decision 8); type:
  library.
- **Robots: 2, plus 1 candidate.** micro-wheeled-leg-robot (notes: "Add
  SimpleFOC library"; `libraries/Simple_FOC.zip`), simplefoc-balance-car
  (`esp32_simplefoc_freertos_test/`). Candidate:
  foc-dual-wheel-legged-robot (an STM32 project named `C6T6SimpleFoc`;
  whether it uses the library was not read).
- **Why it matters for beginners:** an Arduino library that drives
  brushless gimbal motors smoothly; it is how balance cars and
  wheel-legged robots here turn their wheels.
- **Labels:** none.

### 16. micro-ROS
- **Repository:** https://github.com/micro-ROS/micro_ros_setup (and
  https://github.com/micro-ROS/micro-ROS-Agent)
- **License:** Apache-2.0.
- **Status:** active (last commits 2026-08-11 and 2026-09-04; Agent 7.0.0,
  2026-09-10).
- **Category:** Middleware; type: framework.
- **Robots: 2.** hexapod-ros (notes: RK3566 talks to the STM32 "using
  MicroROS"; `install_microros_agent.sh`), t-robot (notes: "ESP32 runs
  micro-ROS firmware"; `TRobot_firmware_rebuild_microros/`).
- **Why it matters for beginners:** puts a small ROS 2 node on a
  microcontroller, so a cheap ESP32 or STM32 board can publish sensors and
  take motor commands in ROS 2 directly.
- **Labels:** none.

### 17. ESP-Drone
- **Repository:** https://github.com/espressif/esp-drone
- **License:** GPL-3.0.
- **Status:** maintained (last commit 2026-06-04); the README has offered
  "limited support" since December 2022 (survey).
- **Category:** Drones and boats; type: firmware.
- **Robots: 3, plus 1 candidate.** esp-drone (the robot page's repository
  is espressif/esp-drone itself), esp-drone-2 (`ESP_Drone/` folder;
  notes), esp-fly (notes: Wi-Fi hotspot "ESP-DRONE_XXXXXX"). Candidate:
  tiny-drone (same `components/core/crazyflie` layout; not stated).
- **Why it matters for beginners:** small Wi-Fi quadcopter firmware for
  ESP32 chips, flown from a phone: a small first drone built from an ESP32
  board and parts. Shipping modified firmware means publishing its source
  (GPL).
- **Labels:** none.

### 18. Crazyflie firmware
- **Repository:** https://github.com/bitcraze/crazyflie-firmware
- **License:** README says LGPL-3.0, LICENSE.txt holds GPL-3.0.
- **Status:** active (last commit 2026-10-02; 2026.08).
- **Category:** Drones and boats; type: firmware.
- **Robots: 4, as bundled copies**: esp-drone, esp-drone-2, esp-fly (notes:
  "based on Crazyflie"), tiny-drone, each with a
  `components/core/crazyflie/` folder (ESP-Drone's core is ported from
  Crazyflie, survey notes).
- **Why it matters for beginners:** the flight code inside ESP-Drone-style
  drones; its documentation explains what runs on them.
- **Labels:** Conflicting license statements.

### 19. ExpressLRS
- **Repository:** https://github.com/ExpressLRS/ExpressLRS
- **License:** GPL-3.0.
- **Status:** active (last commit 2026-10-04; 4.1.0).
- **Category:** Drones and boats; type: firmware.
- **Robots: 4** that use an ELRS radio receiver: lzu-ascento (`elrs.c`;
  notes: CRSF over UART), wheel-legged-robot-balance-leg-v2
  (`ELRS_task.c`; notes), papaya-pathfinder (notes: a `firmware-elrs`
  variant), hexapod-robot (notes: optional ELRS receiver). The ExpressLRS
  firmware runs in the receiver and transmitter; the robot reads its
  output. Excluded: mech-butterfly (notes say it needs no ELRS receiver).
- **Why it matters for beginners:** an open long-range radio link: a hobby
  RC transmitter drives the robot instead of Wi-Fi or Bluetooth.
- **Labels:** none.

### 20. Betaflight
- **Repository:** https://github.com/betaflight/betaflight
- **License:** GPL-3.0.
- **Status:** active (last commit 2026-10-06; 2026.6.2, 2026-09-16).
- **Category:** Drones and boats; type: firmware.
- **Robots: 2.** f4-flight-controller-esc (prebuilt
  `betaflight_4.0.4_MATEKF405.hex` in its firmware folder), esp-drone-2
  (`Betaflight/betaflight-3.4.0.zip` and hex; notes). Both are old
  versions.
- **Why it matters for beginners:** the usual firmware for FPV quads; the
  step after assembling a frame, set up with its configurator app.
- **Labels:** none.

### 21. QGroundControl
- **Repository:** https://github.com/mavlink/qgroundcontrol
- **License:** Apache-2.0 OR GPL-3.0; the Apache option "requires a
  commercial Qt license" (survey).
- **Status:** active (last commit 2026-10-06; v5.1.5, 2026-10-01).
- **Category:** Drones and boats; type: tool.
- **Robots: 2.** real-drone-400 (notes: "Flash PX4 firmware through the
  QGroundControl firmware page"),
  oldx-fc-open-source-multicopter-flight-controller (notes: "Compatibility
  with QGroundControl and MissionPlanner via Mavlink").
- **Why it matters for beginners:** the ground-control app for PX4 and
  ArduPilot: flash the firmware, calibrate sensors, set up the radio, plan
  a mission.
- **Labels:** none.

### 22. MAVLink
- **Repository:** https://github.com/mavlink/mavlink
- **License:** the generator is (L)GPL v3; the generated code is MIT.
- **Status:** active (last commit 2026-09-30).
- **Category:** Drones and boats; type: library.
- **Robots: 4.** miniloong, moco-8,
  oldx-fc-open-source-multicopter-flight-controller (each has a `MAVLINK/`
  folder of generated C headers; oldx-fc's notes name MAVLink), and
  esp-drone-2 (inside its bundled INAV copy).
- **Why it matters for beginners:** the message protocol drones and ground
  stations speak; a builder meets it when connecting a companion computer
  or a custom controller.
- **Labels:** none.

### 23. MAVROS
- **Repository:** https://github.com/mavlink/mavros
- **License:** triple BSD / GPLv3 / LGPLv3 (GitHub's badge says
  NOASSERTION).
- **Status:** active (last commit 2026-09-27; 2.16.0).
- **Category:** Drones and boats; type: driver.
- **Robots: 1.** fast-drone-250 (notes: the flight controller connects to
  the onboard computer "through MAVROS").
- **Why it matters for beginners:** connects a PX4 or ArduPilot flight
  controller to ROS, so an onboard computer can read the drone's state and
  send it targets.
- **Labels:** none.

### 24. OMPL
- **Repository:** https://github.com/ompl/ompl
- **License:** BSD-3-Clause text (badge: NOASSERTION).
- **Status:** active (last commit 2026-09-25; 2.0.2, 2026-08-14).
- **Category:** Robot arms and industry; type: library.
- **Robots: 4, through MoveIt configurations** (`ompl_planning.yaml`):
  el-a3 (ROS 2), and the ROS 1 arms humblearm, panther-robot-arm, yao.
- **Why it matters for beginners:** the motion planners behind MoveIt; a
  beginner meets it as the `ompl_planning.yaml` file of a MoveIt config.
- **Labels:** none.

### 25. Pinocchio
- **Repository:** https://github.com/stack-of-tasks/pinocchio
- **License:** BSD-2-Clause.
- **Status:** active (last commit 2026-10-05; v4.1.0, 2026-07-07).
- **Category:** Robot arms and industry; type: library.
- **Robots: 3.** el-a3 (`pinocchio_gravity_calibration.py`; notes:
  "Pinocchio-based forward/inverse kinematics and gravity compensation"),
  miniloong (prebuilt `libpinocchio.a` in `third_party/`),
  nanoloong-bipedal (Pinocchio headers in `third_party/`).
- **Why it matters for beginners:** fast kinematics and dynamics for arms
  and legged robots, from C++ or Python; used here for gravity
  compensation and inverse kinematics.
- **Labels:** none.

### 26. RTAB-Map
- **Repository:** https://github.com/introlab/rtabmap
- **License:** BSD-3-Clause text (badge: NOASSERTION).
- **Status:** active (last commit 2026-10-04; 0.23.8, 2026-07-05).
- **Category:** Navigation and mapping; type: framework.
- **Robots: 1.** just1 (notes: "Uses SLAM (RTAB-Map) and Nav2 ... with
  odometry from RTAB-Map"). Excluded: fast-drone-250 and real-drone-400
  (only a launch file inside a bundled realsense-ros copy).
- **Why it matters for beginners:** builds a map with a depth camera or
  lidar and tells the robot where it is in it; works with Nav2.
- **Labels:** none.

### 27. ODrive
- **Repository:** https://github.com/odriverobotics/ODrive
- **License:** MIT.
- **Status:** maintained (last commit 2026-01-20); no firmware release
  since fw-v0.5.6 (2023-05-09).
- **Category:** Robot arms and industry (motor control); type: firmware.
- **Robots: 2, plus 1 candidate.** moco-minitaur-lts (notes: "CAN bus
  connects ODrive drivers to main controller"), equicycle
  (`odrive_stream.py`). Candidate: aharobot (a printed `ODriveMount.stl`;
  the firmware is not stated). Excluded: electronbot, electronbot-2,
  hand-exoskeleton ("ServoDrive" files, unrelated).
- **Why it matters for beginners:** firmware and tools for ODrive
  brushless motor boards, used for strong, back-drivable joints such as
  moco-minitaur-lts's legs.
- **Labels:** none.

### 28. Ultralytics YOLO
- **Repository:** https://github.com/ultralytics/ultralytics
- **License:** AGPL-3.0, with a paid Enterprise licence for closed use.
  Whether the pretrained weights carry the AGPL was not verified (survey).
- **Status:** active (last commit 2026-10-06; v8.4.174, 2026-10-06).
- **Category:** Perception; type: library.
- **Robots: 1, plus 5 candidates.** homebot (`requirements.txt` line 7,
  `ultralytics>=8.3.0`, read at commit 7c17ed6 on 2026-10-14; notes:
  "YOLO26 object detection"). Candidates, YOLO-family models whose package
  was not read: equicycle (`yolo_processor.py`), jyker-arm (YOLOv8 pose
  ONNX model, Yolov5Net), openbot (YOLOv4/v5 TFLite detectors in its
  apps), rebot-devarm-b601-dm (notes: "Visual grasping with depth camera
  and YOLO"), rush-mog (`yolo.js`).
- **Why it matters for beginners:** the easiest way to add object
  detection, which is also why the license matters: a project that ships
  it must publish its source, also when it runs as a service. The survey's
  permissive alternatives are YOLOX (stale) and PaddleDetection.
- **Labels:** no plan label; the commercial-use note "Modified source must
  be published, also when it runs as a service" (AGPL).

### 29. rsl_rl
- **Repository:** https://github.com/leggedrobotics/rsl_rl
- **License:** BSD-3-Clause text (badge: "Other").
- **Status:** active (last commit 2026-09-09; v5.5.1).
- **Category:** Humanoids and robot learning; type: library.
- **Robots: 2.** rc-wheelleg (`src/robot/rsl_rl/`), roboto-origin
  (`robolab/scripts/rsl_rl/`).
- **Why it matters for beginners:** the reinforcement-learning trainer
  under most legged-robot setups; a builder runs its train and play
  scripts to teach a walker in simulation.
- **Labels:** none.

### 30. mjlab
- **Repository:** https://github.com/mujocolab/mjlab
- **License:** Apache-2.0.
- **Status:** active (last commit 2026-10-06; v1.6.0, 2026-08-09).
- **Category:** Humanoids and robot learning; type: framework.
- **Robots: 1.** rc-wheelleg (a copy of mjlab in
  `05_software/train/rc_mjlab/mjlab/`).
- **Why it matters for beginners:** trains legged robots with MuJoCo on a
  GPU without NVIDIA's proprietary runtime (survey), so it suits builders
  without an RTX card.
- **Labels:** none.

### 31. Isaac Lab
- **Repository:** https://github.com/isaac-sim/IsaacLab
- **License:** BSD-3-Clause; it runs on Isaac Sim, whose repository is
  Apache-2.0 but needs NVIDIA components under NVIDIA's licence (NVIDIA
  GPUs only, no redistribution or modification).
- **Status:** active (last commit 2026-10-06; v3.0.0-EA, 2026-09-16).
- **Category:** Humanoids and robot learning; type: framework.
- **Robots: 1.** openzero (notes: "Runs PPO gait training in Isaac Lab";
  "Set up NVIDIA driver and Isaac Lab environment").
- **Why it matters for beginners:** NVIDIA's robot-learning framework, the
  successor the survey names for Isaac Gym; powerful, but it needs an
  NVIDIA GPU and a partly closed simulator.
- **Labels:** Closed core (Isaac Sim's NVIDIA components).

### 32. ManiSkill
- **Repository:** https://github.com/mani-skill/ManiSkill
- **License:** Apache-2.0.
- **Status:** active (last commit 2026-08-02; v3.0.1, 2026-04-21); moved
  from haosulab (survey).
- **Category:** Simulators; type: simulator.
- **Robots: 1.** u-arm (`src/simulation/mani_skill/` in its file list;
  notes: "Runs in SAPIEN-based simulation").
- **Why it matters for beginners:** simulated arm tasks (pick, place,
  push) to test a controller or teleoperation before using the real arm.
- **Labels:** none.

### 33. Donkeycar
- **Repository:** https://github.com/autorope/donkeycar
- **License:** MIT.
- **Status:** active (last commit 2026-08-17; 5.4.0, 2026-08-22).
- **Category:** Cars; type: framework. Role: runs on hardware you can
  build (Raspberry Pi RC car).
- **Robots: 0.** It was row 10 of the beginner survey (2026-10-11), not on
  Robotheca yet.
- **Why it matters for beginners:** turns an RC car and a Raspberry Pi into
  a car that learns to drive from you. Its README answers "What do you
  need to know before starting?" with "(TL;DR nothing)" (beginner survey).
- **Labels:** none.

### 34. ArduPilot
- **Repository:** https://github.com/ArduPilot/ardupilot
- **License:** GPL-3.0.
- **Status:** active (last commit 2026-10-07; Plane-4.7.1, 2026-09-03).
- **Category:** Drones and boats; type: firmware.
- **Robots: 0 confirmed, 1 candidate**: omninxt (notes: its flight
  controller supports "PX4 and Ardupilot firmware").
- **Why it matters for beginners:** one autopilot for planes, copters,
  rovers, boats and underwater ROVs (ArduSub). Shipping modified firmware
  means publishing its source.
- **Labels:** none.

### 35. Webots
- **Repository:** https://github.com/cyberbotics/webots
- **License:** Apache-2.0.
- **Status:** active commits (2026-10-05), but the last release is R2025a
  (2025-02-04): the survey calls this a release lag.
- **Category:** Simulators; type: simulator.
- **Robots: 0.**
- **Why it matters for beginners:** a desktop simulator that comes with
  ready robot models; a first simulation needs no ROS.
- **Labels:** none.

### 36. Robotics Toolbox for Python
- **Repository:** https://github.com/petercorke/robotics-toolbox-python
- **License:** MIT.
- **Status:** active (last commit 2026-10-01; v1.4.4, 2026-09-20).
- **Category:** Robot arms and industry; type: library.
- **Robots: 0.**
- **Why it matters for beginners:** learn arm kinematics in Python: define
  an arm, compute where the gripper goes, solve inverse kinematics, plot
  it.
- **Labels:** none.

### 37. MAVSDK
- **Repository:** https://github.com/mavlink/MAVSDK
- **License:** BSD-3-Clause.
- **Status:** active (last commit 2026-10-06; v4.0.4).
- **Category:** Drones and boats; type: SDK.
- **Robots: 0.**
- **Why it matters for beginners:** a simple API to script a drone (take
  off, go to a point, land). The survey recommends it in place of the
  stale DroneKit-Python.
- **Labels:** none.

### 38. F1TENTH system
- **Repository:** https://github.com/f1tenth/f1tenth_system
- **License:** MIT.
- **Status:** active on the `jazzy-devel` branch (last commit 2026-09-11;
  last release v2.0.0-beta, 2022).
- **Category:** Cars; type: framework. Role: runs on hardware you can build
  (1:10 lidar car).
- **Robots: 0.**
- **Why it matters for beginners:** ROS 2 software for 1:10 race cars with
  lidar; the next step after Donkeycar for car builders.
- **Labels:** none.

### 39. ROS 1 (end of life)
- **Repository:** https://github.com/ros/ros_comm (the core: roscpp, rospy,
  the master). ROS 1 is many repositories; the entry links its core.
- **License:** per package; ros_comm's license file not read yet (the
  import reads it at a pinned commit).
- **Status:** end of life. Noetic, the last ROS 1 release, reached its end
  of life on 2025-05-31: no more updates, bug fixes or security fixes from
  the ROS team ([announcement](https://discourse.openrobotics.org/t/ros-noetic-end-of-life-may-31-2025/43160),
  read on 2026-10-14). Its packages stay downloadable.
- **Category:** Middleware; type: framework.
- **Robots: 14**, robot.yaml `framework: ros`: equicycle, fast-drone-250,
  humblearm, omninxt, open-source-quadruped-robot-dog-with-manipulator,
  openmover, panther-robot-arm, real-drone-400, spot-micro-quadruped-robot,
  u-arm, underwater-vehicle, uni-wr2, wheel-legged, yao.
- **Note shown on the entry (asked for by the owner on 2026-10-14):**
  "ROS 1 has reached its end of life. For a new project, use ROS 2. The
  robots below were made with ROS 1 and still build with it."
- **Why it matters for beginners:** 14 robots here were made with it, so a
  builder rebuilding one of them needs it, on Ubuntu 20.04, the last
  system it was released for. Starting something new is a job for ROS 2
  (entry 2).
- **Labels:** Discontinued, successor ROS 2 (entry 2).

### 40. MoveIt for ROS 1 (end of life)
- **Repository:** https://github.com/moveit/moveit
- **License:** BSD-3-Clause (LICENSE.txt read on 2026-10-15 at commit
  fdb79ac).
- **Status:** runs on ROS 1 only; ROS 1's last release, Noetic, reached its
  end of life on 2025-05-31. The repository is not archived and still
  receives occasional changes (the last on 2026-07-20).
- **Category:** Robot arms and industry; type: framework.
- **Robots: 3:** humblearm, panther-robot-arm, yao (ROS 1 arms).
- **Note shown on the entry:** "MoveIt for ROS 1 has reached its end of life
  with ROS 1. For a new project, use MoveIt 2. The robots below were made
  with it and still build with it."
- **Labels:** Discontinued with ROS 1, successor MoveIt 2 (entry 11).

### 41. Gazebo Classic (end of life)
- **Repository:** https://github.com/gazebosim/gazebo-classic (archived).
- **License:** Apache-2.0 (COPYING read on 2026-10-15 at commit b22c6e1);
  bundled libraries keep their own licenses (folder notes).
- **Status:** end of life, announced on 2025-02-03
  ([announcement](https://discourse.openrobotics.org/t/gazebo-classic-11-has-reached-end-of-life-x-post-gazebo-sim-community/41852));
  the repository's README had given January 2025.
- **Category:** Simulators; type: simulator.
- **Robots:** the 11 Gazebo candidates of entry 12 are mostly Classic-era
  (hexapod-ros's notes say Gazebo 11); an editor confirms each.
- **Note shown on the entry:** "Gazebo Classic has reached its end of life.
  For a new project, use the new Gazebo. The robots below were made with
  Gazebo Classic and still run in it."
- **Labels:** Discontinued, successor Gazebo (entry 12).

## Considered but not first

Robot software the robots here use, but not for the first import:
- **Cartographer**: stale (last commit 2024-01-05); t-robot and uni-wr2 use
  it. Second wave with "Stale".
- **EGO-Planner**: GPL-3.0, stale (2025-03-08); fast-drone-250,
  real-drone-400.
- **VINS-Fusion**: GPL-3.0, stale (2021-07-26); bundled in fast-drone-250.
- **FAST-LIO2**: GPL-2.0, stale (2024-07-23); bundled in real-drone-400.
- **D2SLAM**: no LICENSE file (README says LGPL-3), stale; omninxt's notes.
- **Fast-Drone-250**: no license file, stale; it is a robot on Robotheca,
  not a software entry.
- **Livox-SDK2 / livox_ros_driver2**: only listed files MIT; real-drone-400
  bundles a `livox_ros_driver` folder (version not read).
- **INAV**: one robot (esp-drone-2) bundles a copy of version 1.9.1.
- **Mission Planner**: GPL-3.0, Windows ground station for ArduPilot; one
  robot's notes; comes with ArduPilot's wave.
- **Fast DDS, Zenoh / rmw_zenoh, dora-rs**: middleware under or beside
  ROS 2; nothing for a beginner to do with them first.
- **Isaac Sim**: closed core, NVIDIA GPU only; listed with Isaac Lab's label
  first.

Beginner tools left for later:
- **DJITelloPy**: MIT but stale (2025-01-27).
- **DroneKit-Python**: stale, "MAINTAINERS NEEDED"; MAVSDK instead.
- **JetRacer**: stale since 2021.
- **CoppeliaSim**: the free app is for schools only.

Not first because of the license or the hardware:
- **No license**: Dummy-Robot, humanoid-gym, agibot_x1_train, HumanPlus,
  HEX, RealMan RM_API2, JAKA jaka_ros2, AUBO aubo_ros2_driver.
- **Non-commercial, research only**: FoundationPose, graspnet-baseline,
  HIMLoco, human2humanoid, Waymax, Bench2Drive, GalaxeaVLA, AgiBot
  World/GO-1.
- **Reference stacks (not buildable at home)**: Autoware, Apollo, ADORe
  and the drive-by-wire projects; openpilot needs a comma device and a
  supported car. They belong to the car wave.

Not in the survey, worth adding to it: RViz (configuration files in 18
robots), Foxglove (just1's notes), the Feetech/SCServo and Dynamixel servo
SDKs (LeRobot arms, micro-wheeled-leg-robot, miniloong).

## How this list was made (2026-10-14)

- **Sources:** `docs/SOFTWARE_PLAN.md`; the survey report and its notes
  (figures read on 2026-10-07); `docs/surveys/beginner-2026-10-11.md` for
  Donkeycar's README quote.
- **Database:** the development database (`robotheca-db`), SELECT queries
  only, on robots with `status='PUBLISHED' and not "localOnly"`: 196
  robots (the plan counted 165 on 2026-10-10). 84 state a framework in
  robot.yaml (arduino 41, ros2 20, ros 14, lerobot 6, micropython 2,
  openframeworks 1). 57 have at least one dependency file the plan reads
  in their stored file list.
- **Queries:**
  - frameworks: `select software->>'framework', count(*),
    string_agg(slug, ', ') from "Robot" where … group by 1`;
  - file names: `jsonb_array_elements("repoTree")` with a regular
    expression per project (for example `moveit`, `nav2`,
    `(^|/)platformio\.ini$`, `(^|/)(idf_component\.yml|sdkconfig)$`),
    each match then read by hand to drop bundled copies and look-alikes;
  - notes: `about::text ~* '<name>'`, each match read in context.
- **GitHub (6 reads of public raw files, 2026-10-14):** the LICENSE files
  of arduino/arduino-ide, espressif/arduino-esp32,
  platformio/platformio-core, espressif/esp-idf and
  micropython/micropython (default branch, not a pinned commit), and
  HomeBot's `requirements.txt` at its pinned commit 7c17ed6. No Gitee,
  AtomGit or OSHWHub access.
- **Limits:**
  - Robot links from file names and notes are leads for an editor, not
    the plan's automatic links; the importer must read the dependency
    files at the pinned commit.
  - Stored file lists are capped at 5,000 files, so counts are lower
    bounds.
  - Status, stars and releases are the survey's (2026-10-07); the weekly
    check refreshes them.
  - The 6 entries outside the survey still need their status and a pinned
    license read.
- **Added on 2026-10-14, after the owner's answers:** entry 39 (ROS 1), from
  the same database (14 robots with `framework: ros`) and ROS's end-of-life
  announcement.
