# Testing robots in simulation: the estimate (2026-11-06)

The owner's idea of 2026-11-06, in the spirit of "calibrate, evaluate,
improve" (real recordings replayed in simulation). Not built; days and
placement only. Facts read on 2026-11-06 (sources at the end).

## a. Replay a real recording in the browser: 9–11 days

On a robot's page, pick a public LeRobot dataset episode recorded on that
robot; its real video plays beside "Try it in the browser", which replays
the same joint movements with physics; a chart shows where simulation and
reality differ.

| Step | Days |
|---|---|
| A daily job lists the public datasets per robot type (Hub API, one call each, spaced): reads each one's meta/info.json (robot type, format v2.1 or v3.0, fps, joint names) and its card's licence | 1.5 |
| The episode reader in the browser: one episode's rows and its video's time range, by byte range (v3.0 packs many episodes in one file, up to 200 MB; v2.1 has one file per episode) | 1.5 |
| Joint mapping, SO-101 first: datasets store degrees from each arm's calibrated middle since LeRobot 0.5 (−100..100 before), the gripper 0..100; the URDF's zero must match (SO-101's LeRobot URDF does) | 1.5, then 0.5 per robot type (SO-100, Koch, LeKiwi's arm…) |
| The replay in Try it: the recorded commands as joint targets, the simulated joints compared with the recorded ones, a per-joint difference chart in step with the video (play, pause, seek) | 2.5 |
| Page, phones, accessibility, tests on fixture datasets (tests never call Hugging Face) | 2 |

What it depends on:
- **Hugging Face's terms**: nothing against reading public datasets;
  content stays under its own licence and its licence reference must stay,
  so each episode shows its dataset, author and licence. Rate limits are
  per 5 minutes; files loaded by visitors' browsers count against each
  visitor's own address (3,000 file requests per 5 minutes, signed out),
  and the daily job stays far under the API's 500. Loading straight from
  the browser is what Hugging Face's own dataset visualizer does; one
  request's headers are checked before building (cross-site loading is
  not documented).
- **Licences**: of the 50 most downloaded "so101" datasets, 33 say
  Apache-2.0 (often LeRobot's default, not a choice), 11 none, 2 MIT, 2
  CC-BY-NC-4.0, 1 CC-BY-SA-4.0, 1 "other". Proposed rule: shown only
  under a licence that allows it; none means not shown, as for guides;
  non-commercial is the owner's call.
- **File sizes**: one episode is about 1–7 MB of video per camera and
  10–50 KB of joint data; only that episode's bytes are read. The page
  says the size before loading.
- **Phones**: Try it already runs on phones. LeRobot records video in
  AV1, which older iPhones (before the 15 Pro) and many older Android
  phones cannot play: there the replay runs without the video, and the
  page says why.
- **The model holding together**: a replay on a model that falls apart
  says nothing, so (b)'s physics check comes first.
- Not new: Hugging Face's visualizer already moves an SO-101 model from a
  recording (three.js, no physics). Robotheca's part is the physics replay
  and the difference, on every robot page with a dataset.

## b. "Sim-ready" badge and commands: 5–6 days

Status (track B, 2026-11-08): the physics check, the rule, the badge,
/sim-ready and the commands' table and guard built on
track/b-sim-scout (f854684, cc98c1c); waiting for the live run, the
real commands and the lead's check.

| Step | Days |
|---|---|
| The physics check in the worker (its MuJoCo load check exists: 45 of 60 robots load): a settle test with gravity (no invalid numbers, no part flying off, speeds that stay small), masses and inertias valid, joint limits and motors present | 2 |
| The badge: stored with the commit it was checked at, a page saying what it means, shown on the robot page and as a filter | 1 |
| Commands, copied word for word from each project's own docs and checked by a person (layouts step 4's work): load and view in MuJoCo, import into Isaac Lab, and for robots LeRobot supports, train and evaluate a policy on the user's GPU | 1.5 |
| Tests, then the check run on the live models with each failure read | 1 |

Training "in simulation" needs a task environment, which robots do not
ship: the commands train on real recordings (LeRobot) and load the robot
in a simulator (MuJoCo, Isaac Lab). The page says so.

## c. Training in the cloud for users: the cost only

On-demand prices read 2026-11-06 (Hugging Face Jobs, Modal, RunPod; Lambda's
listed prices start 16 November): an L4 $0.44–0.80 an hour, an A100 80 GB
$1.19–2.50, an H100 $1.99–3.99.

Per training run, with LeRobot's own times (about 50 episodes):
- ACT: 1–2 hours on an L4: about $0.50–1.60.
- SmolVLA: about 4 hours on an A100 for 20,000 steps: about $5–10.
- Pi0.5: 4–8 hours on an A100 40 GB: about $8–20.

So 100 runs a month (70 ACT, 25 SmolVLA, 5 Pi0.5) would cost about
$200–400 a month in GPU time alone, before failed runs, storage and the
work of building accounts, limits and payment. A free alternative:
LeRobot v0.7.0 already sends a training run to Hugging Face Jobs on the
user's own account (`lerobot-train --job.target=<flavor>`), billed to the
user by Hugging Face; Robotheca would only show that command (with b).

## Where it fits

**The owner's decision of 2026-11-06**: "as you recommend": b right after
the robot.yaml validator (docs/BUILD_PLAN.md item 2b), with the free
command that trains on the user's own Hugging Face account; a after 1.0;
"No cloud training on our own GPUs."

"1.0" read as the end of the build plan (every feature done, then robots
and partnerships). The recommendation was:
- **b before 1.0**, right after the validator (item 2): it uses layouts
  step 4's commands and the worker's MuJoCo check, and backs the promise
  "you can rebuild it" with "you can simulate it".
- **a after 1.0**, SO-101 first, after b and after the 3D viewer's moving
  joints (item 7), which share the joint mapping. It is the largest piece
  and depends on other people's datasets (licences, units, video codec).
- **c**: not built; the Hugging Face Jobs command instead.

## Sources (read 2026-11-06)

huggingface.co/docs/hub/rate-limits; huggingface.co/terms-of-service;
github.com/huggingface/lerobot-dataset-visualizer (Apache-2.0); LeRobot
v0.7.0 (tag v0.7.0, 410c095): docs/source/lerobot-dataset-v3.mdx,
hardware_guide.mdx, smolvla.mdx, act.mdx, src/lerobot/datasets/,
robots/so_follower/so_follower.py; the Hub API's dataset search and file
listings (lerobot/svla_so101_pickplace, youliangtan/so101-table-cleanup);
huggingface.co/docs/hub/jobs-pricing, modal.com/pricing,
runpod.io/pricing, lambda.com/pricing.
