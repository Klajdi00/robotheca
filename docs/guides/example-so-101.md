# Example: SO-101, step by step (2026-10-31)

The example of docs/GUIDES_PLAN.md, the owner's yes of 2026-10-31. **Not on
the site.** What the owner approves is the list of differences at the end;
the steps are here to show what a builder would read.

## How it was made

- Sources, read through the GitHub API at pinned commits, licences read from
  their files: TheRobotStudio/SO-ARM100 @ 5f6d2b8, README.md (Apache-2.0),
  for the parts and the printing; huggingface/lerobot @ 3f797de,
  docs/source/so101.mdx (Apache-2.0), for the software, the motors, the
  assembly and the calibration (SO-101's own steps 3 to 6 link there).
- 14 original sections, each rewritten by claude-sonnet-5-5 into steps (35 steps), then checked twice:
  in code (every number, size, ID, port and code block of the section must
  be in the steps, copied exactly, and nothing else), then by a second model
  pass that compares the section and the steps and lists every difference.
  A section with a problem is written again (up to two rounds) and the
  version with the fewest problems is kept.
- The parts table of the README is not rewritten: the robot page already
  shows it as "What to buy", read from the same file. The step points there.
- The 11 videos are on huggingface.co (not GitHub): they are links here.
  Showing them inside the page would load files from huggingface.co, which
  /privacy does not list: a later decision, not part of this example.

## Measured AI cost

- This version: $0.57 (writing $0.30, 24 calls; checking $0.27, 24 calls; 107890 tokens in, 35099 out).
- A first try, before the rules were tightened: $0.62. Spent on the example in all: $1.19.
- The cost follows a guide's length: SO-101's two sources are about
  41,000 characters (README 26,524, so101.mdx 14,852).

---

## SO-101, step by step

> Adapted by Robotheca from the build guides of TheRobotStudio
> (github.com/TheRobotStudio/SO-ARM100, commit 5f6d2b8) and Hugging Face
> (github.com/huggingface/lerobot, docs/source/so101.mdx, commit 3f797de):
> rewritten into steps. Changes may contain mistakes: the originals are the
> reference, linked from every step. License of the originals: Apache-2.0.

### 1. Understand the leader and follower arm parts

1. Note that the follower arm and leader arm for this teleoperation setup use almost the same off-the-shelf parts (except for the motors).
2. Buy from the Parts for Two Arms list below if you plan on creating the classic teleoperation set up to be used with the `LeRobot` library.
3. Note that links are only available for US, EU, CN, and JP for now.
4. If you find links for other countries, create an issue or PR so that they are added to the list.
5. Note that prices and items may vary depending on geographic location.

In the original: [Sourcing Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L66-L104)

### 2. Choose the follower arm motor voltage (STS3215)

**You need:** STS3215 motors for the follower arm.

1. Note that the STS3215 motors for the follower arm come in two sizes.
2. Note that the 7.4V version has a stall torque of 16.5kg.cm at 6V (and likely slightly less for a 5V power supply).
3. Note that the 12V version has a stall torque of 30kg.cm.
4. Use the 7.4V version if it is sufficient; it was found to be sufficient.
5. If you would like more powerful motors, buy the 12V version at https://www.alibaba.com/product-detail/6PCS-12V-30KG-STS3215-High-Torque_1601216757543.html.
6. If you buy the 12V version, also buy a 12V 5A+ power supply instead of a 5V one.
7. Note that the leader arm is always 7.4V for the SO101.

> **Note:** Important: if you buy the 12V motors for the follower arm, you will also have to buy a 12V 5A+ power supply instead of a 5V one.

> **Note:** The leader arm is always 7.4V for the SO101.

In the original: [Sourcing Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L66-L104)

### 3. Buy the parts for two arms (follower and leader setup)

**You need:** Parts for Two Arms (see the parts list, "What to buy", on the robot page); All six STS3215 servos for the SO-101 leader arm: 3 × 1/147 gear (C046), 2 × 1/191 gear (C044), 1 × 1/345 gear (C001).

1. Buy the parts in the Parts for Two Arms table (the parts list, "What to buy", on the robot page).
2. Optionally, buy all six STS3215 servos needed for the SO-101 leader arm in a single bundle on Alibaba: https://www.alibaba.com/product-detail/6PCS-7-4V-STS3215-Servos-for_1601428584027.html?spm=a2747.product_manager.0.0.757c2c3clU7uH3.
3. Note that the bundle contains 3 × 1/147 gear (C046), 2 × 1/191 gear (C044), 1 × 1/345 gear (C001).

In the original: [Sourcing Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L66-L104)

### 4. Buy the parts for one follower arm

**You need:** Parts for One Follower Arm (see the parts list, "What to buy", on the robot page); Phillips head screwdrivers, sizes #0 and #1.

1. Buy the parts in the Parts for One Follower Arm table (the parts list, "What to buy", on the robot page).
2. Note that you do not need to use the exact screwdriver set listed.
3. It is highly recommended to have phillips head screwdriver sizes #0 and #1 for easiest screw installation and removal.
4. Note that these are both standard sizes which will likely appear in most small screwdriver sets.

In the original: [Sourcing Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L66-L104)

### 5. Step 1: Choose a Printer

**You need:** FDM 3D printer.

1. Use a printer that can print the STL files; they are ready to print on many FDM printers.
2. Use the tested and suggested settings below (others may work).
3. Set the material to PLA+.
4. Set the nozzle diameter and precision to a 0.4mm nozzle at 0.2mm layer height, or a 0.6mm nozzle at 0.4mm layer height.
5. Set the infill density to 15%.
6. Sample printers: Prusa MINI+ (https://www.prusa3d.com/product/original-prusa-mini-semi-assembled-3d-printer-4/), UP Plus 2 (https://shop.tiertime.com/product/tiertime-up-plus-2-3d-printer/), Creality Ender 3 (https://www.amazon.com/Comgrow-Creality-Ender-Aluminum-220x220x250mm/dp/B07BR3F9N6/), Bambu Lab A/P/X-series (https://bambulab.com).

In the original: [Printing the Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L106-L183)

### 6. Step 2: Set up the Printer

**You need:** Printer; Filament; Standard glue stick (if your printer recommends it).

1. Ensure that the printer is calibrated and the bed level is correctly set using the printer specific instructions.
2. Clean the print bed, making sure it is free from dust, or grease.
3. If cleaning the bed using water, or other liquid, dry the bed.
4. If your printer recommends it, use a standard glue stick and apply a thin, even layer of glue across the print area of the bed.
5. Load the printer filament using printer specific instructions.
6. Ensure the printer settings match the ones suggested above (most printers have multiple settings so choose the ones that most closely match).
7. Set for supports everywhere but ignore slopes greater than 45 degrees to the horizontal.

> **Note:** Avoid clumping or uneven application of the glue.

> **Note:** There should be no supports in the screw holes with horizontal axes.

In the original: [Printing the Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L106-L183)

### 7. Step 3: Check Printer Accuracy

**You need:** STS3215 servo, or a standard 4x2 lego block.

1. Open the Gauges folder: STL/Gauges. It has two types of gauges, one to check the size of print against a standard 4x2 lego block and one against a STS3215 servo.
2. If you have a STS3215 servo, print Gauge Zero: STL/Gauges/Gauge_0.STL
3. If you have a STS3215 servo, print Gauge Tight: STL/Gauges/Gauge_tight_1.STL
4. If you have a standard lego block, print Gauge Zero: STL/Gauges/Lego_Size_Test_02_zero.STL
5. If you have a standard lego block, print Gauge -0.1: STL/Gauges/Lego_Size_Test_02_minuspoint1.STL
6. Test the gauge 0 against your given object (Lego or Servo). The fit should be similar to this tutorial: https://youtu.be/dss8E3DG2rA
7. If the fit is appropriate, go onto Step 4.
8. Otherwise, change your printer settings and try again or create an issue.

In the original: [Printing the Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L106-L183)

### 8. Step 4: Print the Parts

**You need:** Follower file; Leader file.

1. Know that all the parts for the leader or follower are already contained in a single file, correctly orientated for z upwards to minimize supports.
2. For printer bed sizes of 220mmx220mm (such as the Ender), print the Follower: STL/SO101/Follower/Ender_Follower_SO101.stl
3. For printer bed sizes of 220mmx220mm (such as the Ender), print the Leader: STL/SO101/Leader/Ender_Leader_SO101.stl
4. For printer bed sizes of 205mm x 250mm (such as the Prusa/Up), print the Follower: STL/SO101/Follower/Prusa_Follower_SO101.stl
5. For printer bed sizes of 205mm x 250mm (such as the Prusa/Up), print the Leader: STL/SO101/Leader/Prusa_Leader_SO101.stl

In the original: [Printing the Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L106-L183)

### 9. Individual Part Files: Common Parts

1. Use these individual files if you need them (the section lists them in a collapsible 'Individual Part Files' section).
2. Base_motor_holder_SO101.stl: STL/SO101/Individual/Base_motor_holder_SO101.stl
3. Base_SO101.stl: STL/SO101/Individual/Base_SO101.stl
4. Motor_holder_SO101_Base.stl: STL/SO101/Individual/Motor_holder_SO101_Base.stl
5. Motor_holder_SO101_Wrist.stl: STL/SO101/Individual/Motor_holder_SO101_Wrist.stl
6. Under_arm_SO101.stl: STL/SO101/Individual/Under_arm_SO101.stl
7. Upper_arm_SO101.stl: STL/SO101/Individual/Upper_arm_SO101.stl
8. Rotation_Pitch_SO101.stl: STL/SO101/Individual/Rotation_Pitch_SO101.stl
9. Wrist_Roll_Pitch_SO101.stl: STL/SO101/Individual/Wrist_Roll_Pitch_SO101.stl
10. WaveShare_Mounting_Plate_SO101.stl: STL/SO101/Individual/WaveShare_Mounting_Plate_SO101.stl

In the original: [Printing the Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L106-L183)

### 10. Individual Part Files: Leader-Specific Parts

1. Handle_SO101.stl: STL/SO101/Individual/Handle_SO101.stl
2. Trigger_SO101.stl: STL/SO101/Individual/Trigger_SO101.stl
3. Wrist_Roll_SO101.stl: STL/SO101/Individual/Wrist_Roll_SO101.stl

In the original: [Printing the Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L106-L183)

### 11. Individual Part Files: Follower-Specific Parts

1. Moving_Jaw_SO101.stl: STL/SO101/Individual/Moving_Jaw_SO101.stl
2. Wrist_Roll_Follower_SO101.stl: STL/SO101/Individual/Wrist_Roll_Follower_SO101.stl

In the original: [Printing the Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L106-L183)

### 12. Step 5: Remove Supports

**You need:** Putty knife.

1. After the print is done, use a putty knife to scrape the parts off the print bed.
2. Remove any support material from parts.

In the original: [Printing the Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L106-L183)

### 13. Don't Own a 3D printer?

1. Go to the printing services page: ./3DPRINT.md

In the original: [Printing the Parts](https://github.com/TheRobotStudio/SO-ARM100/blob/5f6d2b876a53a4872e405b991dd925556c9e38a4/README.md#L106-L183)

### 14. Install LeRobot

1. Follow the Installation Guide at ./installation to install LeRobot.

In the original: [Install LeRobot 🤗](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L23-L31)

### 15. Install the Feetech SDK

1. You need to install the Feetech SDK in addition to the Installation Guide instructions.
2. Run the command below if you installed LeRobot from source.
3. If you installed LeRobot from PyPI, run the PyPI command below instead.

*Command:*

```bash
pip install -e ".[feetech]"
```

*If you installed LeRobot from PyPI:*

```bash
pip install 'lerobot[feetech]'
```

In the original: [Install LeRobot 🤗](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L23-L31)

### 16. Check which motor goes in which joint

**You need:** 6x STS3215 motors with 1/345 gearing (follower arm); Three differently geared motors (leader arm).

1. Use 6x STS3215 motors with 1/345 gearing for the follower arm.
2. Use three differently geared motors for the leader arm, so it can both sustain its own weight and be moved without requiring much force.
3. Pick the motor for each leader-arm joint from the table below: Base / Shoulder Pan is motor 1 with gear ratio 1 / 191.
4. Shoulder Lift is motor 2 with gear ratio 1 / 345.
5. Elbow Flex is motor 3 with gear ratio 1 / 191.
6. Wrist Flex is motor 4 with gear ratio 1 / 147.
7. Wrist Roll is motor 5 with gear ratio 1 / 147.
8. Gripper is motor 6 with gear ratio 1 / 147.

In the original: [Step-by-Step Assembly Instructions](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L33-L44)

### 17. 1. Find the USB ports associated with each arm

**You need:** MotorBus (bus servo adapter); USB cable; Computer; Power.

1. Connect MotorBus to your computer via USB and power, to find the port for each bus servo adapter.
2. On Linux, you might need to give access to the USB ports first by running the commands below (Linux only).
3. Run the script below.
4. Disconnect the MotorBus when prompted.
5. Note the port the script reports as the port of this MotorsBus; it corresponds to your leader or follower arm.

*Linux only: give access to the USB ports (you might need this):*

```bash
sudo chmod 666 /dev/ttyACM0
sudo chmod 666 /dev/ttyACM1
```

*Command:*

```bash
lerobot-find-port
```

*Example output on Mac:*

```text
Finding all available ports for the MotorBus.
['/dev/tty.usbmodem575E0032081', '/dev/tty.usbmodem575E0031751']
Remove the USB cable from your MotorsBus and press Enter when done.

[...Disconnect corresponding leader or follower arm and press Enter...]

The port of this MotorsBus is /dev/tty.usbmodem575E0032081
Reconnect the USB cable.
```

*Example output on Linux:*

```text
Finding all available ports for the MotorBus.
['/dev/ttyACM0', '/dev/ttyACM1']
Remove the usb cable from your MotorsBus and press Enter when done.

[...Disconnect corresponding leader or follower arm and press Enter...]

The port of this MotorsBus is /dev/ttyACM1
Reconnect the USB cable.
```

> **Note:** On Linux, you might need to give access to the USB ports by running the sudo chmod commands before running the script.

> **Note:** On Mac, the found port in the example is /dev/tty.usbmodem575E0032081, corresponding to your leader or follower arm.

> **Note:** On Linux, the found port in the example is /dev/ttyACM1, corresponding to your leader or follower arm.

In the original: [1. Find the USB ports associated with each arm](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L48-L100)

### 18. Understand why motor ids and baudrates must be set

1. Know that each motor is identified by a unique id on the bus.
2. Know that brand new motors usually come with a default id of `1`.
3. Set a unique, different id on each motor so the motors and the controller can communicate.
4. Know that the baudrate is the speed at which data is transmitted on the bus.
5. Configure the controller and all the motors with the same baudrate so they can talk to each other.
6. Connect to each motor individually with the controller to set these parameters.
7. Know that these parameters are written in the non-volatile section of the motors' internal memory (EEPROM), so you only need to do this once.
8. If you are repurposing motors from another robot, you will probably also need to perform this step, as the ids and baudrate likely won't match.
9. Watch the video below to see the sequence of steps for setting the motor ids.

Video or picture: https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/lerobot/setup_motors_so101_2.mp4

In the original: [2. Set the motors ids and baudrates](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L102-L229)

### 19. Follower: start the motor setup script

**You need:** USB cable; power supply; follower arm's controller board; computer.

1. Connect the USB cable from your computer to the follower arm's controller board.
2. Connect the power supply to the follower arm's controller board.
3. Run the command below, or run the Python API example, with the port you got from the previous step.
4. Give your follower arm a name with the `id` parameter.
5. Check that you see the instruction shown below.

*Command:*

```bash
lerobot-setup-motors \
    --robot.type=so101_follower \
    --robot.port=/dev/tty.usbmodem585A0076841  # <- paste here the port found at previous step
```

*Python API example:*

```python
from lerobot.robots.so_follower import SO101Follower, SO101FollowerConfig

config = SO101FollowerConfig(
    port="/dev/tty.usbmodem585A0076841",
    id="my_awesome_follower_arm",
)
follower = SO101Follower(config)
follower.setup_motors()
```

*Instruction you should see:*

```text
Connect the controller board to the 'gripper' motor only and press enter.
```

In the original: [2. Set the motors ids and baudrates](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L102-L229)

### 20. Follower: set the gripper motor

**You need:** gripper motor; 3-pin cable.

1. Plug in the gripper's motor.
2. Make sure it is the only motor connected to the board.
3. Make sure the motor itself is not yet daisy-chained to any other motor.
4. Press `[Enter]`.
5. Know that the script then automatically sets the id and baudrate for that motor.
6. Check that you see the message shown below.

*Message you should then see:*

```text
'gripper' motor id set to 6
```

> **Note:** If you get an error at that point, check your cables and make sure they are plugged in properly: the power supply, the USB cable between your computer and the controller board, and the 3-pin cable from the controller board to the motor.

> **Note:** If you are using a Waveshare controller board, make sure that the two jumpers are set on the `B` channel (USB).

In the original: [2. Set the motors ids and baudrates](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L102-L229)

### 21. Follower: set the remaining motors one by one

**You need:** 3-pin cable.

1. Read the next instruction shown below.
2. Disconnect the 3-pin cable from the controller board.
3. You can leave the cable connected to the gripper motor on the other end, as it will already be in the right place.
4. Plug another 3-pin cable into the wrist roll motor and connect it to the controller board.
5. Make sure the wrist roll motor is the only motor connected to the board.
6. Make sure the motor itself isn't connected to any other one.
7. Repeat the operation for each motor as instructed.

*Next instruction you should see:*

```text
Connect the controller board to the 'wrist_roll' motor only and press enter.
```

> **Note:** Check your cabling at each step before pressing Enter. For instance, the power supply cable might disconnect as you manipulate the board.

In the original: [2. Set the motors ids and baudrates](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L102-L229)

### 22. Follower: finish and reconnect the arm

**You need:** 3-pin cable from each motor; controller board.

1. Wait for the script to finish; the motors are then ready to be used.
2. Plug the 3-pin cable from each motor to the next one.
3. Plug the cable from the first motor (the 'shoulder pan' with id=1) to the controller board.
4. Attach the controller board to the base of the arm.

In the original: [2. Set the motors ids and baudrates](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L102-L229)

### 23. Leader: set the motors

**You need:** leader arm.

1. Do the same steps for the leader arm.
2. Run the command below, or run the Python API example, with the port found at the previous step.

*Command:*

```bash
lerobot-setup-motors \
    --teleop.type=so101_leader \
    --teleop.port=/dev/tty.usbmodem575E0031751  # <- paste here the port found at previous step
```

*Python API example:*

```python
from lerobot.teleoperators.so_leader import SO101Leader, SO101LeaderConfig

config = SO101LeaderConfig(
    port="/dev/tty.usbmodem585A0076841",
    id="my_awesome_leader_arm",
)
leader = SO101Leader(config)
leader.setup_motors()
```

In the original: [2. Set the motors ids and baudrates](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L102-L229)

### 24. Clean Parts

**You need:** 3D-printed parts; small screwdriver; one 3-pin cable.

1. Remove all support material from the 3D-printed parts.
2. Use a small screwdriver to get underneath the support material (this is the easiest way).
3. Install one 3-pin cable in the motor after placing the motors, before continuing assembly (this is advisable).

> **Note:** It is advisable to install one 3-pin cable in the motor after placing them before continuing assembly.

In the original: [Clean Parts](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L231-L235)

### 25. Joint 1

**You need:** Motor horns (both); M3x6mm screws; First motor; Base; 4 M2x6mm screws (smallest screws) for the motor; Two M2x6mm screws for the first motor holder; First motor holder; Shoulder part; 4 M3x6mm screws for the top of the shoulder part; 4 M3x6mm screws for the bottom of the shoulder part; Shoulder motor holder.

1. Install both motor horns.
2. Secure the top horn with a M3x6mm screw.
3. Do not use screws for the bottom horn (none are required).
4. Place the first motor into the base.
5. Fasten the motor with 4 M2x6mm screws (smallest screws): two from the top and two from the bottom.
6. Slide over the first motor holder.
7. Fasten the first motor holder using two M2x6mm screws (one on each side).
8. Attach the shoulder part.
9. Tighten the shoulder part with 4 M3x6mm screws on top and 4 M3x6mm screws on the bottom.
10. Add the shoulder motor holder.

Video or picture: https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/lerobot/Joint1_v2.mp4

In the original: [Joint 1](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L237-L254)

### 26. Joint 2

**You need:** motor horns (both); M3x6mm screw (1); second motor; M2x6mm screws (4); M3x6mm screws (4 on each side); upper arm.

1. Install both motor horns.
2. Secure the top horn with a M3x6mm screw.
3. No screws are required for the bottom horn.
4. Slide the second motor in from the top.
5. Fasten the second motor with 4 M2x6mm screws.
6. Attach the upper arm with 4 M3x6mm screws on each side.

Video or picture: https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/lerobot/Joint2_v2.mp4

In the original: [Joint 2](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L256-L270)

### 27. Joint 3

**You need:** Motor 3; Both motor horns; M3x6mm screw; 4 M2x6mm screws; Forearm; 4 M3x6mm screws on each side.

1. Install both motor horns.
2. Secure the top horn with a M3x6mm screw.
3. No screws are required for the bottom horn.
4. Insert motor 3.
5. Fasten motor 3 using 4 M2x6mm screws.
6. Connect the forearm to motor 3 using 4 M3x6mm screws on each side.

Video or picture: https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/lerobot/Joint3_v2.mp4

In the original: [Joint 3](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L272-L285)

### 28. Joint 4

**You need:** Both motor horns; M3x6mm screw (for the top horn); Motor holder 4; Motor 4; 4 M2x6mm screws.

1. Install both motor horns.
2. Secure the top horn with a M3x6mm screw.
3. Slide over motor holder 4.
4. Slide in motor 4.
5. Fasten motor 4 with 4 M2x6mm screws.

> **Note:** No screws are required for the bottom horn.

Video or picture: https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/lerobot/Joint4_v2.mp4

In the original: [Joint 4](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L287-L301)

### 29. Joint 5

**You need:** motor 5; wrist holder; 2 M2x6mm front screws; one motor horn; M3x6mm horn screw; 4 M3x6mm screws; motor 4.

1. Insert motor 5 into the wrist holder.
2. Secure motor 5 with 2 M2x6mm front screws.
3. Install only one motor horn on the wrist motor.
4. Secure the motor horn with a M3x6mm horn screw.
5. Secure the wrist to motor 4 using 4 M3x6mm screws on both sides.

> **Note:** Install only one motor horn on the wrist motor.

Video or picture: https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/lerobot/Joint5_v2.mp4

In the original: [Joint 5](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L303-L316)

### 30. Follower: Assemble the gripper

**You need:** Gripper; Motor 5 (gripper motor); Motor horns (two); Gripper claw; M3x6mm screws; M2x6mm screws.

1. Attach the gripper to motor 5.
2. Attach the gripper to the motor horn on the wrist using 4 M3x6mm screws.
3. Insert the gripper motor.
4. Secure the gripper motor with 2 M2x6mm screws on each side.
5. Install both motor horns on the gripper motor.
6. Secure the top horn with a M3x6mm screw.
7. Install the gripper claw.
8. Secure the gripper claw with 4 M3x6mm screws on both sides.

> **Note:** No screws are required for the bottom horn.

Video or picture: https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/lerobot/Gripper_v2.mp4

In the original: [Gripper / Handle](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L318-L355)

### 31. Leader: Assemble the handle

**You need:** Leader holder; Handle; Gripper motor; Motor horn; Follower trigger; M3x6mm screws; M2x6mm screws; M3x6mm horn screw.

1. Mount the leader holder onto the wrist.
2. Secure the leader holder with 4 M3x6mm screws.
3. Attach the handle to the leader holder using 1 M2x6mm screw.
4. Insert the gripper motor.
5. Secure the gripper motor with 2 M2x6mm screws on each side.
6. Attach a motor horn using a M3x6mm horn screw.
7. Attach the follower trigger with 4 M3x6mm screws.

Video or picture: https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/lerobot/Leader_v2.mp4

In the original: [Gripper / Handle](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L318-L355)

### 32. Understand why you calibrate

1. Calibrate your robot so the leader and follower arms have the same position values when they are in the same physical position.
2. Know that calibration is very important because it allows a neural network trained on one robot to work on another.

In the original: [Calibrate](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L357-L452)

### 33. Calibrate the follower arm

**You need:** Follower arm.

1. Run the command below, or the API example, to calibrate the follower arm.
2. Use the port of your follower arm.
3. Give the arm a unique name with --robot.id.
4. Move the robot to the position where all joints are in the middle of their ranges.
5. Press enter.
6. Move each joint through its full range of motion.
7. Watch the calibration video below to see how it is done.

*Command:*

```bash
# Use the port of your follower arm, and give the arm a unique name with --robot.id
lerobot-calibrate \
    --robot.type=so101_follower \
    --robot.port=/dev/tty.usbmodem58760431551 \
    --robot.id=my_awesome_follower_arm
```

*API example:*

```python
from lerobot.robots.so_follower import SO101FollowerConfig, SO101Follower

config = SO101FollowerConfig(
    port="/dev/tty.usbmodem585A0076891",
    id="my_awesome_follower_arm",
)

follower = SO101Follower(config)
follower.connect(calibrate=False)
follower.calibrate()
follower.disconnect()
```

Video or picture: https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/lerobot/calibrate_so101_2.mp4

In the original: [Calibrate](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L357-L452)

### 34. Calibrate the leader arm

**You need:** Leader arm.

1. Do the same steps as for the follower arm.
2. Run the command below, or the API example, to calibrate the leader arm.
3. Use the port of your leader arm.
4. Give the arm a unique name with --teleop.id.

*Command:*

```bash
# Use the port of your leader arm, and give the arm a unique name with --teleop.id
lerobot-calibrate \
    --teleop.type=so101_leader \
    --teleop.port=/dev/tty.usbmodem58760431551 \
    --teleop.id=my_awesome_leader_arm
```

*API example:*

```python
from lerobot.teleoperators.so_leader import SO101LeaderConfig, SO101Leader

config = SO101LeaderConfig(
    port="/dev/tty.usbmodem58760431551",
    id="my_awesome_leader_arm",
)

leader = SO101Leader(config)
leader.connect(calibrate=False)
leader.calibrate()
leader.disconnect()
```

In the original: [Calibrate](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L357-L452)

### 35. Next steps

1. Your robot is all set to learn a task on its own.
2. Start training it by following the tutorial "Getting started with real-world robots" (./il_robots).
3. If you have any questions or need help, reach out on Discord (https://discord.com/invite/s3KuuzsPFb).

In the original: [Calibrate](https://github.com/huggingface/lerobot/blob/3f797de5952432284a7c77ad2760218cb74e2f26/docs/source/so101.mdx#L357-L452)

---

## The list to approve: every difference from the originals

Found by the second check on the final version, section by section. None
was judged to change a fact (a fact-changing difference is fixed before
this list, by the rounds above). Code check: every number, size, ID, port
and code block of the originals is in the steps, with the exceptions
listed under "Code check".

### Sourcing Parts (steps 1–4)

1. **step 2, meaning:** The original only reports that the authors found 7.4V sufficient; the steps turn this into an instruction to use 7.4V. Slightly stronger framing, but the same choice is left to the builder. Original: "While we found the 7.4V to be sufficient, if you would like more powerful motors you can buy the 12V version"
2. **step 4, meaning:** The screwdrivers are a footnote on the parts table in the original; the steps present them as required items while still saying the exact set is not needed and the sizes are recommended. Original: "it is highly recommended to have phillips head screw driver sizes #0 and #1 ... These are both standard sizes which will likely appear in most small screwdri…"
3. **step 3, order:** Content order is preserved; the sections are only regrouped into separate steps. Original: "Intro, then 7.4V/12V motor note, then Parts for Two Arms table and leader bundle, then Parts for One Follower Arm table"
4. **the section, missing:** The footnote numbering and link anchors are dropped; the footnote content itself is kept. Original: "<a name="leaderbundle">2</a> and <a name="myfootnote1">1</a> footnote anchors/numbering"
5. **step 3, media:** The parts table is not reproduced and is only pointed to, as the original placeholder says. The builder must open the robot page for the actual parts. Original: "[A parts table is here: on the robot page it is the parts list, "What to buy"]"
6. **step 3, meaning:** The word 'Optionally' is added. The original says 'You can buy', so the meaning is essentially the same. Original: "You can buy all six STS3215 servos needed for the SO-101 leader arm ... in a single bundle on Alibaba"

### Printing the Parts (steps 5–13)

7. **the section, missing:** The introductory sentence saying many printers work and that the follower and leader arms are what is being printed is not included. Original: "A variety of 3D printers are acceptable to print the parts necessary of the follower and leader arm. Follow the steps below to ensure a good print."
8. **step 5, changed:** Slight reframing into an instruction; it adds a mild requirement but the facts are the same. Original: "The STL files provided are ready to print on many FDM printers."
9. **step 5, changed:** Same printers and links, just written as plain URLs instead of clickable links. Original: "Sample Printers: [Prusa MINI+](...), [UP Plus 2](...), [Creality Ender 3](...), [Bambu Lab A/P/X-series](...)"
10. **step 6, order:** The two statements are moved out of the numbered sequence into a warnings list; the wording is intact but the 'no supports in screw holes' item is no longer a step in the settings sequence. Original: "Item 3 (glue stick) tells you to apply glue and to avoid clumping or uneven application; item 7 says there should be no supports in the screw holes with hori…"
11. **step 6, added:** A materials list is added that the original does not state as a list; it is derived from the instructions.
12. **step 7, changed:** The folder reference is rewritten as a plain path and 'Open' is added as an instruction. Original: "In the Gauges folder, there are two types of gauges... one against a STS3215 servo."
13. **step 7, changed:** Same file paths, shown as text rather than links. Original: "[Gauge Zero](STL/Gauges/Gauge_0.STL), [Gauge Tight](...), etc. (as clickable links)"
14. **step 7, added:** A needs entry is added that the original only implies.
15. **step 8, changed:** 'Know that' is added and 'for easy 3D printing' and the bold emphasis are dropped; the facts are preserved. Original: "All the parts for the leader or follower are for easy 3D printing already contained in a **single file**, correctly orientated for z upwards to minimize supp…"
16. **step 8, added:** A needs entry is added that is not in the original.
17. **step 9, changed:** The original just says the table contains all individual files; the adapted text adds a conditional use instruction and a note about the collapsible section. Original: "This table contains all individual files: <details><summary>Individual Part Files</summary> ... (Common Parts table)"
18. **step 9, changed:** Table format is converted to a list; all nine filenames and paths are kept. Original: "Common Parts table with Part and Link columns"
19. **step 12, changed:** Only a typo ('the the') is fixed; the meaning is the same. Original: "use a putty knife to scrape the the parts off the print bed."
20. **step 13, changed:** The link is written as a plain path; the meaning is the same. Original: "Go here: [Printing services](./3DPRINT.md)"

### Install LeRobot 🤗 (steps 14–15)

21. **step 15, added:** The original does not say 'from source'; it just gives the editable-install command. This is a reasonable inference (the -e flag implies a source checkout) but is an added claim.
22. **step 14, changed:** The link became a plain relative path text; the destination is the same but it is no longer a clickable link. Original: "To install LeRobot, follow our [Installation Guide](./installation)"

### Step-by-Step Assembly Instructions (steps 16–16)

23. **step 16, added:** A 'needs' list was added. It restates the original text, but the leader-arm entry has no count or ratios, so it adds no new facts.
24. **step 16, changed:** The table is turned into sentences, so the 'table below' reference no longer points to a table. The values (motor numbers and gear ratios) match the original. Original: "Which motor is needed for which joint is shown in the table below."
25. **step 16, changed:** A description is turned into an instruction. The facts are the same. Original: "The follower arm uses 6x STS3215 motors with 1/345 gearing."
26. **step 16, meaning:** Wording becomes an instruction. The original's 'however' contrast with the follower arm is dropped, but no fact is lost. Original: "The leader, however, uses three differently geared motors"

### 1. Find the USB ports associated with each arm (steps 17–17)

27. **step 17, order:** The Linux permission commands are moved to before running the script. The original just says Linux 'might need' them and gives no order, so this is a mild reordering. Original: "Connect MotorBus, then run `lerobot-find-port`; the Linux chmod access commands appear after the script, only inside the Linux tab."
28. **step 17, added:** A parts and tools list was added. The original names only the MotorBus, USB connection and power; 'USB cable' and 'Computer' are inferred, not stated as a list.
29. **step 17, meaning:** Rewritten as an action. The original names the specific example port for each OS in prose, but these ports are repeated in the warnings, so no fact is lost. Original: "Where the found port is: `/dev/tty.usbmodem575E0032081` corresponding to your leader or follower arm. (Mac) / Where the found port is: `/dev/ttyACM1` ... (Li…"
30. **step 17, changed:** The OS tabs became labels. The content is the same, but the reader no longer sees only their own OS's section. Original: "Example output for Mac and Linux shown in separate Mac and Linux tabs."
31. **step 17, added:** Informational statements from the original were reclassified as 'warnings', duplicating content. Nothing new is added, but the Mac and Linux port notes are not actually warnings.

Code check: "1" is in the original but not in the steps.

### 2. Set the motors ids and baudrates (steps 18–23)

32. **step 21, changed:** Original leaves the follower's pressing of Enter implicit; the steps never explicitly tell the builder to press Enter for the wrist roll motor, only repeat as instructed. Minor. Original: "Followed by the next instruction: Connect the controller board to the 'wrist_roll' motor only and press enter."
33. **step 21, added:** Original says this for 'another motor' generally ('As with the previous motor, make sure it is the only motor connected'); the steps restate it specifically for wrist roll. Consistent, not a new fact.
34. **step 19, added:** A 'computer' is listed as a needed item; the original only mentions a computer in passing (USB cable from your computer). Harmless addition.
35. **step 23, added:** Listed as a needed item; original only says 'the leader arm' in text. Harmless.
36. **step 22, changed:** 'You can now plug' became imperative 'Plug'; same meaning. Original: "When you are done, the script will simply finish, at which point the motors are ready to be used. You can now plug the 3-pin cable..."
37. **step 18, order:** Same order preserved; noted only for completeness. Original: "The video is introduced after the explanation and the 'If you are repurposing motors' note, then the Follower section follows."
38. **step 20, media:** Content preserved; presentation changed from collapsible list to warning text. Original: "The Troubleshooting section is a collapsible <details> block placed right after the gripper motor instruction."

Code check: "2" is in the original but not in the steps.

### Clean Parts (steps 24–24)

39. **step 24, added:** The original says 'placing them' without naming what; the steps assume 'them' means the motors. Plausible, but it is an interpretation. Original: "after placing them before continuing assembly"
40. **step 24, added:** A 'needs' list was created from items mentioned in the text; it is not a separate list in the original but contains nothing new. Original: "(no tool list in the original section)"
41. **step 24, changed:** The advisory sentence is duplicated, and the action version frames it as a step to perform, whereas the original only says it is advisable, not required. Original: "Install-cable advice is a plain paragraph following the cleaning instructions"

### Joint 1 (steps 25–25)

42. **step 25, added:** The steps add a parts list the original does not have. It only restates parts already named in the instructions, so no new fact.
43. **step 25, meaning:** The original says screws are not required; the steps phrase it as an instruction not to use them. This is slightly stronger, but a builder would act the same way. Original: "Secure the top horn with a M3x6mm screw. No screws are required for the bottom horn."

### Joint 2 (steps 26–26)

Code check: "1" is in the steps but not in the original.

### Joint 4 (steps 28–28)

44. **step 28, changed:** The note about the bottom horn is moved from the instruction list into the warnings list. The wording is the same, but it is now presented as a warning rather than as part of the build instructions. Original: "No screws are required for the bottom horn."

### Joint 5 (steps 29–29)

45. **step 29, meaning:** Wording is identical and the ambiguity (4 screws in total vs 4 per side) is kept as in the original, so this is not a difference; it is noted only because the count is unclear in both. Original: "Secure the wrist to motor 4 using 4 M3x6mm screws on both sides."

### Gripper / Handle (steps 30–31)

46. **step 30, changed:** The 'no screws for the bottom horn' instruction is moved into a warnings list instead of staying with the horn step. The fact is kept, but it is now labelled as a warning. Original: "Install both motor horns on the gripper motor. Secure the top horn with a M3x6mm screw; no screws are required for the bottom horn."
47. **step 30, meaning:** One sentence is split into two actions; the facts are the same, though 'it' is now spelled out as 'the gripper'. Original: "Attach the gripper to motor 5, attach it to the motor horn on the wrist using 4 M3x6mm screws."
48. **step 30, added:** A parts list is added. It is built from the instructions and adds no new items, but the original has no such list (and gives no screw counts in it).
49. **step 31, added:** A parts list is added that the original does not have. It only repeats parts mentioned in the steps.
50. **step 31, order:** One sentence is split into three actions in the same order; no fact is lost. Original: "Insert the gripper motor, secure it with 2 M2x6mm screws on each side, attach a motor horn using a M3x6mm horn screw."
51. **the section, changed:** The alternative tabbed options (follower vs leader) become two sequential steps; a reader could think both must be done in order rather than choosing by arm type, though each is labelled. Original: "### Gripper / Handle with <hfoptions id="assembly"> Follower and Leader options (tabbed)"

### Calibrate (steps 32–35)

52. **step 33, order:** The order is arguably the same but the movement instructions are now written as direct actions listed before the video; also the original says the video 'shows how to perform' the calibration, which is just reworded. Original: "The video is described after the commands, and the original says 'First you need to move the robot to the position where all joints are in the middle of thei…"
53. **step 33, changed:** No change, but the original itself has inconsistent example ports between the command and the API example; the steps carry this over without flagging it. Original: "Follower command port /dev/tty.usbmodem58760431551 in the Command; API example uses /dev/tty.usbmodem585A0076891"
54. **step 32, meaning:** Same meaning; the 'Next,' lead-in is dropped. The step is purely explanatory and has no action for the builder. Original: "Next, you'll need to calibrate your robot to ensure that the leader and follower arms have the same position values when they are in the same physical position."
55. **step 35, added:** Reworded from the congratulatory sentence ('Congrats, your robot is all set to learn a task on its own'); the congratulation and emoji are dropped, no fact lost.
56. **step 35, changed:** The link is written out as plain text with a relative path instead of a clickable link; it may not be usable as a link. Original: "[Getting started with real-world robots](./il_robots)"
57. **step 35, changed:** The 'tip' callout formatting is removed and the link is shown as plain text; the content is preserved. Original: "> [!TIP] If you have any questions or need help, please reach out on [Discord](https://discord.com/invite/s3KuuzsPFb)."
58. **step 33, added:** A 'needs' list was added that the original does not state; it is inferred from context, not from the original text.
59. **step 34, added:** A 'needs' list was added that the original does not state; it is inferred from context.
