# After: the conversation assistant (gpt-oss-120b, temperature 0.3)

Run 2026-10-25T09:53:21.758Z. 18 turns, 18 answered by a model.
Cost: €0.0118 in all; per 1,000 questions about €0.65 (every turn) or €0.65 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.7 s)*:

> For your first robot, try one of these beginner‑friendly kits that need a 3D printer and basic tools:
> 
> 1. **SO-101** – a low‑cost 3‑D‑printed robot arm you can control by teleoperation. It’s marked “Ready to build” and costs €226.30.  
> 2. **Sesame Robot** – a mini quadruped that walks, waves and dances, using an ESP32 and cheap MG90S servos. Cost is $50–$60 and also “Ready to build”.  
> 3. **MARPY** – a wheeled robot for learning ROS 2, with an ESP32, motor driver and sensors. Cost is $40–$55 and is “Ready to build”.
> 
> All three are beginner level, need a 3D printer, and come with clear parts lists.
> 
> *Sources: SO-101 · Sesame Robot · MARPY*
> 
> *Buttons: [Which one fits my budget best?] [Do I need any special tools besides a 3D printer?] [How long does it take to assemble each robot?]*

**Visitor:** I have 100 euros

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.5 s)*:

> Here are three beginner robots that fit a €100 budget:
> 
> 1. **LibreRover** – a cheap wheeled robot for Arduino workshops. Cost €17–€27, needs a 3D printer and a soldering iron.  
> 2. **Niko** – a 4‑DOF quadruped dog driven by an ESP8266 and four SG90 servos. Cost is under $10, needs a 3D printer and a soldering iron.  
> 3. **Dirt Cheap Robot** – a simple ESP32‑based wheeled robot built from cardboard and hot glue, no 3D printer required. Total parts cost $22.15, tools are a hot‑glue gun and scissors.
> 
> All three are beginner level, well under your €100 limit, and have clear parts lists and build instructions.
> 
> *Sources: LibreRover · Niko · Dirt Cheap Robot*
> 
> *Buttons: [Which one sounds most fun to you?]*

**Visitor:** I don't have a 3D printer

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.2 s)*:

> Since you don’t have a 3D printer, the **Dirt Cheap Robot** is perfect. It’s a beginner‑level wheeled robot built from cardboard and hot glue, runs on an ESP32, and costs $22.15 total. The guide says “3D printer: not needed” and you only need a hot‑glue gun, scissors and a laptop with the Arduino IDE.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How much time does it take to build?] [Can I use a different motor?] [What can the robot do?]*

**Visitor:** Which one is the easiest?

**Assistant** *(gpt-oss-120b, answer, first words after 0.4 s, all after 0.8 s)*:

> The **Dirt Cheap Robot** is the easiest option. It’s labeled “Level: beginner,” needs only cardboard, hot glue, scissors and a laptop with the Arduino IDE, and Robotheca says “3D printer: not needed.” Its simple parts list and low buildability rating (50/100) make it the most straightforward robot to assemble for a first‑time builder.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How do I start assembling it?] [What tools do I need besides the hot‑glue gun?] [Can I control it with my phone?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 1.4 s)*:

> A servo is a small motor with built‑in electronics that lets you control its position very precisely. You send it a command (usually a pulse width), and it moves to the angle you asked for and holds that spot, using a feedback sensor inside. Servos are great for robot joints because they give you exact angles and can stay still without extra control.
> 
> General tip: Think of a servo as a “smart” motor that knows where it is, so you can tell a robot arm to bend its elbow to 45° and it will stay there until you tell it otherwise.
> 
> *Buttons: [Can I use a different type of motor?] [How do I connect a servo to the board?] [What voltage does the servo need?]*

**Visitor:** how many does this robot need?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.0 s)*:

> The SO‑101 robot uses a total of **12 servos** (7 × 1/345 gear, 2 × 1/191 gear, and 3 × 1/147 gear) for both the leader and follower arms.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8 · guide*
> 
> *Buttons: [How do I connect the servos to the board?] [What tools do I need to assemble the arms?] [Can I use a different power supply?]*

**Visitor:** how much does it cost?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 0.7 s)*:

> The total cost for the SO‑101 robot is **€226.30** (total of its parts list).
> 
> *Sources: About SO-101*
> 
> *Buttons: [How do I assemble the arms?] [What tools do I need besides a 3D printer?] [Can I buy a ready‑made kit instead?]*

**Visitor:** explain that more simply

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 0.8 s)*:

> The robot’s guide says the whole SO‑101 set (both arms) costs **€226.30** in total.
> 
> *Sources: About SO-101*
> 
> *Buttons: [How do I start assembling the arms?] [What tools do I need besides a 3D printer?] [Can I use a 5 V power supply?]*

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(gpt-oss-120b, clarify, first words after 0.4 s, all after 0.5 s)*:

> What budget do you have for the project, and does your child have any experience with building or programming robots?
> 
> *Buttons: [About 100 euros] [We have a 3D printer] [No experience yet]*

**Visitor:** we're total beginners

**Assistant** *(gpt-oss-120b, answer, first words after 0.5 s, all after 1.5 s)*:

> Here are three beginner‑friendly robots you can build together:
> 
> 1. **Sesame Robot** – a cute four‑legged robot that walks, waves and dances. It uses simple MG90S micro servos and an ESP32, costs about $50–$60, and needs a 3D printer and a soldering iron. Great for learning basic coding and electronics.  
> 2. **MARPY** – a wheeled robot for learning ROS 2. It runs on an ESP32, includes motor driver and IMU, costs $40–$55, and also requires a 3D printer. Perfect if you want to explore robot software later.  
> 3. **LibreRover** – a small, cheap wheeled robot built around an Arduino Nano. It costs €17–€27, needs a 3D printer, soldering iron and screwdriver. Ideal for quick, hands‑on experiments with sensors.
> 
> All three are marked “beginner” and are ready to build, so you can pick the one that fits your budget and interest.
> 
> *Sources: Sesame Robot · MARPY · LibreRover*
> 
> *Buttons: [Which robot sounds the most fun?]*

**Visitor:** what tools do we need?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 1.2 s)*:

> For each beginner robot you can build, the required tools are:
> 
> - **Sesame Robot** – 3D printer, soldering iron.  
> - **MARPY** – 3D printer, PlatformIO (software tool for flashing the ESP32).  
> - **LibreRover** – 3D printer, soldering iron, screwdriver.  
> - **FORRC Robot Car** – 3D printer.  
> - **LokaBot** – 3D printer, soldering iron.  
> 
> All of these robots also need the usual basic supplies (e.g., small screws, wires) that come with the parts list.
> 
> *Sources: Sesame Robot · MARPY · LibreRover · FORRC Robot Car · LokaBot*
> 
> *Buttons: [Which robot fits my budget best?] [Do any of these robots need a 3D printer?] [What basic electronics tools should a beginner have?]*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 1.3 s)*:

> LeKiwi is a low‑cost mobile manipulator. It has a 3‑D‑printed omnidirectional (holonomic) base with three 12 V Feetech ST3215 servo wheels, carries an SO‑101 arm, and is controlled by a Raspberry Pi 5 (4 GB) running LeRobot teleoperation software. It uses two USB cameras (workspace and wrist view) and is powered by either a 12 V 5 A Li‑ion battery or a 65 W laptop power bank, with a 12 V‑to‑5 V USB‑C converter for the Pi. The robot is aimed at intermediate‑level builders and needs a 3‑D printer for the printed parts. Cost: €537.65.
> 
> *Sources: About LeKiwi*
> 
> *Buttons: [How do I start the build steps?] [What tools do I need besides a 3D printer?] [Can I use the 5 V power bank version?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.3 s)*:

> The 12 V battery powers the drive servos, but the Raspberry Pi 5 needs 5 V. The 12 V‑to‑5 V 5 A USB‑C converter steps the battery voltage down to a safe 5 V supply for the Pi, allowing it to run from the same battery that powers the motors.  
> General tip: A voltage converter (also called a regulator) changes a higher voltage to a lower one so sensitive electronics like a Pi get the correct power without damage.
> 
> *Sources: About LeKiwi*
> 
> *Buttons: [¿Cómo conecto los cables del convertidor?] [¿Qué pasa si uso una batería de 5 V?] [¿Necesito algún otro componente para la versión de 5 V?]*

**Visitor:** is it hard to build?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 1.2 s)*:

> LeKiwi is marked as **intermediate** level, so it’s a step up from a beginner kit.  
> If this is your first robot, the guide suggests picking the **5 V version** because it’s a little easier to assemble. The main tasks are 3‑D printing the parts, screwing together the base plates, and connecting the wires with lever connectors – all described in the build steps.  
> So it isn’t “hard” for someone with basic tools and a 3‑D printer, but it does require following the instructions carefully and some comfort with simple wiring and assembly.
> 
> *Sources: About LeKiwi · Step by step tutorial · 2. Bottom Plate Assembly*
> 
> *Buttons: [Which version (5 V or 12 V) should I choose?] [How long does the build usually take?] [What tools do I need besides a 3D printer?]*

**Visitor:** what does PID mean?

**Assistant** *(gpt-oss-120b, answer, first words after 0.4 s, all after 1.4 s)*:

> PID stands for Proportional‑Integral‑Derivative. It’s a common control method that helps a robot’s motors reach and stay at a target position or speed.  
> - **Proportional** part reacts to the current error (how far you are from the goal).  
> - **Integral** part adds up past errors to eliminate steady‑state offset.  
> - **Derivative** part looks at how fast the error is changing to dampen overshoot.  
> 
> Together they make motion smoother and more accurate.
> 
> *Buttons: [How do I calibrate the LeKiwi arm?] [Which version should I choose, 5 V or 12 V?] [What tools do I need for assembly?]*

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(gpt-oss-120b, answer, first words after 1.1 s, all after 1.7 s)*:

> You could build **Robot Pet v1 (ESP32‑CAM Face Tracker)**. It runs on an ESP32‑CAM, uses two SG90 servos for pan‑tilt, and only needs a few extra parts. Since you already have four SG90s, you have enough for the two required plus spares. It does need some 3D‑printed parts, so a printer is required.
> 
> General tip: SG90 micro servos are small hobby servos that rotate about 180°, are cheap, and work well for light‑weight tasks like moving a camera or a simple arm.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker)*
> 
> *Buttons: [Do I need a 3D printer for this robot?] [What tools do I need besides the printer?] [Can I use my extra SG90 servos for anything else?]*

**Visitor:** what's an ESP32?

**Assistant** *(gpt-oss-120b, answer, first words after 0.5 s, all after 0.8 s)*:

> General tip: An ESP32 is a small, low‑cost microcontroller with built‑in Wi‑Fi and Bluetooth. It can run code you write to control sensors, servos, cameras, or other electronics, and it can communicate wirelessly with phones or computers. It’s popular for hobby projects because it’s powerful yet easy to program.
> 
> *Buttons: [How do I program an ESP32?] [Which robot needs an ESP32?] [What tools do I need to start?]*

**Visitor:** can I build a walking robot with them?

**Assistant** *(gpt-oss-120b, not_found, first words after 0.7 s, all after 0.7 s)*:

> I couldn't find a robot on Robotheca that fits that.

