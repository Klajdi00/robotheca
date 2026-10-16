# Batch 4 (OSHWA): proposed robots (2026-10-16)

**Status: a proposal (the owner's standing go for the weekend sprint, 2026-10-16). Source: OSHWA Certification Directory (CC BY-SA 4.0), read 2026-10-16.**
Nothing is imported. Candidates are the 52 projects of the OSHWA Certification
Directory whose primary type is Robotics. Robotheca stores facts from it and
the OSHWA UID only, credits "OSHWA Certification Directory" in every entry's
notes, and never copies OSHWA's descriptions: every summary below is our own,
written from the repository. OSHWA's API was not called (the directory data
was already exported); GitHub was read through its API only, one request at a
time. Where OSHWA links a renamed repository, a subfolder or a GitHub Pages
site, the repository it belongs to is named in the entry. None of the 13 is
in `data/known-repos.txt` (372 repositories, compared without case).

Every license below was read by the import's own reader (`npm run
licenses:check`) at the commit shown, never from GitHub's badge, and compared
with the hardware and software licenses OSHWA declares. Files that the reader
does not pick up or cannot place were read by hand through the API (named in
the notes). A disagreement between OSHWA and the files puts the entry on the
review list, with `review: "OSHWA declares X, the files say Y"`. No entry has
a non-commercial license. Stars are a notability signal from 2026-10-16,
never shown on the site. B/C/G: a parts list, CAD files, an assembly guide
found in the repository (Y) or not (·). Origin is given only where OSHWA names
an organisation as the responsible party, with the country OSHWA gives for
it; individuals get none.

**13 robots: 2 ready to import, 11 for the review list.** The import file is
`batch-04-oshwa.json` (survey format, `card_name` set on every entry). The
11 with `review` never publish on their own: they wait on /admin/survey with
their reason. That is far above the import skill's 20% line, by design of
this batch (OSHWA certification is the reason they are here, and most
disagree with their own files); see "Decision for the owner" below.

By type: rover 5, other 4, quadruped 2, home 1, self_driving_scale 1, arm 0,
humanoid 0, drone 0.

| # | Robot | Type | License read (hardware / software) | OSHWA declares | B/C/G | Stars | Newest commit | Origin as stated (OSHWA) | OSHWA UID | Commit | Review |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | [TatamiRacer](https://github.com/covao/TatamiRacer) | self_driving_scale | MIT | MIT / MIT | YYY | 28 | 2025-10-26 |  | JP000023 | 9aa07f5 |  |
| 2 | [Niko](https://github.com/harishgl2007/Niko-Dog) | quadruped | MIT | MIT / MIT | YYY | 3 | 2026-06-15 |  | IN000094 | dc0147e |  |
| 3 | [Open Source Turtle Robot](https://github.com/aspro648/OSTR) | rover | NONE | Other / Other | YYY | 88 | 2023-08-16 | United States (The Maker's Box) | US000125 | b2ff16a | yes |
| 4 | [OpenScout](https://github.com/cbedio/OpenScout) | rover | GPL-3.0-only | CERN-OHL-W-2.0 / GPL-3.0-only | YYY | 87 | 2025-01-28 | United Kingdom ("OpenScout") | UK000042 | c024788 | yes |
| 5 | [VerhoBot](https://github.com/migit/verhoBot) | home | NONE | MIT / MIT | YY· | 78 | 2026-09-05 |  | FI000004 | a450fff | yes |
| 6 | [CYOCrawler](https://github.com/CYOBot/CYOCrawler) | quadruped | NONE | CERN-OHL-S-2.0 / GPL | ·Y· | 36 | 2024-02-03 |  | US002433 | b7195f7 | yes |
| 7 | [COSI Measure](https://github.com/opensourceimaging/cosi-measure) | other | CERN-OHL-W-2.0 | CERN-OHL-W-2.0 / no software | YYY | 34 | 2025-10-14 | Germany (Open Source Imaging Initiative e.V.) | DE000154 | a19f605 | yes |
| 8 | [Rosmo](https://github.com/rosmo-robot/Rosmo_3D) | rover | CERN-OHL-P-2.0 | CERN-OHL-S-2.0 / Other | YY· | 18 | 2023-04-28 |  | UK000062 | d01bc9a | yes |
| 9 | [Holy Guacamole](https://github.com/taciturnaxolotl/holy-guacamole) | other | CERN-OHL-S-2.0 | CERN-OHL-1.2 / MIT | YY· | 13 | 2026-08-08 |  | US002836 | 57d461f | yes |
| 10 | [Rebelia Hand](https://github.com/opsobot/rebelia) | other | NONE / GPL-3.0-only | CERN-OHL-S-2.0 / GPL-3.0-or-later | YYY | 8 | 2026-10-15 |  | IT000021 | dffd80e | yes |
| 11 | [Robot Butterfly](https://github.com/RobotZwrrl/RobotButterfly) | other | NONE | CERN-OHL-P-2.0 / MIT | ·Y· | 8 | 2026-01-14 | Canada (Robot Missions Inc) | CA000067 | 9f55e4d | yes |
| 12 | [Escornabot Makech](https://github.com/ElectronicCats/Escornabot-Makech) | rover | CERN-OHL-1.2 / GPL-2.0-only | CERN / GPL | ·Y· | 2 | 2020-04-09 | Mexico (ELECTRONIC CATS SAPI DE CV) | MX000009 | caecd08 | yes |
| 13 | [Res-Q](https://github.com/MakersAsylumIndia/IS2025_Res-Q) | rover | NONE | Other / No software | YY· | 0 | 2025-06-13 |  | IN000072 | 9ebbe8e | yes |

Demo videos linked from the README: TatamiRacer (YouTube, including Maker
Faire Tokyo 2022), OSTR (YouTube, version 1), OpenScout (a video in the
README and a Demonstrations folder), VerhoBot (two YouTube videos). Res-Q has
two test clips in the repository, not linked. The others have none.

### The review list, and what would unblock each

- **License files disagree with OSHWA, the robot is fine**:
  - OpenScout: the CERN-OHL-W-2.0 text is in a file named `OSH LICENSE`,
    which the reader does not pick up, so it reads GPL-3.0 for the hardware.
    Unblock: the owner confirms CERN-OHL-W-2.0 / GPL-3.0-only by hand, or the
    maker renames the file.
  - Holy Guacamole: one combined `LICENSE.md` (hardware CERN-OHL-S v2,
    everything else MIT) read as CERN-OHL-S-2.0 for both; OSHWA still says
    CERN-OHL-1.2. Unblock: the owner confirms CERN-OHL-S-2.0 / MIT by hand.
    Also unclear whether it was finished.
  - Rebelia Hand: CERN-OHL-S-2.0 everywhere except CC-BY-SA-4.0 for the
    renders folder, which the reader counts as a second hardware license.
    Unblock: the owner confirms CERN-OHL-S-2.0 / GPL-3.0-or-later.
  - Rosmo: the 3D repository is CERN-OHL-P-2.0, the board repository
    CERN-OHL-S-2.0 (what OSHWA declares); split over two repositories and
    "in development".
- **No license file at all** (OSHWA's certificate is the only grant):
  CYOCrawler, OSTR (README: CC BY-SA 3.0 US), Robot Butterfly (README:
  CERN-OHL-P / MIT / CC BY-SA 4.0; also two `.jar` files), VerhoBot (README:
  MIT; its CAD folder carries a Thingiverse CC BY-SA notice naming another
  user), Res-Q (README: CERN-OHL-S-2.0 / MIT, links a missing LICENSE.md).
  Unblock: the maker adds a license file. Under batch 2's rule these would
  have been left out.
- **Other reasons**: COSI Measure (repository deprecated, development moved
  to GitLab; a measurement gantry, check it fits the catalogue), Escornabot
  Makech (a GitHub fork of abierto-cc/escornabot; root LICENSE AGPL-3.0-only
  beside GPL-2.0-only firmware and a README that says CC BY-SA 4.0).

### Decision for the owner

11 of 13 go to review. Options: (a) import as proposed: 2 publish, 11 wait on
/admin/survey for a person to decide; (b) recommended: import the 2 clean
ones plus the 4 whose only problem is how the reader reads good license files
(OpenScout, Holy Guacamole, Rebelia, Rosmo) after confirming their licenses by
hand, and drop the 5 without any license file (batch 2's rule) until their
makers add one; (c) keep only the 2 clean ones.

## Left out, with the reason

39 projects. 32 of the 52 link a GitHub repository (12 of them are proposed
above, 20 are below). Of the 20 that do not, 3 link a GitHub Pages site whose
repository was looked up: Rosmo (proposed above), Stringman and the LaCAR
bench (below); the other 17 are not on GitHub as OSHWA links them and were
not searched for elsewhere (this batch reads only what OSHWA links).

| Project | OSHWA UID | Link OSHWA gives | Why not |
|---|---|---|---|
| NASA-JPL Open-Source Rover | US002551 | [nasa-jpl/open-source-rover](https://github.com/nasa-jpl/open-source-rover) | already known to Robotheca |
| Pedro Robot | FR000025 | [almtzr/Pedro](https://github.com/almtzr/Pedro3DFiles) | redirects to almtzr/Pedro3DFiles, already published (pedro) |
| reBot Arm B601 (Seeed Studio) | CN000024 | [Seeed-Projects/reBot-DevArm](https://github.com/Seeed-Projects/reBot-DevArm) | already known to Robotheca |
| Stack-chan (two certifications) | JP000017, JP000014 | [meganetaaan/stack-chan](https://github.com/stack-chan/stack-chan) | now stack-chan/stack-chan, already known (batch 1) |
| DyRET (University of Oslo) | NO000001 | [dyret-robot/dyret_documentation](https://github.com/dyret-robot/dyret_documentation) | notable research quadruped, but the repository holds only a README, licenses and a datasheet; the CAD is a zip on the lab's website, the actuator board in another repository |
| Frog (Pako Bots) | US000091 | [github.com/pakobots](https://github.com/pakobots) (an account) | no Frog in its repositories: pakobots/cad holds Mouse and Brick designs in branches; last change 2017 |
| Mini-Bumblebee | DE000159 | [ppolGTMonster/MiniBumblebee_LowFieldMapping](https://github.com/ppolGTMonster/MiniBumblebee_LowFieldMapping) (branch Release2) | a magnetic-field mapping system built around a bought Arduino Braccio arm; the arm's own CAD is not in the repository |
| ML101 (Motionlayer) | GR000012 | [tinymovr/ML101](https://github.com/motionlayer/ML101) | now motionlayer/ML101: a leader (teleoperation input) arm with SO-101 kinematics; one STEP assembly, no STL, parts list or guide, and a README with an unfilled template line |
| Haptic Paddle (Auburn University lab) | US002700 | [WeBRLab/hAUptic-paddle](https://github.com/WeBRLab/hAUptic-paddle) | a one-axis haptic display for teaching, not a robot (well documented: SolidWorks, STEP, KiCad, parts list, assembly PDF) |
| Stringman | US002788 | GitHub Pages site nhnifong.github.io/neufangled-site-2 | the site's repository (nhnifong/neufangled-site-2) is archived documentation; the robot's code is nhnifong/cranebot3-firmware and its boards nhnifong/stringman-pcbs (no license file); mechanical files and build guides are on neufangled.com, not on GitHub; sold as kits |
| Educational Bench for Angular Aero Control of Multirotors (LaCAR) | BR000021 | GitHub Pages site villela-g.github.io/… | repository LaCAR-PPGEE-UFSCar/educational_bench_for_angular_aero_control_of_multirotors: a one-axis test bench for drone attitude control, not a robot; no CAD in the repository, no license file |
| OpenMixer2040 | PL000027 | [ICantMakeThings/OpenMixer2040](https://github.com/ICantMakeThings/OpenMixer2040) | a PWM mixer for delta-wing model planes, not a robot |
| Microdrive | IN000092 | [justimepassnow/Microdrive](https://github.com/justimepassnow/Microdrive) | module: a board that turns a DC motor into a smart servo |
| Grove Motor Drive (TU Delft) | NL000026 | [id-studiolab/EduGroveModules](https://github.com/id-studiolab/EduGroveModules) (MotorDriver folder) | module: a motor-driver board, in a forked repository of modules |
| FXIMU | TR000003 | altineller/fximu | module (an IMU board); the repository no longer exists (HTTP 404) |
| Open CIMcoder | TR000002 | [egefeyzioglu/open-cimcoder](https://github.com/egefeyzioglu/open-cimcoder) | module: an encoder board for CIM motors |
| Open Vision Computer (OSRF) | US002051 | [osrf/ovc](https://github.com/osrf/ovc) (ovc5 folder) | module: a vision computer board |
| OpenThruster | IN000064 | [DisCoLabIITK/OpenThruster](https://github.com/DisCoLabIITK/OpenThruster) | part: a printed thruster for underwater and surface vehicles |
| Programmable-Air | US000159 | [github.com/programmable-air](https://github.com/Programmable-Air) (an account: Code, CAD, PCB, Projects) | module: a pneumatics kit for soft robotics, not a robot |
| Protective Stop (Open Source Safety Consortium) | US002846 | [polymathrobotics/protective-stop](https://github.com/polymathrobotics/protective-stop) | accessory: a wireless emergency-stop device |
| QRE1113 (Tesla Lab) | GT000008 | [teslalab/QRE1113](https://github.com/teslalab/QRE1113) | module: a line-sensor board |
| 3DoT Board (Humans for Robots) | US000632 | own shop page | module (a robot controller board); not on GitHub |
| BeagleBone AI-64 | US002120 | git.beagleboard.org | module (a single-board computer); not on GitHub |
| Kevinbot Core | US002762 | kevinbot.net | module (a board); not on GitHub |
| Kevinbot P2 Board | US002675 | kevinbot.net | module (a board); not on GitHub |
| line follower printed circuit board | IR000001 | TechRxiv paper | module (a board); not on GitHub |
| ACE-128 absolute encoder module | US000172 | Hackaday.io | module (an encoder); not on GitHub (Hackaday.io needs permission) |
| MX_IMU (MX Motion Solutions) | CA000075 | PCBWay project page and GitBook | module (an IMU board); not on GitHub |
| TFRPM (ThunderFly) | CZ000009 | thunderfly.cz | module (a rotation-speed sensor); not on GitHub |
| AI Autonomous Room Rover Robot (A2R3) | FI000003 | Hackster.io | not on GitHub |
| Antropo | BE000008 | Mendeley Data (DOI) | not on GitHub |
| Krushi Yantra | IN000078 | Makers Asylum page and a Google Drive folder | not on GitHub |
| M1 Rover Robot | SA000001 | Hackster.io | not on GitHub |
| MeArm Robot Arm (MeArm Robotics) | UK000047 | shop.mearm.com resources page | not on GitHub as OSHWA links it (MeArm files may exist on GitHub; not searched in this batch) |
| OLA's pipetting bot MK3 | AR000004 | docs.openlabautomata.xyz | not on GitHub as OSHWA links it |
| Otto DIY robot (Otto DIY) | CZ000001 | ottodiy.com and Wikifactory | not on GitHub as OSHWA links it (two Otto remixes are already known: txp666/otto_esp32, txp666/ottodiy-docs) |
| Robotics For The Streets | US002178 | Rose-Hulman WordPress page | not on GitHub |
| RoBug (RobotsForAll) | DE000175 | Hackster.io | not on GitHub |

Modules above (Microdrive, Grove Motor Drive, FXIMU, Open CIMcoder, Open
Vision Computer, OpenThruster, Programmable-Air, Protective Stop, QRE1113,
3DoT Board, Kevinbot boards, MX_IMU, TFRPM, ACE-128) are candidates for
`docs/surveys/parts-and-modules.md`; not added there by this batch.
