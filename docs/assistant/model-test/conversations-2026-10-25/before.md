# Before: today's single-turn assistant (no memory, no general tips)

Run 2026-10-25T09:33:36.514Z. 18 turns, 13 answered by a model.
Cost: €0.0164 in all; per 1,000 questions about €0.91 (every turn) or €1.26 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(qwen3.6-35b-a3b)*:

> For your first robot, I recommend these three beginner-friendly options from the catalogue:
> 
> 1. **LibreRover**: It is the most affordable option at €17–€27 and is designed specifically for educational workshops. Its parts list includes an Arduino Nano and basic sensors, making it a gentle introduction to robotics.
> 
> 2. **Sesame Robot**: Priced at $50–$60, this four-legged robot is a great choice if you want something more dynamic. It uses an ESP32 and MG90S servos to walk and dance, offering a fun challenge for a beginner.
> 
> 3. **SO-101**: If you are interested in robotic arms, this low-cost arm (€226.30) is ready to build and uses STS3215 servos. It is suitable for learning teleoperation and demonstration tasks.
> 
> All three are marked as suitable for beginners and are ready to build or buildable with some effort.

**Visitor:** I have 100 euros

**Assistant** *(qwen3.6-35b-a3b)*:

> With a budget of 100 euros, you can build any of these three robots from the catalogue:
> 
> 1. **LibreRover**: It is explicitly priced at €17–€27, making it very affordable. It is a beginner-level wheeled robot suitable for workshops.
> 2. **Sesame Robot**: Priced at $50–$60, this beginner-level quadruped robot fits within your budget (assuming standard exchange rates). It features an OLED face and uses MG90S servos.
> 3. **MARPY**: Priced at $40–$55, this beginner-level wheeled robot is also within budget. It is designed for learning ROS 2 and includes an ESP32 and camera.
> 
> Robotic Arm and HumbleArm are listed in Yen (¥481 and ¥200 respectively), so their exact Euro cost is unclear, but they may also fit depending on the exchange rate. Hand Exoskeleton is listed at ¥500. Open-Yta Hand ($8) and U-Arm ($60) are also likely within budget, though U-Arm is intermediate level.

**Visitor:** I don't have a 3D printer

**Assistant** *(Robotheca's own text (nothing found, no model))*:

> I couldn't find a robot on Robotheca that fits that. Try a budget, a level or the parts you already have, for example: "Best robot under €200 for a beginner?"

**Visitor:** Which one is the easiest?

**Assistant** *(Robotheca's own text (nothing found, no model))*:

> I couldn't find a robot on Robotheca that fits that. Try a budget, a level or the parts you already have, for example: "Best robot under €200 for a beginner?"

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(mistral-small-3.2-24b-instruct-2506; tried before: qwen3.6-35b-a3b: unusable answer)*:

> SO-101's parts list gives the servos' model: STS3215. I couldn't find their voltage in this robot's guide.

**Visitor:** how many does this robot need?

**Assistant** *(qwen3.6-35b-a3b)*:

> The SO-101 is built as a leader and follower pair, so you need two arms to use it for teleoperation or teaching tasks by demonstration. Step 1 of the build guide explicitly instructs to "Get the parts for both arms".

**Visitor:** how much does it cost?

**Assistant** *(mistral-small-3.2-24b-instruct-2506; tried before: qwen3.6-35b-a3b: unusable answer)*:

> SO-101's parts list gives the cost of each part in US dollars, euros, RMB and JPY. It does not give the total cost of the robot. I couldn't find the cost of the power supply, the USB-C cables, the table clamps, the 3D printing or the LeRobot software. The parts list gives the cost of the optional kits, but not the cost of the optional hardware. The parts list gives the cost of the XLeRobot, a dual-arm mobile robot that uses 2x SO101 arms.

**Visitor:** explain that more simply

**Assistant** *(qwen3.6-35b-a3b)*:

> The SO-101 is a pair of 3D-printed robot arms (a "leader" and a "follower") designed for beginners. It uses the open-source LeRobot library to teach robots by demonstration or teleoperation.
> 
> Here is the simple build process:
> 1. **Get Parts**: Order the 3D-printed parts (using PLA+ with 20% infill) and electronics like the Waveshare Motor Control Board and servos.
> 2. **Install Software**: Install the LeRobot library on your computer.
> 3. **Assemble**: Print the parts and assemble the arms joint by joint.
> 4. **Configure**: Set the motor IDs and baud rates, then calibrate the leader and follower arms.
> 5. **Run**: Connect the board via USB-C, power it on, and use LeRobot scripts to control the arms.
> 
> You can build it yourself or buy a kit. The design is licensed under Apache-2.0, allowing commercial use.

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(Robotheca's own text (nothing found, no model))*:

> I couldn't find a robot on Robotheca that fits that. Try a budget, a level or the parts you already have, for example: "Best robot under €200 for a beginner?"

**Visitor:** we're total beginners

**Assistant** *(qwen3.6-35b-a3b)*:

> On Robotheca, here are three robots that fit total beginners:
> 
> 1. **LibreRover**: It is the most affordable option at €17–€27 and uses an Arduino Nano, which is very beginner-friendly.
> 2. **Sesame Robot**: This four-legged robot costs $50–$60 and uses an ESP32, offering a fun, affordable entry into robotics.
> 3. **MARPY**: Priced at $40–$55, this wheeled robot is great for learning ROS 2 with real hardware.
> 
> All three are marked as beginner level and ready to build or buildable with some effort.

**Visitor:** what tools do we need?

**Assistant** *(Robotheca's own text (nothing found, no model))*:

> I couldn't find a robot on Robotheca that fits that. Try a budget, a level or the parts you already have, for example: "Best robot under €200 for a beginner?"

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(qwen3.6-35b-a3b)*:

> LeKiwi is a low-cost, intermediate-level mobile manipulator designed for LeRobot teleoperation. It features a 3D-printed omnidirectional base with three 12V Feetech servo motors and omni wheels, carrying an SO-101 robotic arm, a Raspberry Pi 5, and two USB cameras (one for workspace view, one for wrist view). The robot allows for remote control via laptop WASD keys or a leader arm, and supports data collection pipelines. It can be powered by a 12V 5A Li-ion battery or a 65W laptop power bank. The build requires a 3D printer and involves printing parts, assembling the hardware, and setting up the LeRobot software.

**Visitor:** why does it need a 5V converter?

**Assistant** *(qwen3.6-35b-a3b)*:

> The LeKiwi robot needs a 12V to 5V 5A USB-C converter because its main controller, the Raspberry Pi 5, requires 5V power, while the robot's drive system uses 12V Feetech servos and a 12V battery. The wiring guide specifies that the 12V battery connects to the motor control board for the servos and to the 12V to 5V converter, which then powers the Raspberry Pi 5 via USB-C. This allows the 12V battery to power both the high-voltage motors and the low-voltage computer.

**Visitor:** is it hard to build?

**Assistant** *(qwen3.6-35b-a3b)*:

> LeKiwi is rated as an **intermediate** level build.
> 
> The guide suggests that if this is your first time building a robot, you should choose the **5V version** (using a 65W laptop power bank) because it is "a little bit easier to assemble". The 12V version requires handling a Li-ion battery and is recommended for those who are "more experienced".
> 
> The build involves four main steps:
> 1. Getting the parts.
> 2. Printing the parts.
> 3. Assembling the robot.
> 4. Setting up the software and calibrating with LeRobot.

**Visitor:** what does PID mean?

**Assistant** *(qwen3.6-35b-a3b)*:

> I couldn't find the meaning of PID in LeKiwi's guide.

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(qwen3.6-35b-a3b)*:

> On Robotheca, **HumbleArm** fits your parts best. Its parts list has three SG90 servos, and you already have four, so you have enough for the arm's joints. It uses an Arduino UNO, so you would need to add that board. It is an intermediate-level build.
> 
> **Robot Pet v1** uses two SG90 servos for pan and tilt, which you have. However, it requires an AI-Thinker ESP32-CAM, not a standard ESP32, and an OLED display, which you do not have listed.
> 
> **Spot Micro - Leika** uses 12 servos, so you would need to source ten more. It is an advanced-level quadruped.
> 
> I couldn't find a robot in the catalogue that uses exactly an ESP32 and four SG90 servos without additional specific parts like an Arduino or a different ESP32 variant.

**Visitor:** what's an ESP32?

**Assistant** *(mistral-small-3.2-24b-instruct-2506; tried before: qwen3.6-35b-a3b: unusable answer)*:

> An ESP32 is a low-cost, low-power system on a chip (SoC) microcontroller with integrated Wi-Fi and dual-mode Bluetooth. It is used in several robots on Robotheca, such as MARPY, FloatingFace, and RC Drone and Controller (Nano ESP32).

**Visitor:** can I build a walking robot with them?

**Assistant** *(Robotheca's own text (nothing found, no model))*:

> I couldn't find a robot on Robotheca that fits that. Try a budget, a level or the parts you already have, for example: "Best robot under €200 for a beginner?"

