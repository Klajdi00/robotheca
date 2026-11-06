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
