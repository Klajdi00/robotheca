# After: the conversation assistant (qwen3.6-35b-a3b, then mistral-small-3.2-24b-instruct-2506, temperature 0.3)

Run 2026-10-25T10:05:23.016Z. 18 turns, 18 answered by a model.
Cost: €0.0227 in all; per 1,000 questions about €1.26 (every turn) or €1.26 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.8 s, all after 1.7 s)*:

> Welcome to robotics! Since this is your first robot, I recommend starting with one of these beginner-friendly options from Robotheca:
> 
> 1. **LibreRover**: It is very cheap (€17–€27) and great for learning basics.
> 2. **MARPY**: Also affordable ($40–$55) and lets you learn with ROS 2, a popular robotics software.
> 3. **SO-101**: A robot arm (€226.30) if you prefer manipulating objects over driving.
> 
> All these robots require a 3D printer for the body parts. Do you have access to one?
> 
> *Sources: SO-101 · MARPY · LibreRover*

**Visitor:** I have 100 euros

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 1.2 s, all after 2.2 s)*:

> With a budget of 100 euros, you have several great beginner options on Robotheca. Here are the best fits:
> 
> 1. **LibreRover**: It costs only €17–€27, leaving you plenty of room for extra sensors or tools. It is a simple wheeled robot perfect for learning.
> 2. **Niko**: This four-legged robot dog costs under $10. It is very affordable and uses basic servos.
> 3. **Dirt Cheap Robot**: This one costs about $22.15 and does not need a 3D printer, as it uses cardboard and hot glue.
> 
> All these robots are at the beginner level. Do you have access to a 3D printer, or would you prefer a robot like the Dirt Cheap Robot that uses cardboard?
> 
> *Sources: LibreRover · Niko · Dirt Cheap Robot*
> 
> *Buttons: [Which robot is easiest to code?] [Can I build one without soldering?]*

**Visitor:** I don't have a 3D printer

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.3 s, all after 0.9 s)*:

> Great news! The **Dirt Cheap Robot** fits your budget and needs perfectly. It costs about $22.15, which is well under your 100 euros. It is a beginner wheeled robot that uses an ESP32 microcontroller and is built from cardboard and hot glue, so you do not need a 3D printer.
> 
> You will need a hot glue gun, scissors, and a laptop with Arduino IDE installed. Since you have a budget of 100 euros, you can easily afford the parts and the tools.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [Should I explain what an ESP32 is?]*

**Visitor:** Which one is the easiest?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.3 s, all after 0.6 s)*:

> The **Dirt Cheap Robot** is the easiest option for you. It is rated as "beginner" level and has a buildability score of 50/100, meaning it is straightforward to assemble. It uses simple materials like cardboard and hot glue, and requires no 3D printer.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How do I get the ESP32?] [What is Arduino IDE?] [Where do I buy the parts?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.0 s)*:

> General tip: A servo is a small motor that includes its own gear box and a control chip. This lets you tell it exactly where to rotate (like 45 degrees) and hold that position, rather than just spinning continuously like a standard DC motor. Robots use servos for precise movements in their joints.
> 
> *Buttons: [Which servos does SO-101 use?] [How do I connect the servos to the board?] [What is the Motor Control Board?]*

**Visitor:** how many does this robot need?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 0.7 s)*:

> This robot needs 12 servos in total.
> 
> The parts list shows:
> 1. 7 servos with 1/345 gear
> 2. 2 servos with 1/191 gear
> 3. 3 servos with 1/147 gear
> 
> These are all used for the leader and follower arms.
> 
> *Sources: Parts list, lines 1 to 8 · Parts For Two Arms (Follower and Leader Setup):*
> 
> *Buttons: [What is the total cost?] [Do I need a 3D printer?] [How do I assemble the arms?]*

**Visitor:** how much does it cost?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 0.6 s)*:

> The SO-101 costs €226.30 in total.
> 
> This price covers the parts for both the leader and follower arms.
> 
> *Sources: About SO-101*
> 
> *Buttons: [Does it need a 3D printer?] [What tools do I need to build it?] [Is it hard to assemble?]*

**Visitor:** explain that more simply

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.8 s, all after 1.4 s)*:

> The SO-101 needs 12 servos in total.
> 
> These are the small motors that move the robot's joints. The parts list breaks them down into three types:
> 1. Seven servos with a 1/345 gear ratio.
> 2. Two servos with a 1/191 gear ratio.
> 3. Three servos with a 1/147 gear ratio.
> 
> You use these to build both the leader arm and the follower arm.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts for One Follower Arm:*
> 
> *Buttons: [Do I need a 3D printer for this?] [What is the total cost?] [How do I assemble the arms?]*

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(qwen3.6-35b-a3b, clarify, first words after 0.4 s, all after 0.6 s)*:

> Building with a child is a great idea! To help you find the best fit, what is your approximate budget? Do you have access to a 3D printer? And how much experience do you or your child have with building or coding?
> 
> *Buttons: [About 50 euros] [Yes, we have a 3D printer] [We are complete beginners]*

**Visitor:** we're total beginners

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.8 s, all after 1.7 s)*:

> Here are three beginner-friendly robots on Robotheca that are great for building with a child:
> 
> 1. **LibreRover**: It is very affordable (€17–€27) and simple. It uses an Arduino, which is easy to learn with. It is mostly 3D-printed parts.
> 2. **Sesame Robot**: This is a cute four-legged robot that walks and dances. It costs about $50–$60. It uses an ESP32, which is a small computer. It needs a 3D printer and some soldering.
> 3. **MARPY**: This is a wheeled robot for learning robotics software. It costs $40–$55. It uses an ESP32 and needs a 3D printer.
> 
> All these robots need a 3D printer for the body parts. Do you have access to one?
> 
> *Sources: Sesame Robot · MARPY · LibreRover*
> 
> *Buttons: [Which one is easiest to code?] [What tools do I need for soldering?]*

**Visitor:** what tools do we need?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 1.4 s)*:

> For these beginner robots, you will mainly need a 3D printer to make the body parts.
> 
> Some robots also need a soldering iron to connect wires and components. Others might need basic tools like a screwdriver.
> 
> General tip: A soldering iron is a tool that melts metal to join wires and parts together. It is useful for many electronics projects.
> 
> Here is what each robot needs:
> *   **SO-101**: 3D printer.
> *   **Koch v1.1**: 3D printer.
> *   **Sesame Robot**: 3D printer, soldering iron.
> *   **MARPY**: 3D printer, PlatformIO (software).
> *   **LibreRover**: 3D printer, soldering iron, screwdriver.
> *   **FORRC Robot Car**: 3D printer.
> *   **Ax2WDRobot ESP32 Rover**: 3D printer.
> *   **LokaBot**: 3D printer, soldering iron.
> 
> Do you have a 3D printer at home or access to one?
> 
> *Sources: SO-101 · Koch v1.1 · Sesame Robot · MARPY · LibreRover · FORRC Robot Car · Ax2WDRobot ESP32 Rover · LokaBot*
> 
> *Buttons: [Which robots need no soldering?] [What is a soldering iron?]*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.4 s)*:

> LeKiwi is a low-cost mobile manipulator. It features a 3D-printed omnidirectional base that can move in any direction, carrying an SO-101 robotic arm. The robot uses a Raspberry Pi 5 as its main brain and includes cameras for vision. It is designed for teleoperation, meaning you control it remotely using a laptop or a leader arm. The project is at an intermediate level and costs €537.65 for all parts. You will need a 3D printer to build the chassis and wheels.
> 
> *Sources: About LeKiwi · LeKiwi*
> 
> *Buttons: [What does "omnidirectional" mean?] [Is the SO-101 arm included in the price?] [How do I control it with a laptop?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 1.2 s)*:

> The LeKiwi uses a 12V battery to power its drive motors, which need higher voltage to move. However, the Raspberry Pi 5 brain only works with 5V. If you connected the 12V battery directly to the Pi, it would be damaged.
> 
> The 12V to 5V converter steps down the battery's voltage to a safe level for the computer. It allows you to use one single power source for both the motors and the brain.
> 
> General tip: A voltage converter is like a translator for electricity. It takes a high-voltage supply and changes it to the lower voltage that sensitive electronics like microcontrollers require, ensuring they don't get fried.
> 
> *Sources: About LeKiwi · 2. Bottom Plate Assembly*
> 
> *Buttons: [What is the cost of the converter?] [Can I use a 5V power bank instead?] [How do I wire the converter?]*

**Visitor:** is it hard to build?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.3 s)*:

> It is an intermediate-level build. This means it is more complex than a beginner kit but manageable with some experience.
> 
> The main challenge is that you need a 3D printer to make the chassis and wheels. You also need to assemble the electronics, including wiring the motors and the Raspberry Pi.
> 
> The guide suggests two versions:
> *   **5V version:** Easier to assemble, uses a power bank.
> *   **12V version:** Harder, uses a battery and a voltage converter, but lifts heavier objects.
> 
> You will also need to install software called LeRobot to control the robot.
> 
> General tip: "Intermediate" usually means you need to be comfortable with basic soldering or secure wiring, and following detailed technical instructions. If you have never built a robot before, you might want to start with a simpler project first.
> 
> *Sources: About LeKiwi · Step by step tutorial*
> 
> *Buttons: [Do I need to solder?] [What is LeRobot?] [Can I build it without a 3D printer?]*

**Visitor:** what does PID mean?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.6 s)*:

> PID is a control method used to make the robot move smoothly and accurately. It stands for Proportional, Integral, and Derivative.
> 
> *   **Proportional:** Reacts to the current error (how far off the robot is from the target).
> *   **Integral:** Fixes past errors (like steady wind pushing the robot off course).
> *   **Derivative:** Predicts future errors (slowing down before reaching the target to avoid overshooting).
> 
> Together, they help the motors adjust their speed and power instantly to keep the robot on track.
> 
> General tip: Think of PID like driving a car. You look at where you are (Proportional), remember if you’ve been drifting (Integral), and feel the steering resistance to anticipate turns (Derivative). It makes the movement feel natural and precise rather than jerky.

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(qwen3.6-35b-a3b, partial, first words after 0.5 s, all after 1.5 s)*:

> You have an ESP32 and four SG90 servos. Looking at the robots on Robotheca, none of them use exactly four SG90 servos. Most robots that use SG90s need more, or use different servo models like the MG90S.
> 
> However, you do have parts that match **Robot Pet v1**. It uses two SG90 servos and an ESP32-CAM. Since you have an ESP32 and SG90s, you are close, but you would still need the specific ESP32-CAM board (not just any ESP32) and two more SG90 servos. It also requires a 3D printer.
> 
> General tip: SG90 servos are small, low-power motors often used for moving robot heads or arms. An ESP32 is a small computer that can control them.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker)*

**Visitor:** what's an ESP32?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 0.7 s)*:

> General tip: An ESP32 is a small, affordable computer chip that can connect to Wi-Fi and Bluetooth. It acts as the "brain" of a robot, processing sensor data and sending commands to motors or displays. It is much more powerful than older microcontrollers like the Arduino Uno, making it great for projects needing internet connectivity or complex calculations.
> 
> *Buttons: [How do I program an ESP32?] [What is the difference between ESP32 and Arduino?] [Can I use an ESP32 with servos?]*

**Visitor:** can I build a walking robot with them?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.3 s)*:

> You have an ESP32 and four SG90 servos. Looking at the robots on Robotheca, none of them use exactly four SG90 servos. Most robots that use SG90s need more, or use different servo models like the MG90S.
> 
> However, you do have parts that match **Robot Pet v1**. It uses two SG90 servos and an ESP32-CAM. Since you have an ESP32 and SG90s, you are close, but you would still need the specific ESP32-CAM board (not just any ESP32) and two more SG90 servos. It also requires a 3D printer.
> 
> General tip: SG90 servos are small, low-power motors often used for moving robot heads or arms. An ESP32 is a small computer that can control them.

