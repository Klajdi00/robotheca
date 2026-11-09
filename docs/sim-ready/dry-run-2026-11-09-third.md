# Sim-ready: the third dry run, the scout's second trial and the weekly look's trial (9 November 2026)

Run on the server by the lead after the deploy of 8a64b80 (track B's four
items live: the held models give no result, the 1 cm rule, the scout's
ranking, the weekly look), the owner's instruction of 2026-11-09. The
label stays off; SCOUT and WEEKLY_UPDATES stay off. The owner decides
each from these results.

## 1. The third Sim-ready dry run (read-only)

The stored measurements judged again with today's rule (no new physics
check: the measures are version 4, unchanged since the second run).

**64 published robots with a URDF: 24 pass, 40 fail** (the second run:
24 and 40, but not the same 24).

| Robot | Second run | Third run | Why |
|---|---|---|---|
| armsync | fail | **pass** | the 1 cm rule: 2 mm in the last half second |
| micro-dog | fail | **pass** | the 1 cm rule: 9 mm |
| open-mabel | fail | **pass** | the 1 cm rule: 5 mm (spin 10.3 is recorded, no longer judged) |
| openzero | fail | **pass** | the 1 cm rule: exactly 10 mm, which passes |
| popi | fail | **pass** | the 1 cm rule: 1 mm |
| miniloong | pass | **fail** | held model: a quadruped from its training code, not the RL Boy humanoid |
| coconuts | pass | **fail** | held model: a leg test bench, not the CocoNuts humanoid |
| homebot | pass | **fail** | held model: the SO-101 arm it carries, not HomeBot |
| panther-robot-arm | pass | **fail** | the 1 cm rule: a part drifted 2.4 cm in the last half second (end speed 0.06 m/s, under the old limit) |
| so-arm-102 | pass | **fail** | the 1 cm rule: 1.9 cm (end speed 0.11 m/s) |

**What the 1 cm rule changes, both ways**: it lets robots that shake in
place pass (five), and it fails two arms that the old speed limit let
through, whose parts slide slowly but steadily (about 4 to 5 cm a
second): they are not at rest at the end of the check. Whether a slow
drift like theirs should fail is the owner's call (the rule as approved:
"under 1 cm passes").

**The held models now get no pass**: miniloong, coconuts and homebot fail
with their held reason; bambot and alohamini2 fail as before (bambot's
URDF does not load; alohamini2's model is the earlier generation).

Why the 40 fail (first reason, grouped): 11 have joints with no motor and
no effort limit; 11 are still moving (more than 1 cm in the last half
second); 6 do not load in MuJoCo; 5 are held models or another robot's
model; 3 load only with adjusted physics; 2 come apart with adjusted
physics; 1 has parts with no valid mass; 1 has files too large to check.

**Own-model passes**: of the 24, open-quadruped stays doubtful (the
second run's note); the others are the robot's own model. Each new pass
still gets the "own model" check by eye before the label.

## 2. The scout's second trial (GitHub only)

240 found; 1 already on Robotheca, 1 in the queue, 19 turned down before;
**35 left out by the new rule** (no hardware files); **20 added** to
/admin/survey (the daily cap), 5 over the cap; no search failed.

**The 20, read by the lead** (each with its licence as GitHub's check
reported it, "?" when none; nothing is published):

- **Possibly buildable robots (3)**: OperationSmallKat/Marcos (the
  SmallKat quadruped, GPL-3.0-only, a parts list and STL files);
  wzli/SlabRobot (a parts list, STL, a URDF; no licence detected);
  kevinmcaleer/modulino_smars (STL and a URDF; no licence detected).
- **Simulation models of robots or objects, not builds (11)**:
  linqi-ye/robot-universe (a collection of URDF models),
  LitchiCheng/mujoco-learning, vikashplus/object_sim, furniture_sim and
  fetch_sim, roboticsleeds/mujoco-ur5-model, isri-aist/jvrc_mj_description,
  wirobotics-rih/allex_model (a commercial robot's model),
  NuCapybara/x2_human_mujoco (an exoskeleton model, unfinished),
  openroboto-ai/jev-robot-control and Steventian-wen/Robot-control (the
  same arm's model files).
- **Software or research code (6)**: cyberbotics/webots (a simulator),
  rohanpsingh/mc_mujoco, YilingQiao/diffarticulated, OpenTeleVision/AMO
  (already in the software catalogue), PsorTheDoctor/simulations,
  MirkoFerrati/aviz.

**Reading**: better than the first trial (which had one possible robot
in 20), but 17 of the 20 are still not robots one can build: a robot's
mesh files inside a model folder count as "hardware evidence" today.
**The lead's recommendation**: keep SCOUT off; track B counts only a
parts list, CAD source files or print files outside a model's folder
(description/, meshes/, assets/, MJCF scenes) as hardware, leaves out
simulators and model collections, and shows the licence beside each
find (a find without one cannot be listed). A third trial after that.

## 3. The weekly look: one tick, and every repository (read-only)

**One tick**, run by the lead while WEEKLY_UPDATES stays off: **40 robots
looked at: 38 unchanged, 2 re-reading** (400mm-quadcopter-model and
agipix-quadrotor: both changed their licence files and hundreds of
files). Their re-reads read the repositories (no AI used) and wait; with
the setting off no later tick moves them on, and a licence change always
waits for a person. AgiPIX is the creator Robotheca opened a licence
issue with on 31 October: its new LICENSE is worth a read by a person.

**Every published GitHub robot's repository** (482, read through
GitHub's API): **none gone; 2 moved** (renamed; GitHub forwards the old
addresses, so nothing is broken today):

- mini-pupper: mangdangroboticsclub/QuadrupedRobot → mangdangroboticsclub/mini_pupper
- so-arm-102: roboninecom/SO-ARM-102 → roboninecom/SO-ARM102

(Thing Tendon Hand, moved by hand tonight, now answers.)

## For the owner

1. **The two slowly drifting arms** (panther-robot-arm 2.4 cm,
   so-arm-102 1.9 cm in the last half second): (a) they fail, as the 1 cm
   rule now says, or (b) the limit becomes 3 cm, which passes them but
   also lets more movement through. **The lead recommends (a)**: a part
   still sliding after 3 seconds is not at rest.
2. **The Sim-ready label**: **not yet**, the lead recommends: first (1),
   then the "own model" check by eye on the five new passes (armsync,
   micro-dog, open-mabel, openzero, popi); then the label, on the
   owner's go.
3. **SCOUT**: keep it off until the hardware rule is tightened (above).
4. **WEEKLY_UPDATES**: on, the lead recommends: the tick behaved as
   designed (38 unchanged, 2 waiting for a person, nothing published by
   itself, no AI spent on the reads), and the repository check found the
   two renames. The watch: the batch budget's first week.

## Every robot (the third run, as printed)

```
64 published robots with a URDF: 24 pass, 40 fail, 0 not checked yet.
Why they fail (first reason, grouped):
  11  N joints have no motor and no effort limitN
  11  It was still moving after N seconds (a part moved N cm in the last half second)N
  3  MuJoCo loads it only with adjusted physics (its masses, inertias or meshes as written are 
  2  MuJoCo couldn't read the URDF: Loading error: Error: size N must be positive in geom
Eleme
  1  Its model, AlohaMiniN/simulation/src/Aloha/urdf/AlohaNurdf, is AlohaMiniN, the earlier gen
  1  MuJoCo couldn't read the URDF: Loading error: XML Error: bad format in attribute 'xyz'
Ele
  1  It loads in MuJoCo with adjusted physics, but its parts come apart there (checked by eye, 
  1  Its model, hardware/benchmark/robotNurdf, is a leg test bench, not the CocoNuts humanoid (
  1  Its model, hardware/structure/URDF/SON/soN_new_calibNurdf, is the SO-N arm it carries, not
  1  It loads in MuJoCo with adjusted physics, but its legs come apart from its body there (che
  1  MuJoCo couldn't read the URDF: Loading error: Error: Error opening file 'package:/miniarm_
  1  Its model, 训练代码/OmniBotCtrl/resources/tinymal/urdf/realNurdf, is a quadruped from its trai
  1  N moving parts have no valid mass or inertiaN
  1  MuJoCo couldn't read the URDF: Loading error: XML Error: repeated element: 'material'
Elem
  1  MuJoCo couldn't read the URDF: Loading error: Error: decoder failed for mesh file 'mN_IMCP
  1  The original files are too large
  1  MuJoCo reads STL and OBJ meshes only: src/simulation/mani_skill/assets/robots/ARX-XN/meshe
---
PASS     6-dof-robotic-arm (moved 0.12 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 1.30 kg, 6 joints, 6 driven)
FAIL     aero-hand-open: 16 joints have no motor and no effort limit. (moved 0.08 m, last half second's drift 2 mm, end speed 0.68 m/s, spin 21.7 rad/s, mass 0.07 kg, 16 joints, 0 driven)
FAIL     aharobot: 18 joints have no motor and no effort limit. (moved 0.09 m, last half second's drift 1 mm, end speed 2.29 m/s, spin 75.5 rad/s, mass 4.62 kg, 18 joints, 0 driven)
FAIL     alohamini2: Its model, AlohaMini1/simulation/src/Aloha/urdf/Aloha.urdf, is AlohaMini1, the earlier generation (its README, 2026-11-08). (moved 0.56 m, last half second's drift 1 mm, end speed 0.00 m/s, spin 0.1 rad/s, mass 3.34 kg, 16 joints, 0 driven)
FAIL     am-arm200: 7 joints have no motor and no effort limit. (moved 0.04 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 1.96 kg, 7 joints, 0 driven)
PASS     armikochan-v2-8-axis-arm (moved 0.52 m, last half second's drift 2 mm, end speed 0.07 m/s, spin 0.9 rad/s, mass 1.40 kg, 10 joints, 10 driven)
PASS     armsync (moved 0.79 m, last half second's drift 2 mm, end speed 2.35 m/s, spin 4.7 rad/s, mass 3.76 kg, 6 joints, 6 driven)
PASS     asimov-1 (moved 0.32 m, last half second's drift 1 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 33.09 kg, 39 joints, 39 driven)
FAIL     balancio-kit: 4 joints have no motor and no effort limit. (moved 0.00 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 2.32 kg, 4 joints, 0 driven)
FAIL     bambot: MuJoCo couldn't read the URDF: Loading error: XML Error: bad format in attribute 'xyz'
Element 'origin', line 27

 (no physics result)
PASS     berkeley-humanoid-lite-arm-bhl-v1-5 (moved 0.04 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 4.43 kg, 14 joints, 14 driven)
FAIL     bidexhand: 26 joints have no motor and no effort limit. (moved 0.10 m, last half second's drift 3 mm, end speed 1.49 m/s, spin 23.1 rad/s, mass 0.08 kg, 26 joints, 0 driven)
FAIL     botzo: It was still moving after 3 seconds (a part moved 1.2 cm in the last half second). | 12 joints have no motor and no effort limit. (moved 0.17 m, last half second's drift 12 mm, end speed 6.74 m/s, spin 54.8 rad/s, mass 0.61 kg, 12 joints, 0 driven)
FAIL     cambot: It loads in MuJoCo with adjusted physics, but its parts come apart there (checked by eye, 2026-11-04). (no physics result)
FAIL     coconuts: Its model, hardware/benchmark/robot.urdf, is a leg test bench, not the CocoNuts humanoid (its README, 2026-11-08). (moved 0.02 m, last half second's drift 0 mm, end speed 0.02 m/s, spin 0.2 rad/s, mass 0.42 kg, 6 joints, 6 driven)
PASS     d1-quadruped (moved 0.13 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 7.82 kg, 12 joints, 12 driven)
PASS     el-a3 (moved 0.01 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 2.46 kg, 6 joints, 6 driven)
FAIL     faze4-robotic-arm: 6 joints have no motor and no effort limit. (moved 0.12 m, last half second's drift 1 mm, end speed 0.00 m/s, spin 0.1 rad/s, mass 7.35 kg, 6 joints, 0 driven)
FAIL     giraffe: It was still moving after 3 seconds (a part moved 16.2 cm in the last half second). (moved 0.41 m, last half second's drift 162 mm, end speed 0.83 m/s, spin 5.0 rad/s, mass 2.21 kg, 6 joints, 6 driven)
PASS     hexapod (moved 0.05 m, last half second's drift 0 mm, end speed 0.26 m/s, spin 2.1 rad/s, mass 0.92 kg, 18 joints, 18 driven)
PASS     hightorque-minidog (moved 0.01 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 2.51 kg, 12 joints, 12 driven)
FAIL     homebot: Its model, hardware/structure/URDF/SO101/so101_new_calib.urdf, is the SO-101 arm it carries, not HomeBot (its README, 2026-11-08). (moved 0.02 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 0.63 kg, 6 joints, 6 driven)
FAIL     hopejr: MuJoCo couldn't read the URDF: Loading error: Error: size 0 must be positive in geom
Element name '', id 43
 (no physics result)
FAIL     humblearm: It was still moving after 3 seconds (a part moved 3.0 cm in the last half second). | 6 joints have no motor and no effort limit. (moved 0.28 m, last half second's drift 30 mm, end speed 0.14 m/s, spin 1.4 rad/s, mass 0.18 kg, 6 joints, 0 driven)
FAIL     k2-biped: It loads in MuJoCo with adjusted physics, but its legs come apart from its body there (checked by eye, 2026-11-04). (no physics result)
FAIL     lekiwi: 9 joints have no motor and no effort limit. (moved 0.02 m, last half second's drift 2 mm, end speed 0.44 m/s, spin 10.8 rad/s, mass 9.39 kg, 9 joints, 0 driven)
PASS     lelamp (moved 0.01 m, last half second's drift 0 mm, end speed 0.01 m/s, spin 0.0 rad/s, mass 1.14 kg, 5 joints, 5 driven)
PASS     little-red-rover (moved 0.00 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 0.12 kg, 2 joints, 2 driven)
FAIL     manuel-1-0: 6 joints have no motor and no effort limit. (moved 0.31 m, last half second's drift 6 mm, end speed 0.01 m/s, spin 0.0 rad/s, mass 10.33 kg, 6 joints, 0 driven)
PASS     micro-dog (moved 0.05 m, last half second's drift 9 mm, end speed 2.80 m/s, spin 43.1 rad/s, mass 0.50 kg, 12 joints, 12 driven)
FAIL     mini-arm: MuJoCo couldn't read the URDF: Loading error: Error: Error opening file 'package:/miniarm_description/meshes/electronics_link.STL'
 (no physics result)
FAIL     miniloong: Its model, 训练代码/OmniBotCtrl/resources/tinymal/urdf/real.urdf, is a quadruped from its training code, not the RL Boy humanoid (its README, 2026-11-08). (moved 0.03 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 3.74 kg, 12 joints, 12 driven)
PASS     mockway-robot (moved 0.00 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 2.21 kg, 6 joints, 6 driven)
FAIL     nanoloong-bipedal: It was still moving after 3 seconds (a part moved 2.8 cm in the last half second). (moved 0.42 m, last half second's drift 28 mm, end speed 15.32 m/s, spin 149.2 rad/s, mass 5.42 kg, 10 joints, 10 driven)
FAIL     normacore: MuJoCo loads it only with adjusted physics (its masses, inertias or meshes as written are refused). | It was still moving after 3 seconds (a part moved 13.3 cm in the last half second). (moved 0.74 m, last half second's drift 133 mm, end speed 4.42 m/s, spin 40.1 rad/s, mass 0.52 kg, 10 joints, 10 driven)
FAIL     open-duck-mini-v2: 5 moving parts have no valid mass or inertia. (moved 0.03 m, last half second's drift 1 mm, end speed 0.01 m/s, spin 0.1 rad/s, mass 2.06 kg, 16 joints, 16 driven)
FAIL     openeai-arm: 6 joints have no motor and no effort limit. (moved 0.05 m, last half second's drift 1 mm, end speed 0.00 m/s, spin 0.2 rad/s, mass 4.81 kg, 6 joints, 0 driven)
FAIL     openfigure: It was still moving after 3 seconds (a part moved 8.6 cm in the last half second). (moved 0.83 m, last half second's drift 86 mm, end speed 0.51 m/s, spin 5.7 rad/s, mass 83.64 kg, 20 joints, 20 driven)
PASS     open-mabel (moved 0.91 m, last half second's drift 5 mm, end speed 0.35 m/s, spin 10.3 rad/s, mass 30.79 kg, 60 joints, 60 driven)
PASS     open-quadruped (moved 0.01 m, last half second's drift 1 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 1.54 kg, 12 joints, 12 driven)
PASS     openzero (moved 0.24 m, last half second's drift 10 mm, end speed 2.26 m/s, spin 10.4 rad/s, mass 4.40 kg, 10 joints, 10 driven)
FAIL     panther-robot-arm: It was still moving after 3 seconds (a part moved 2.4 cm in the last half second). (moved 0.16 m, last half second's drift 24 mm, end speed 0.06 m/s, spin 0.5 rad/s, mass 3.67 kg, 8 joints, 8 driven)
FAIL     par6-collaborative-robot-arm: It was still moving after 3 seconds (a part moved 2.5 cm in the last half second). | 2 sliding joints have no limits. | 8 joints have no motor and no effort limit. (moved 0.38 m, last half second's drift 25 mm, end speed 0.05 m/s, spin 0.0 rad/s, mass 2.57 kg, 8 joints, 0 driven)
PASS     parol6 (moved 0.17 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 2.36 kg, 6 joints, 6 driven)
FAIL     pingti-arm: It was still moving after 3 seconds (a part moved 1.3 cm in the last half second). | 1 joint has no motor and no effort limit. (moved 0.40 m, last half second's drift 13 mm, end speed 3.52 m/s, spin 13.4 rad/s, mass 6.89 kg, 6 joints, 5 driven)
PASS     popi (moved 0.11 m, last half second's drift 1 mm, end speed 0.52 m/s, spin 3.4 rad/s, mass 48.76 kg, 12 joints, 12 driven)
FAIL     poppy-humanoid: It was still moving after 3 seconds (a part moved 3.6 cm in the last half second). (moved 0.19 m, last half second's drift 36 mm, end speed 6.75 m/s, spin 107.0 rad/s, mass 2.42 kg, 25 joints, 25 driven)
FAIL     puguette: MuJoCo couldn't read the URDF: Loading error: XML Error: repeated element: 'material'
Element 'material', line 19

 (no physics result)
PASS     qmini (moved 0.03 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 6.37 kg, 10 joints, 10 driven)
FAIL     rapid-hand: MuJoCo couldn't read the URDF: Loading error: Error: decoder failed for mesh file 'm5_IMCPF.stl'
Element name 'm5_IMCPF', id 5
stl_decoder: number of faces should be between 1 and 200000 in STL file 'm5_IMCPF.stl'; perhaps this is an ASCII file?
 (no physics result)
FAIL     raven: 3 joints have no motor and no effort limit. (moved 0.06 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 1.46 kg, 3 joints, 0 driven)
PASS     rebot-devarm-b601-dm (moved 0.02 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 4.24 kg, 8 joints, 8 driven)
PASS     roboto-origin (moved 0.04 m, last half second's drift 1 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 28.24 kg, 23 joints, 23 driven)
PASS     so-101 (moved 0.00 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 0.63 kg, 6 joints, 6 driven)
FAIL     so-arm-102: It was still moving after 3 seconds (a part moved 1.9 cm in the last half second). (moved 0.42 m, last half second's drift 19 mm, end speed 0.11 m/s, spin 0.5 rad/s, mass 0.71 kg, 7 joints, 7 driven)
FAIL     spot-micro-leika: MuJoCo loads it only with adjusted physics (its masses, inertias or meshes as written are refused). | 12 joints have no motor and no effort limit. (moved 0.00 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 0.50 kg, 12 joints, 0 driven)
FAIL     thing-tendon-hand: The original files are too large (no physics result)
FAIL     tinkerv2: It was still moving after 3 seconds (a part moved 2.8 cm in the last half second). (moved 0.42 m, last half second's drift 28 mm, end speed 15.32 m/s, spin 149.2 rad/s, mass 5.42 kg, 10 joints, 10 driven)
PASS     tiptoe (moved 0.02 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 3.81 kg, 6 joints, 6 driven)
FAIL     toddlerbot: 5 joints have no motor and no effort limit. (moved 0.54 m, last half second's drift 3 mm, end speed 0.01 m/s, spin 0.1 rad/s, mass 3.45 kg, 44 joints, 39 driven)
FAIL     u-arm: MuJoCo reads STL and OBJ meshes only: src/simulation/mani_skill/assets/robots/ARX-X5/meshes/camera_base.glb (no physics result)
FAIL     wheelleg-fullstack-challenge-robot: MuJoCo loads it only with adjusted physics (its masses, inertias or meshes as written are refused). | 8 joints have no motor and no effort limit. (moved 0.00 m, last half second's drift 0 mm, end speed 0.00 m/s, spin 0.0 rad/s, mass 1.10 kg, 8 joints, 0 driven)
PASS     yao (moved 0.11 m, last half second's drift 5 mm, end speed 0.01 m/s, spin 0.0 rad/s, mass 11.27 kg, 7 joints, 7 driven)
FAIL     zuko: MuJoCo couldn't read the URDF: Loading error: Error: size 0 must be positive in geom
Element name '', id 1
 (no physics result)
```
