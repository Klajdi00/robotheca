# The lead's readings of 9 November 2026

The owner's go of 2026-11-09 (their answers to the morning report): three
read-only counts on the live database, RoboColosseum's five pages
(robots.txt first), and Thing Tendon Hand's moved model file. Read between
08:30 and 09:45 UTC. Nothing was written on the server but three scratch
scripts in /tmp/lead1109 and the worker container's /app/scripts/ (gone
at the next deploy). Counts only: no question or answer text was read.

## 1. The build assistant's real cost per question (track A, B10)

The ledger holds **8 questions**, all in October (23 to 31), from 2
accounts (the admins' tests): 6 answered, 2 "not in the documents" (no
model called). All 6 answers came from qwen3.6-35b-a3b; none needed the
fallback model.

| | Rows | Euros | Tokens in + out |
|---|---|---|---|
| Answers (assistant.answer) | 6 | 0.006052 | 18,033 + 1,029 |
| The question's own search (assistant.embed, 2 to 14 tokens) | 5 | 0.0000035 | 35 |
| Indexing robots' pieces, October (assistant.embed) | about 1,719 | about 0.271 | 2.71 million |
| Indexing, November so far (1 to 9) | 34 | 0.010829 | 108,290 |

Each answer, one by one: €0.00066 to €0.00153 (1,521 to 5,663 tokens in,
79 to 236 out). **The real cost: about €0.0010 per answered question,
€1.01 per 1,000** (the plan's estimate was €2.51 per 1,000, for 6,300
tokens in and 600 out). The search adds nothing measurable.

What the figure does not cover: only 6 answers, single questions asked by
admins; a conversation now carries up to three earlier questions and
answers (src/lib/assistant/chat.ts), so real visitors' questions will be
longer, nearer the estimate. The budget also counts indexing (about €0.04
a month at November's rate).

**At €7 a month**: about 6,900 questions at the measured cost, about 2,800
at the plan's estimate; with 10 a day per person, the cap is reached only
if more than 9 people ask 10 questions every day of the month (at the
estimate). The cap holds the money either way ("resting until the 1st").
This month so far: €0.0108 of €7.

## 2. Robots served a converted 3D preview their licence does not allow

Published robots with a stored preview, no opt-out, and commercial use
not YES: **one, toddlerbot** (NO, CC-BY-NC-SA-4.0, URDF, preview 3.96 MB on
converter 1, made before its licence was read as NO). For scale: of the
published robots with a 3D model, 295 YES have a preview and 9 YES do not;
18 NO and 55 UNKNOWN have none.

With the fix (the viewer and /robots/[slug]/preview.glb ask
previewAllowed, as the job does), toddlerbot shows its original files from
GitHub: 46 files, 67.7 MB, under the 80 MB limit for originals, no
missing mesh. The stored preview stays in the database, unserved
(deleting it needs the owner's OK).

## 3. The media kit's brand counts (track A, B14)

`npm run media:numbers` (track A's script, f62f5ab's branch) on the live
database: parts lists of **110 published robots**, each brand counted once
per robot. Every matched line was read (the full list below):

| Brand | Robots | Note from reading each line |
|---|---|---|
| Espressif (ESP32) | 25 | all ESP32 boards |
| Raspberry Pi | 22 | boards, Picos included; hexapod-robot's "PICO（不焊接）" read as a Pico |
| Feetech (servos) | 10 | all Feetech servos |
| Waveshare | 9 | servo drivers, a HAT, a camera |
| Adafruit | 7 | **3** use Adafruit's own boards (jetbot, moss, probe-lx-3); **4** list Adafruit only as the shop (alohamini2, bidexhand, jetracer, lekiwi) |
| Arduino | 5 | all Arduino boards |
| ROBOTIS (Dynamixel) | 5 | all Dynamixel servos |
| NVIDIA (Jetson) | 4 | all Jetson boards |
| Seeed Studio | 4 | all XIAO boards |
| Intel RealSense | 3 | cameras |
| DFRobot, PJRC (Teensy), Pololu, T-Motor | 2 each | Pololu and DFRobot as the shop |
| SparkFun, Damiao, Hiwonder, mjbots | 1 each | SparkFun only as a shop |

For the kit: "used in N robots" holds for the brands above as read;
Adafruit is "3 robots use its boards, 4 more buy parts from it", or 7 as
"parts or shop"; SparkFun is a shop only. The /numbers figures still come
from robotheca.org/numbers on the day the kit goes out, with that date.

```
## Feetech (servos): 10 robots
- akari: STS3215
- anti-self-driving-car: Feetech FS0307
- bambot: STS3215 Servo (12V version) [shop: Alibaba]
- bidexhand: 9 pulley, scs0009 3D printed part | 45 FeeTech FT90M Servo* 9G servo motor, PWM [shop: Alibaba] | 52 SCS009 Feetech Servo Motor
- dual-scorpion: STS3215 Servo 7.4V, 19kg·cm, 1:345 gear [shop: Alibaba]
- k2-biped: Feetech STS3215 serial-bus servo
- lekiwi: 12v ST3215 Feetech Servo [shop: Alibaba]
- open-mabel: Feetech HL3915M servo [shop: Taobao] | Feetech HL3930M servo [shop: Taobao]
- pingti-arm: STS3250 Servo [shop: Alibaba] | STS3215 Servo (12V,30 kg.cm) [shop: Alibaba]
- so-101: STS3215 Servo 7.4V, 1/345 gear (C001) [shop: Alibaba] | STS3215 Servo 7.4V, 1/191 gear (C044) [shop: Alibaba] | STS3215 Servo 7.4V, 1/147 gear (C046) [shop: Alibaba]
## ROBOTIS (Dynamixel): 5 robots
- koch-v1-1: Dynamixel XL330-M077-T [shop: Robotis] | XL330 Frame and Idler Wheel 4pcs set [shop: Robotis] | Dynamixel XL430-W250-T [shop: Robotis] | Dynamixel XL330-M288-T [shop: Robotis] | XL430 Idler Wheel set [shop: Robotis]
- manuel-1-0: DYNAMIXEL XM540-W270-T | DYNAMIXEL XM430-W350-T | DYNAMIXEL XL430-W250-T | DYNAMIXEL starter set including U2D2 USB converter
- microban: Dynamixel XL330-M288-T [shop: Robotis] | Dynamixel U2D2 [shop: Robotis] | Dynamixel U2D2 Power Hub [shop: Robotis] | Additional cables [shop: Robotis]
- open-mabel: Robotis Dynamixel 2XL430-W250-T [shop: robotshop.com]
- physical-ant: Dynamixel XM430-W350-T [shop: Robotis] | Dynamixel XC430-W240-T [shop: Robotis] | HN11-I101 Set [shop: Robotis] | HN12-I101 Set [shop: Robotis] | U2D2 Starter Set [shop: Robotis]
## Raspberry Pi: 22 robots
- acromonk: Raspberry Pi 4 Modell B 4 GB [shop: purchase link]
- akari: RaspberryPi 5 8GB
- cosi-measure: 31 K2 RaspberryPi [shop: Conrad]
- cyberrcore-self-driving-car-wro-2026: Raspberry Pi Pico 2 W H
- growbot: Raspberry Pi Pico 2 W | Waveshare Pico Servo Driver
- hexapod: Raspberry Pi 5
- hexapod-robot: PICO（不焊接） U23
- jat-self-driving-car-wro-2025: Raspberry Pi 5 (8GB) [shop: Link]
- kmids-gfm-self-driving-car-wro-2025: Raspberry Pi 5 [shop: Gammaco] | Raspberry Pi Pico 2 [shop: Cytron] | Raspberry Pi M.2 HAT+ [shop: Shopee]
- langostino: Raspberry Pi 5 (4GB/8GB) + case/fan
- lazybot-wro-2025: Raspberry Pi 5
- lekiwi: Raspberry Pi 5 (4GB) [shop: Adafruit]
- microban: Raspberry Pi Zero 2W [shop: Raspberry Pi]
- onesarm: Raspberry Pi Pico W
- open-mabel: Raspberry Pi Pico [shop: amazon.com]
- probe-lx-3: Raspberry Pi 5 (2 GB or larger) | Adafruit 4280 DC + Stepper Motor Bonnet for Raspberry Pi | Raspberry Pi AI HAT+ 2 (Hailo-10H, 8 GB) | Raspberry Pi 5 Active Cooler
- project-quiver: Companion Computer, Raspberry Pi 5 [shop: Raspberry Pi]
- sawppy-the-rover: Raspberry Pi 3 [shop: Including microSD card, case, and 5V regulator]
- tiptoe: Raspberry Pi 5
- upkie: Raspi [shop: see raspberrypi.com]
- watney: Raspberry Pi 3A+ | Raspberry Pi fish eye camera
- yertle: (Raspberry Pi 4B) [shop: link]
## Arduino: 5 robots
- ewu-asme-sdc-2026-robot: Arduino Nano Every
- four-legged-robot: Arduino Nano
- humblearm: Arduino UNO（兼容板）
- librerover: Arduino Nano
- roboprime: Arduino Pro Micro (Atmega328p)
## Espressif (ESP32): 25 robots
- atlas-rover-mk-1: ESP32-S3-DualEye-Touch-LCD-1.28
- ax2wdrobot-esp32-rover: ESP32-WROVER-E U7 XCVR_ESP32-WROVER ESP32-WROVER Bluetooth, WiFi 802.11b/g/n, Bluetooth v4.2 + EDR, Class 1, 2 and 3 Transceiver Module 2.4GHz ~ 2.5GHz PCB Trace Surface Mount
- bidexhand: 55 ESP32 MCU
- cyberrcore-self-driving-car-wro-2026: ESP32-CAM
- delta-bot: ESP32-C3 SuperMini
- digiarm-prosthetic-hand: ESP32 development board
- dirt-cheap-robot: ESP32-DevKitC-32 Development Board module - 38 Pins
- flix: ESP32 Mini.ESP32-S3/ESP32-C3 boards are also supported.
- floatingface: ESP32-S3-DevKitC-1
- hack-fly-32: Seeed Studio Xiao ESP32 S3 [shop: Seeed Studio]
- hand-exoskeleton: ESP32开发板
- k2-biped: Seeed XIAO ESP32-S3 Sense
- lazybot-wro-2025: ESP32 Microcontroller
- marpy: ESP32 DevKit V1 (30-pin) with Screw Terminal Breakout Board [shop: Amazon] | Micro-USB Cable (for flashing ESP32) [shop: Amazon] | ESP32-CAM with OV2640 Camera [shop: AliExpress] | ESP32-CAM Case | ESP32-CAM Case (GoPro mount) [shop: Printables]
- micro-racer-car: U5 ESP32-H2-MINI-1
- micro-wheeled-leg-robot: ESP32-WROOM-32
- moss: Adafruit QT Py ESP32-S3, 8 MB flash, no PSRAM, ref.5426
- nova-desktop-humanoid: ESP32 | ESP32-CAM
- pacer-v1-track-pacer-car: ESP32-S3-DevKitC-1-N8R8
- penbot-mini: Seeed XIAO ESP32-C6 [shop: Amazon]
- rc-drone-and-controller-nano-esp32: Adruino nano ESP32
- robot-pet-v1-esp32-cam-face-tracker: AI-Thinker ESP32-CAM (OV2640)
- robotic-arm: ESP32-C3开发板
- sesame-robot: Lolin/WeMos ESP32-S2 Mini [shop: Amazon] | ESP32-DevKitC-32E (ESP32-WROOM-32) [shop: Amazon]
- spot-micro-leika: ESP32
## NVIDIA (Jetson): 4 robots
- agrofelis-agricultural-robot: NVIDIA Jetson Nano Developer Kit [shop: Hellas Digital] | Jetson nano fan [shop: Hellas Digital] | Jetson nano case [shop: Grobotronics]
- jetbot: Jetson Nano [shop: NVIDIA]
- jetracer: Jetson Nano [shop: NVIDIA]
- moss: NVIDIA Jetson Orin Nano Super Developer Kit
## Seeed Studio: 4 robots
- atlas-rover-mk-1: Seeed Studio XIAO ESP32C3 底盘控制板
- hack-fly-32: Seeed Studio Xiao ESP32 S3 [shop: Seeed Studio]
- k2-biped: Seeed XIAO ESP32-S3 Sense
- penbot-mini: Seeed XIAO ESP32-C6 [shop: Amazon]
## Adafruit: 7 robots
- alohamini2: Compute board [shop: Adafruit]
- bidexhand: 46 Pimoroni Servo2040* RP2040 Servo Shell [shop: Adafruit]
- jetbot: Power supply [shop: Adafruit] | Motor [shop: Adafruit, Amazon(1), Amazon(2)] | Motor Driver [shop: Adafruit, Amazon] | *PiOLED* display [shop: Adafruit, Amazon] | *PiOLED* header [shop: Adafruit, Amazon, Sparkfun] | Wheel [shop: Adafruit]
- jetracer: 5V @ 4A Barrel Plug Power Supply [shop: Adafruit]
- lekiwi: Raspberry Pi 5 (4GB) [shop: Adafruit]
- moss: Adafruit QT Py ESP32-S3, 8 MB flash, no PSRAM, ref.5426 | Adafruit Terminal Block BFF, ref.6495 | Adafruit INA219 STEMMA QT, ref.904
- probe-lx-3: Adafruit 4280 DC + Stepper Motor Bonnet for Raspberry Pi
## SparkFun: 1 robots
- jetbot: *PiOLED* header [shop: Adafruit, Amazon, Sparkfun]
## Pololu: 2 robots
- jetracer: RC Servo Multiplexer [shop: Pololu]
- playbot: DRV8835 Dual Motor Driver Carrier [shop: Pololu]
## Waveshare: 9 robots
- alohamini2: Waveshare Bus Servo Controller [shop: Amazon]
- am-arm200: Waveshare Bus Servo Controller [shop: Waveshare]
- floatingface: ST3215 Waveshare
- giraffe: Waveshare 30KG Serial Bus Servo [shop: Think Robotics]
- growbot: Waveshare Pico Servo Driver
- koch-v1-1: Waveshare Serial Bus Servo Driver Board [shop: Amazon]
- moss: Waveshare Bus Servo Adapter A
- probe-lx-3: Waveshare WM8960 Audio HAT (built-in mics) | Waveshare 8 Ω 5 W speaker (100 × 45 × 21 mm)
- so-arm-102: Waveshare Bus Servo Driver HAT [shop: Waveshare HAT (A)] | Waveshare Bus Servo Adapter [shop: Waveshare Adapter (A)] | USB camera, 1080p [shop: Waveshare OV2735]
## DFRobot: 2 robots
- playbot: HuskyLens (optional, for advanced AI vision) [shop: DFRobot]
- project-quiver: Obstacle Avoidance LiDAR, RPLidar S2L [shop: DFRobot]
## Intel RealSense: 3 robots
- aira: Intel RealSense D405
- bidexhand: 51 D405_Solid Intel Realsense wrist camera
- moss: RealSense camera cable [shop: Lazada product link · RealSense option only.] | Intel RealSense D455 OR Orbbec Gemini 2
## Hiwonder (LewanSoul): 1 robots
- sawppy-the-rover: LewanSoul LX-16A servos | LewanSoul USB interface board
## PJRC (Teensy): 2 robots
- digiarm-prosthetic-hand: Teensy 4.1
- playbot: Teensy 4.1 microcontroller [shop: PJCRC store]
## mjbots (moteus): 1 robots
- upkie: Pi3hat [shop: mjbots] | Power dist [shop: mjbots] | Qdd100 [shop: mjbots] | Wheel actuator [shop: mjbots]
## T-Motor (CubeMars): 2 robots
- borinot: TMotor F90-1300KV | TMotor F35A 6s
- super-mav: ESC [shop: TMOTOR F60A MINI 20x20 4IN1 ESC for FPV Drones – T-Motor]
## Damiao (DM motors): 1 robots
- open-mabel: DAMIAO DM10422P torso actuator [shop: Taobao] | DAMIAO FOCGM43 joint module [shop: Taobao] | DAMIAO DM4340 joint motor [shop: Taobao] | DAMIAO DM8009P joint module [shop: Taobao] | DAMIAO FOCGM43 neck actuator [shop: Taobao]
```

## 4. RoboColosseum's five pages (track A, B15)

Read by a helper on 2026-11-09 with WebFetch and the GitHub and Hugging
Face APIs, robots.txt first on each site; the lead checked the code's
licence and robots.txt again.

1. **robocolosseum.ai** (home, sitemap, /leaderboard, /evals, /tasks, the
   launch blog post). robots.txt: `User-agent: * / Allow: / / Disallow:
   /api/` (no AI-crawler rule; /api/ not read). The blog names its
   founders as NUS MAGIC Lab, the BitRobot Foundation, the Singapore
   Embodied AI Centre and Hugging Face; the home page says "more than 140
   scenes", an Open track and a Fine-tune track. **No terms of use**,
   privacy or licence page in the sitemap or on any page. The leaderboard
   and results pages are built by script (only their titles came back):
   **no address per robot** was found.
2. **The code**: the GitHub organisation RoboColosseum (7 public
   repositories). RoboColosseum/RoboColosseum at
   1ce5fa37ff21eb665fa2a8761163aec13423c6d7 holds only README.md and
   assets/; **no licence file in any of the 7** (no licence line in a
   README or pyproject.toml either). finetune-franka's README, line 188:
   "Third-party components retain their respective terms; this repository
   does not relicense all included code under a single license."
3. **The Hugging Face organisation RoboColosseum** (robots.txt: `Allow:
   /`): 20 datasets, 115 models, no Spaces. The datasets are **training
   demonstrations, not results** ("Robot demonstration datasets for
   policy training and fine-tuning"). Licences: the five so101-* cards
   say `license: apache-2.0`; the g1-* cards say nothing; droid-* and
   yam-* have no card. **No rollout or results dataset** was found.
4. **Robots and policies, as named**: "SO-ARM101 arms" (home page) and
   "SO-101" (blog, repository names): Robotheca's so-101; "Unitree G1
   humanoids"; "bimanual YAM stations" (YAM was turned down for no CAD,
   docs/batches/LATER.md); "Franka arms in the DROID setup"; "Earth Rover
   Mini+ wheeled robots" ("being added"; its openness not checked).
   Policies: "π0.5", "MolmoAct2", "LingBot-VLA v2", "G0.5", "GR00T N1.7",
   fine-tuned as RoboColosseum/{so101,yam,droid,g1}-{pi0.5,g0.5,
   gr00t-n1.7,molmoact2,lingbot-vla-v2}; base models named on the cards:
   lerobot/pi05_base, nvidia/GR00T-N1.7-3B, robbyant/lingbot-vla-v2-6b
   (G0.5's card: `license: other`, "g05-community-license").
5. **The paper** (arxiv.org/abs/2611.02497): not read (arXiv disallows
   robots). Left for a person: where the rollouts are and their licence,
   any terms of use, the full robot list behind "100+" (not seen on the
   site), MolmoAct2's base model, whether the code will get a licence.

**What this means for B15**: (a) the catalogue entry is blocked (no
licence file in the code); (b) "Tested in the real world" links are
blocked for now (SO-101 is evaluated, but there is no results page or
dataset to link per robot; a fine-tuned model repository is not a
result). The lead recommends waiting and checking again in about three
weeks, or a letter from the owner asking the team for a licence and
results pages per robot.

## 5. Thing Tendon Hand: its repository is gone

- **SeMinKong/THING answers 404** on github.com and the API, with no
  redirect (a transfer would redirect): deleted or made private, the API
  cannot say which. The SeMinKong account still exists. Robotheca read it
  last on 2026-10-15 (docs/batches/batch-02.json, its publishing); the
  first failure is the previews' rebuild on 2026-11-08 night. Nothing
  watches a robot's repository for disappearing (the weekly link check
  covers shop and outside links: src/lib/links/run.ts).
- **s0415j/THING** holds the same project: not a fork, created on GitHub
  on 2026-11-01, its newest commit **4b39eab, the very commit Robotheca
  pinned**, so the files are identical. Its README's Contributors list
  names six members of "SSAFY 광주 1반 C103" (binedwin, the team lead;
  s0415j; akdlxm39; yjmini; lab0-hibears; SeMinKong); the history has 281
  commits, s0415j 59, SeMinKong 62, binedwin 61. The root LICENSE begins
  "Apache License / Version 2.0, January 2004 … Copyright 2026 C103
  Team" (the short notice: GitHub's detector says NOASSERTION);
  thing_ws/src/thing_hardware/LICENSE is the full Apache-2.0 text; the
  README says Apache 2.0, as read at publishing. The URDF is there
  (thing_ws/src/thing_description/urdf/thing_hand.urdf, 18,330 bytes).
- Precedents: hexapod-ros back to draft, hidden, not deleted
  (docs/OWNER_QUEUE.md); OpenKidCar hidden on 2026-11-08 (docs/STATUS.md).

**Proposed fix (the owner decides; a live-database write):** point the
robot at s0415j/THING at the same commit 4b39eab, credit "C103 Team"
with s0415j and SeMinKong (as the licence's copyright line and the README
name them), then rebuild its preview; plus a short courtesy email to both
(drafted by the lead, sent by the owner). If SeMinKong asks for the page
to go, the owner decides. The other options: hide it (as hexapod-ros), or
keep it with broken file links.
