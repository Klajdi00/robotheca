# B13: "Would you build this?", Rankings, Related robots, a fuller spec sheet: a proposal

For the owner, 2026-11-08 (track A). **A proposal: nothing is built or
on any page.** Ideas from robotsguide.com (IEEE Spectrum), as ideas only:
nothing of its text, photos or data, and nothing read from it.

Not in this proposal: "I built this" and "Most built" (item 17, after the
lawyer), the degrees-of-freedom filter and the "For the classroom"
collection (the catalogue and collections are track C's: the classroom
list's rules are proposed at the end, for track C to build).

## 1. "Would you build this?"

A button on every robot page for signed-in visitors: **"I'd build this"**.
Pressed again, it is taken back. It is a separate thing from the heart:
the heart is a private bookmark (/privacy: "Only you see them"), while
"I'd build this" feeds a public count, so it needs its own choice and its
own words.

- **What the page shows:** "12 people would build this", the real count,
  never who. Below a few people (question 2), no number, only the button.
- **Signed out:** the button opens sign-in, then comes back to the page.
- **What it stores:** the person, the robot, and when. Nothing else.

**/privacy lines it needs (a proposal; the page is not changed):** in
"What we collect":

> **"I'd build this":** the robots you mark with "I'd build this", and
> when. Robotheca shows how many people marked each robot, never who.
> Pressing the button again takes your mark back.

In "How long we keep it": "until you take it back or delete your
account". "Why": to provide the service you ask for. "Download my data"
and "Delete my account" include them.

## 2. A Rankings page

/rankings, linked from the catalogue (track C places the link):

- **Most wanted to build:** the robots most people marked "I'd build
  this" in the last 30 days, then of all time. Real counts beside each.
  Shown once enough people have used the button (question 3); before
  that, the section says so plainly ("Not enough marks yet"), never a
  list in some other order dressed as a ranking.
- **New this month:** robots published this month, newest first (the
  first ten, then a link to /whats-new, which lists every addition by
  week).
- **Most built:** "Coming with I built this" (item 17), as one line, not
  an empty list.

A ranking is never touched by a sponsor (docs/SPONSORS.md).

## 3. Related robots, made smarter

Today each robot page shows up to five robots of the same type in the
side column ("Related robots") and a row at the bottom ("Other arms"):
the same type, robots with a photo first, then by score. Proposal: keep
the bottom row as it is, and make the side list mean "related", in this
order:

1. Robots that use the same software framework (robotheca.yaml
   `software.framework`: LeRobot, ROS 2…).
2. Robots that share their main parts: the same servo or controller
   brand in the parts lists (src/lib/media/brands.ts, written for the
   media kit: Feetech, Dynamixel, Raspberry Pi…).
3. Then the same type, as today.

Each item says why in a few words ("Also runs LeRobot", "Also uses
Feetech servos"), so the list explains itself. Ties go to the higher
score, as today.

## 4. A fuller spec sheet

The page already shows a spec list from the robot's `specs` (free keys:
"Degrees of freedom", "Payload", "Reach"…). Proposal: one table in a
fixed order, each row only when the creator states it (robotheca.yaml or
the robot card), never estimated:

| Row | From |
|---|---|
| Degrees of freedom | `specs.dof` |
| Size | `specs.height_cm`, `length_cm`, `width_cm`, `reach_mm` |
| Weight | `specs.weight_kg` |
| Payload | `specs.payload_kg` |
| Speed | `specs.speed_m_s` |
| Sensors | `specs.sensors` (text) |
| Actuators | `specs.actuators` (text) |
| Compute | `specs.compute` (text) |
| Power | `specs.battery_wh`, `specs.power` |
| Software | `software.framework`, `software.ros_version` |

Other keys a creator writes stay below the table, as today. No row says
"Unknown" here (unlike "Before you build"): a missing spec is simply not
listed, because most robots do not state most of these.

The spec 1.0 text lists "suggested keys" for `specs` (height_cm,
weight_kg, dof, payload_kg, reach_mm, battery_wh). Adding speed_m_s,
sensors, actuators and compute to that list is a change to the
standard's text: question 4.

## 5. Effort

| Part | Days |
|---|---|
| "I'd build this": a table and its migration, the button, the count, sign-in and back, Download my data and account deletion, tests | 1–1.5 |
| /rankings: the two lists, the empty states, tests, phone checks | 1 |
| Related robots by framework and shared parts, with the reason shown | 0.5–1 |
| The spec sheet in a fixed order, with its tests | 0.5–1 |
| **In all** | **3–4.5** |

It touches the robot page (a shared file: the button and the spec
table as components of my own, one import and the lines that place them)
and /privacy (after your OK).

## 6. "For the classroom": rules for track C (a proposal)

A collection of robots a teacher can build with a class. Proposed rules,
each read from what Robotheca already stores:

- "Ready to build" (so: a licence, files, parts, a cost, a guide);
- level "Beginner";
- a known cost of €200 or less (the "Under €200" rule the site already
  uses);
- no mains voltage and no part a beginner should not handle (a person
  checks this on each robot before it is added, since no field says
  it);
- its licences shown as on its page. Whether a non-commercial licence
  belongs in a classroom collection is a licence rule, so it is yours to
  decide (question 6), not something the collection assumes.

Track C builds the collection; a person looks at each robot it picks
before the collection goes live.

## 7. Questions for you

1. **"I'd build this" separate from the heart.** (a) *Recommended:* yes,
   separate (the heart is private; this count is public); (b) use the
   heart, and change /privacy so its counts are public.
2. **From how many people a count shows on a robot page.** (a)
   *Recommended:* from 3, so a count never points at one person; (b) from
   1.
3. **When "Most wanted to build" starts.** (a) *Recommended:* once 10
   robots have been marked by at least 3 people each; until then the
   section says "Not enough marks yet"; (b) at once.
4. **The spec's suggested keys:** add speed_m_s, sensors, actuators and
   compute to robotheca.yaml 1.0's suggested `specs` keys (suggestions
   only: any key stays allowed, no field changes). (a) *Recommended:* yes;
   (b) no, keep the list as it is.
5. **The /privacy lines above:** yes, or what to change.
6. **The classroom rules for track C:** yes, or what to change; and
   whether robots under a non-commercial licence belong in it (a licence
   rule: your decision).
