# Item 17 point 2: new candidates (research of 2026-10-30)

Research only: nothing is added until the owner approves this plan. Three
helpers searched GitHub through its API (arms and hands; legged robots;
wheeled, flying and other robots), about 310 repositories in all, skipping
the 497 Robotheca already knows. The rules: finished, CAD in the
repository, a priced parts list, a step-by-step guide, a licence file, a
real photo of the built robot as a file in the repository (checked by
eye), the creator's own cost figure, never a weapon. Files:
`scratchpad/candidates50/` (candidates.json and rejected.md per helper).

**Result: 13 passed the helpers' checks, far fewer than 50.** Most strong
open robots are already on Robotheca; the rest usually lack prices, a
licence file, CAD in the repository, or have their photos only as README
uploads. Every photo below was looked at again by the lead.

## Recommended (all rules met)

| Robot | Repository | Licence | Creator's cost | Notes |
|---|---|---|---|---|
| COMET drone (FH Technikum Wien) | uastw-embsys/comet | CERN-OHL-W-2.0, LGPL-3.0, CC-BY-SA-4.0, CC0 | "less than $600 in total" (README line 18) | Parts list is a spreadsheet (.ods): counted like a linked one (decision 2); long photo build manual |
| CALOU self-balancing robot | Versatilerobot/CALOU_self_balancing_robot | MIT | 98,54 € (parts list PDF, total row) | 36-page manual (English, French); 4 stars |
| LIS Vision Flight (EPFL) | lis-epfl/lis-vision-flight | MIT | none in total: priced per line with section subtotals (EUR, 2022 prices) | 11 build steps; built on a bought foam airframe (Bixler 3) |
| ArmSync 6-DOF arm | WilliTourt/ArmSync | MIT | "The actual estimated cost is RMB 1,500" (Hardware/Parts BOM.md line 179; the table's total, 1,240.5 RMB, leaves out screws, extrusion, printing, PCBs) | Per-joint guide; 4 stars, a competition project |

## Your call

| Robot | Repository | Why it waits |
|---|---|---|
| ExoMy (ESA) | esa-prl/ExoMy (GPL-3.0) | The repository is archived (the import rules send archived ones to review); cost "250-500€" on its own site, parts list total 514.54 € |
| Tinker biped | golaced/OmniBotSeries-Tinker (Apache-2.0) | Two creator figures: "less than 15,000 RMB" (README) and "under 20,000 RMB" (the companion repository with the parts list and the 24-step guide, AGPL-3.0) |
| Rhea | joshpmmst/Rhea (GPL-3.0) | A table-tennis ball launcher: a machine, is it a robot for Robotheca? 180.80 € total, photo guide, 2 stars |

## Not recommended

- Koch v1.0 (AlexanderKoch-Koch/low_cost_robot): the earlier version of Koch v1.1, already listed.
- Moss v1 (jess-moss/moss-robot-arms): its creators retire it for SO-100; guide is a video.
- Pinc'Open (pollen-robotics/PincOpen): a gripper, a part for other robots (the parts-and-modules list).
- Hex3 (ManufacturedMotion/Hex): its hardware licence is only named in the README (no licence file), and forbids commercial copying.
- Bakiwi (ku3i/bakiwi): the €19.95 kit leaves the legs and frame to the builder.
- BactoBot (rubaiyattasnim/BactoBot): a thin student project.

## The way to 100 "Ready to build"

New robots alone will not get there. Proposed, in order:
1. Import the 4 recommended through the batch (dry run and report first, a
   random sample for the owner).
2. Audit the 124 robots scoring 60–69, as the 70–90 audit was done: what
   each lacks, sorted by effort.
3. Robots whose only real photos are README uploads (the helpers found
   several: a 7-DOF arm, Revo, DexHand, Panthera, SUSTAINA-OP): checked by
   eye, they can count as proof (the owner's rule of 2026-10-30).
4. Creators: a short, polite request to add prices, a photo or a licence
   file, each message approved by the owner (the audit's 39 "needs the
   creator" robots, and near misses such as HEI ReBot Lift, Arlok,
   AutoRally).
