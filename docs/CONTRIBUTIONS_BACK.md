# Possible contributions back to creators' repositories

Data that Robotheca added or worked out for a robot, which the creator could
take into their own repository. Nothing here is sent automatically: automatic
pull requests are out of scope for the MVP (PLAN.md). A person proposes it
by hand, in the creator's issues or as a pull request, and only if the
creator wants it.

## SO-101 (TheRobotStudio/SO-ARM100) — `part_links`

Added by Robotheca on 2026-10-04, database only (`seed/seed-options.json`,
stored in `Robot.robothecaPartLinks`; the page says "Linked by Robotheca, not
by the creator").

| 3D mesh (Simulation/SO101/assets/) | Parts list line |
|---|---|
| `sts3215_03a_v1.stl` | 1: STS3215 Servo 7.4V, 1/345 gear (C001) |
| `sts3215_03a_no_horn_v1.stl` | 1: STS3215 Servo 7.4V, 1/345 gear (C001) |

Why the match is certain, at commit 5f6d2b8: the URDF
(`Simulation/SO101/so101_new_calib.urdf`) is the follower arm (it uses
`wrist_roll_follower_so101_v1.stl`); the README table "Parts for One Follower
Arm" lists 6 × STS3215 Servo 7.4V, 1/345 gear (C001); the other gear ratios
are only in the leader arm bundle. The printed parts and the Waveshare
mounting plate are not in the parts list, so they are not linked.

What to propose: a `robot.yaml` at the root of their repository with this
`part_links` block (and the rest of the robot.yaml Robotheca already has for
SO-101), or the same mapping as a table in their README. Once the creator's
own `part_links` exist, they replace Robotheca's.

```yaml
part_links:
  sts3215_03a_v1.stl: 1
  sts3215_03a_no_horn_v1.stl: 1
```
