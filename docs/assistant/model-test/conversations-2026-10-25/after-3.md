# After: the conversation assistant (qwen3.6-35b-a3b, then mistral-small-3.2-24b-instruct-2506, temperature 0.3)

Run 2026-10-25T09:51:43.400Z. 18 turns, 18 answered by a model.
Cost: €0.0218 in all; per 1,000 questions about €1.21 (every turn) or €1.21 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.6 s)*:

> Great choice! Starting with a beginner robot is a fun way to learn. Here are three options from Robotheca that are ready for beginners:
> 
> 1. **LibreRover**: A small wheeled robot for Arduino workshops. It is very cheap (€17–€27) and great for learning basics.
> 2. **MARPY**: A wheeled robot for learning ROS 2 (a system for controlling robots). It costs $40–$55 and uses an ESP32 microcontroller.
> 3. **Sesame Robot**: A mini four-legged robot that walks and dances. It costs $50–$60 and uses an ESP32.
> 
> All three require a 3D printer for the body parts. Do you have a 3D printer, or would you like to know which robots don't need one?
> 
> *Sources: Sesame Robot · MARPY · LibreRover*

**Visitor:** I have 100 euros

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.6 s)*:

> With a budget of 100 euros, you have several great options on Robotheca. Most prices are in dollars or euros, but all fit your limit.
> 
> 1. **LibreRover**: Costs €17–€27. It is a small wheeled robot for learning Arduino basics. It needs a 3D printer.
> 2. **Niko**: Costs under $10. It is a four-legged robot dog driven by an ESP8266. It needs a 3D printer.
> 3. **Dirt Cheap Robot**: Costs $22.15. It is a simple wheeled robot built with cardboard and hot glue. It does **not** need a 3D printer, just a soldering iron and a laptop.
> 
> All these robots are for beginners. Do you have a 3D printer, or would you prefer one like the Dirt Cheap Robot that uses cardboard?
> 
> *Sources: LibreRover · Niko · Dirt Cheap Robot*
> 
> *Buttons: [Which robot is easiest to code?] [What tools do I need for the Dirt Cheap Robot?]*

**Visitor:** I don't have a 3D printer

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 0.8 s)*:

> The **Dirt Cheap Robot** is perfect for you. It costs $22.15, which fits your 100 euro budget.
> 
> It is a simple wheeled robot built from cardboard and hot glue. You do not need a 3D printer. You only need a hot glue gun, scissors, and a laptop with Arduino IDE. It uses an ESP32 microcontroller and is controlled by a Bluetooth game controller.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [What tools do I need to solder?] [How do I install Arduino IDE?] [Is this robot fast?]*

**Visitor:** Which one is the easiest?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.5 s)*:

> The **Dirt Cheap Robot** is the easiest option for you.
> 
> It is designed for beginners and does not require a 3D printer. You build it using cardboard and hot glue, which are simple materials. The only tools you need are a hot glue gun, scissors, and a laptop with Arduino IDE.
> 
> It is rated as "Buildable with some effort," making it a great first project. It uses an ESP32 microcontroller and is controlled by a Bluetooth game controller.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How much does it cost?] [What tools do I need?] [Is it hard to program?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 1.3 s)*:

> A servo is a small motor that can move to a specific position, like turning exactly 90 degrees or lifting an arm to a certain height. Unlike regular motors that just spin, servos have built-in electronics to control their angle precisely.
> 
> In the SO-101 robot, these are called "STS3215 Servos." They are the muscles that move the arm's joints. You connect them to the Motor Control Board, which tells them exactly where to go.
> 
> General tip: Think of a servo as a motor with a brain inside. It receives a signal saying "go to position X" and uses a small internal sensor to make sure it stops at the right spot. This precision is what allows robots to perform delicate tasks like picking up objects or drawing.
> 
> *Sources: About SO-101 · Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8*
> 
> *Buttons: [How do I connect the servos?] [What is the Motor Control Board?] [Can I use different servos?]*

**Visitor:** how many does this robot need?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.6 s)*:

> The SO-101 robot needs **12 servos** in total because it is built as a pair of arms: a "leader" and a "follower."
> 
> According to the parts list, the follower arm uses 7 servos, and the leader arm uses 5 servos. Specifically, you need:
> *   7 servos with 1/345 gear ratio
> *   2 servos with 1/191 gear ratio
> *   3 servos with 1/147 gear ratio
> 
> These are all STS3215 models, just with different gear ratios for different joints.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8 · guide*
> 
> *Buttons: [How do I connect the servos to the board?] [What is the difference between the leader and follower arms?] [Can I buy the servos in a bundle?]*

**Visitor:** how much does it cost?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 1.1 s)*:

> The SO-101 robot costs **€226.30** for the total parts list.
> 
> This price covers everything needed to build both the leader and follower arms, including the 12 servos, motor control boards, and other components.
> 
> *Sources: About SO-101*
> 
> *Buttons: [Do I need a 3D printer?] [Where can I buy the parts?] [Is it hard to assemble?]*

**Visitor:** explain that more simply

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 0.6 s)*:

> The SO-101 robot costs **€226.30** in total.
> 
> This price covers all the parts for both the leader and follower arms. It includes the 12 servos (the motors that move the joints), the two control boards, and other necessary electronics.

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(qwen3.6-35b-a3b, clarify, first words after 0.3 s, all after 0.5 s)*:

> Building with a child is a great idea! To help you find the right project, what is your approximate budget?
> 
> *Buttons: [About 50 euros] [About 100 euros] [No strict budget]*

**Visitor:** we're total beginners

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 1.5 s)*:

> Here are three beginner-friendly robots on Robotheca that are great for building with a 12-year-old:
> 
> 1. **LibreRover**: It is very cheap (€17–€27) and simple. It uses an Arduino, which is easy to learn. It is perfect for starting out.
> 2. **Sesame Robot**: It is a small four-legged robot that walks and dances. It costs about $50–$60. It is fun and interactive.
> 3. **MARPY**: It is a wheeled robot that costs $40–$55. It is good for learning how robots move and sense their environment.
> 
> All these robots need a 3D printer for the body parts. They are all marked as "Ready to build" or "Buildable with some effort," so they are safe choices for beginners.
> 
> *Sources: Sesame Robot · MARPY · LibreRover*

**Visitor:** what tools do we need?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 1.1 s)*:

> Most of these robots need a **3D printer** to make the body parts.
> 
> For **Sesame Robot** and **LibreRover**, you also need a **soldering iron** to connect wires.
> 
> **MARPY** needs a **soldering iron** and **PlatformIO** (software for coding).
> 
> **SO-101** and **Koch v1.1** only need a 3D printer, but they are more expensive.
> 
> **FORRC Robot Car** only needs a 3D printer.
> 
> **General tip:** A soldering iron melts metal to join wires. PlatformIO is a free program on your computer to write code for the robot.
> 
> *Sources: SO-101 · Koch v1.1 · Sesame Robot · MARPY · LibreRover · FORRC Robot Car*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 0.9 s)*:

> LeKiwi is a low-cost mobile manipulator. It features a 3D-printed omnidirectional base that can move in any direction, carrying an SO-101 robotic arm. The robot uses a Raspberry Pi 5 as its main brain and includes cameras for vision. It is designed for teleoperation, meaning you can control it remotely using a laptop or a leader arm. It is an intermediate-level project that requires a 3D printer to build.
> 
> *Sources: About LeKiwi · LeKiwi*
> 
> *Buttons: [How much does it cost to build?] [What tools do I need?] [Is it hard to set up the software?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 0.9 s)*:

> The LeKiwi uses a 12V battery to power its drive motors. However, the Raspberry Pi 5 brain only works with 5V. The 12V to 5V converter steps down the battery voltage to the safe level the computer needs.
> 
> General tip: Many robots use higher voltage for strong motors and lower voltage for sensitive electronics like computers. A converter ensures the computer doesn't get damaged by too much power.
> 
> *Sources: About LeKiwi*
> 
> *Buttons: [What is the total cost?] [Do I need a 3D printer?] [Is it hard to assemble?]*

**Visitor:** is it hard to build?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 0.7 s)*:

> It is an intermediate-level project. The guide suggests it is easier if you choose the 5V version, which uses a power bank instead of a battery. This version avoids some complex wiring.
> 
> The build involves four main steps:
> 1. Getting the parts.
> 2. Printing the 3D parts.
> 3. Assembling the robot.
> 4. Setting up the software.
> 
> You will need a 3D printer. If this is your first robot, the 5V version is recommended for a simpler assembly.

**Visitor:** what does PID mean?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.0 s)*:

> PID stands for Proportional-Integral-Derivative. It is a control loop mechanism used in robotics to make movement smooth and accurate.
> 
> General tip: Think of PID like a driver steering a car. The "Proportional" part reacts to how far off course you are. The "Integral" part fixes small, steady errors over time. The "Derivative" part predicts future errors to prevent overshooting. Together, they help the robot move exactly where you want it to, without wobbling or lagging.

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(qwen3.6-35b-a3b, partial, first words after 0.5 s, all after 1.4 s)*:

> You have a great start! An ESP32 and four SG90 servos are perfect for simple projects. However, most robots on Robotheca need more than just those parts.
> 
> For example, the **Robot Pet v1** uses an ESP32-CAM and two SG90 servos for a face-tracking pet, but it also needs a 3D printer, an OLED display, and a USB-to-TTL adapter for programming. The **HumbleArm** uses SG90 servos too, but it requires an Arduino UNO, a servo driver board, and more servos.
> 
> Since you only listed the servos and the ESP32, I don't know if you have the other necessary parts (like motors, batteries, or a 3D printer).
> 
> General tip: Servos need power and control signals. The ESP32 provides the signals, but you usually need a separate power source for the servos so the ESP32 doesn't reset when they move.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker) · HumbleArm*

**Visitor:** what's an ESP32?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 0.9 s)*:

> An ESP32 is a small, powerful microcontroller. It acts as the robot's brain, processing information and controlling parts like servos or motors. It often includes built-in Wi-Fi and Bluetooth, allowing you to control the robot from a phone or computer.
> 
> General tip: Think of the ESP32 as the central computer that tells the robot what to do, similar to how a CPU works in a laptop but much smaller and designed for hardware control.
> 
> *Buttons: [What can I build with an ESP32?] [How do I program an ESP32?] [Is an ESP32 hard to use?]*

**Visitor:** can I build a walking robot with them?

**Assistant** *(qwen3.6-35b-a3b, partial, first words after 0.4 s, all after 1.1 s)*:

> I couldn't find a walking robot on Robotheca that uses only an ESP32 and four SG90 servos.
> 
> The **Sesame Robot** is a four-legged walker, but it needs eight MG90S servos, a specific battery, and a 3D printer. The **Robot Pet v1** uses an ESP32 and two SG90 servos, but it walks on wheels (pan/tilt head), not legs, and also needs a 3D printer and an OLED display.
> 
> General tip: Walking robots (quadrupeds) usually need more servos than wheeled robots because each leg requires multiple joints for movement.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker) · Sesame Robot*

