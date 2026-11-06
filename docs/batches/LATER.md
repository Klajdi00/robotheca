# Robots for later

The owner, 2026-11-05: new robots wait until every feature of the build
plan is finished (docs/BUILD_PLAN.md); then the work is adding robots and
partnerships. Each entry keeps what is already known, so its import starts
from there. Nothing here is imported or fetched before then.

## Solo-8, the original (open-dynamic-robot-initiative/open_robot_actuator_hardware)

- What it is: the Open Dynamic Robot Initiative's torque-controlled
  quadruped, 8 degrees of freedom (mechanics/quadruped_robot_8dof_v2),
  from the New York University and Max Planck Gesellschaft labs. The same
  repository holds 18 other designs under mechanics/ (the actuator
  module, 12-dof quadrupeds, bipeds, legs, fingers, test stands), so the
  import picks Solo-8's folder, not the whole repository. Its folder:
  README.md, details, images, solidworks_files, stl_files,
  stl_files_for_visualization (GitHub API, 66af152).
- Read 2026-11-05 at 66af152 (for the Thingiverse pilot): LICENSE
  BSD-3-Clause, "Copyright (c) 2019, New York University and Max Planck
  Gesellschaft. All rights reserved." Repository created 2019-08-20, last
  pushed 2022-09-06, not archived, 1,516 stars (GitHub API, 2026-11-05).
- Photo: mechanics/quadruped_robot_8dof_v2/images/solo8_v2_3.jpg, by
  Felix Grimminger and the Open Dynamic Robot Initiative (already credited
  in src/lib/robots/photo-licenses.ts for the remix's copy).
- On Robotheca today: only as "Based on" text on the unlisted Thingiverse
  remix (thing:7424257, src/lib/robots/thingiverse.ts); its electronics,
  the ODRI Master Board, is in the software catalogue
  (/software/odri-master-board). Once imported, the remix's "Based on"
  becomes a link to it (src/lib/robots/based-on.ts).
- Not read yet: its parts list and prices, the build guide, whether a
  URDF exists (none in its folder), the score.

## Asimov 1 (asimovinc/asimov-1 and menloresearch/asimov-1)

- One repository, not two: asimovinc/asimov-1 redirects to
  menloresearch/asimov-1 (the same GitHub id, 1204739178; GitHub API,
  2026-11-05). Created 2026-04-08, last pushed 2026-11-04, 1,394 stars.
- **Already on Robotheca**: https://robotheca.org/robots/asimov-1, from
  menloresearch/asimov-1; hardware CERN-OHL-S-2.0, software GPL-2.0-only;
  "Buildable with some effort", no stated cost; its README's sensor row
  names a monocular camera and IMUs, with lidar and a 360° camera in
  another column (docs/sensors/dry-run-2026-11-05.md); the worker's MuJoCo
  check loads its URDF.
- So the later step is a re-read, not an import: the repository changed
  after Robotheca's commit (pushed 2026-11-04); read it again at a new
  pinned commit, and if the organisation's new name (asimovinc) is the
  creator's home now, show it where the creator is credited.

## From LeRobot v0.7.0 (released 2026-11-05; the owner, 2026-11-06)

Read on 2026-11-06 from the release notes (GitHub API, tag v0.7.0 =
410c095) and the release blog (huggingface.co/blog/lerobot/
lerobot-release-v070). Licences are read from each project's own files
and model cards at import, never from the blog.

Robots (only if their hardware is open):
- **reBot B601 (Seeed)**: already on Robotheca as reBot DevArm B601-DM
  (Seeed-Projects/reBot-DevArm, hardware CERN-OHL-W-2.0, software
  Apache-2.0, published). New in v0.7.0: LeRobot drives it natively
  (src/lerobot/robots/rebot_b601_follower, the `rebot` extra), with
  RobStride motors (B601-RS) as well as Damiao. Later: link it to LeRobot
  ("Works with", with that folder as the source), and check whether the
  B601-RS variant is a separate design in the same repository.
- **YAM (I2RT)**: not added. Its repository (i2rt-robotics/i2rt, MIT)
  holds the SDK and simulation models (URDF and meshes under
  i2rt/robot_models/), no files to make the arm; the blog does not call
  its hardware open. Look again only if I2RT publishes its CAD.

AI models (licence to check on each model card and code repository):
- **FLUX 3 Action** (Black Forest Labs): new; has an SO-101 checkpoint
  (black-forest-labs/flux-3-action-so101). LeRobot extra `flux3`.
- **FineART-VLA** (credited to Scale AI and Hugging Face in the blog):
  new. Extra `fineart_vla`.
- **LaWAM** (the RLinf team; RLinf itself is on Robotheca, Apache-2.0):
  new. Extra `lawam`.
- **Long-WAM** (NVIDIA's LongLive team): new. Extra `longwam`.
- **Wall-OSS-0.5** (X Square Robot; its X-Planner and X-Tokenizer are on
  Robotheca): new. Extra `wall_oss_05`.
- **Cosmos 3 Nano and Edge** (NVIDIA): "Cosmos 3" is published
  (/software/cosmos) with the Edge weights (OpenMDW-1.1); add Nano's
  model card and read its licence. Extra `cosmos3`.
- **G0.5** (OpenGalaxea): a draft, "Galaxea G0 and G0.5" (weights
  CC-BY-NC-SA-4.0, G0.5 under its own non-commercial Community License);
  the blog names an SO-101 checkpoint in the G0.5 collection: read its
  card. Extra `g05`.
- **LingBot-VLA 2.0** (Robbyant): already published as LingBot-VLA
  (weights robbyant/lingbot-vla-v2-6b, Apache-2.0); nothing to add but
  "runs in LeRobot" (extra `lingbot_vla_v2`).
- **DM0.5** (Dexmal): a draft, DM0.5 (OpenDM) (code Apache-2.0, weights
  under the Gemma terms); now runs in LeRobot (extra `dm05`).
