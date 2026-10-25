# After: the conversation assistant (gpt-oss-120b, then qwen3.6-35b-a3b, temperature 0.3)

Run 2026-10-25T10:05:57.601Z. 18 turns, 18 answered by a model.
Cost: €0.0122 in all; per 1,000 questions about €0.68 (every turn) or €0.68 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(gpt-oss-120b, answer, first words after 1.0 s, all after 3.8 s)*:

> Here are three good starter robots:
> 
> 1. **SO-101** – a low‑cost 3D‑printed robot arm. It’s beginner level, costs €226.30, and is “Ready to build” (98/100). You’ll need a 3D printer and the listed servos. Good if you want to learn arm control and teleoperation.
> 
> 2. **Sesame Robot** – a mini quadruped using an ESP32. Beginner level, costs $50–$60, and is “Ready to build” (88/100). It includes servos, OLED face and battery, and only needs a 3D printer and a soldering iron. Great for learning walking gaits and basic programming.
> 
> 3. **MARPY** – a wheeled robot for ROS 2 learning. Beginner level, costs $40–$55, “Ready to build” (81/100). Requires a 3D printer and tools for flashing the ESP32. Ideal if you’re interested in ROS 2 and differential‑drive robots.
> 
> All three are beginner‑friendly and have complete build files, so you can start right away.
> 
> *Sources: SO-101 · Sesame Robot · MARPY*
> 
> *Buttons: [Which robot fits my budget best?] [Do I need a 3D printer for any of them?] [What tools do I need to start building?]*

**Visitor:** I have 100 euros

**Assistant** *(gpt-oss-120b, answer, first words after 1.4 s, all after 3.5 s)*:

> Here are three robots that fit a €100 budget and are beginner‑friendly:
> 
> 1. **LibreRover** – a small wheeled robot for Arduino workshops. Cost €17–€27, so well under your budget. It needs a 3D printer and basic tools (soldering iron, screwdriver). Buildability is 79/100, meaning the guide is fairly complete.
> 
> 2. **Sesame Robot** – a mini quadruped with an ESP32 and OLED face. Cost $50–$60 (roughly similar to €45–€55). It requires a 3D printer and a soldering iron. Buildability is 88/100, so the instructions are very solid.
> 
> 3. **MARPY** – a differential‑drive robot for learning ROS 2. Cost $40–$55 (around €35–€50). It also needs a 3D printer and tools for flashing the ESP32. Buildability is 81/100.
> 
> All three are beginner level, have complete build files, and stay comfortably within €100.
> 
> *Sources: Sesame Robot · MARPY · LibreRover*
> 
> *Buttons: [Which robot’s purpose interests you most?]*

**Visitor:** I don't have a 3D printer

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.6 s)*:

> Since you don’t have a 3D printer, the **Dirt Cheap Robot** is perfect. It’s a beginner‑level wheeled robot built on an ESP32, assembled from cardboard and hot glue, and the guide explicitly says “3D printer: not needed.” The total cost is $22.15, and the buildability rating is 50/100, meaning you’ll need a bit of patience but no special printing equipment. Required tools are just a hot‑glue gun, scissors, and a laptop with the Arduino IDE.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [What tools do I already have?] [Can you explain how the ESP32 controls the motors?] [How long does the build usually take?]*

**Visitor:** Which one is the easiest?

**Assistant** *(gpt-oss-120b, answer, first words after 0.5 s, all after 1.1 s)*:

> The **Dirt Cheap Robot** is the easiest option. It’s a beginner‑level wheeled robot that you can assemble with cardboard, hot glue, scissors and a laptop—no 3D printer or advanced tools are required. Its simple parts list and clear guide make it the most straightforward build for a first robot.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How do I start assembling it?] [What tools do I need besides the hot‑glue gun?] [Can I control it with my phone?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.5 s)*:

> A servo is a small motor with built‑in electronics that lets you control its position precisely. You send it a signal (usually a pulse‑width‑modulated voltage) and it moves to the angle you asked for, then holds that spot. Servos are great for robot joints because they’re compact, easy to command, and can provide both motion and holding torque.
> 
> *Buttons: [How do I connect a servo to the board?] [Which servo does the SO‑101 use?] [Do I need a special power supply for servos?]*

**Visitor:** how many does this robot need?

**Assistant** *(gpt-oss-120b, answer, first words after 1.6 s, all after 2.0 s)*:

> The SO‑101 robot needs **12 servos** in total (7 × 1/345 gear, 2 × 1/191 gear, and 3 × 1/147 gear).
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8*

**Visitor:** how much does it cost?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.1 s)*:

> The SO‑101 robot costs **€226.30** (total of its parts list).
> 
> *Sources: About SO-101*
> 
> *Buttons: [How many servos do I need for one arm?] [Which tools do I need to start building?] [Can I buy a ready‑made kit?]*

**Visitor:** explain that more simply

**Assistant** *(gpt-oss-120b, answer, first words after 0.9 s, all after 1.2 s)*:

> The robot costs **€226.30** – that’s the total price of all the parts listed for the SO‑101.
> 
> *Sources: About SO-101*
> 
> *Buttons: [How do I start building it?] [Which parts do I need to buy?] [Can I get it without a 3D printer?]*

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(gpt-oss-120b, clarify, first words after 0.6 s, all after 0.7 s)*:

> What budget do you have for the project, and does your child have any prior building or coding experience?

**Visitor:** we're total beginners

**Assistant** *(gpt-oss-120b, answer, first words after 0.9 s, all after 2.8 s)*:

> Here are three beginner‑friendly robots you can build with a 12‑year‑old:
> 
> 1. **SO-101** – a low‑cost 3D‑printed robot arm. It’s labeled “beginner” and costs €226.30. All parts are listed, and the buildability is “Ready to build” (98/100). You’ll need a 3D printer and the servos it specifies.  
> 2. **Sesame Robot** – a mini quadruped that walks, waves and dances. Beginner level, cost $50–$60, and ready to build (88/100). It uses MG90S micro servos, an ESP32, and needs a 3D printer plus a soldering iron.  
> 3. **MARPY** – a wheeled robot for learning ROS 2. Beginner level, cost $40–$55, ready to build (81/100). It requires a 3D printer, an ESP32 board, motor driver and a few other electronics.
> 
> These options all suit total beginners, need only a 3D printer and basic tools, and have complete build files.
> 
> *Sources: SO-101 · Sesame Robot · MARPY*
> 
> *Buttons: [Which robot needs the least extra tools?] [How much does the 3D printing cost?] [Can we use a different microcontroller?]*

**Visitor:** what tools do we need?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 2.0 s)*:

> For each beginner robot, the guide lists these tools:
> 
> - **SO‑101** – 3D printer  
> - **Koch v1.1** – 3D printer  
> - **Sesame Robot** – 3D printer, soldering iron  
> - **MARPY** – 3D printer, PlatformIO (software development environment)  
> - **LibreRover** – 3D printer, soldering iron, screwdriver  
> - **FORRC Robot Car** – 3D printer  
> - **Ax2WDRobot ESP32 Rover** – 3D printer  
> - **LokaBot** – 3D printer, soldering iron  
> 
> So, a 3D printer is required for all of them, and many also need a soldering iron plus basic hand tools like a screwdriver.
> 
> *Sources: Koch v1.1 · Sesame Robot · MARPY · LibreRover · FORRC Robot Car · Ax2WDRobot ESP32 Rover · LokaBot*
> 
> *Buttons: [Which robot fits my budget?] [Do I need any electronics besides the listed tools?] [Can I build one without a soldering iron?]*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.9 s)*:

> LeKiwi is a low‑cost mobile manipulator. It’s a rover‑type robot with a 3‑wheel omnidirectional base, an SO‑101 arm, a Raspberry Pi 5 computer and two USB cameras (one looking at the workspace, one on the wrist). Power comes from a 12 V 5 A Li‑ion battery or a 65 W laptop power bank, with a 12 V‑to‑5 V USB‑C converter for the Pi. The robot is controlled remotely via LeRobot teleoperation software, using a laptop’s WASD keys or a leader arm. All mechanical parts are 3D‑printed, and the total parts cost is €537.65.
> 
> *Sources: About LeKiwi*
> 
> *Buttons: [How do I start the build?] [What tools do I need?] [Can I use the 5 V version instead?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.2 s)*:

> The 12 V battery powers the drive servos, but the Raspberry Pi 5 needs 5 V. The 12 V‑to‑5 V 5 A USB‑C converter steps the battery voltage down to a safe 5 V supply for the Pi, allowing both the high‑voltage motors and the low‑voltage computer to run from the same battery.
> 
> *Sources: About LeKiwi · 2. Bottom Plate Assembly*
> 
> *Buttons: [How do I connect the converter?] [Can I use a 5 V power bank instead?] [What tools do I need for wiring?]*

**Visitor:** is it hard to build?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.3 s)*:

> LeKiwi is rated as **intermediate** level, so it’s a bit more challenging than a beginner kit but doable if you have some experience with 3D printing and basic electronics. You’ll need a 3D printer, a screwdriver set, and to follow the four main steps: get parts, print them, assemble the hardware, then set up the software. The guide notes that the 5 V version is a little easier for first‑time builders.
> 
> *Sources: About LeKiwi · Build steps of LeKiwi · Step by step tutorial*
> 
> *Buttons: [Gibt es eine einfachere Version?]*

**Visitor:** what does PID mean?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 1.2 s)*:

> General tip: PID stands for Proportional‑Integral‑Derivative. It’s a control method that keeps a robot’s motion smooth and accurate. The “proportional” part reacts to the current error, the “integral” part corrects past errors that have built up, and the “derivative” part predicts future error changes. Together they help the robot follow a desired speed or position without wobbling or lag.
> 
> *Buttons: [What does “calibrate” mean in the software step?] [How do I connect the cameras?] [Can I use the 5 V version with a laptop power bank?]*

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(gpt-oss-120b, answer, first words after 1.4 s, all after 2.0 s)*:

> You can build **Robot Pet v1 (ESP32‑CAM Face Tracker)**.  
> - It needs an AI‑Thinker ESP32‑CAM (your ESP32 matches) and **2 SG90 micro servos** (you have 4, so you have extras).  
> - It also requires a USB‑to‑TTL adapter and printed parts, so a 3D printer and a soldering iron are needed.  
> 
> This robot is intermediate level, with buildability 69/100, and the parts you already own cover the core electronics.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker)*

**Visitor:** what's an ESP32?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.0 s)*:

> General tip: An ESP32 is a small, low‑cost microcontroller board with built‑in Wi‑Fi and Bluetooth. It lets you run code that can control sensors, servos, cameras, or other electronics, and communicate wirelessly with phones or computers.
> 
> *Buttons: [How do I program an ESP32?] [Which robot needs an ESP32?] [What tools do I need to start?]*

**Visitor:** can I build a walking robot with them?

**Assistant** *(gpt-oss-120b, not_found, first words after 1.6 s, all after 1.6 s)*:

> I couldn't find a robot on Robotheca that fits that.

