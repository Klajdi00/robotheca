# After: the conversation assistant (gpt-oss-120b, then qwen3.6-35b-a3b, temperature 0.3)

Run 2026-10-25T09:59:56.734Z. 18 turns, 18 answered by a model.
Cost: €0.0124 in all; per 1,000 questions about €0.69 (every turn) or €0.69 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 2.0 s)*:

> For your first robot, these three beginner‑friendly options stand out:
> 
> 1. **SO-101** – a low‑cost 3D‑printed robot arm that works as a leader/follower pair. It’s ready to build (98/100) and costs €226.30. You’ll need a 3D printer and the listed servos and table clamps.  
> 2. **Sesame Robot** – an ESP32‑based quadruped that walks, waves and dances. It’s also ready to build (88/100) and costs about $50‑$60. Required parts include MG90S servos, an OLED display, a battery and some wiring; a 3D printer and a soldering iron are needed.  
> 3. **MARPY** – a wheeled robot for learning ROS 2. Ready to build (81/100) and costs $40‑$55. It uses an ESP32, motor driver, wheels, batteries and a buck converter; you’ll need a 3D printer and PlatformIO for programming.
> 
> All three are beginner level, need a 3D printer, and come with complete build files.
> 
> *Sources: SO-101 · Sesame Robot · MARPY*
> 
> *Buttons: [Which robot fits my budget best?] [Do I need any special tools besides a 3D printer?] [Can I use the same parts for more than one robot?]*

**Visitor:** I have 100 euros

**Assistant** *(gpt-oss-120b, answer, first words after 1.5 s, all after 2.6 s)*:

> Here are three beginner robots that fit a €100 budget:
> 
> 1. **LibreRover** – a small wheeled robot for Arduino workshops. Cost €17–€27, level beginner, and needs a 3D printer.  
> 2. **Niko** – a 4‑DOF quadruped dog driven by an ESP8266 and four SG90 servos. Cost under $10, beginner level, and also needs a 3D printer.  
> 3. **Sesame Robot** – a mini quadruped with an OLED face that walks, waves and dances. Cost $50–$60, beginner level, and requires a 3D printer.
> 
> All three are ready‑to‑build for beginners and stay well within your €100 budget.
> 
> *Sources: LibreRover · Niko · Sesame Robot*
> 
> *Buttons: [Which robot needs the fewest extra parts?]*

**Visitor:** I don't have a 3D printer

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.1 s)*:

> Since you don’t have a 3D printer, the **Dirt Cheap Robot** is perfect. It’s a beginner‑level wheeled robot built on an ESP32, assembled from cardboard and hot glue, and it explicitly says “3D printer: not needed.” The total parts cost is $22.15, and you only need a hot‑glue gun, scissors and a laptop with the Arduino IDE.
> 
> *Sources: Dirt Cheap Robot*

**Visitor:** Which one is the easiest?

**Assistant** *(gpt-oss-120b, answer, first words after 0.5 s, all after 0.8 s)*:

> The **Dirt Cheap Robot** is the easiest option. It’s a beginner‑level wheeled robot, needs only cardboard, hot glue, a hot‑glue gun, scissors and a laptop with the Arduino IDE—no 3D printer or advanced tools required. Its buildability is rated 50/100, meaning it can be assembled with modest effort.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How long does it take to build?] [What tools do I need besides the hot‑glue gun?] [Can I program it with Python?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.1 s)*:

> A servo is a small motor with built‑in electronics that lets you control its position precisely. You send it a signal (usually a pulse width), and it turns to a specific angle and holds there, making it perfect for robot joints.
> 
> General tip: Servos are common in hobby robotics because they’re easy to wire, need only a power source and a control signal, and can move quickly and accurately.
> 
> *Buttons: [How do I connect a servo to the board?] [What voltage do the servos need?] [Can I use any servo with SO-101?]*

**Visitor:** how many does this robot need?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.5 s)*:

> The SO‑101 robot needs **12 servos** in total:  
> - 7 × STS3215 Servo 7.4 V 1/345 gear (C001)  
> - 2 × STS3215 Servo 7.4 V 1/191 gear (C044)  
> - 3 × STS3215 Servo 7.4 V 1/147 gear (C046)  
> 
> These are listed in the robot’s parts list.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8 · guide*
> 
> *Buttons: [How many Motor Control Boards are required?] [Do I need a 3D printer for this robot?] [What power supplies are needed?]*

**Visitor:** how much does it cost?

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 0.8 s)*:

> The SO‑101 robot costs **€226.30** (total of its parts list).
> 
> *Sources: About SO-101*
> 
> *Buttons: [How many servos does it need?] [What tools do I need to build it?] [Where can I buy the kit?]*

**Visitor:** explain that more simply

**Assistant** *(gpt-oss-120b, answer, first words after 0.9 s, all after 1.0 s)*:

> The SO‑101 robot needs 12 servos and the whole kit costs about **€226** in total.
> 
> *Sources: About SO-101*
> 
> *Buttons: [How do I start assembling it?] [What tools do I need?] [Can I buy a ready‑made kit?]*

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(gpt-oss-120b, clarify, first words after 0.4 s, all after 0.5 s)*:

> What budget do you have for the robot, and does your child have any prior building or coding experience?

**Visitor:** we're total beginners

**Assistant** *(gpt-oss-120b, answer, first words after 1.3 s, all after 2.6 s)*:

> Here are three beginner‑friendly robots you can build with a 12‑year‑old:
> 
> 1. **Sesame Robot** – a four‑legged ESP32 quadruped. It’s cheap ($50–$60), uses simple MG90S micro servos and an OLED face, and the guide includes all wiring steps. You’ll need a 3D printer and a soldering iron.  
> 2. **MARPY** – a wheeled robot for learning ROS 2. Cost is $40–$55, and it uses an ESP32 dev board, motor driver and two TT wheels. Only a 3D printer and a PC with PlatformIO are required.  
> 3. **LibreRover** – a tiny Arduino‑based rover. The cheapest option (€17–€27) and great for learning basic Arduino coding and sensor use. It also needs a 3D printer plus a soldering iron and screwdriver.
> 
> All three are marked “beginner” level, have ready‑to‑build files, and only require a 3D printer and basic tools.
> 
> *Sources: Sesame Robot · MARPY · LibreRover*
> 
> *Buttons: [Which robot needs the least soldering?] [Do we have a 3D printer at home?] [What tools should we buy first?]*

**Visitor:** what tools do we need?

**Assistant** *(gpt-oss-120b, answer, first words after 0.5 s, all after 1.3 s)*:

> Here’s what each robot’s guide says you’ll need:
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
> *Buttons: [Which robot fits my budget?] [Do I need any electronics besides the listed parts?] [Can I build one without a soldering iron?]*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 1.4 s)*:

> LeKiwi is a low‑cost mobile manipulator. It has a 3‑D‑printed omnidirectional (holonomic) base with three 12 V Feetech ST3215 servo wheels, an SO‑101 arm, a Raspberry Pi 5 (4 GB) as the main controller, and two USB cameras (workspace and wrist view). Power comes from a 12 V 5 A Li‑ion battery or a 65 W laptop power bank, with a 12 V‑to‑5 V USB‑C converter for the Pi. The robot is controlled remotely via LeRobot teleoperation, using a laptop’s WASD keys or a leader arm. It is licensed under Apache‑2.0 for both hardware and software, and needs a 3‑D printer to print its parts. Total parts cost is €537.65.
> 
> *Sources: About LeKiwi*
> 
> *Buttons: [How do I start building it?] [What tools do I need?] [Can I use the 5 V power bank version?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(gpt-oss-120b, answer, first words after 0.8 s, all after 1.5 s)*:

> The 12 V battery powers the drive servos, but the Raspberry Pi 5 needs 5 V. The 12 V‑to‑5 V 5 A USB‑C converter steps the battery voltage down to a stable 5 V supply, so the Pi can run safely and power the USB cameras. Without this converter the Pi would receive too high a voltage and could be damaged.
> 
> *Sources: About LeKiwi · 2. Bottom Plate Assembly*
> 
> *Buttons: [Which parts do I already have?] [Can I use the 5 V power‑bank version?] [How do I connect the converter?]*

**Visitor:** is it hard to build?

**Assistant** *(gpt-oss-120b, answer, first words after 0.9 s, all after 1.5 s)*:

> LeKiwi is rated **intermediate** level, so it’s a bit more challenging than a beginner kit but still doable for someone with some basic experience. The build involves 3‑D printing parts, assembling mechanical components, wiring the 12 V battery, the 12 V‑to‑5 V converter, servos and Raspberry Pi, and then installing the LeRobot software. If this is your first robot, the guide suggests choosing the 5 V power‑bank version because it’s a little easier to assemble.  
> 
> General tip: Take each step one at a time, double‑check all connections before powering up, and test the software after the hardware is assembled.
> 
> *Sources: About LeKiwi · Build steps of LeKiwi · Step by step tutorial · 2. Bottom Plate Assembly*
> 
> *Buttons: [How long does the assembly take?] [What tools do I need?] [Can I use the 5 V power‑bank version?]*

**Visitor:** what does PID mean?

**Assistant** *(gpt-oss-120b, answer, first words after 0.4 s, all after 1.2 s)*:

> PID stands for **Proportional‑Integral‑Derivative**. It’s a common control algorithm that helps a robot’s motors reach a target position smoothly.  
> 
> - **Proportional** part reacts to the current error (how far you are from the goal).  
> - **Integral** part adds up past errors to eliminate steady‑state offset.  
> - **Derivative** part looks at how fast the error is changing to dampen overshoot.  
> 
> Together they make the robot move precisely without wobbling or lag.
> 
> General tip: When you first tune a PID controller, start by adjusting the proportional term until the motion is responsive, then add a little integral to remove any steady error, and finally tweak the derivative to smooth out any shaking.
> 
> *Buttons: [What does “calibrate” mean in the LeKiwi guide?] [How do I connect the Raspberry Pi to the motor board?] [Can I use a different battery?]*

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(gpt-oss-120b, answer, first words after 1.4 s, all after 2.2 s)*:

> You have four SG90 servos and an ESP32, so **Robot Pet v1 (ESP32‑CAM Face Tracker)** matches well. This robot needs an AI‑Thinker ESP32‑CAM and two SG90 micro servos, so you already have the required servos and an ESP32 board (the ESP32‑CAM is a compatible variant). You would only need the USB‑to‑TTL adapter and a 3D printer for the printed parts.
> 
> If you’re open to adding an Arduino UNO, **HumbleArm** also uses SG90 servos (three of them), but it requires an Arduino board instead of an ESP32, so you’d need extra hardware.
> 
> These two robots are the closest fits for the parts you listed.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker)*
> 
> *Buttons: [Can you get an ESP32‑CAM board?]*

**Visitor:** what's an ESP32?

**Assistant** *(gpt-oss-120b, answer, first words after 0.6 s, all after 0.9 s)*:

> General tip: An ESP32 is a small, low‑cost microcontroller board with built‑in Wi‑Fi and Bluetooth. It lets you run code to control sensors, servos, cameras, or other electronics, and to communicate wirelessly with phones or computers. It’s popular for hobby projects because it’s powerful yet easy to program.
> 
> *Buttons: [How do I program an ESP32?] [Which robot needs an ESP32?] [What tools do I need to start?]*

**Visitor:** can I build a walking robot with them?

**Assistant** *(gpt-oss-120b, answer, first words after 0.7 s, all after 1.4 s)*:

> You can build a walking robot with the parts you have. The **Niko** robot is a beginner‑level quadruped that uses exactly four SG90 micro‑servos and an ESP8266 controller, which is compatible with an ESP32 board. You already have the servos and a suitable ESP32, so you would only need the printed chassis, a few screws and a 3D printer to make the parts.
> 
> If you want a more advanced quadruped, the **Sesame Robot** also runs on an ESP32, but it requires eight MG90S servos, so you’d need to get more servos.
> 
> So, with your current inventory you can build **Niko** right away (just add the printed parts and tools).
> 
> *Sources: Niko*
> 
> *Buttons: [How much does the printed chassis for Niko cost?] [Do I need any extra electronics besides the ESP32?] [Can I use my ESP32‑CAM instead of ESP8266?]*

