# The scout's third trial (11 November 2026, read only)

The owner's go of 2026-11-11: track B's tighter rule (4d4059d) on today's
GitHub searches, **read only**: the rule's own code (src/lib/scout/ at
4d4059d) run from a scratch folder beside the live code, through the
job's own steps (searchGitHub, knownRepos, withEvidence with
readEvidence), with nothing written (no survey entry, no ScoutRun row).
The rule was fitted on the second trial's 20 finds; this is its first
test on finds it has not seen. GitHub only; arXiv off.

## Counts

242 found; 42 already known (19 turned down, 21 in the queue, 2 on
Robotheca); **200 new, of which 60 read** (the daily reading limit,
SCOUT_EVIDENCE_READS); **6 kept, 54 left out** (43 no hardware outside
model folders, 11 not a build: 10 simulators or models, 1 collection);
no search failed.

## Kept (what the scout would add)

Possibly buildable (2):
1. **roboninecom/SO-ARM102** (CC-BY-4.0; CAD, parts list, print files):
   **already on Robotheca** as so-arm-102, stored under its old address
   roboninecom/SO-ARM-102 (renamed; GitHub forwards it, the weekly look
   noticed the move on 9 November). The "already known" check compares
   addresses, so a renamed repository comes back as new.
2. **enactic/openarm** (Apache-2.0; a parts list,
   website/static/file/hardware/bill-of-materials/…): OpenArm's main
   repository (its website and docs); batch 1 found no build files in
   enactic/openarm_hardware. Worth a person's look.

No licence found: ask the creator (4):
3. ihmcrobotics/ihmc-open-robotics-software: robotics **software**; kept
   for STL files under example-simulations/src/main/resources/models/…
   (a simulation's models, in a folder the rule does not see as one).
4. Natty093/RetoRoBorregos-Boboticos and 5. Neel7780/ROBOFEST_simulink:
   student simulation projects; kept for **one STL beside a URDF** at
   the top level.
6. sibbl08/Climbing-Robot: one STL in 3D_Printing/; no description; maybe
   a small real project.

## Left out (54)

**By name or description (11), none with any build file**: so the name
rule cost nothing here. JeanElsner/panda_mujoco, JonasLeininger/
simple_pybullet_openai_gym, juliodltv/simulation_vsss,
NavigatorPrime/Perabots-2025-Robot-Simulation, nurakk/
ros1_pybullet_mobile_robot, pdqs/URDF-Based-Differential-Drive-Robot,
proxymallick/ur5e_mujoco_control, qvd808/robot-simulation,
rkourdis/solo12_mujoco, Woolfrey/mujoco_ros2 (simulators or models);
softmata/horus (a collection).

**No hardware outside model folders (43)**: ROS and course repositories
with a URDF only (robot.urdf, my_robot.urdf…), and software with real
robots behind it whose hardware lives elsewhere: ROBOTIS turtlebot3,
open_manipulator and DynamixelSDK, ros-mobile-robots/diffbot,
openAMRobot/openamr-platform-sw, PythonRobotics, yarp, BowlerStudio,
Quadruped-PyMPC, and others.

## Reading

- **No real robot was dropped by its name.** Each of the 11 left out by
  name or description had no build file at all. The risk stays in
  principle: the rule drops a repository named "…-model",
  "…_description", "…-sim", "…-learning" before looking at its files.
- **Three things the rule still gets wrong**: a renamed repository
  already on Robotheca comes back as new (SO-ARM102); one STL beside a
  URDF makes a student simulation "hardware"; print files inside a
  simulation's resources (…/models/…) make software "hardware".
- Of 60 read, 1 new real robot worth a look (OpenArm's main repository),
  1 maybe (Climbing-Robot).

## Proposed for track B (the owner decides)

1. "Already known" by GitHub's repository id, or following a rename
   (SO-ARM102, mini-pupper's QuadrupedRobot → mini_pupper).
2. A name or description that says simulator or model drops a find
   only when it has no parts list and no CAD source outside model
   folders; otherwise it stays, marked for a person to read.
3. Print files alone count only when there are several (not one STL
   beside a URDF), and never inside a simulation's resources.

SCOUT stays off until the owner's yes.
