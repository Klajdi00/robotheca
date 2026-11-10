# Japan and South Korea on Robotheca (2026-11-10, read only)

The owner's item 5 (2026-11-10). Read by a helper on robotheca.org's public
pages, ProtoPedia's and OROCA's own sites after their robots.txt, and
GitHub's API; nothing called on ProtoPedia's API; nothing added.

## On Robotheca now

- **Japan: 11 robots** (/explore?origin=JP): KOROBO 2.1
  (@KORokoro-rOBOt-project), Dual Scorpion (@momoiorg-repository),
  Educational Rover (@SERA-NIT-Gifu-College), Naviton
  (@KobeKosenRobotics), OpenArm (@enactic), YUBI (@Toyota), and five by
  @rt-net (Jetson Nano Mouse, Mujina, Raspberry Pi Cat, Raspberry Pi
  Mouse, Training Tracer Ver.3).
- **South Korea: none.** The country is set for organisations and labs
  only (lessons: "Origin is the platform's or the organisation's region"),
  so a person who states "Japan" or "Korea" on GitHub is not counted.
  Guides: 17 robots have a Japanese guide, 3 a Korean one (DreamingRobot
  @bakchanyeop, HRVL Gbot @ohora23, Thing Tendon Hand, C103 Team).
- **Dynamixel**: in no Japanese robot's parts list. YUBI's page says
  "DYNAMIXEL servos actuate the YUBI Gripper" (no parts list); Dual
  Scorpion uses Feetech STS3215 (DynamixelSDK as software only). The
  parts-list search (/explore?part=) goes live with 9868dfc tonight.
- **/software and /ai-models** have no country filter: no counts.

## ProtoPedia

robots.txt allows reading (protopedia.net, the API docs, the help
centre). API v2 (protopediav2.apidog.io): a token from
protopedia.net/settings/application (a ProtoPedia account: the owner's
decision); nothing on rate limits, credit, storing or commercial use;
each work has a licence field (1 = CC BY, 0 = none). The help centre
(2022-05-23): CC BY is the default, creators can turn it off. The terms
(8th edition, 2025-07-05): crawling or automated collection (Art. 6(6)),
commercial use (6(4)), copying or storing content (6(7)) and any method
MA has not approved (6(13)) need MA's approval; Art. 3(6) lets third
parties MA approves reuse works. So: links, and facts with a link, are
fine; CC BY photos and text with credit; any API reading or storing, and
commercial use, only after MA's written OK. The letter to MA is drafted
in docs/outreach/asia-2026-10-16.md, not sent.

## OROCA

oroca.org is a gambling site ("Live Casino Guides & Betting Tips"),
newest posts about 11 months old: nothing about OROCA, so whether OROCA
is active cannot be told from its own site. Never link oroca.org (already
noted in docs/outreach/asia-2026-10-16.md); OROCA's GitHub profile still
links it.

## Buildable, not on Robotheca (nothing added before the owner's OK)

| Robot | Creator, stated location | Licence file at commit | Build files |
|---|---|---|---|
| Sense-chan (lipoyang/Sense-chan) | Bizan Nishimura, "Nara, Japan" | MIT, LICENSE @77c7beb | 7 STEP, 8 STL, Fusion f3d, KiCad board, board BOM (.xlsx) |
| RTOS-book quadruped (iory/build-your-own-arduino-rtos) | Iori Yanokura, "Tokyo" | Apache-2.0, LICENSE and code/LICENSE @183de60 | 336 STL, 6 3MF, BOM.md (about ¥35,100), assembly docs |
| ROBO-ONE Beginners auto (nishibra/ROBO-ONE_Beginners_auto) | Terukazu Nishimura, "Japan" | MIT, LICENSE @bb97e9f | 13 STL, 2 f3d, Mechanical_Design.md (parts, screws), Electronic_Circuit.md |
| OmniMouse (horie-t/omni-mouse) | HORIE Tetsuya, "Hyogo pref., Japan" | Apache-2.0, LICENSE @9acdfe2 | 2 FreeCAD, 2 STL, parts list in the README; early stage |
| RoboSweep ball mechanism (rt-net/rt_robosweep) | RT Corporation, "Tokyo" | Apache-2.0, LICENSE @23e2649 | STEP, PCB archives, BOMs; an add-on for Raspberry Pi Mouse V3, not a whole robot |

Checked absent by name and repository name on robotheca.org's search and
sitemap (the search does not read creator names). No Korean robot
qualified. ROBO-ONE is a robot fighting sport (no weapon on the robot):
the owner's call.

Left out: no root licence file (PLEN2, NX24, NX28, CIT Brains
OpenPlatform, KERISE v3, WolfieMouse); hardware on Google Drive (MEVIUS,
MEVITA, MEVIUS2); CAD without a parts list or guide (SUSTAINA-OP, CC
BY-NC-SA-4.0; JP_Robotrace; Training Tracer V2); not ready (Sabo, only
simulated; a reduced-DOF Microban remake, untested); not a whole robot
(StackChanPwd).
