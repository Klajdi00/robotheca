# robotheca.yaml adoption: 20 drafts (track A, item 5)

**Drafts only. Nothing is opened on GitHub and nothing is sent.** The
owner approved the 20 drafts in principle on 2026-11-08, with the
sending rules below; the lead sends.

## Sending rules (the owner, 2026-11-08)

1. **Nothing is sent before 1.0 and the generator are live** on
   robotheca.org (each message links to the spec and the checker).
2. **At most 5 a day**, issues and pull requests together.
3. **Each one checked against the live robot page first** (the checks at
   the end of each draft: the live page, the generator for the `files`
   paths, the checker, nothing already there).
4. **Companies and institutions: an issue first**, asking whether they
   would welcome a pull request adding robotheca.yaml; **no pull request
   until they say yes.** These five, whose drafts hold the issue's text:
   Toyota's YUBI, the NASA JPL Open Source Rover, NVIDIA JetRacer,
   Seeed's reBot DevArm, Menlo Research's Asimov 1.
5. **Independent makers and community projects: the pull request as
   drafted** (the other 15).
6. **Nobody we are already waiting on**: Seeed has Robotheca's licence
   issue open, and Menlo Research has the owner's email; both wait until
   they have answered (their drafts say so).
7. **The SO-101 draft (file and message) is shown to the owner before the
   first send of all**, to check the tone.

So the first sends are the SO-101 pull request (after the owner's look),
then the other independent makers and community projects, and the three
issues to Toyota, NASA JPL and NVIDIA; Seeed and Menlo come once they
have answered.

## The 20 projects

18 files are valid robotheca.yaml 1.0 as they stand (checked with
Robotheca's parser, and kept so by tests/unit/robot-yaml/adoption.test.ts).
Two lack the level, which our records do not hold: take it from the
robot's live page.

| # | Robot | Repository | File | Why this one |
|---|---|---|---|---|
| 1 | [SO-101](so-101.md) | [TheRobotStudio/SO-ARM100](https://github.com/TheRobotStudio/SO-ARM100) | valid | One of Robotheca's seed robots: a low-cost arm used with LeRobot, and the design other arms on Robotheca start from (PingTi-Arm says it is derived from SO-100). |
| 2 | [LeKiwi](lekiwi.md) | [SIGRobotics-UIUC/LeKiwi](https://github.com/SIGRobotics-UIUC/LeKiwi) | valid | A seed robot: a mobile base that carries an SO-101 arm, used with LeRobot. |
| 3 | [Koch v1.1](koch-v1-1.md) | [jess-moss/koch-v1-1](https://github.com/jess-moss/koch-v1-1) | valid | A seed robot: a beginner arm used with LeRobot. |
| 4 | [Open Duck Mini v2](open-duck-mini-v2.md) | [apirrone/Open_Duck_Mini](https://github.com/apirrone/Open_Duck_Mini) | valid | A seed robot: a small open walking robot; its parts list is a Google Sheet linked from the README, already in the draft as an external link. |
| 5 | [PAROL6](parol6.md) | [Source-Robotics/PAROL6-Desktop-robot-arm](https://github.com/Source-Robotics/PAROL6-Desktop-robot-arm) | valid | A seed robot: an advanced desktop arm. The same creator publishes the PAR6 collaborative arm, also on Robotheca. |
| 6 | [reBot DevArm B601-DM](rebot-devarm.md) | [Seeed-Projects/reBot-DevArm](https://github.com/Seeed-Projects/reBot-DevArm) | valid | A seed robot from Seeed Studio, a company that sells parts: a file it maintains keeps the page exact as the design changes. |
| 7 | [Koriobots](koriobots.md) | [madelinegannon/koriobots](https://github.com/madelinegannon/koriobots) | valid | A seed robot, entered by hand (the owner's queue): a file from its creator would replace Robotheca's hand-made card. |
| 8 | [MABEL](mabel.md) | [robotmabel/open_mabel](https://github.com/robotmabel/open_mabel) | to complete: difficulty | The highest score in the batch reports (81 at publishing): a mobile two-armed robot whose card needed many corrections by hand, which a file from its creators would have given at once. |
| 9 | [AlohaMini](alohamini.md) | [liyiteng/AlohaMini](https://github.com/liyiteng/AlohaMini) | valid | "Ready to build" with a score of 80 at publishing: a dual-arm mobile robot with a lift. |
| 10 | [PingTi-Arm](pingti-arm.md) | [nomorewzx/PingTi-Arm](https://github.com/nomorewzx/PingTi-Arm) | valid | "Ready to build" with a score of 80 at publishing: a human-scale arm derived from SO-100, with parts lists in English and Chinese. |
| 11 | [LibreRover](librerover.md) | [buchbergerd/LibreRover](https://github.com/buchbergerd/LibreRover) | valid | A beginner rover for workshops (score 79 at publishing): the kind of robot a first-time builder looks for. |
| 12 | [Project Quiver](project-quiver.md) | [Arrow-air/project-quiver](https://github.com/Arrow-air/project-quiver) | valid | The best-documented drone in the reports (score 79 at publishing), from an organisation (Arrow Air). |
| 13 | [NASA JPL Open Source Rover](jpl-open-source-rover.md) | [nasa-jpl/open-source-rover](https://github.com/nasa-jpl/open-source-rover) | valid | NASA JPL's build-it-yourself six-wheel rover (score 70 at publishing); its full mechanical CAD is kept outside the repository, which external_links can say. |
| 14 | [Asimov 1](asimov-1.md) | [menloresearch/asimov-1](https://github.com/menloresearch/asimov-1) | valid | An open humanoid from Menlo Research (1.3k GitHub stars when batch 1 read it); its software licence file and GitHub's label disagreed, which a file from the creators settles. |
| 15 | [ORCA Hand](orca-hand.md) | [orcahand/orcahand_hardware](https://github.com/orcahand/orcahand_hardware) | valid | A tendon-driven dexterous hand that other robots build on (the MABEL robot in batch 8's held list uses ORCA hands). |
| 16 | [Poppy Humanoid](poppy-humanoid.md) | [poppy-project/poppy-humanoid](https://github.com/poppy-project/poppy-humanoid) | valid | A 3D-printed research humanoid with print files, CAD and a URDF; its full parts list is on its documentation site, which external_links can say. |
| 17 | [YUBI](yubi.md) | [Toyota/yubi-hw](https://github.com/Toyota/yubi-hw) | to complete: difficulty | Published from the scout's first list (2026-11-08), from Toyota's research centre; its software is in another repository, which external_links of type code can say. |
| 18 | [Andino](andino.md) | [Ekumen-OS/andino](https://github.com/Ekumen-OS/andino) | valid | A low-cost educational robot fully integrated with ROS 2, from a company (Ekumen). |
| 19 | [NVIDIA JetRacer](jetracer.md) | [NVIDIA-AI-IOT/jetracer](https://github.com/NVIDIA-AI-IOT/jetracer) | valid | NVIDIA's Jetson racecar: built on a commercial RC chassis, which closed_parts can say plainly. |
| 20 | [Giraffe](giraffe.md) | [carpit680/giraffe](https://github.com/carpit680/giraffe) | valid | A low-cost ROS 2 leader-follower arm (score 75 at publishing), with its circuit board in the repository. |
| 21 | [Upkie](upkie.md) | [upkie/upkie](https://github.com/upkie/upkie) | valid | Added by the lead on the owner's request of 2026-11-11: Stéphane Caron's wheeled biped; he keeps the Awesome Open Source Robots list. Sent on 2026-11-11 with the owner's two changes (summary, `rover`): https://github.com/upkie/upkie/pull/583 |

## How they were made

- **Facts from the repository only** (the track rules: no outside
  reading). The 7 seed robots start from their seed files
  (seed/*.robot.yaml, read from each repository on 2026-10-04, with the
  source of each value in the seed's comments, shown in each draft). The
  13 others take their type and level from the batch dry-run reports,
  their licences from the batch reports (read from the licence files at
  publishing), their address on Robotheca from the reports, and a few
  facts from the batch files (docs/batches/). Each draft lists its
  sources.
- **Matched by repository, never by name** (lessons, 2026-10-22): two
  robots are called MABEL; the draft is for robotmabel/open_mabel.
- **Version 1.0, no pinned commit** (adding the file makes a new one).
  Seed costs keep the creator's figure, with 1.0's `estimated_cost.note`
  saying what it covers in the README's terms (SO-101, LeKiwi, Koch
  v1.1, Koriobots).
- **The summaries of the 13 non-seed robots are Robotheca's words**,
  short and factual: the message asks the creators to change anything.
- **Facts may have changed since publishing** (corrections, new
  commits). That is why each draft ends with checks for the lead: compare
  with the live page, run the generator (/robotheca-yaml) on the
  repository to add the `files` paths at its newest commit, check the
  whole file in the checker, and check no robotheca.yaml or robot.yaml
  is already there.

## The message

The same short message for each (in each draft, with the robot's name
and page): who writes, what the file is, that it changes nothing else,
that the creator can change or close it with no reply needed, and the
links to the spec and the checker. It holds no number, no claim about
what the law says, and no promise of what Robotheca does beyond today:
"When Robotheca next reads the repository, it uses the file as you
wrote it" (the import reads robotheca.yaml first). Signed "Klajdi,
Robotheca": the owner may change it.

## Left out, and why

- **OpenArm** (enactic/openarm_hardware): not on Robotheca; batch 1
  found no build files in that repository (docs/batches/batch-01-report.md).
- **Berkeley Humanoid Lite** (HybridRobotics/berkeley-humanoid-lite):
  not on Robotheca; no build files found (moonshots-1-report.md).
- **XLeRobot** (Vector-Wangel/XLeRobot): no report of it being published
  in docs/batches/ (moonshots-1 skipped it as a candidate of an earlier
  survey). If the live site lists it, it can replace any draft above.
- **ExoMy** and other robots labelled "End of life": the creators
  stopped updating them.
- Robots whose type or licence our records mark as doubtful (the held
  lists in docs/batches/*-held.md).
