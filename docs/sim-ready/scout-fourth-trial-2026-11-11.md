# The scout's fourth trial (11 November 2026, read only)

The owner's go of 2026-11-11, after track B's four changes (5e2cf53):
the same read-only run as the third trial (docs/sim-ready/
scout-third-trial-2026-11-11.md), track B's src/lib/scout/ from a scratch
folder beside the live code, nothing written. **One substitution, for
the trial only**: the new column RobotUpdate.movedTo comes with the next
deploy, so the moved addresses were read from each "moved" record's own
text, exactly as the migration 20261111152856_b_robot_update_moved_to
fills the column.

## Counts

248 found; 44 already known (19 turned down, 21 in the queue, **4 on
Robotheca**, 2 more than the third trial: SO-ARM102 under its new name
and OpenArm's main repository); 204 new, 60 read; **3 kept, 57 left out**
(46 no hardware, 11 not a build).

## Kept

1. **Animan-AI/DuckBuddy** (Apache-2.0; a parts list and print files):
   "an open-source embodied AI robot duck that walks, hears, sees". New,
   worth a person's look.
2. ihmcrobotics/ihmc-open-robotics-software (no licence found: ask the
   creator): still kept, now for one collision mesh,
   ihmc-high-level-behaviors/src/libgdx/resources/environmentObjects/
   barrier/barrier_collision.stl (software).
3. sibbl08/Climbing-Robot (no licence found: ask the creator): one STL in
   3D_Printing/, no model file anywhere.

## Reading

- The four changes work on real finds: the renamed SO-ARM102 and
  OpenArm's main repository are known, the two student simulations (one
  STL beside a URDF) are left out, and nothing came through as "read it
  first".
- **No real robot dropped by its name**: the 11 left out by name or
  description had no build file.
- One miss left: a software project's collision mesh in a "resources"
  folder (IHMC), in the "ask the creator" group, where a person sees it
  anyway.
- **The rename fix needs the next deploy** (the column and its
  migration), and works for a robot once the weekly look has seen its
  move.

SCOUT stays off until the owner's yes.
