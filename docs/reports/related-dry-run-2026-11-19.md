# Related robots: the dry run on the live data (19 November 2026)

The owner's go of 19 November: track A's Related robots (52bbe86, switched
off) run **read only** on the live data, its code copied into the running
worker for this run only. Nothing was written. Live code 120a861; the
three files the picks read (src/lib/media/brands.ts, frameworks.ts,
visibility.ts) are the same on main, so tonight's deploy changes nothing
here.

## Totals

486 listed robots read; **269 would show a list**; 1,338 picks: 1,078
through the software framework alone, 128 through a main part alone, 132
through both.

The reasons shown, by count:

| Reason | Picks |
|---|---|
| Also runs Arduino | 612 |
| Also runs ROS 2 | 223 |
| Also runs ROS | 130 |
| Also runs LeRobot | 70 |
| Also runs Arduino and uses an ESP32 | 70 |
| Also uses a Raspberry Pi | 55 |
| Also runs micropython | 43 |
| Also uses an ESP32 | 29 |
| Also uses Dynamixel servos | 20 |
| Also runs LeRobot and uses Feetech servos | 20 |
| Also runs ROS 2 and uses a Raspberry Pi | 19 |
| Also uses an NVIDIA Jetson | 13 |
| Also runs Arduino and uses an Arduino | 12 |
| Also uses Feetech servos | 10 |
| Also runs ROS 2 and uses an ESP32 | 6 |
| Also runs micropython and uses a Raspberry Pi | 2 |
| Also runs ROS 2 and uses Feetech servos | 2 |
| Also uses T-Motor or CubeMars motors | 1 |
| Also runs Arduino and uses a Teensy | 1 |

## The lists repeat

Ties go by the buildability score, then the name, so robots sharing only
one broad link all get the same five:

- **116 robots** (framework Arduino) show the same five: FloatingFace, Hand
  Exoskeleton, Sawppy the Rover, Rotary Inverted Pendulum, KOROBO (2.1
  Gen). AmazingHand, a 4-DOF arm and an agricultural robot all get them.
- **39 robots** (ROS 2): Giraffe, MABEL, Just1, reBot DevArm B601-DM,
  Agipix Quadrotor (a drone, for a robot dog among others).
- **21 robots** (ROS): JPL Open Source Rover, HumbleArm, RAPID Hand, POPI,
  Panther Robot Arm.
- **11 robots** (a Raspberry Pi only): MABEL, LeKiwi, Microban, Sawppy,
  LazyBot.
- **11 robots** (LeRobot): Dual Scorpion, SO-101, AlohaMini2, LeKiwi, Koch
  v1.1, which reads well.

## Ten robots

- **SO-101**: Dual Scorpion, LeKiwi, PingTi Arm, Bambot ("Also runs
  LeRobot and uses Feetech servos"), AlohaMini2 ("Also runs LeRobot").
- **LeKiwi**: Dual Scorpion, SO-101, PingTi Arm, Bambot (LeRobot and
  Feetech), AlohaMini2 (LeRobot).
- **Koch v1.1**: Dual Scorpion, SO-101, AlohaMini2, LeKiwi, PingTi Arm (all
  "Also runs LeRobot"); its Dynamixel parts bring nothing in.
- **Mini Pupper**: Giraffe, MABEL, Just1, reBot DevArm B601-DM, Agipix
  Quadrotor (all "Also runs ROS 2").
- **JPL Open Source Rover**: HumbleArm, RAPID Hand, POPI, Panther Robot
  Arm, a tendon-driven continuum robot (all "Also runs ROS").
- **Upkie**: MABEL, LeKiwi, Microban, Sawppy the Rover, LazyBot (all "Also
  uses a Raspberry Pi"); its mjbots motors match no other listed robot.
- **AmazingHand**: FloatingFace, Hand Exoskeleton, Sawppy the Rover, Rotary
  Inverted Pendulum, KOROBO (all "Also runs Arduino").
- **4DOF Robot Arm**: the same five, "Also runs Arduino".
- **Agrofelis Agricultural Robot**: the same five, "Also runs Arduino".
- **Open Duck Mini v2, PAROL6, OpenArm, Otto**: no list (no framework and
  no main part recognised).

## What the lead recommends (for the owner, then track A)

"Also uses an Arduino" does not read as related, and neither does "Also
runs Arduino" (the Arduino framework is 612 of the 1,338 picks), MicroPython
or a controller board (Raspberry Pi, ESP32, Jetson, Teensy). Keep only
robot frameworks (LeRobot, ROS, ROS 2) and servo or motor brands, and among
robots with the same link, put the same type first, so a robot dog's list
holds robot dogs before a drone. About **100 robots** would keep a list
(101 have at least one pick through LeRobot, ROS or a servo or motor brand
today). Track A changes pick.ts and its test; the lead runs this again
before it is switched on.
