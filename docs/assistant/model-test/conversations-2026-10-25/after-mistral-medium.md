# After: the conversation assistant (mistral-medium-3.5-128b, temperature 0.3)

Run 2026-10-25T09:53:57.129Z. 18 turns, 18 answered by a model.
Cost: €0.1140 in all; per 1,000 questions about €6.34 (every turn) or €6.34 (turns a model answered).

## C1. My first robot, on a budget (catalogue)

**Visitor:** I want to build my first robot

**Assistant** *(mistral-medium-3.5-128b, clarify, first words after 0.9 s, all after 1.5 s)*:

> Do you have a 3D printer?
> 
> *Buttons: [Yes, I have a 3D printer] [No, I don’t have a 3D printer] [What’s a good first robot without a 3D printer?]*

**Visitor:** I have 100 euros

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 1.1 s, all after 2.3 s)*:

> On Robotheca, **LibreRover** fits your €100 budget (Cost: €17–€27) and is beginner-friendly. **Dirt Cheap Robot** also fits (Cost: $22.15) and needs no 3D printer. Both are "Ready to build" or close.
> 
> *Sources: LibreRover · Dirt Cheap Robot*
> 
> *Buttons: [Which one is easier to build?] [Do I need a 3D printer for LibreRover?] [What tools do I need for Dirt Cheap Robot?]*

**Visitor:** I don't have a 3D printer

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 0.8 s, all after 1.7 s)*:

> **Dirt Cheap Robot** fits: it costs $22.15, needs no 3D printer, and is beginner-level. You build it from cardboard and hot glue, control it with a Bluetooth game controller, and use an ESP32 board.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [What tools do I need?] [How do I control it?] [Can I build it with what I have?]*

**Visitor:** Which one is the easiest?

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 1.9 s, all after 2.1 s)*:

> **Dirt Cheap Robot** is the easiest: it is beginner-level, needs no 3D printer, and uses simple tools like a hot glue gun and scissors.
> 
> *Sources: Dirt Cheap Robot*
> 
> *Buttons: [How do I build it?] [What tools do I need?] [Can I use a different controller?]*

## C2. Servos, on the SO-101 page (so-101)

**Visitor:** what's a servo?

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 1.2 s, all after 2.6 s)*:

> A servo is a small motor that turns to a precise angle and holds that position. It’s what makes the joints of this robot arm move and stay in place.
> 
> General tip: Servos are often used in robotics for accurate control of movement, like steering a wheel or moving an arm.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8*
> 
> *Buttons: [What do the gear ratios on the STS3215 servos mean?] [How do I connect the servos to the Motor Control Board?] [Can I use different servos for this robot?]*

**Visitor:** how many does this robot need?

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 1.9 s, all after 2.3 s)*:

> This robot needs 12 servos in total: 7 with 1/345 gear, 2 with 1/191 gear, and 3 with 1/147 gear.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup): · Parts list, lines 1 to 8*
> 
> *Buttons: [How much do the servos cost?] [What do the different gear ratios do?] [Can I use other servos?]*

**Visitor:** how much does it cost?

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 1.0 s, all after 1.4 s)*:

> This robot costs €226.30.
> 
> *Sources: About SO-101*
> 
> *Buttons: [What parts does it need?] [Can I buy it as a kit?] [How hard is it to build?]*

**Visitor:** explain that more simply

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 1.3 s, all after 1.7 s)*:

> This robot needs 12 servos: 7 with one gear type, 2 with another, and 3 with a third.
> 
> *Sources: Parts For Two Arms (Follower and Leader Setup):*
> 
> *Buttons: [How much does each servo cost?] [Can I use different servos?] [What do the gear numbers mean?]*

## C3. A robot with my kid (catalogue)

**Visitor:** I'd like to build a robot with my 12-year-old

**Assistant** *(mistral-medium-3.5-128b, clarify, first words after 0.9 s, all after 1.3 s)*:

> How much can you spend and do you have a 3D printer?
> 
> *Buttons: [What tools do we need?] [Which ones are easy for kids?] [Can we build it in one day?]*

**Visitor:** we're total beginners

**Assistant** *(mistral-medium-3.5-128b, clarify, first words after 0.6 s, all after 1.3 s)*:

> Do you have a 3D printer?
> 
> *Buttons: [We have a 3D printer] [We don’t have a 3D printer] [What’s the cheapest robot?]*

**Visitor:** what tools do we need?

**Assistant** *(mistral-medium-3.5-128b, clarify, first words after 0.7 s, all after 1.6 s)*:

> Do you have a 3D printer?
> 
> *Buttons: [Yes, we have one] [No, we don’t] [What’s a 3D printer?]*

## C4. Understanding LeKiwi (lekiwi)

**Visitor:** what is this robot?

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 1.3 s, all after 2.7 s)*:

> LeKiwi is a low-cost mobile manipulator robot. It has a 3D-printed omnidirectional base with three wheels, carries a SO-101 robotic arm, and uses a Raspberry Pi 5 as its brain. It’s designed for teleoperation with LeRobot software, so you can control it remotely from a laptop. It’s an intermediate-level build and needs a 3D printer.
> 
> *Sources: About LeKiwi · Compute*
> 
> *Buttons: [What can it do?] [How hard is it to build?] [What parts do I need?]*

**Visitor:** why does it need a 5V converter?

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 1.2 s, all after 2.1 s)*:

> It needs the 12V to 5V converter because the Raspberry Pi 5 runs on 5V, while the battery is 12V. The converter steps the 12V battery power down to the 5V the Pi needs.
> 
> *Sources: About LeKiwi · 2. Bottom Plate Assembly*
> 
> *Buttons: [How do I wire the converter?] [Can I use a different converter?] [What happens if I skip the converter?]*

**Visitor:** is it hard to build?

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 0.7 s, all after 1.6 s)*:

> It’s an intermediate-level build. Its guide says if it’s your first robot, choose the 5V version as it’s a little easier to assemble.
> 
> *Sources: About LeKiwi · Step by step tutorial*
> 
> *Buttons: [What tools do I need?] [How long does it take?] [Can I build it without a 3D printer?]*

**Visitor:** what does PID mean?

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 0.7 s, all after 1.9 s)*:

> PID is a control method used to precisely manage things like motor speed or position. It stands for Proportional, Integral, Derivative, which are the three parts it uses to adjust and keep things stable.
> 
> General tip: PID helps robots move smoothly and accurately by constantly correcting small errors in motion.
> 
> *Buttons: [What does each part (P, I, D) do?] [How do I tune PID for my robot?] [Why is PID important for robots?]*

## C5. Parts I already have (catalogue)

**Visitor:** I have 4 SG90 servos and an ESP32

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 1.3 s, all after 2.1 s)*:

> On Robotheca, **HumbleArm** uses an ESP32 and 3 SG90 servos (plus 3 MG995), and **Robot Pet v1** uses an ESP32-CAM and 2 SG90 servos. Both need a 3D printer.
> 
> *Sources: Robot Pet v1 (ESP32-CAM Face Tracker) · HumbleArm*
> 
> *Buttons: [Do I need a 3D printer?] [Which one is easier to build?] [Can I use my ESP32 instead of ESP32-CAM?]*

**Visitor:** what's an ESP32?

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 0.8 s, all after 2.1 s)*:

> An ESP32 is a small, powerful microcontroller board with Wi-Fi and Bluetooth. It runs code to control sensors and motors, like the servos in your robots.
> 
> General tip: Think of it as the "brain" that tells the robot what to do, using programs you upload to it.
> 
> *Buttons: [Which robots on Robotheca use an ESP32?] [How do I program an ESP32?] [What else do I need to build a robot with an ESP32?]*

**Visitor:** can I build a walking robot with them?

**Assistant** *(mistral-medium-3.5-128b, answer, first words after 1.0 s, all after 1.9 s)*:

> On Robotheca, **Sesame Robot** is a four-legged walking robot that uses an ESP32 and 8 MG90S servos. Your SG90 servos are similar but not identical, so check if they fit. It needs a 3D printer.
> 
> *Sources: Sesame Robot*
> 
> *Buttons: [Does Sesame Robot work with SG90 servos?] [Which walking robots need no 3D printer?] [How hard is Sesame Robot to build?]*

