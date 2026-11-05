# NVIDIA's open robotics stack and "Runs on NVIDIA Jetson" (2026-11-05)

OWNER_QUEUE Part B item 16, research first; nothing live without the
owner's go. Read on 2026-11-05: GitHub through its API (each licence
file's text, at HEAD), Hugging Face model cards through their API as
RobothecaBot; the live catalogue read-only on the server.

## In the catalogue today

| Entry | Status | Licence it shows | Read again today |
|---|---|---|---|
| Isaac Sim | published | Apache-2.0 | `LICENSE` Apache 2.0; building or using it needs the Omniverse Kit SDK and assets under NVIDIA's separate "Isaac Sim additional software and materials" terms (not read) |
| Isaac Lab | **draft** | none yet | `LICENSE` BSD-3-Clause; `LICENSE-mimic` Apache-2.0 (isaaclab_mimic); assets under the Isaac Sim terms |
| Isaac Lab-Arena | published | | |
| Newton | published | Apache-2.0 | `LICENSE.md` Apache 2.0; documentation CC-BY-4.0 |
| cuRobo | published | Apache-2.0 | Apache 2.0 since 457b658 (2026-04-18, v2); before, a non-commercial "NVIDIA License". Our pinned 78fd485 is 47 commits after: right |
| Isaac GR00T N1.7 | published | code Apache-2.0, weights LicenseRef-NVIDIA-License (the weights' `LICENSE` file) | **The model contradicts itself**: the card says "NVIDIA Open Model License … ready for commercial/non-commercial use", the weights' `LICENSE` file is the non-commercial "NVIDIA License" (§3.3), the GitHub README says "fully commercially licensable under Apache 2.0". Our page follows the file, the strictest |
| GR00T Whole-Body Control (GEAR-SONIC) | **draft** | weights NVIDIA Open Model License | code Apache 2.0, weights NVIDIA Open Model License (a dual notice) |
| Cosmos 3 | **draft** | weights OpenMDW-1.1 | `LICENSE` OpenMDW-1.1 for code and models; Cosmos 3 model cards `openmdw1.1-license` |
| nvblox | published | Apache-2.0 | Apache 2.0 |
| Greenwave Monitor (Isaac ROS) | published | Apache-2.0 | |
| NVIDIA Warp, JetBot | published | | |

## Missing

- **Isaac ROS**: only greenwave_monitor and nvblox are listed. Its core
  (isaac_ros_common, nitros, cumotion, isaac_perceptor) is under a custom
  "NVIDIA ISAAC ROS SOFTWARE LICENSE": "only for their use in systems with
  NVIDIA GPUs", no sublicensing or reverse engineering (GitHub shows
  NOASSERTION). visual_slam, nvblox ROS, apriltag, image_pipeline,
  object_detection, pose_estimation, dnn_inference, manipulation,
  mapping_and_localization, dnn_stereo_depth: Apache 2.0, but they need
  the core. cuVSLAM: "NVIDIA Community License", NVIDIA platforms only.
- **GR00T models**: N1, N1.5, N1.6 are **non-commercial** ("NVIDIA
  License", NVIDIA-OneWay-Noncommercial).
- **Cosmos 2.x** (predict2.5, transfer2.5, reason2): code Apache 2.0,
  models NVIDIA Open Model License (several gated).
- The NVIDIA Open Model License (text of 2025-10-24) is revocable: the
  rights end if one circumvents its safety guardrails, and use follows
  NVIDIA's Trustworthy AI terms. Each entry would show it as a custom
  licence read by hand (customLicenses), with those conditions.

## "Runs on NVIDIA Jetson"

- **In a parts list, 4 robots**: JetBot, JetRacer and Agrofelis (Jetson
  Nano), MOSS (Jetson Orin Nano Super Developer Kit).
- **Named in the README, 21 more** (25 in all), each to be confirmed by a
  person: some only "or any SBC" or "we are considering". Models, where
  named: Jetson Nano about 7, Orin Nano about 6, Orin NX 2, Xavier NX 1,
  AGX Xavier 1, AGX Thor 1, the rest "Jetson". MABEL names one in its
  notices, not in the parts list Robotheca reads.
- For an application: 4 confirmed from parts lists, 25 robots naming a
  Jetson; the 21 become confirmed (or not) on /admin.

## Proposal and effort

1. A "Compute" tag beside the sensor tags, "NVIDIA Jetson" with its model,
   read the same way (sure from the parts list, "Please check" from the
   README on /admin), a "Runs on NVIDIA Jetson" collection and an Explore
   filter: about half a day. A new tag kind on the existing columns: the
   owner's go.
2. The catalogue: Isaac Lab, Cosmos 3 and GR00T Whole-Body Control
   finished and published (licences above; Isaac Lab's still empty), Isaac
   ROS as one entry with its packages (the core's custom licence shown as
   written), GR00T N1.6 (non-commercial) and Cosmos 2.x models as drafts;
   links to the robots that use them found by the usual evidence: about a
   day, with the usual descriptions (AI, within the set budget).
3. GR00T N1.7's contradiction: a note on its page ("its model card says
   the NVIDIA Open Model License; the licence file with the weights says
   non-commercial; Robotheca shows the stricter") until NVIDIA fixes it:
   the owner's choice.
