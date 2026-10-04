# Seed candidates (real open-source robots)

Use these to build the first catalogue. For **each** one, before writing a seed
`robot.yaml`:
1. Open the repository and confirm the files exist (3D parts, BOM, docs, code).
2. Read the LICENSE file(s). Record hardware and software licenses separately.
3. If the license is missing or says "all rights reserved", **skip the robot**
   (or contact the creator later). Never guess a license.
4. Pin `source.ref` to the current commit.

| Robot | Type | Where to look | Notes to verify |
|---|---|---|---|
| SO-101 arm | arm | TheRobotStudio SO-ARM100 repo; LeRobot docs | Very popular, cheap, LeRobot-native. Good first robot. |
| reBot-DevArm | arm | github.com/Seeed-Projects/reBot-DevArm | Claims full hardware + BOM down to every screw. |
| Open-APEX | arm | github.com/gu0y1/Open-APEX | README footer says "All rights reserved": check the license carefully. |
| oomwoo robot vacuum | home | github.com/makerspet/oomwoo | Hardware license was "TBD" in its wiki: skip until defined. |
| Koriobots | other (cable robot) | github.com/madelinegannon/koriobots | BOM + printable parts. |
| Buffalo Bytes | rover (millirobot) | github.com/RobotFormAndFunction/BuffaloBytes | PCB, BOM, 3D files; academic project. |
| FOCsy | rover (balancing) | github.com/chitoku/FOCsy_PCB | PCB only so far: likely low buildability score. |
| Donkey Car | self_driving_scale | Donkey Car project (autorope) | 1:10 self-driving car; great beginner content. |
| F1TENTH | self_driving_scale | F1TENTH project | 1:10 autonomous racing; more advanced. |
| LeRobot ecosystem robots | various | LeRobot docs / Hugging Face | e.g. mobile bases and arms supported by LeRobot. |

Later sources (not in the MVP): Gitee, OSHWHub and ModelScope (many Chinese
open-source robots; documentation often in Chinese, check platform terms
before any automated collection).
