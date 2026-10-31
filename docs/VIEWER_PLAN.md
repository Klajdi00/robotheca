# The 3D viewer from the robot's real files (plan, 2026-10-31)

Item 19 of docs/OWNER_QUEUE.md. **Plan and prototype only: nothing goes
live before the owner's go.** Step 1 (the honest labels) is built and
waits for its go with the next deploy.

## What exists today

- **"View in 3D"**: the worker converts the robot's own files once (a URDF
  with its meshes, else STL parts, else STEP files) into a light preview
  (0.1 to 1.6 MB instead of 4 to 61 MB of originals), stored, loaded only
  on click. Rotate, pan, zoom, hide a part, full screen, an exploded view
  (URDF robots), and a parts list: clicking a part shows its name, its
  files on GitHub and, when linked, its parts-list line (quantity,
  price). Under it: the source, commit and licence, and "View the
  original files from GitHub". No preview where the licence does not
  allow commercial use: the viewer then loads the original files from
  GitHub (URDF and STL only, up to 80 MB).
- **"Try it in the browser"** (/robots/<robot>/try): MuJoCo in the
  browser for URDF robots with STL or OBJ meshes; joints move within
  their limits, gravity on or off. Nothing runs on our servers.

Live counts (2026-10-31, 477 published robots): 365 have a 3D model. 60
come from a URDF (57 complete, 3 with meshes missing; 51 with a preview),
9 from a single STEP file of the whole robot, and **296 are loose parts**
(28 of them a single part, like SUPER MAV's battery bracket; 67 with 2 to
5 parts; 201 with 6 or more). 78 robots have no 3D view (69 licence, 9
failed or too large).

## How the 3D file is chosen (the owner's question A1)

`planModel` (src/lib/ingest/model.ts) takes, in this order: a URDF whose
meshes are in the repository; else the STL files of the printable-parts
folder (`parts_3d`); else the STEP files, an assembly alone when its name
says so ("assembly", "full", "configuration"…). Until step 1, every
result was offered as "View in 3D", so a folder with one bracket looked
like the robot.

## The plan

1. **Honest labels (built, waiting for your go).** "View the robot in 3D"
   only for a complete URDF or a single STEP file of the whole robot;
   "View the incomplete model in 3D (N parts missing)" for the 3 URDFs
   with meshes missing; otherwise "View the parts in 3D (N files)": the
   list of parts opens by name, a note says the repository has no 3D
   model of the whole robot, and each part says "One printed part, not
   the whole robot". **0.5 day, done.**
2. **Joints that move, in the viewer itself (prototype built).** Each
   joint of a URDF gets a slider within the limits written in the URDF
   (degrees, or millimetres for sliding joints); a continuous joint turns
   a full circle and says "no limit in the URDF". Clicking a part shows
   its own joint. Nothing invented: a joint without limits in its URDF is
   not offered. The stored previews of the 51 URDF robots are converted
   again once on the worker to carry the joints (a new converter version;
   the robot's files are read again at the same commit). **1.5–2 days.**
3. **"Where the guide names it" (prototype built).** On a robot with a
   published step-by-step guide, clicking a part lists the steps whose
   own words name it (SO-101's "upper arm" → step 21, Joint 2), linked to the step. A
   plain search of the guide's words: a part the guide calls something
   else (SO-101's "lower arm" is the guide's "forearm") is listed nowhere,
   and the card says so. Later, an editor can link such a part by hand,
   shown as "Linked by Robotheca, not by the creator", like the parts
   list links. **1 day.**
4. **More whole-robot models, from creators only.** The 296 loose-part
   robots get a whole-robot view only when the creator publishes an
   assembly or a URDF: Robotheca never assembles parts itself (that would
   be an invented model). The creator requests already ask for missing
   items; "a 3D model of the whole robot (STEP or URDF)" becomes one of
   them. **No build work.**

**Total after step 1: 3 to 4 days**, one deploy, one go.

## Running cost

None. Previews stay in the database (today's server and backups); the
conversion runs once per robot on the worker, which already does it at
import; no paid service, no AI. The page loads nothing more until "View
in 3D" is clicked; a robot with a guide sends its step titles and words
with the page (about 15 KB for SO-101 before compression) so the part
card can search them.

## A simple preview for everyone, the full viewer for signed-in users?

- **Google: no problem either way.** Google reads the page's text, not
  the 3D view (loaded only on a click), and signed-out visitors and Google
  see the same page, so this is not "cloaking".
- **Licences: a small risk, and nothing gained.** The preview is
  converted from files under open licences. CC BY and CC BY-SA forbid
  adding restrictions on what people receive ("no downstream
  restrictions"); a sign-in wall in front of part of a converted model is
  probably not such a restriction, since the files stay free on GitHub,
  but it is a question for the lawyer, not one to answer ourselves.
- **Recommendation: the full viewer for everyone.** It costs nothing to
  serve, it is the promise ("you can rebuild it"), and an account should
  save things for you (favourites, your workshop, your build's ticks),
  not unlock what the creator gave away freely.

## Prototype

SO-101, local build (branch viewer-joints, 2026-10-31), phone (390 px)
and desktop screenshots sent with the report:

- 6 joints with their URDF limits (shoulder_pan −110° to 110°,
  shoulder_lift −100° to 100°, elbow_flex −97° to 97°, wrist_flex −95° to
  95°, wrist_roll −157° to 163°, gripper −10° to 100°).
- The guide search on SO-101's published guide: "upper arm" → step 21
  (Joint 2); "shoulder" → steps 17 and 20; "wrist" → steps 17, 24, 25,
  26; "gripper" → steps 16, 17, 25, 26; "lower arm" → none (the guide says
  "forearm"). Some hits only mention the word ("wrist roll motor" in the
  motor set-up step): the card says "names", never "uses".
- Found and fixed while building it: the sliders' steps fell between
  whole degrees (limits like −100.00004°), and on desktop a long part card
  covered the parts list; it now scrolls inside the 3D view.
