# The featured robot on the home page

The owner asked for it on 2026-10-25, starting with Roboto Origin by
Roboparty. It is a big card right under the home page's headline.

## Who picks it
An admin, on `/admin/featured` (account menu, "Featured robots"):
- up to 3 robots, in order, picked by hand. Nothing is picked
  automatically;
- the home page shows one each week, in turn. A new week starts on Monday
  at 00:00 UTC. No deploy is needed;
- a robot that stops passing a rule (re-pinned, unpublished, a license
  changed) is skipped on the home page, and the admin page says why.

To pick one: type its address or slug and press "Check the rules". If the
robot passes, choose its photo, write what the photo shows (20 to 250
characters), check the photo's license and where it was read, and tick
"not a weapon".

## The rules (src/lib/robots/featured.ts)
- Published, on GitHub.
- Hardware and software licenses known: not NONE, not unknown.
- Robotheca may show its photos: commercial use allowed, no opt-out.
- The photo:
  - a JPEG, PNG or WebP file (never an animated GIF), in the repository
    at the pinned commit;
  - its own license allows commercial use;
  - its size is read when it is saved.
- A parts list or build steps.
- Not a weapon, not a fighting robot (fighting sports included), in three
  parts:
  - strong words in its name or description block it (weapon, combat,
    battlebot, antweight, beetleweight, meltybrain, gun, turret…);
  - other words ask for a note (bomb, sumo, RoboMaster, military, tank,
    security…);
  - the admin always confirms. The confirmation, its date and the note
    are stored.

## The card (src/components/home/featured-robot.tsx)
- The photo, with "Photo: @creator · license · source file".
- The name and the summary.
- Up to 4 tags: type, framework, 3D printable, Works with AI. Plus
  "Work in progress".
- The level, the cost, both licenses, "Created by @creator", and a plain
  "See the build" link to the robot page.
- Its photo is the only image loaded at once (`loading="eager"`,
  `fetchpriority="high"`), with its width and height so nothing moves.

Measured on a phone (Lighthouse, 3 runs each, medians, local preview):

| | Score | Main content shown | Layout shift |
|---|---|---|---|
| Without the card | 91 | 3.53 s | 0 |
| With the card | 93 | 3.16 s | 0 |

The automatic "Featured" row was renamed "Best documented".

## Photo licenses (src/lib/robots/photo-licenses.ts)
A photo is credited with the hardware license, unless the creator gives
its folder a license of its own. Those notices are read by hand and listed
in the file. Roboto Origin's `assets/` is GPL-3.0-only (its LICENSES.md).
