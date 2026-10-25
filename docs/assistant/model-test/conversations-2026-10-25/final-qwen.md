# After: the conversation assistant (qwen3.6-35b-a3b, then mistral-small-3.2-24b-instruct-2506, temperature 0.3)

Run 2026-10-25T09:57:18.770Z. 18 turns, 18 answered by a model.
Cost: €0.0223 in all; per 1,000 questions about €1.24 (every turn) or €1.24 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.8 s, all after 1.9 s)*:

> Welcome to robotics! Since it’s your first build, here are three beginner-friendly options on Robotheca:
> 
> 1. **LibreRover**: The most affordable choice (€17–€27). It’s a small wheeled robot great for learning basics with Arduino.
> 2. **MARPY**: A low-cost ($40–$55) wheeled robot that uses ESP32 and ROS 2, perfect if you want to learn modern robotics software.
> 3. **SO-101**: A robot arm (€226.30) that is "Ready to build." It’s great for learning teleoperation and precise movement.
> 
> All of these require a 3D printer for the parts.
> 
> *Sources: SO-101 · MARPY · LibreRover*

**Visitor:** I have 100 euros

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.7 s)*:

> With a €100 budget, you have several great beginner options on Robotheca. Most are very affordable, leaving room for extra parts or tools.
> 
> 1. **LibreRover**: Costs €17–€27. It’s a small wheeled robot built for Arduino. It fits your budget easily and is great for learning basics.
> 2. **Dirt Cheap Robot**: Costs about $22.15. This is unique because it doesn’t need a 3D printer; you can build it with cardboard and hot glue. It uses an ESP32.
> 3. **Sesame Robot**: Costs $50–€60. This is a four-legged robot (quadruped) that walks and dances. It uses an ESP32 and servos.
> 
> Note: Prices for non-Euro robots are estimates. All except the Dirt Cheap Robot require a 3D printer.
> 
> *Sources: Sesame Robot · LibreRover · Dirt Cheap Robot*

**Visitor:** I don't have a 3D printer

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.3 s)*:

> Great news! There is one robot on Robotheca that fits your budget and doesn't need a 3D printer.
> 
> **Dirt Cheap Robot**
> *   **Cost:** $22.15
> *   **Why it fits:** It is built from cardboard and hot glue, so no 3D printing is required. It uses an ESP32 microcontroller and is designed for beginners.
> *   **Level:** Beginner
> 
> This is the only option currently available on Robotheca that meets your criteria.
> 
> *Sources: Dirt Cheap Robot*

**Visitor:** Which one is the easiest?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.8 s, all after 1.4 s)*:

> The **Dirt Cheap Robot** is the easiest choice for you. It is rated as "beginner" level. Since you don't have a 3D printer, this is your only option on Robotheca that fits. It uses cardboard and hot glue, which are simple materials to work with. You just need an ESP32, some motors, and basic tools like scissors and a glue gun.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [What tools do I need to buy?] [How do I program the ESP32?] [Is it hard to control with a Bluetooth controller?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.6 s)*:

> A servo is a small motor that can move to a specific position, like turning exactly 90 degrees or lifting an arm to a certain height. Unlike regular motors that just spin when powered, servos have built-in electronics to control their angle precisely. In the SO-101 robot, these servos act as the "muscles" for each joint, allowing the arm to move smoothly and accurately. The robot uses specific models called STS3215 servos, which are connected to a control board to receive commands.
> 
> General tip: Think of a servo as a motor with a brain inside that knows where it is and can hold its position against resistance.
> 
> *Sources: About SO-101 · Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8*
> 
> *Buttons: [How do I connect the servos?] [What is the Motor Control Board?] [How do I program the servos?]*

**Visitor:** how many does this robot need?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 1.4 s)*:

> The SO-101 robot needs a total of 12 servos. This is because the robot is built as a pair: a "leader" arm and a "follower" arm.
> 
> According to the parts list, each arm requires:
> *   7 servos with 1/345 gear ratio
> *   2 servos with 1/191 gear ratio
> *   3 servos with 1/147 gear ratio
> 
> So, for one arm, you need 12 servos. Since the standard setup includes both arms, you need 24 servos in total. The guide also mentions you can buy a bundle of 6 servos for the leader arm, implying the follower uses a similar count.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8 · guide*
> 
> *Buttons: [How do I connect the servos to the board?] [What is the difference between the gear ratios?] [Can I build just one arm?]*

**Visitor:** how much does it cost?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 0.9 s)*:

> The SO-101 robot costs €226.30 for the total parts list.
> 
> This price covers the components for both the leader and follower arms. The guide lists various vendors where you can buy kits or individual parts, but the official Robotheca cost is the sum of the standard parts list.
> 
> *Sources: About SO-101*
> 
> *Buttons: [Can I buy it as a kit?] [Do I need a 3D printer?] [What tools do I need?]*

**Visitor:** explain that more simply

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 1.1 s, all after 1.8 s)*:

> The SO-101 robot needs 12 servos for one arm.
> 
> Since the robot is built as a pair (a leader arm and a follower arm), you need a total of 24 servos.
> 
> General tip: Think of a servo as a motor with a brain inside that knows where it is and can hold its position against resistance.
> 
> *Sources: About SO-101 · Parts For Two Arms (Follower and Leader Setup): · Parts for One Follower Arm:*
> 
> *Buttons: [Do I need a 3D printer to build this?] [Where can I buy the servos?] [Is this robot hard to assemble?]*

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(qwen3.6-35b-a3b, clarify, first words after 0.3 s, all after 0.7 s)*:

> Building with a 12-year-old is a great idea! To help you find the right fit, what is your budget, and do you have access to a 3D printer?
> 
> *Buttons: [About 50 euros] [About 150 euros] [We have a 3D printer]*

**Visitor:** we're total beginners

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 2.0 s)*:

> Here are three beginner-friendly robots on Robotheca that are great for building with a 12-year-old. All require a 3D printer.
> 
> 1. **LibreRover**: It is very cheap (€17–€27) and uses an Arduino, which is simple for learning.
> 2. **MARPY**: It costs $40–$55 and uses an ESP32. It is good for learning about Wi-Fi and cameras.
> 3. **Sesame Robot**: It costs $50–$60. It is a four-legged robot that walks and dances, which is fun for kids.
> 
> General tip: Building with a child is a great way to learn together. Start with simple tools like screwdrivers and help them with the 3D printing setup.
> 
> *Sources: Sesame Robot · MARPY · LibreRover*

**Visitor:** what tools do we need?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.8 s, all after 1.6 s)*:

> For these beginner robots, you mainly need a 3D printer.
> 
> Some builds also require a soldering iron to connect wires to motors or sensors. LibreRover and Sesame Robot specifically list a soldering iron as a tool.
> 
> LibreRover also mentions a screwdriver.
> 
> MARPY uses PlatformIO, which is software you install on your computer to write code, not a physical tool.
> 
> General tip: A soldering iron melts metal wire to join parts. It can be hot, so an adult should supervise this step with a child.
> 
> *Sources: Sesame Robot · LibreRover*
> 
> *Buttons: [Do we need to buy a soldering iron?] [Which robot is easiest to solder?] [Can we skip the soldering step?]*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.2 s)*:

> LeKiwi is a low-cost mobile manipulator. It features a 3D-printed omnidirectional base that can move in any direction, carrying an SO-101 robotic arm. The robot uses a Raspberry Pi 5 as its main brain and includes cameras for teleoperation.
> 
> It is designed for intermediate builders who have access to a 3D printer. You can control it remotely using a laptop or a leader arm. The total cost for parts is €537.65.
> 
> *Sources: About LeKiwi · LeKiwi*
> 
> *Buttons: [What is the buildability score for LeKiwi?] [Does LeKiwi need a 3D printer?] [How do I control LeKiwi remotely?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.8 s, all after 1.1 s)*:

> The robot uses a 12V battery to power its drive motors, but the Raspberry Pi 5 brain only works with 5V. The converter steps down that 12V to 5V so the computer doesn't get damaged.
> 
> General tip: Many robots use higher voltages for strong motors and lower voltages for sensitive computers. A converter acts like a bridge, changing the voltage to the right level for each part.
> 
> *Sources: About LeKiwi · 2. Bottom Plate Assembly*
> 
> *Buttons: [What is a voltage converter?] [Can I use a 5V power bank instead?] [How do I connect the converter?]*

**Visitor:** is it hard to build?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 1.0 s, all after 1.7 s)*:

> It is rated as intermediate. The guide suggests the 5V version is easier for first-time builders, while the 12V version is for more experienced users.
> 
> You need a 3D printer to make the parts. The build has four main steps: getting parts, printing, assembling, and setting up the software.
> 
> General tip: Intermediate robots usually require some soldering or complex wiring, and you need to be comfortable installing software on a computer.
> 
> *Sources: About LeKiwi · Build steps of LeKiwi · Step by step tutorial*
> 
> *Buttons: [Do I need a 3D printer?] [What is the 5V version?] [How much does it cost?]*

**Visitor:** what does PID mean?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 0.9 s)*:

> PID stands for Proportional-Integral-Derivative. It is a control loop mechanism used to make the robot move smoothly and accurately.
> 
> General tip: Think of it like driving a car. The "Proportional" part reacts to how far you are from the target. The "Integral" part fixes small, steady errors over time. The "Derivative" part predicts future errors to prevent overshooting. Together, they help the robot hold its position or follow a path without jerking.

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(qwen3.6-35b-a3b, partial, first words after 0.4 s, all after 1.5 s)*:

> You have a great start! An ESP32 and 4 SG90 servos are perfect for a simple pan-and-tilt camera mount or a small face-tracking robot.
> 
> The **Robot Pet v1** uses exactly 2 SG90 servos and an ESP32-CAM. It’s intermediate level and needs a 3D printer. You’d need to buy the camera module and a few extra parts.
> 
> The **HumbleArm** uses 3 SG90 servos and an Arduino UNO, not an ESP32, so it doesn't fit your current parts well.
> 
> Since you have 4 servos, you could also build a custom 2-axis tracker (pan and tilt) using just the ESP32 and servos, which is a great beginner project.
> 
> General tip: SG90 servos are small and low-power. Make sure your ESP32 has a stable 5V power source for them, as they can draw more current than the USB port provides when moving quickly.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker) · HumbleArm*

**Visitor:** what's an ESP32?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.8 s)*:

> An ESP32 is a small, affordable computer chip that can connect to Wi-Fi and Bluetooth. It is much more powerful than older chips like the Arduino UNO, making it great for robots that need to stream video, use AI, or connect to the internet.
> 
> On Robotheca, several robots use it:
> *   **Robot Pet v1**: Uses an ESP32-CAM to track faces with servos.
> *   **Sesame Robot**: An ESP32-based quadruped that walks and dances.
> *   **MARPY**: A wheeled robot for learning ROS 2, using an ESP32 DevKit.
> *   **FloatingFace**: An advanced robot using an ESP32-S3 for precise control.
> *   **FORRC Robot Car**: A simple RC car using an ESP32-CAM for remote control.
> 
> General tip: The ESP32 runs on 3.3V logic, so be careful not to connect 5V signals directly to its pins without a level shifter, as this can damage the chip.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker) · Sesame Robot · MARPY · FloatingFace · FORRC Robot Car*
> 
> *Buttons: [Which ESP32 robot is best for beginners?] [Do I need a special cable to program the ESP32?] [What is the difference between ESP32 and ESP32-CAM?]*

**Visitor:** can I build a walking robot with them?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.8 s, all after 1.8 s)*:

> Yes, you can build a walking robot, but you will need more parts.
> 
> The **Niko** robot is a perfect fit. It is a beginner-level four-legged robot that uses an ESP8266 (similar to ESP32) and four SG90 micro-servos. Since you already have the servos, you just need the ESP8266 board, a 3D printer for the legs, and some screws. It costs under $10.
> 
> Other options like **Sesame Robot** or **Spot Micro - Leika** also walk, but they require many more servos (8 or 12) and advanced skills.
> 
> General tip: SG90 servos are weak. They work well for small, light robots like Niko, but they cannot lift heavy bodies or walk on rough terrain.
> 
> STATUS: answer
> 
> *Sources: Niko*
> 
> *Buttons: [Does Niko need a 3D printer?] [What is the difference between ESP32 and ESP8266?] [How do I connect servos to the board?]*

