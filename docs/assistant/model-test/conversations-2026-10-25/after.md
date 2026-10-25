# After: the conversation assistant (qwen3.6-35b-a3b, then mistral-small-3.2-24b-instruct-2506, temperature 0.3)

Run 2026-10-25T09:45:11.818Z. 18 turns, 18 answered by a model.
Cost: €0.0220 in all; per 1,000 questions about €1.22 (every turn) or €1.22 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.8 s)*:

> Welcome to robotics! Since you are a beginner, here are three great starting points from our catalogue:
> 
> 1. **LibreRover** (€17–€27): The cheapest option. It uses an Arduino and does not need a 3D printer, making it very easy to start.
> 2. **Sesame Robot** ($50–$60): A cute four-legged robot. It uses an ESP32 and servos. It is fun because it can dance and walk.
> 3. **MARPY** ($40–$55): A wheeled robot for learning ROS 2 (a software framework for robots). It includes a camera and sensors.
> 
> All these are "Ready to build" or "Buildable with some effort." Do you have a 3D printer, or would you prefer a project like LibreRover that uses mostly pre-made parts?
> 
> *Sources: SO-101 · Koch v1.1 · Sesame Robot · MARPY · LibreRover · FORRC Robot Car · Ax2WDRobot ESP32 Rover · LokaBot*
> 
> *Buttons: [Do you have a 3D printer?] [What is your budget?] [Do you prefer wheeled or legged robots?]*

**Visitor:** I have 100 euros

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.4 s)*:

> With a budget of 100 euros, you have several excellent options. Since 100 euros is roughly $108, you can afford most of our beginner robots.
> 
> 1. **LibreRover** (€17–€27): The most affordable choice. It does not need a 3D printer, which saves money if you don't have one.
> 2. **Niko** (under $10): Extremely cheap. It is a simple four-legged robot that uses an ESP8266. You will need a 3D printer for the parts.
> 3. **Sesame Robot** ($50–$60): A more advanced four-legged robot with an OLED face. It fits your budget and is ready to build, but requires a 3D printer.
> 
> Do you have access to a 3D printer, or would you prefer a robot like LibreRover that uses mostly pre-made parts?
> 
> *Sources: Sesame Robot · MARPY · LibreRover · Niko · EzRover · Open Source Turtle Robot · Dirt Cheap Robot · EDA-Robot Dog*
> 
> *Buttons: [Do you have a 3D printer?] [Do you prefer a wheeled or walking robot?] [Are you interested in learning ROS 2?]*

**Visitor:** I don't have a 3D printer

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.4 s)*:

> Great news! You can build two excellent robots without a 3D printer.
> 
> 1. **LibreRover** (€17–€27): This is a wheeled robot designed for beginners. It uses an Arduino and mostly 3D-printed parts, but the creator provides alternatives so you don't need a printer. It is very cheap and easy to start.
> 2. **Dirt Cheap Robot** ($22.15): This is a simple wheeled robot built from cardboard and hot glue. It uses an ESP32 and is controlled by a Bluetooth game controller. It is very low-cost and fun to assemble.
> 
> Both fit your budget and don't require special tools. Which sounds more interesting to you: the Arduino-based LibreRover or the ESP32-based Dirt Cheap Robot?
> 
> *Sources: LibreRover · Dirt Cheap Robot*
> 
> *Buttons: [Do you prefer Arduino or ESP32?] [Do you have a Bluetooth game controller?] [Would you like the parts list for LibreRover?]*

**Visitor:** Which one is the easiest?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.1 s)*:

> Both are beginner-friendly, but **LibreRover** is generally considered easier to build.
> 
> Its buildability score is 79/100, compared to 50/100 for the Dirt Cheap Robot. LibreRover uses standard electronic components and clear instructions. The Dirt Cheap Robot relies on cardboard and hot glue, which can be less stable and harder to wire neatly for a first-timer.
> 
> Since you don't have a 3D printer, LibreRover is the best choice. It is designed to be built with mostly off-the-shelf parts and simple assembly.
> 
> Would you like to see the parts list for LibreRover?
> 
> *Sources: LibreRover · Dirt Cheap Robot*
> 
> *Buttons: [Can you show me the parts list for LibreRover?] [What tools do I need to build LibreRover?] [How do I control LibreRover?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.9 s, all after 1.3 s)*:

> General tip: A servo is a small motor that includes its own gear box and a control circuit. This lets you tell it exactly how far to turn and hold that position, rather than just spinning continuously like a standard DC motor. In the SO-101, these servos act as the "muscles" for each joint of the robot arm.
> 
> *Sources: About SO-101 · Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8*
> 
> *Buttons: [Which servos does the SO-101 use?] [How do I connect the servos to the board?] [What is the Motor Control Board?]*

**Visitor:** how many does this robot need?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 1.3 s)*:

> This robot needs 12 servos in total for both arms.
> 
> The parts list specifies:
> 1.  **Follower Arm:** 7 servos (1 with 1/345 gear, 2 with 1/191 gear, 4 others implied by the total count in the full BOM, though the snippet lists 7 of type C001, 2 of C044, 3 of C046 for *two* arms). Let's look closer at D4 and D8.
> 
> D8 lists:
> - 7x STS3215 (1/345 gear)
> - 2x STS3215 (1/191 gear)
> - 3x STS3215 (1/147 gear)
> 
> Total = 7 + 2 + 3 = 12 servos.
> 
> D4 confirms this breakdown for the "Two Arms (Follower and Leader Setup)".
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8*
> 
> *Buttons: [How do I assemble the follower arm?] [What is the total cost of the servos?] [Do I need a specific power supply for these servos?]*

**Visitor:** how much does it cost?

**Assistant** *(qwen3.6-35b-a3b, partial, first words after 0.7 s, all after 1.6 s)*:

> However, D4 and D5 list the costs for the main components for a two-arm setup:
> *   **Servos:** 12 total (7x C001, 2x C044, 3x C046) at $13.89 each = $166.68
> *   **Motor Control Boards:** 2 at $10.60 each = $21.20
> *   **USB-C Cables:** 1 pack at $7.00
> 
> **Subtotal for electronics:** ~$194.88
> 
> If you don't have a 3D printer, D8 notes that printing both arms via PCBWay costs around ~$95.
> 
> **Estimated Total:** ~$290 (excluding power supply and clamps).
> 
> *(Robotheca adds: You can ask the creator on their Issues page.)*
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts for One Follower Arm: · [PCBWay](https://www.pcbway.com)*
> 
> *Buttons: [Do you have a 3D printer?] [What is your budget?] [Do you have a power supply already?]*
> 
> *(Left out by the checks: The documents do not list the price for the power supply, table clamps, or the 3D printing filament.)*

**Visitor:** explain that more simply

**Assistant** *(qwen3.6-35b-a3b, partial, first words after 0.7 s, all after 1.4 s)*:

> Here is what is listed:
> *   **Servos:** 12 total (7x C001, 2x C044, 3x C046) at $13.89 each = $166.68
> *   **Motor Control Boards:** 2 at $10.60 each = $21.20
> *   **USB-C Cables:** 1 pack at $7.00
> 
> **Subtotal for electronics:** ~$194.88
> 
> If you don't have a 3D printer, D3 notes that printing both arms via PCBWay costs around ~$95.
> 
> **Estimated Total:** ~$290 (excluding power supply and clamps).
> 
> *(Robotheca adds: You can ask the creator on their Issues page.)*
> 
> *Sources: [PCBWay](https://www.pcbway.com) · Parts For Two Arms (Follower and Leader Setup): · Parts for One Follower Arm:*
> 
> *Buttons: [Do you have a 3D printer?] [Do you need help finding a power supply?] [What is your budget?]*
> 
> *(Left out by the checks: The documents don't list the power supply or table clamps in the cost table, so the total is incomplete.)*

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(qwen3.6-35b-a3b, clarify, first words after 0.3 s, all after 0.6 s)*:

> Building with a child is a great idea! To help you find the right project, what is your approximate budget? Also, do you have access to a 3D printer, or would you prefer a robot made from simple materials like cardboard or wood? Finally, how much experience do you or your child have with tools or coding?
> 
> *Buttons: [My budget is around $50] [I have a 3D printer] [We are complete beginners]*

**Visitor:** we're total beginners

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.4 s)*:

> Here are three great beginner options for you and your 12-year-old:
> 
> 1. **LibreRover**: Best for starting without a 3D printer. It uses simple parts like an Arduino and costs about €17–€27. It is perfect for learning basics with cardboard or wood.
> 2. **Sesame Robot**: A fun, affordable four-legged robot. It costs $50–$60 and uses an ESP32. It walks and dances, which kids usually love. You will need a 3D printer for the body.
> 3. **MARPY**: A wheeled robot that teaches coding with ROS 2. It costs $40–$55 and uses an ESP32. It is great if you want to learn more advanced programming together. You will need a 3D printer.
> 
> General tip: Building with kids is about fun and patience. Start with simple tasks like screwing parts together or writing one line of code. Celebrate small wins to keep them interested.
> 
> *Sources: Sesame Robot · MARPY · LibreRover*
> 
> *Buttons: [Do you have a 3D printer?] [What is your budget?] [Do you prefer a wheeled or legged robot?]*

**Visitor:** what tools do we need?

**Assistant** *(qwen3.6-35b-a3b, partial, first words after 0.4 s, all after 1.1 s)*:

> Since you are total beginners, the tools depend on the robot.
> 
> For **LibreRover** (no 3D printer), you mainly need a screwdriver and maybe glue for cardboard.
> For **Sesame Robot**, **MARPY**, or **Koch v1.1**, you will need a small screwdriver set (like M2.5) and a USB cable to connect to a computer. You will also need a 3D printer to make the parts.
> 
> General tip: For most beginner robots, a simple set of small screwdrivers and a USB cable are the only essential tools. You don't need expensive equipment to start.
> 
> *(Robotheca adds: You can ask the creator on their Issues page.)*
> 
> *Sources: Sesame Robot · MARPY · LibreRover · Koch v1.1*
> 
> *Buttons: [Do you have a 3D printer?] [What is your budget?] [Do you want to code or just build?]*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.6 s)*:

> LeKiwi is a low-cost mobile manipulator. It combines a 3D-printed omnidirectional base with an SO-101 robotic arm. The base uses three servo motors to move in any direction.
> 
> A Raspberry Pi 5 acts as the brain, controlling the movement and cameras. You can operate it remotely using a laptop or a leader arm. This setup is great for learning teleoperation and data collection.
> 
> It is an intermediate-level project. You will need a 3D printer to build the parts. The design is open-source, so you can modify it to fit your needs.
> 
> *Sources: About LeKiwi · Step by step tutorial · Compute*
> 
> *Buttons: [What is the total cost?] [Do I need a 3D printer?] [How do I control it?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.8 s, all after 1.5 s)*:

> LeKiwi uses a 12V battery to power its drive motors, which need that higher voltage to move. However, the Raspberry Pi 5 brain only works with 5V. If you connected the 12V battery directly to the Pi, it would break the computer.
> 
> The 12V to 5V converter acts like a voltage reducer. It takes the 12V from the battery and safely lowers it to 5V for the Raspberry Pi. This allows you to use one single battery for both the motors and the computer.
> 
> General tip: A voltage converter (or buck converter) steps down voltage. It is essential when your power source is higher than what your microcontroller or computer requires.
> 
> *Sources: About LeKiwi · 2. Bottom Plate Assembly · 2. Bottom Plate Assembly*
> 
> *Buttons: [What is the difference between the 12V and 5V versions?] [Do I need a specific battery for the 12V version?] [How do I wire the converter?]*

**Visitor:** is it hard to build?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.4 s)*:

> It is an intermediate-level project. The build involves 3D printing parts, assembling the mechanical base, and wiring electronics.
> 
> The guide suggests a 5V version using a power bank if it is your first time building a robot, as it is easier to assemble. The 12V version is slightly more complex but allows for heavier lifting. You will need a 3D printer and basic tools like a screwdriver.
> 
> General tip: "Intermediate" usually means you need some experience with soldering or careful wiring, and you should be comfortable following detailed technical instructions. If you are a complete beginner, start with a simpler robot.
> 
> *Sources: About LeKiwi · Step by step tutorial*
> 
> *Buttons: [Do you have a 3D printer?] [Are you comfortable with wiring?] [Which version interests you more, 5V or 12V?]*

**Visitor:** what does PID mean?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.1 s)*:

> PID stands for Proportional-Integral-Derivative. It is a control loop mechanism used to make the robot move smoothly and accurately.
> 
> Instead of just turning motors on or off, PID calculates the difference between where the robot is and where it should be. It then adjusts the power to the motors to correct any errors. This helps the robot maintain a straight line or hold a position without shaking or drifting.
> 
> General tip: PID is like a smart driver. The "Proportional" part reacts to the current error, the "Integral" part fixes past errors (like a constant drift), and the "Derivative" part predicts future errors to prevent overshooting. It is standard in robotics for smooth motion.
> 
> *Buttons: [How do I tune PID for LeKiwi?] [What is LeRobot?] [Can I use a leader arm?]*

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(qwen3.6-35b-a3b, partial, first words after 0.6 s, all after 1.5 s)*:

> You have a great start! An ESP32 and SG90 servos are perfect for a simple pan-and-tilt camera mount or a small robotic arm.
> 
> From the available robots, **Robot Pet v1** fits best. It uses an ESP32-CAM and two SG90 servos for a face-tracking head. It’s intermediate level and doesn’t need a 3D printer.
> 
> **HumbleArm** also uses SG90 servos (three of them), but it requires an Arduino UNO, not an ESP32, and needs a 3D printer.
> 
> General tip: SG90 servos are small and low-power. Make sure your ESP32 can supply enough current, or use an external power source for the servos to avoid resetting the board.
> 
> *(Robotheca adds: You can ask the creator on their Issues page.)*
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker) · HumbleArm*
> 
> *Buttons: [Do you have a 3D printer?] [Do you want to add a camera?] [What is your budget?]*

**Visitor:** what's an ESP32?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 1.3 s)*:

> General tip: An ESP32 is a small, powerful computer chip that can connect to Wi-Fi and Bluetooth. It is often used as the "brain" of a robot because it is cheap, low-power, and easy to program for beginners. It can read sensors, control motors, and send data to your phone or computer.
> 
> *Buttons: [What can I build with an ESP32?] [How do I program an ESP32?] [What is the difference between ESP32 and Arduino?]*

**Visitor:** can I build a walking robot with them?

**Assistant** *(qwen3.6-35b-a3b, partial, first words after 0.5 s, all after 1.1 s)*:

> You have 4 SG90 servos, but a walking robot like **Spot Micro - Leika** needs 12 servos. You would need to buy 8 more.
> 
> Also, Spot Micro requires a 3D printer for its legs and body. It is an advanced project, so it is quite complex for a beginner.
> 
> General tip: Walking robots (quadrupeds) are much harder to build than wheeled robots. They require precise timing and complex code to keep balance. If you are new to robotics, starting with a wheeled robot is usually easier and more fun.
> 
> *(Robotheca adds: You can ask the creator on their Issues page.)*
> 
> *Sources: Spot Micro - Leika*
> 
> *Buttons: [Do you have a 3D printer?] [Are you interested in wheeled robots instead?] [How many servos can you buy?]*

