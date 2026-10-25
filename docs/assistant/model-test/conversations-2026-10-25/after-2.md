# After: the conversation assistant (qwen3.6-35b-a3b, then mistral-small-3.2-24b-instruct-2506, temperature 0.3)

Run 2026-10-25T09:50:15.787Z. 18 turns, 18 answered by a model.
Cost: €0.0216 in all; per 1,000 questions about €1.20 (every turn) or €1.20 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.6 s)*:

> Welcome to robotics! Since you are a beginner, here are three great first projects from Robotheca. All are "Ready to build" or "Buildable with some effort" and require a 3D printer.
> 
> 1. **LibreRover**: The cheapest option (€17–€27). It uses an Arduino and is perfect for learning basics.
> 2. **MARPY**: Very affordable ($40–$55). It uses an ESP32 and lets you learn ROS 2, a popular robot software.
> 3. **SO-101**: A bit pricier (€226.30) but very easy to build (98/100). It is a robot arm that can follow your movements.
> 
> All these robots need a 3D printer for their parts. Do you have access to one?
> 
> *Sources: SO-101 · MARPY · LibreRover*

**Visitor:** I have 100 euros

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.4 s)*:

> With a €100 budget, you have several great beginner options. Note that prices are often in USD, so €100 is roughly $108–$110.
> 
> 1. **LibreRover**: The most affordable choice at €17–€27. It uses an Arduino and is perfect for learning the basics of robotics.
> 2. **MARPY**: Costs $40–$55. It uses an ESP32 and is great if you want to learn ROS 2, a popular robot software framework.
> 3. **Sesame Robot**: Costs $50–$60. This is a four-legged robot that walks and dances, offering a fun challenge for a beginner.
> 4. **Niko**: Very cheap (under $10). It is a simple four-legged robot dog driven by an ESP8266.
> 
> All these robots require a 3D printer for their parts. Do you have access to one?
> 
> *Sources: Sesame Robot · MARPY · LibreRover · Niko*

**Visitor:** I don't have a 3D printer

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 0.9 s)*:

> You can build the **Dirt Cheap Robot**. It is designed specifically for beginners without a 3D printer. You assemble it using cardboard and hot glue instead of printed parts. It costs about $22.15, which fits your €100 budget. It uses an ESP32 and is controlled via a Bluetooth game controller. This is a great way to start without needing expensive tools.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How do I connect the ESP32 to my computer?] [What Bluetooth controller works best?] [Can I make it move faster?]*

**Visitor:** Which one is the easiest?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 0.9 s)*:

> The **Dirt Cheap Robot** is the easiest option for you. It is designed for beginners and does not require a 3D printer. You build it using cardboard and hot glue, which are easy materials to work with. It costs about $22.15, fitting your budget.
> 
> General tip: "Buildable with some effort" means the steps are clear, but you might need to be patient with assembly. Since you don't have a 3D printer, this is your best starting point.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [Where can I buy the parts?] [Do I need any special tools?] [Can I control it with my phone?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.5 s)*:

> A servo is a small motor that includes a gear system and a control circuit. It lets the robot move to a specific angle and hold it there, rather than just spinning continuously.
> 
> In the SO-101, these are called "STS3215 Servos." They are the muscles of the arm, allowing it to lift and position objects. You connect them to the Motor Control Board, which tells each servo exactly where to move.
> 
> General tip: Think of a standard DC motor as a fan that just spins, while a servo is like a precise finger that can point exactly where you want it. This precision is what makes robot arms possible.
> 
> *Sources: About SO-101 · Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8*
> 
> *Buttons: [How many servos does the SO-101 use?] [What voltage do the servos need?] [How do I connect the servos to the board?]*

**Visitor:** how many does this robot need?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 1.0 s)*:

> This robot needs 12 servos in total.
> 
> The parts list specifies:
> *   7 servos with 1/345 gear ratio
> *   2 servos with 1/191 gear ratio
> *   3 servos with 1/147 gear ratio
> 
> These are all STS3215 models. You need this many because the SO-101 is built as a pair: one "leader" arm and one "follower" arm. Each arm uses these servos to move its joints.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8*
> 
> *Buttons: [How do I connect these servos?] [What is the difference between the gear ratios?] [Do I need to buy them separately or is there a bundle?]*

**Visitor:** how much does it cost?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 0.8 s)*:

> The SO-101 costs €226.30 in total.
> 
> This price covers all the parts for both the leader and follower arms.
> 
> *Sources: About SO-101*
> 
> *Buttons: [Does this price include shipping?] [What tools do I need to build it?] [Is it hard to assemble?]*

**Visitor:** explain that more simply

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 0.7 s)*:

> It costs €226.30 for the whole set.
> 
> This price includes everything for both arms. You get the motors, the control boards, and all the parts you need to build them.

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(qwen3.6-35b-a3b, clarify, first words after 0.4 s, all after 0.7 s)*:

> Building with a 12-year-old is a great idea! To help you find the best fit, what is your approximate budget? Do you have access to a 3D printer, or would you prefer a robot made from simple materials like cardboard or wood? Also, how much experience do you or your child have with building or coding so far?
> 
> *Buttons: [About 50 euros] [No, we don't have a 3D printer] [We are complete beginners]*

**Visitor:** we're total beginners

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 2.4 s)*:

> Here are three great beginner options for you and your 12-year-old:
> 
> 1. **LibreRover**: This is the most affordable choice, costing only €17–€27. It is a small wheeled robot designed for learning, making it perfect for beginners. It uses an Arduino, which is very beginner-friendly.
> 
> 2. **MARPY**: This wheeled robot costs $40–$55. It uses an ESP32 microcontroller, which is great for learning modern robotics and coding. It is ready to build and includes a camera for fun projects.
> 
> 3. **Sesame Robot**: This four-legged robot costs $50–$60. It is very affordable and has a cute OLED face. It is a good choice if your child likes animals or walking robots, though it requires a 3D printer.
> 
> All three require a 3D printer. Do you have access to one?
> 
> *Sources: Sesame Robot · MARPY · LibreRover*
> 
> *Buttons: [Which one is easier to code?] [What tools do I need to start?]*

**Visitor:** what tools do we need?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 1.8 s)*:

> General tip: You will mostly need basic hand tools. A small screwdriver set is essential for assembling parts. If you are using a 3D printer, you might need pliers to remove support material. For soldering wires to motors or sensors, a soldering iron and solder are helpful, but many kits use plug-and-play connectors. Always work in a well-ventilated area if soldering.
> 
> Here are the tools mentioned for the beginner robots:
> *   **LibreRover**: No specific tools listed, but you will need to assemble 3D-printed parts.
> *   **MARPY**: No specific tools listed, but you will need to assemble 3D-printed parts.
> *   **Sesame Robot**: No specific tools listed, but you will need to assemble 3D-printed parts.
> *   **Koch v1.1**: A 1.5mm Star/Cruciform Screwdriver set is listed.
> *   **SO-101**: No specific tools listed, but you will need to assemble 3D-printed parts.
> 
> *Sources: SO-101 · Koch v1.1 · Sesame Robot · MARPY · LibreRover*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.0 s)*:

> LeKiwi is a low-cost mobile manipulator. It is a rover with an omnidirectional base that can move in any direction. It carries an SO-101 robotic arm, a Raspberry Pi 5, and cameras.
> 
> The robot is designed for teleoperation using the LeRobot software. You can control it remotely with a laptop or a leader arm. It is an intermediate-level project. You will need a 3D printer to build it.
> 
> *Sources: About LeKiwi · LeKiwi*
> 
> *Buttons: [How much does it cost?] [Do I need a 3D printer?] [What is the build time?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.4 s, all after 1.2 s)*:

> The robot uses a 12V battery to power its drive motors. However, the Raspberry Pi 5 computer needs only 5V to work safely. If you connected the 12V battery directly to the Pi, it would be damaged.
> 
> The 12V to 5V converter steps down the voltage. It takes the 12V from the battery and converts it to the 5V that the Raspberry Pi requires. This allows you to power both the motors and the computer from a single battery source.
> 
> *Sources: About LeKiwi*
> 
> *Buttons: [What is a 12V to 5V converter?] [Can I use a power bank instead of a battery?] [How do I connect the converter?]*

**Visitor:** is it hard to build?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.7 s, all after 1.2 s)*:

> It is an intermediate-level project. The guide suggests it is easier if you choose the 5V version with a power bank, as it simplifies assembly. The 12V version is slightly more complex but allows lifting heavier objects.
> 
> You will need to 3D print the parts, assemble the mechanical structure, and handle some wiring. The software setup involves installing LeRobot on the Raspberry Pi. If it is your first robot, the 5V version is recommended to make the build process smoother.
> 
> *Sources: About LeKiwi · Step by step tutorial*
> 
> *Buttons: [What is the total cost?] [Do I need special tools for assembly?] [Is the 5V version cheaper?]*

**Visitor:** what does PID mean?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.8 s, all after 0.8 s)*:

> General tip: PID stands for Proportional-Integral-Derivative. It is a control loop mechanism used in robotics to make movements smooth and accurate. The system constantly checks the difference between where it is and where it should be, then adjusts the power to the motors to correct any errors. This helps the robot move steadily without shaking or overshooting its target.

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(qwen3.6-35b-a3b, partial, first words after 0.5 s, all after 1.4 s)*:

> You have a great start! An ESP32 and SG90 servos are perfect for a simple pan-and-tilt face tracker.
> 
> **Robot Pet v1** fits your parts well. It uses an ESP32-CAM and two SG90 servos for the head. However, it needs a third servo for the eyes and an OLED display, which you don't have yet. It also requires a 3D printer for the body.
> 
> **General tip:** SG90 servos are small and low-power. They work well for light movements like turning a camera head, but they are too weak for driving wheels or lifting heavy arms.
> 
> Since you have an ESP32 but not an ESP32-CAM, you might need to buy that specific module for the video tracking features. Do you have a 3D printer to make the robot's body?
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker)*
> 
> *Buttons: [Can you buy an ESP32-CAM module?]*

**Visitor:** what's an ESP32?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.6 s, all after 1.2 s)*:

> General tip: An ESP32 is a small, powerful computer chip that can connect to Wi-Fi and Bluetooth. It is much faster and has more memory than older boards like the Arduino Uno, making it great for robots that need to process camera data or communicate wirelessly. It acts as the "brain" of the robot.
> 
> Since you have an ESP32, you are well-equipped for several projects on Robotheca. Here are three robots that use an ESP32:
> 
> 1. **MARPY**: A beginner-friendly wheeled robot. It uses an ESP32 DevKit V1 and is great for learning ROS 2. It costs about $40–$55.
> 2. **Robot Pet v1**: An intermediate desktop pet that uses an ESP32-CAM for face tracking. It requires a 3D printer.
> 3. **Spot Micro - Leika**: An advanced four-legged robot. It uses an ESP32 and 12 servos, but it is complex and requires a 3D printer.
> 
> Do you have a 3D printer available for these builds?

**Visitor:** can I build a walking robot with them?

**Assistant** *(qwen3.6-35b-a3b, answer, first words after 0.5 s, all after 1.6 s)*:

> You cannot build a walking robot with just an ESP32 and 4 SG90 servos. Walking robots need many more servos for stability and strength.
> 
> **Spot Micro - Leika** is a four-legged robot on Robotheca. It requires 12 servo motors and an ESP32. It is an advanced project and needs a 3D printer.
> 
> **General tip:** SG90 servos are small and weak. They are not strong enough to lift a robot's body for walking. Walking robots usually use larger, stronger servos.
> 
> Since you only have 4 servos, a walking robot is not possible right now. You would need to buy at least 8 more strong servos and a power supply. Do you have a 3D printer?
> 
> *Sources: Spot Micro - Leika*
> 
> *Buttons: [Which robots need fewer than 12 servos?] [What is the cheapest robot on Robotheca?]*

