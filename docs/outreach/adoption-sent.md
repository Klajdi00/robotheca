# robotheca.yaml adoption: what was sent

Sent from the owner's GitHub account (Klajdi00), at most 5 a day, issues
and pull requests together (docs/adoption/README.md, the sending rules).
Each file and message exactly as in its draft; each checked the same day
against the live robot page (type, level, licences, cost), with every
`files` path found at the repository's newest commit, the whole file
valid in Robotheca's checker, and no robotheca.yaml, robot.yaml or
earlier Robotheca issue or pull request in the repository. Each one adds
robotheca.yaml on a branch `add-robotheca-yaml` of a fork in Klajdi00's
account, maintainers allowed to edit it. No follow-up unless the creator
answers.

**The forks** (the owner, 2026-11-09): kept in Klajdi00's account until
their pull request is merged or closed; then the lead tells the owner
which forks can be deleted (the owner deletes them, or says so). The
daily report lists the state of each pull request.

## 2026-11-09 (the owner's yes of the same day): 5 of 5

| Robot | Pull request | At the creator's newest commit |
|---|---|---|
| SO-101 | https://github.com/TheRobotStudio/SO-ARM100/pull/194 | a758567 |
| LeKiwi | https://github.com/SIGRobotics-UIUC/LeKiwi/pull/35 | efa608d |
| Koch v1.1 | https://github.com/jess-moss/koch-v1-1/pull/29 | 1a553e1 |
| Open Duck Mini v2 | https://github.com/apirrone/Open_Duck_Mini/pull/60 (branch v2) | b23317a |
| Koriobots | https://github.com/madelinegannon/koriobots/pull/2 | 3cb1d7e |

Held back the same day: **PAROL6**. Its creator moved the 3D models to
Source-Robotics/robot_descriptions on 4 and 5 November, so the draft's
`urdf` path no longer exists; track A reworks the draft first.

## 2026-11-10 (the owner's instruction of 2026-11-09): 5 of 5

| Robot | Pull request | At the creator's newest commit |
|---|---|---|
| MABEL | https://github.com/robotmabel/open_mabel/pull/1 | d0181f0 |
| AlohaMini2 | https://github.com/liyiteng/AlohaMini/pull/19 | 17c6a98 |
| PingTi-Arm | https://github.com/nomorewzx/PingTi-Arm/pull/8 | f2a81ff |
| LibreRover | https://github.com/buchbergerd/LibreRover/pull/1 | 2534241 |
| Project Quiver | https://github.com/Arrow-air/project-quiver/pull/284 | 5e75767 |

Two values filled or fixed in the drafts first, each shown by the live
page (and, for the name, the README too): MABEL's level, "Advanced", from
https://robotheca.org/robots/open-mabel; AlohaMini's name, "AlohaMini2"
(the live page's heading and the README's "# AlohaMini2"; the repository
keeps its name). MABEL's message links /robots/mabel-2 as drafted, which
now redirects to /robots/open-mabel. Project Quiver is Arrow Air's, an
organisation, but not one of rule 4's five: the pull request as drafted.

The five of 2026-11-09, read the same day: all open, no comments yet.
No fork can be deleted yet.

## 2026-11-11: 5 of 5 (Upkie; the AgiPIX comment after tonight's deploy, counted to be safe; three licence questions)

The licence questions (the owner's OK of the same day, the texts in
docs/outreach/requests/2026-11-11-mevita-mevius.md and
2026-11-11-hoverbot.md, each paragraph on one line), opened at 13:25 UTC
from Klajdi00 after the same-day checks (no new commit, no earlier issue):

| Robot | Issue |
|---|---|
| MEVITA | https://github.com/haraduka/mevita/issues/2 |
| MEVIUS | https://github.com/haraduka/mevius/issues/4 |
| Hoverbot | https://github.com/mjbots/hoverbot/issues/2 |

The thank-you on AgiPIX's issue #21 (the 5th; the owner's OK of the
rewritten text that evening), posted at 21:18 UTC from Klajdi00 after
tonight's deploy, once the page showed GPL-3.0, the parts list (34
lines at 8ad9c03, from bom.md, the site's mirror of bom/BOM.md) and
about €4,430: https://github.com/SasaKuruppuarachchi/agipix/issues/21#issuecomment-6807262603
(read back: identical).

The pull request:

| Robot | Pull request | At the creator's newest commit |
|---|---|---|
| Upkie | https://github.com/upkie/upkie/pull/583 | 68bf2c6 |

With the owner's two changes first (docs/adoption/upkie.md): the summary
in the owner's words, and `category: rover` (shown as "Wheeled"), the
closest real category, as robotheca.yaml 1.0 has no biped one. Opened at
12:27 UTC; the file and the message identical to the draft.

**Closed, not merged, on 16 November at 08:56 UTC** by stephane-caron:
"Thank you for listing Upkie! We'd rather not carry catalogue-specific
metadata in the repository, so I'll close this. Feel free to keep the
description on Robotheca's side. Note that the hardware is released in a
separate repository: https://github.com/upkie/upkie_parts." Read through
GitHub's API the same day: upkie/upkie_parts ("3D printing and CAD files
for Upkie wheeled bipeds") has an Apache-2.0 LICENSE at b5c50e9, so the
page's hardware licence stays right; the page does not link that
repository yet (a fix proposed in the daily report of 16 November).

## Next, in the README's order

YUBI needs its level from the live page first. The issues
(not pull requests) go to Toyota (YUBI), NASA JPL and NVIDIA; Seeed and
Menlo Research wait until they have answered Robotheca's earlier
messages.
