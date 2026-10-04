# Seed candidates left out (checked 2026-10-04)

Each repository was read at its current commit (licenses from the actual
LICENSE files and README). A robot is skipped when its license is missing or
unclear, or when there is nothing to build. They can be reconsidered when the
reason goes away.

| Robot | Repository | Why it is skipped |
|---|---|---|
| Open-APEX | gu0y1/Open-APEX | No license file; the README says "All rights reserved". The repository holds control software only, no printable CAD. |
| oomwoo | makerspet/oomwoo | Hardware license still "TBD" in the README; no hardware design files yet (design stage). Software is Apache-2.0. |
| Buffalo Bytes | RobotFormAndFunction/BuffaloBytes | No license for the project at all (only a bundled third-party library has one). |
| FOCsy | chitoku/FOCsy_PCB | Empty scaffold: the KiCad files listed in the README do not exist yet. |
| Donkey Car | autorope/donkeycar | Software is MIT, but the hardware has no license: the build docs repository (autorope/donkeydocs) has no LICENSE and the printed parts are on Thingiverse. |
| F1TENTH | f1tenth/f1tenth_system | Software is MIT, but the build guide (f1tenth_doc) is CC-BY-NC-SA-4.0 and the hardware design files are only on Google Drive without a license. |
| Stanford Pupper | stanfordroboticsclub/StanfordQuadruped | End of life. The hardware repository has no license and the CAD is external (Fusion 360). |
| Mini Pupper | mangdangroboticsclub/mini_pupper | Sold as a kit; no printable CAD in its repositories, BOM on Google Drive. |
| Open Duck Mini v2 | apirrone/Open_Duck_Mini | Apache-2.0 with a URDF, but no image of the robot in the repository (README images are hosted elsewhere) and the BOM is only a Google Sheet. Could be added without an image. |
| Berkeley Humanoid Lite | HybridRobotics/berkeley-humanoid-lite | MIT software and CC-BY-SA-4.0 assets, but the URDF lives in a separate assets repository, there is no image in any of its repositories, CAD and BOM are external, and the low-level submodule has no license. |
