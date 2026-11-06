# "Use it" batches (layouts step 4)

Each batch holds the creator's own install commands and loading snippets
for some catalogue entries, as `{ slug, label, code, sourceUrl }`: the
code copied from a file of the creator's repository at a pinned commit,
the label the creator's own heading (the document's name before it when
two headings read alike, "MJX: Installation"). Applied after the layouts
are live with `npm run software:use-it -- docs/use-it/batch-N.json`
(dry run), then `--apply`; each block goes through the guard of
src/lib/software/use-it-save.ts (word for word in that file at that
commit, or refused). An entry that already has blocks is left alone.

Saved blocks wait as pending: **the owner approves or rejects them on
/admin/use-it, 20 at a time**, and only approved blocks show on a page
(the owner's decision 6 on the layouts, 2026-11-04). After the layouts
deploy, the 110 blocks of batches 1 and 2 are the owner's to check there:
six rounds of 20 at most.

How a batch is made: `scripts/use-it-candidates.ts` lists the fenced code
blocks that look like install or start commands in each entry's README
and install docs at its pinned commit, with their heading and lines; a
person (the review agent, docs/REVIEW_RULES.md) reads each list and keeps
only the creator's install or start commands, never a command of its
own; the dry run checks every block on the real file before the batch is
saved here.

## Order (the owner, 2026-11-04: "the most-viewed entries first")

Robotheca's visit counts hold 9 days (since 2026-10-30) and name only 5
software pages, too few to rank 100 entries. So: LeRobot first (the
owner, 2026-11-06, v0.7.0's commands), then the 5 pages with views, then
the entries the most robots on Robotheca use, then GitHub stars (the
stored check).

## Batch 1 (2026-11-06): the first 25 of that order

20 blocks for 9 entries, all 20 passing the guard on the real files:
LeRobot (6, from the v0.7.0 release, 410c095: installation.mdx and
remote_inference.mdx, the remote extra included), VINS-Fusion (1),
Isaac GR00T (3), VESC Tool (1), Holosoma (2), MuJoCo (3), Stable
Baselines3 (2), IKPy (1), Gymnasium (1, its README's inline command).

Left without blocks, their page keeps its empty state (no command is
composed):
- No fenced install block in their README or install docs at the pinned
  commit: robot_state_publisher, xacro, ROS 2, RViz, rclpy, urdf,
  MicroPython, DynamixelSDK, control_msgs, python-can, LCM, Adafruit PWM
  Servo Driver Library.
- Only fragments of a build from source, not an install: ros_gz,
  MediaPipe (Bazel steps), meshcat (a Docker prerequisite).
- The install guide is on another website: BEHAVIOR-1K
  (behavior.stanford.edu).
- AI models' loading snippets on Hugging Face model cards wait for
  Hugging Face's answer (docs/outreach/requests/2026-11-06-hugging-face-api.md);
  only snippets in GitHub repositories are used meanwhile.

## Batch 2 (2026-11-06): entries 26–100

90 blocks for 43 entries, all 90 passing the guard on the real files.
Three helpers proposed block numbers and labels from the candidates (481
blocks for 56 entries); the review agent read every proposed block and
kept them, with two changes: a label repeated in one entry for the steps
of one procedure is numbered ("Native setup on Linux and macOS (step 1
of 4)"), and toppra's C++ build is "C++: Building". SmolVLA's two blocks
come from LeRobot's docs at the v0.7.0 release (docs/source/smolvla.mdx),
its entry pointing to Hugging Face. At most 4 blocks per entry.

Left without blocks (their page keeps its empty state):
- No fenced install block at the pinned commit: diagnostics, Adafruit
  ServoKit, tf_transformations, Vosk, Cartographer, rosbridge_suite,
  pointcloud_to_laserscan, Adafruit Blinka, realtime_tools,
  message_filters, kdl_parser, twist_mux, image_transport_plugins,
  OpenCV, arduino-esp32, Point Cloud Library, PlatformIO, esptool.
- Only docs, tests or contributor steps: launch (ROS 2), Foxglove SDK,
  skrl, ESP-IDF, Isaac Lab.
- Only steps for end-of-life ROS releases or a lone fragment: slam_toolbox,
  rmw_cyclonedds, Apollo.
- A placeholder the reader would fill in, or no install of the program
  itself: SimpleFOC, the ODRI Master Board, visionpro-teleop, rosbag2,
  teleop_twist_keyboard, Autoware.
