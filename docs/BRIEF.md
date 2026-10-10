# Robotheca — Product brief

## 1. The goal
Become the reference place on the internet to **discover, inspect and reproduce
open-source physical robots**.

Today an open-source robot is scattered across many places: code on GitHub, CAD
files elsewhere, circuit boards on OSHWHub, AI models on Hugging Face, parts on
Taobao or AliExpress, docs in a README. Nobody can tell in advance whether a robot
is really buildable.

Robotheca puts everything about one robot on one page, organised the same way for
every robot, and tells you honestly whether you can build it.

## 2. What makes us different
| Others | Robotheca |
|---|---|
| Hugging Face / LeRobot: organised by AI model, for researchers | Organised **by robot**, for builders |
| GitHub: a folder of files | A structured page: 3D view, parts list with prices, build guide |
| Scattered projects | **robot.yaml**: one open standard file that describes any robot |
| "Open source" claims | **Buildability score** + "tested on real hardware" badge |

Close competitor to watch: **Osseus** (robotics development platform for
professional teams, connects CAD, BOM, software, docs). Our angle is different:
public, open source, community, beginners first.

## 3. Audiences (in launch order)
1. **Beginners and curious people**: the largest, least-served audience, and the
   one that makes things go viral ("I built this robot in a weekend").
2. **Startups and companies**: they pay (private spaces, cloud simulation).
3. **Investors**: later, trends data (which robots and skills are rising).
4. **Researchers**: compatible with LeRobot / Hugging Face rather than competing.

## 4. Positioning decisions (already taken)
- **Name:** Robotheca (from Latin *bibliotheca*, "library"). robotheca.com is
  taken; plan to use **robotheca.org** (+ .ai if possible).
- **Global and neutral**, based in Europe. Content from China, the US, Europe,
  Japan… China is a strong source of content but never the brand.
- **Beginners first:** start with affordable robots (arms, small rovers,
  1:10 self-driving cars, vacuum robots). Humanoids are showcase content.
- **Autonomous driving:** only small-scale (Donkey Car, F1TENTH style) for now.
  Real cars are out of scope (heavy regulation, especially US rules on
  China-linked automated driving software).
- **Robot software (decided 2026-10-11):** Robotheca also lists the open
  software robots run on (docs/SOFTWARE_PLAN.md), including full-size
  self-driving stacks as references ("Reference stack: not buildable at
  home"); the robots themselves stay small-scale.
- **Honesty:** no fake stats, no fake reviews, licenses always visible.
- **Creators' files (decided 2026-10-04):** We never re-host creators' source files. We may store a 3D preview converted from them when the license allows modification and redistribution. Downloads always point to GitHub. A creator
  can ask us to remove a preview; the robot then uses the original files.
- **Language:** English by default, French and Chinese from the start.

## 5. Business model (for context, NOT in the MVP)
- Free: public robots, 3D viewer, docs, community.
- Paid later: private spaces for companies, cloud simulation and training,
  verified parts lists and sourcing, affiliate links on parts (only when the
  license allows commercial use), later a marketplace for kits.
- The aim is to become the standard so that larger players (several possible
  buyers, not one) want the platform.

## 6. Growth idea (for context)
The site alone attracts nobody. Growth comes from:
- seeding the catalogue ourselves with the best existing open-source robots,
- videos of robots built from Robotheca pages,
- being first to make new open robot models run on cheap robots, then posting it.

## 7. MVP success criteria
- 20–30 real robots published, with verified licenses.
- GitHub import produces a usable draft for most repositories tested.
- A robot page loads fast and shows a working 3D view when a URDF exists.
- The robot.yaml v0.1 spec and JSON schema are public on GitHub.
