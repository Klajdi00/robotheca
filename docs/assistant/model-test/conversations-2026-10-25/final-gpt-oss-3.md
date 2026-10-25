# After: the conversation assistant (gpt-oss-120b, then qwen3.6-35b-a3b, temperature 0.3)

Run 2026-10-25T10:02:12.821Z. 18 turns, 18 answered by a model.
Cost: €0.0122 in all; per 1,000 questions about €0.68 (every turn) or €0.68 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(gpt-oss-120b, answer, first words after 0.9 s, all after 2.4 s)*:

> Here are three beginner‑friendly robots you can start with:
> 
> 1. **SO-101** – a low‑cost 3D‑printed robot arm that works as a leader/follower pair. It’s cheap (€226.30) and the guide says it’s “Ready to build” (98/100). You’ll need a 3D printer and the listed servos.  
> 2. **Sesame Robot** – an ESP32‑based four‑legged robot that walks, waves and dances. Cost is about $50–$60, and it’s also “Ready to build” (88/100). It requires a 3D printer and a soldering iron for the electronics.  
> 3. **MARPY** – a wheeled differential‑drive robot for learning ROS 2. It costs $40–$55 and is “Ready to build” (81/100). You’ll need a 3D printer and can program it with PlatformIO.
> 
> All three are beginner level, need a 3D printer for printed parts, and come with complete build files, so they’re great first projects.
> 
> *Sources: SO-101 · Sesame Robot · MARPY*
> 
> *Buttons: [Which one fits my budget best?] [Do I need any special tools besides a 3D printer?] [How long does it take to assemble each robot?]*

**Visitor:** I have 100 euros

**Assistant** *(gpt-oss-120b, answer, first words after 1.0 s, all after 2.5 s)*:

> Here are three robots that fit a €100 budget and are good for a first build:
> 
> 1. **LibreRover** – a cheap wheeled robot for Arduino workshops. Cost is €17–€27, so it leaves plenty of budget for tools or extra sensors. It needs a 3D printer and a soldering iron.  
> 2. **Sesame Robot** – an ESP32‑based quadruped that walks, waves and dances. Cost is $50–$60 (about €45–€55). It also requires a 3D printer and a soldering iron.  
> 3. **Dirt Cheap Robot** – a simple ESP32 wheeled robot made from cardboard and hot glue, no 3D printer needed. Total parts cost $22.15 (≈ €20). Only a hot‑glue gun, scissors and a laptop are required.
> 
> All three are beginner level and “Ready to build” or “Buildable with some effort,” so you can start right away.
> 
> *Sources: Sesame Robot · LibreRover · Dirt Cheap Robot*
> 
> *Buttons: [Which robot needs the least tools?] [Do I have to 3D‑print parts for any of them?] [How much would a basic sensor kit add to the cost?]*

**Visitor:** I don't have a 3D printer

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.6 s)*:

> Since you don’t have a 3D printer, the only robot on Robotheca that works without one is:
> 
> **Dirt Cheap Robot** – a wheeled robot built on an ESP32, assembled from cardboard and hot glue.  
> - **Level:** beginner  
> - **Cost:** $22.15 (total parts)  
> - **Buildability:** Buildable with some effort (50/100)  
> - **Main parts:** ESP32‑DevKitC‑32 board, DRV8833 motor driver, two 3‑6 V geared TT motors, portable charger, micro‑USB cable  
> - **Tools needed:** hot‑glue gun, scissors, laptop with Arduino IDE  
> - **3D printer:** not needed  
> 
> This robot fits your budget and tool set, and it’s ready to start building right away.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How do I assemble the cardboard chassis?] [What programming language does the ESP32 use?] [Can I control it with a phone instead of a game controller?]*

**Visitor:** Which one is the easiest?

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.2 s)*:

> The **Dirt Cheap Robot** is the easiest option. It’s a beginner‑level, low‑cost robot that requires only cardboard, hot glue, a few basic electronic parts and simple tools (hot‑glue gun, scissors, laptop). No 3D printer or soldering is needed, and the build instructions are straightforward.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How do I start assembling it?] [What tools do I need exactly?] [Can I program it with Arduino IDE?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.2 s)*:

> A servo is a small motor with built‑in electronics that lets you control its position precisely. You send it a signal (usually a pulse‑width‑modulated, or PWM, command) and it turns to the angle you ask for and holds that spot, using a feedback sensor inside. This makes servos perfect for robot joints, where you need repeatable, accurate movements.
> 
> *Buttons: [How do I connect a servo to the board?] [Which servo does the SO‑101 use?] [Do I need a special power supply for the servos?]*

**Visitor:** how many does this robot need?

**Assistant** *(gpt-oss-120b, answer, first words after 1.1 s, all after 1.8 s)*:

> The SO‑101 robot needs **12 servos** in total:  
> - 7 × STS3215 Servo 7.4 V 1/345 gear (C001)  
> - 2 × STS3215 Servo 7.4 V 1/191 gear (C044)  
> - 3 × STS3215 Servo 7.4 V 1/147 gear (C046)  
> 
> These are listed in the robot’s parts list.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8 · guide*
> 
> *Buttons: [How many motor control boards does it need?] [Do I need a 3D printer for this robot?] [What power supply is required?]*

**Visitor:** how much does it cost?

**Assistant** *(gpt-oss-120b, answer, first words after 0.9 s, all after 1.1 s)*:

> The SO‑101 robot costs **€226.30** (total of its parts list).
> 
> *Sources: About SO-101*
> 
> *Buttons: [How many servos does it need?] [What tools do I need to build it?] [Where can I buy the parts?]*

**Visitor:** explain that more simply

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.1 s)*:

> The robot costs **€226.30** in total for all its parts.
> 
> *Sources: About SO-101*
> 
> *Buttons: [How do I start printing the parts?] [Which tools do I need to assemble it?] [Can I buy a ready‑made kit?]*

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(gpt-oss-120b, clarify, first words after 0.5 s, all after 0.9 s)*:

> What budget do you have in mind for the robot, and does your child have any prior building experience?

**Visitor:** we're total beginners

**Assistant** *(gpt-oss-120b, answer, first words after 1.0 s, all after 3.1 s)*:

> Here are three robots that fit total beginners:
> 
> 1. **SO-101** – a low‑cost 3D‑printed robot arm for teleoperation and teaching.  
>    *Why it fits*: beginner level, fully ready to build (98/100), and its total cost is €226.30. It only needs a 3D printer and the listed servos.
> 
> 2. **Sesame Robot** – an ESP32‑based mini quadruped that walks, waves and dances.  
>    *Why it fits*: beginner level, ready to build (88/100), inexpensive ($50–$60). It requires a 3D printer, a soldering iron, and the listed servos and OLED.
> 
> 3. **MARPY** – a wheeled robot for learning ROS 2 with real hardware.  
>    *Why it fits*: beginner level, ready to build (81/100), low cost ($40–$55). It needs a 3D printer and basic tools (PlatformIO) and uses an ESP32 board.
> 
> All three have complete build files, need only a 3D printer and basic tools, and are suitable for a first robot project with a child.
> 
> *Sources: SO-101 · Sesame Robot · MARPY*
> 
> *Buttons: [Which robot uses the cheapest parts?] [What tools do I need for soldering?]*

**Visitor:** what tools do we need?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 1.8 s)*:

> The tools each robot requires are:
> 
> - **SO-101** – 3D printer.  
> - **Koch v1.1** – 3D printer.  
> - **Sesame Robot** – 3D printer, soldering iron.  
> - **MARPY** – 3D printer, PlatformIO (software tool for flashing the ESP32).  
> - **LibreRover** – 3D printer, soldering iron, screwdriver.  
> - **FORRC Robot Car** – 3D printer.  
> - **Ax2WDRobot ESP32 Rover** – 3D printer.  
> - **LokaBot** – 3D printer, soldering iron.
> 
> *Sources: SO-101 · Koch v1.1 · Sesame Robot · MARPY · LibreRover · FORRC Robot Car · Ax2WDRobot ESP32 Rover · LokaBot*
> 
> *Buttons: [Which robot fits my budget?] [Do I need any electronics besides the listed parts?] [Can I build one without a 3D printer?]*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.5 s)*:

> LeKiwi is a low‑cost mobile manipulator. It’s a rover‑type robot with a 3‑wheel omnidirectional base, an SO‑101 arm, a Raspberry Pi 5 computer and two USB cameras (workspace and wrist view). It runs the LeRobot teleoperation software, letting you control it from a laptop with WASD keys or a leader arm. The hardware is 3D‑printed and powered by a 12 V 5 A Li‑ion battery (or a 65 W power bank). All parts together cost €537.65.
> 
> *Sources: About LeKiwi*
> 
> *Buttons: [How do I start the build?] [What tools do I need?] [Can I use the 5 V version instead?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(gpt-oss-120b, answer, first words after 1.1 s, all after 1.7 s)*:

> The 12 V battery powers the drive servos, but the Raspberry Pi 5 needs 5 V.  
> The 12 V → 5 V 5 A USB‑C converter steps the battery voltage down so the Pi gets a stable 5 V supply via its USB‑C power port. Without this converter the Pi would either not turn on or could be damaged by the higher voltage.
> 
> *Sources: About LeKiwi · 2. Bottom Plate Assembly*
> 
> *Buttons: [How do I connect the converter?] [Can I use a 5 V power bank instead?] [What tools do I need for wiring?]*

**Visitor:** is it hard to build?

**Assistant** *(gpt-oss-120b, answer, first words after 0.9 s, all after 1.8 s)*:

> LeKiwi is rated **intermediate** level, so it’s a bit more challenging than a beginner kit but still doable for someone with some basic experience (like 3D‑printing and simple wiring). The guide breaks the build into four clear steps: get parts, print them, assemble the hardware, then set up software. If you’ve never built a robot before, the tip in the hardware design suggests using the 5 V power‑bank version, which is a little easier.
> 
> General tip: start by printing all parts first, then follow the assembly pictures step‑by‑step, and double‑check each wire connection before powering on.
> 
> *Sources: About LeKiwi · Build steps of LeKiwi · Step by step tutorial*
> 
> *Buttons: [Is the 5 V power‑bank version better for a beginner?] [How long does the 3D printing take?] [What tools do I need besides a 3D printer?]*

**Visitor:** what does PID mean?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.7 s)*:

> PID stands for **Proportional‑Integral‑Derivative** control. It’s a common way to make a robot’s motors move smoothly to a target position.  
> - **Proportional** part reacts to the current error (how far you are from the goal).  
> - **Integral** part adds up past errors to eliminate small steady‑state offsets.  
> - **Derivative** part looks at how fast the error is changing to dampen overshoot.  
> Together they let the robot follow a path or hold a position without wobbling.
> 
> *Buttons: [What does “calibrate” mean in the software step?] [How do I connect the cameras?] [Can I use a 5 V power bank instead of the battery?]*

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(gpt-oss-120b, answer, first words after 1.4 s, all after 2.2 s)*:

> You can build **Robot Pet v1 (ESP32‑CAM Face Tracker)**. It needs an AI‑Thinker ESP32‑CAM, two SG90 micro servos, and a USB‑to‑TTL adapter. You already have four SG90 servos (so you have enough) and an ESP32 (the ESP32‑CAM is a compatible board). You’ll still need the ESP32‑CAM board, the USB‑to‑TTL adapter, and a 3D printer for the printed parts.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker)*

**Visitor:** what's an ESP32?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 1.1 s)*:

> General tip: An ESP32 is a small, low‑cost microcontroller board with built‑in Wi‑Fi and Bluetooth. It can run code you write to read sensors, control motors or servos, and communicate over the internet or with a phone. It’s popular for hobby robots because it’s easy to program and has many input/output pins.
> 
> *Buttons: [How does the ESP32 connect to servos?] [Which robot needs the ESP32‑CAM board?] [What tools do I need to start building?]*

**Visitor:** can I build a walking robot with them?

**Assistant** *(gpt-oss-120b, answer, first words after 0.9 s, all after 1.5 s)*:

> You can build **Niko**. The guide says you’ll also need printed parts, a 3D printer and a soldering iron. Apart from the printer and soldering tools, you have all the required servos and a suitable ESP32 board.
> 
> *Sources: Niko*
> 
> *Buttons: [Which parts do I still need to buy?] [How difficult is the assembly?] [Can I use the ESP32 instead of ESP8266?]*
> 
> *(Left out by the checks: It’s a beginner‑level, four‑legged robot that runs on an ESP8266 (compatible with an ESP32) and uses exactly four SG90 micro‑servos – the ones you already have.)*

