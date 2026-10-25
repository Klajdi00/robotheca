# After: the conversation assistant (gpt-oss-120b, then qwen3.6-35b-a3b, temperature 0.3)

Run 2026-10-25T09:57:50.605Z. 18 turns, 18 answered by a model.
Cost: €0.0119 in all; per 1,000 questions about €0.66 (every turn) or €0.66 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(gpt-oss-120b, answer, first words after 1.1 s, all after 2.8 s)*:

> For your first robot, here are three beginner‑friendly options:
> 
> 1. **SO-101** – a low‑cost 3D‑printed robot arm that works as a leader‑follower pair. It’s ready to build (98 / 100) and costs €226.30. You’ll need a 3D printer and the listed servos.  
> 2. **Sesame Robot** – an ESP32‑based mini quadruped that walks, waves and dances. It’s also ready to build (88 / 100) and costs about $50–$60. You’ll need a 3D printer and a soldering iron for the wiring.  
> 3. **MARPY** – a wheeled robot for learning ROS 2. It’s ready to build (81 / 100) and costs $40–$55. It requires a 3D printer and tools like PlatformIO for programming the ESP32.
> 
> All three are marked as beginner level and have complete build files, so they’re great starting projects.
> 
> *Sources: SO-101 · Sesame Robot · MARPY*
> 
> *Buttons: [Which robot fits my budget best?] [Do I have a 3D printer already?] [What tools do I need besides a printer?]*

**Visitor:** I have 100 euros

**Assistant** *(gpt-oss-120b, answer, first words after 1.6 s, all after 2.8 s)*:

> With a €100 budget, a solid beginner choice is:
> 
> **LibreRover** – a small, cheap wheeled robot for Arduino workshops.  
> - Cost: €17–€27 (well under your budget).  
> - Level: beginner, with clear instructions.  
> - Buildability: 79 / 100 (ready to build with some effort).  
> - Needs a 3D printer and basic tools (soldering iron, screwdriver).
> 
> It gives you a complete robot you can assemble and program right away, leaving plenty of money for extra sensors or upgrades.
> 
> *Sources: LibreRover*
> 
> *Buttons: [Which sensors could I add to LibreRover?] [Do I need a 3D printer for this robot?] [How long does the build usually take?]*

**Visitor:** I don't have a 3D printer

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.4 s)*:

> Since you don’t have a 3D printer, the **Dirt Cheap Robot** fits perfectly.  
> - It’s a beginner‑level wheeled robot built on an ESP32.  
> - All parts are cardboard and hot‑glue, so no printing is required.  
> - Cost: $22.15 total.  
> - Buildability: 50 / 100 (needs some effort but doable).  
> - Required tools: hot glue gun, scissors, and a laptop with Arduino IDE.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [Can I use a different battery?] [How do I program the ESP32?] [What sensors can I add?]*

**Visitor:** Which one is the easiest?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 1.2 s)*:

> The easiest robot for a beginner is the **Dirt Cheap Robot**. It’s a beginner‑level wheeled robot that uses cardboard and hot glue, so it needs no 3D printer and only basic tools. Its simple ESP32‑based design makes assembly and programming straightforward.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How do I assemble the cardboard parts?] [What tools do I need besides the hot glue gun?] [Can I program it with just the Arduino IDE?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.4 s)*:

> A servo is a small motor with built‑in electronics that lets you control its position precisely. You send it a command (usually a pulse width), and it moves to a specific angle and holds there, using a feedback sensor inside. Servos are common in robot arms because they can be set to exact joint angles.
> 
> General tip: Think of a servo as a motor‑gearbox‑sensor combo that you can tell exactly where to point, making it easy to program smooth movements.
> 
> *Buttons: [How do I connect a servo to the board?] [Which servo does the SO-101 use?] [Do I need a special power supply for the servos?]*

**Visitor:** how many does this robot need?

**Assistant** *(gpt-oss-120b, answer, first words after 1.3 s, all after 1.5 s)*:

> The SO‑101 robot uses a total of **12 STS3215 servos** (7 × 1/345 gear, 2 × 1/191 gear, and 3 × 1/147 gear) for its two arms.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8 · guide*
> 
> *Buttons: [How do I connect the servos to the control board?] [Can I use a different servo model?] [What tools do I need for assembly?]*

**Visitor:** how much does it cost?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.0 s)*:

> The total cost for the SO‑101 robot is **€226.30** (this is the sum of its parts list).
> 
> *Sources: About SO-101*
> 
> *Buttons: [How many servos does it need?] [What tools are required to build it?] [Can I buy a ready‑made kit?]*

**Visitor:** explain that more simply

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.2 s)*:

> The robot’s guide says the whole SO‑101 setup costs **€226.30** in total. That’s the sum of all the parts listed for the two arms.
> 
> *Sources: About SO-101*
> 
> *Buttons: [How do I start assembling it?] [Do I need a 3D printer to build it?] [Which parts are the most expensive?]*

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(gpt-oss-120b, clarify, first words after 0.6 s, all after 0.8 s)*:

> What budget do you have for the project, and do you already have any parts or a 3D printer?

**Visitor:** we're total beginners

**Assistant** *(gpt-oss-120b, answer, first words after 0.9 s, all after 2.6 s)*:

> Here are three beginner‑friendly robots you can build with a 12‑year‑old:
> 
> 1. **LibreRover** – Very cheap (€17–€27) and uses an Arduino Nano, which is easy to program. Its parts are simple, and the guide is ready to build. Good if you have a 3D printer or can print the parts elsewhere.  
> 2. **MARPY** – Low cost ($40–$55) and runs on an ESP32, a popular board with lots of tutorials. It includes a camera and sensor, so you can explore basic robotics and ROS 2 together.  
> 3. **Sesame Robot** – Affordable ($50–$60) four‑legged robot that walks, waves and dances. It uses MG90S servos and an ESP32, offering a fun, moving robot that’s still easy to assemble.
> 
> All three are marked “beginner” level, have ready‑to‑build files, and need a 3D printer and basic tools (screwdriver, soldering iron for the Sesame Robot). They’re great projects to start learning together.
> 
> *Sources: Sesame Robot · MARPY · LibreRover*
> 
> *Buttons: [Which robot sounds the most fun to you?]*

**Visitor:** what tools do we need?

**Assistant** *(gpt-oss-120b, answer, first words after 0.9 s, all after 2.6 s)*:

> You’ll need a 3D printer for every robot on Robotheca, plus the following extra tools:
> 
> - **SO-101** – only a 3D printer.  
> - **Koch v1.1** – only a 3D printer.  
> - **Sesame Robot** – 3D printer and a soldering iron.  
> - **MARPY** – 3D printer and PlatformIO (software tool for flashing the ESP32).  
> - **LibreRover** – 3D printer, soldering iron and a screwdriver.  
> - **FORRC Robot Car** – only a 3D printer.  
> - **Ax2WDRobot ESP32 Rover** – only a 3D printer.  
> - **LokaBot** – 3D printer and a soldering iron.
> 
> So at minimum you’ll need a 3D printer; for most builds you’ll also want a soldering iron and a screwdriver, and for MARPY you’ll need the PlatformIO development environment.
> 
> *Sources: SO-101 · Koch v1.1 · Sesame Robot · MARPY · LibreRover · FORRC Robot Car · Ax2WDRobot ESP32 Rover · LokaBot*
> 
> *Buttons: [Which robot sounds most fun for us?] [Do we have all the listed tools already?] [How much does each robot cost?]*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 2.1 s)*:

> LeKiwi is a low‑cost mobile manipulator. It has a 3‑D‑printed omnidirectional (holonomic) base with three 12 V Feetech ST3215 servo wheels, carries an SO‑101 arm, and runs on a Raspberry Pi 5 (4 GB) with two USB cameras (workspace and wrist view). The robot is controlled remotely via LeRobot teleoperation software, using a laptop’s WASD keys or a leader arm. It is classified as a rover and is aimed at intermediate‑level builders.  
> Cost: €537.65 (total of its parts list).  
> Tools needed: a 3‑D printer.  
> Hardware license: Apache‑2.0; Software license: Apache‑2.0; commercial use allowed.
> 
> *Sources: About LeKiwi*
> 
> *Buttons: [How do I start building it?] [What tools do I need besides a 3D printer?] [Can I use the 5 V power‑bank version?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.2 s)*:

> The 12 V battery powers the drive servos, but the Raspberry Pi 5 needs 5 V. The 12 V → 5 V 5 A USB‑C converter steps the battery voltage down to a safe 5 V supply for the Pi, allowing it to run and communicate with the motor controller and cameras.  
> General tip: A voltage converter (also called a regulator) changes a higher battery voltage to the lower voltage required by sensitive electronics, protecting them from damage.
> 
> *Sources: About LeKiwi*

**Visitor:** is it hard to build?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 1.3 s)*:

> LeKiwi is rated **intermediate** level, so it’s a bit more challenging than a beginner kit but not as complex as advanced robots. If this is your first build, the guide suggests choosing the 5 V version because it’s a little easier to assemble. You’ll need a 3D printer, basic tools (screwdriver set), and to follow four main steps: get parts, print them, assemble the hardware, then set up the software.  
> General tip: Break the build into small steps, double‑check each connection before moving on, and test the software after the hardware is assembled to catch issues early.
> 
> *Sources: About LeKiwi · Build steps of LeKiwi · Step by step tutorial · 2. Bottom Plate Assembly*
> 
> *Buttons: [Which version should I pick, 5 V or 12 V?] [Do I need any special tools besides a screwdriver?] [How long does the whole build usually take?]*

**Visitor:** what does PID mean?

**Assistant** *(gpt-oss-120b, answer, first words after 0.5 s, all after 1.2 s)*:

> General tip: PID stands for Proportional‑Integral‑Derivative. It’s a common control method that keeps a robot’s motion smooth and accurate. The controller looks at three things: the current error (how far you are from the target – proportional), the sum of past errors (integral), and how quickly the error is changing (derivative). By mixing these three parts, the robot can correct its position or speed without overshooting or wobbling.
> 
> *Buttons: [How do I tune a PID controller?] [Which parts need PID control on LeKiwi?] [Can I use the 5 V version for PID?]*

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(gpt-oss-120b, answer, first words after 1.2 s, all after 1.7 s)*:

> You could build **Robot Pet v1 (ESP32‑CAM Face Tracker)**. It needs an AI‑Thinker ESP32‑CAM, two SG90 micro servos and a USB‑to‑TTL adapter, plus printed parts. Since you already have an ESP32 and four SG90 servos, you have all the required electronics (you’ll have two spare servos). You’ll also need a 3D printer and a soldering iron to finish the build.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker)*
> 
> *Buttons: [Welche Werkzeuge habe ich noch?] [Wie viel kostet das USB‑to‑TTL‑Adapter?] [Brauche ich ein Gehäuse für die Servos?]*

**Visitor:** what's an ESP32?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.3 s)*:

> General tip: An ESP32 is a small, low‑cost microcontroller board with built‑in Wi‑Fi and Bluetooth. It lets you run code that can control sensors, motors, or other electronics, and communicate wirelessly with phones or computers. Think of it as a tiny computer you can program to make your robot sense and act.
> 
> *Buttons: [How do I program an ESP32?] [What power supply does an ESP32 need?] [Which ESP32 board is best for beginners?]*

**Visitor:** can I build a walking robot with them?

**Assistant** *(gpt-oss-120b, answer, first words after 1.7 s, all after 2.5 s)*:

> You can build **Niko** – a beginner‑level, four‑legged robot dog. It runs on an ESP8266, but an ESP32 works as a drop‑in replacement, and it uses exactly four SG90 micro‑servos, which you already have. The robot needs printed parts and a soldering iron, so a 3D printer is required. Its buildability is “Buildable with some effort” (69/100) and the cost is under $10.
> 
> *Sources: Niko*
> 
> *Buttons: [Which parts do I still need to buy?] [How do I start printing the parts?] [Can I use my ESP32 without changes?]*

