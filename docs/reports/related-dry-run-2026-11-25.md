# Related robots: the test again, with the new rule (25 November 2026)

The owner's request of 25 November: track A's Related robots at 1d56e72
(the owner's rule of 21 November, switched off: RELATED_OPEN = false) run
**read only** on the live data, after the deploy of 226f136, its two files
copied into the running worker for this run only. Nothing was written.
The same test as on 19 November (docs/reports/related-dry-run-2026-11-19.md);
the full output is in the lead's folder (related-1125.txt).

The rule: only LeRobot, ROS and ROS 2, and a servo or motor brand, link two
robots; robots of the same kind come first; a link through ROS or ROS 2
alone counts only between robots of the same kind. Arduino, MicroPython and
controller boards (Raspberry Pi, ESP32, Jetson, Teensy) no longer count.

## Totals

| | 19 November | 25 November |
|---|---|---|
| Listed robots read | 486 | 487 |
| Robots that would show a list | 269 | **100** |
| Picks | 1,338 | 445 |
| Robots sharing the same five with another robot | 116 in the largest group alone | **28, in 8 groups** |

The 445 picks by reason:

| Reason | Picks |
|---|---|
| Also runs ROS 2 | 226 |
| Also runs ROS | 91 |
| Also runs LeRobot | 76 |
| Also uses Dynamixel servos | 20 |
| Also uses Feetech servos | 16 |
| Also runs LeRobot and uses Feetech servos | 14 |
| Also uses T-Motor or CubeMars motors | 1 |
| Also runs ROS 2 and uses Feetech servos | 1 |

## The robots that still share the same five

The test prints the five largest groups (robots on the left of the colon
get the five on the right):

- **8 robots** (Aero Hand Open, ArduinoBot, ArmiKochan v2, EL-A3, G-Arm,
  MickRobot, Mockway Robot, PAR6) show BiDexHand, Giraffe, OpenEAI Arm,
  reBot DevArm B601-DM, Thor.
- **7 robots** (AIRA, Berkeley Humanoid Lite arm, the ACT vs Diffusion
  Policy delta robot, OpenK Arm, SO-ARM 102, TRLC-DK1, VeiLink Arm) show
  AM-ARM200, Dual Scorpion, Koch v1.1, PingTi Arm, SO-101.
- **3 robots** (Andino, Little Red Rover, T-Robot) show Bumperbot, Just1,
  Marpy, RC Wheel-leg, Reasonable Outdoor Mobile Robot.
- **2 robots** (AlohaScorpion, Shoggoth Mini) show AlohaMini2, Dual
  Scorpion, Koch v1.1, LeKiwi, SO-101.
- **2 robots** (GLDrone, ZiFly) show Agipix Quadrotor, Langostino, LIS
  Vision Flight, Super MAV, UniQuad.
- Three more groups of 2 (not printed by the test).

The groups that share the same five now hold a handful of robots each.
On 19 November the largest one held 116 robots of every kind, through
Arduino alone.

## Ten robots (the same ten as on 19 November)

- **SO-101**: Dual Scorpion, PingTi Arm ("Also runs LeRobot and uses
  Feetech servos"), Koch v1.1, AM-ARM200, SO-ARM 102 ("Also runs
  LeRobot"). The same kind first: LeKiwi, Bambot and AlohaMini2 left its
  list for arms.
- **LeKiwi**: Dual Scorpion, SO-101, PingTi Arm, Bambot (LeRobot and
  Feetech), AlohaMini2 (LeRobot). The same as on 19 November.
- **Koch v1.1**: Dual Scorpion, SO-101, PingTi Arm, AM-ARM200, SO-ARM 102
  (all "Also runs LeRobot"); its Dynamixel servos bring nothing in.
- **Mini Pupper**: Zuko, Yertle, ASTRA, BOTZO, HighTorque-MiniDog (all
  "Also runs ROS 2"), robot dogs only. On 19 November: an arm, a drone and
  others.
- **JPL Open Source Rover**: MuSHR, OpenMover, Really Useful Robot,
  HeRoSwarm v2, Wheel-legged (all "Also runs ROS"), rovers only. On 19
  November: arms and hands.
- **Upkie**: no list (it was the five "Also uses a Raspberry Pi"); its
  mjbots motors match no other listed robot.
- **AmazingHand**: no list (it was the 116 "Also runs Arduino").
- **4DOF Robot Arm**: no list (the same).
- **Agrofelis Agricultural Robot**: no list (the same).
- **Open Duck Mini v2**: no list, as on 19 November.

## What the lead sees

The lists that remain read as related: a robot dog shows robot dogs, a
rover shows rovers, the LeRobot arms show each other. Robots sharing the
same five fall from 116 in one group to 28 in 8 small groups. 100 robots
keep a list, as the lead estimated on 19 November. The rule is ready for track A to switch on after
the owner's yes; no code change is needed from this test.
