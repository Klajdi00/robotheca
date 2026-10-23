# The 10 Hugging Face models of wave 3: license check by hand (2026-10-23)

The 10 AI models of the third software wave (seed/software.json, drafts on
the server) waited for a person's license check before publishing
(docs/STATUS.md, 2026-10-22). Read by the lead on 2026-10-23 with the
check-licenses procedure:

- weights from each model card, its LICENSE/NOTICE files and its metadata,
  at the commit given below (Hugging Face API; robots.txt allows all);
- the base models' licenses from their own cards;
- the code from the GitHub repository's license files
  (`npm run licenses:check`, commit given).

Nothing is published until the owner says which ones go (the owner,
2026-10-23).

## Pass (7)

| Model | Weights (card @ commit) | Code (GitHub @ commit) | Base models | Commercial use | Notes |
|---|---|---|---|---|---|
| Being-H0.5 (BeingBeyond/Being-H05-2B) | Apache-2.0: metadata and License section "SPDX-License-Identifier: Apache-2.0" @ bb31ffc; no LICENSE file in the model repo (the badge links a missing file) | Apache-2.0, LICENSE @ 27ec67b | InternViT + Qwen3-1.7B (config.json), post-trained from InternVL3_5-2B (Apache-2.0) with a Qwen3-0.6B expert (Apache-2.0) | YES | The card calls it a preview; its metadata names itself as base. |
| REKI (kyutai/reki-2b) | CC-BY-NC-SA-4.0: metadata and "License: CC BY-NC-SA 4.0 (weights), MIT (code)" @ c6b747e | MIT, LICENSE @ b2a3393; a few files from LeRobot and Transformers are Apache-2.0 (LICENSE-APACHE, NOTICE) | Qwen/Qwen3.5-2B, Apache-2.0 | NO (non-commercial weights) | Non-commercial label; never "buy a kit". |
| NavGPT-3 (Metacognition-AI/NavGPT3-4B) | AGPL-3.0: LICENSE, NOTICE, License section and metadata @ 782538e | Apache-2.0, LICENSE @ f712329; navgpt/vla/ is MIT | Qwen/Qwen3-VL-4B-Instruct, Apache-2.0 (LICENSE-Apache-2.0 kept) | YES, copyleft | "Modified source must be published", also when it runs as a service (AGPL). |
| Diffusion Planner for Autoware (AutowareFoundation/diffusion_planner) | Apache-2.0: metadata and the model table "License, Apache-2.0" @ 423efde; no LICENSE file in the model repo | Apache-2.0, autoware_universe LICENSE @ ed710a0 | none (trained by TIER IV with its Diffusion-Planner fork) | YES | Trained on TIER IV's internal driving data; the card says the exact data per version is not public. |
| SenseNova-RoboRSI (sensenova/sensenova-roborsi-27b-preview) | Apache-2.0: LICENSE, NOTICE, License section and metadata @ 9f793e6 | Apache-2.0, LICENSE @ b513a1c (sub-folder notices also Apache-2.0 or MIT) | Qwen/Qwen3.8-27B, Apache-2.0 | YES | A preview release, updated 2026-10-23. Its evaluation harness can use Isaac Sim (NVIDIA, closed): optional, for benchmarks. |
| DECO (BAAI-Humanoid/DECO_sim) | Apache-2.0: metadata and License section @ 1fff478; no LICENSE file in the model repo | Apache-2.0, LICENSE @ fdd159e (deploy/ sub-folders MIT) | none; the RoboTwin checkpoint uses a T5 text encoder (Apache-2.0) | YES | Simulation checkpoints (LIBERO, DexJoCo, UniVTAC, RoboTwin). |
| TBD-VLA (sean1295/tbdvla_libero) | Apache-2.0: metadata and "License: apache-2.0" in Model Details @ 399fc49 | Apache-2.0, LICENSE of the LeRobot fork TBD-VLA/lerobot @ 41c746e | Qwen/Qwen3-VL-2B-Instruct, Apache-2.0 | YES | LIBERO only (simulated Franka); updated 2026-10-23. |

## Passes the license check, but I recommend leaving it out (1)

- **GLiNav (espejelomar/glinav-v1)**: Apache-2.0 (LICENSE and card @
  8359e52; base knowledgator/gliformer-base-v1, Apache-2.0). Its own card
  says it is "not a physical robot" model and "Do not connect it directly
  to a robot"; trained on 6,000 synthetic room states only.

## Doubts: the owner decides (2)

- **MolmoAct (allenai/MolmoAct-7B-D-0812)**: the card says Apache-2.0
  (metadata and "License and Use" @ 936bcc4; code Apache-2.0, LICENSE of
  allenai/MolmoAct @ a5cf980; bases Qwen2.5-7B and SigLIP2, Apache-2.0). But
  the model repository also contains `depth_anything_v2_vitb.pth`, by its
  name the Depth Anything V2 Base model, whose own card
  (depth-anything/Depth-Anything-V2-Base @ a4e71a6) says CC-BY-NC-4.0; the
  MolmoAct card does not mention this file. By the AND rule (a NO in any
  part makes NO), Robotheca would show it as non-commercial, naming the
  file. Recommendation: publish it as non-commercial with that note.
- **VAD for Autoware (AutowareFoundation/tensorrt_vad)**: Apache-2.0
  (metadata and the model table @ 1539e85; code Apache-2.0), but trained
  only on Bench2Drive CARLA data, and Bench2Drive's LICENSE
  (Thinklab-SJTU/Bench2Drive @ 7ec25d1) is CC-BY-NC-ND-4.0 ("All assets and
  code are under the CC-BY-NC-ND unless specified otherwise"). Whether
  those terms reach the weights is a legal question. It is also
  simulation-only. Recommendation: hold.

## Not checked

- Whether `depth_anything_v2_vitb.pth` is really Depth Anything V2 Base
  (its name says so; the file was not opened).
- Licenses of the training datasets, except Bench2Drive's.
