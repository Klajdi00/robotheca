# Guides batch 2: the hand fixes (item 22.26.2, 2026-11-04)

The writer was not run again. Every change is the creator's words, taken
from the section's original (the source at the pinned commit, kept in the
draft), by scripts in the session's scratchpad (guides-1105/fix/), each
with a dry run first. Then the code check again, and the AI difference
check on the changed sections only. **AI spend: $0.89 of the $2 cap.**

## Done, as asked

- **Open Duck Mini v2**: the repeated order "Do this independently on each
  motor before building the duck." deleted; the creator's note ("This
  should be done independently…") kept.
- **DigiArm**: the added sentence of "Step 3: Wrist" deleted.
- **Sawppy**: the creator's links put back (the first pass 29, the second
  90; short link words such as "LX-16A", "Rocker", "ROS" left alone so
  they never land inside another link), the servo section's sentence and
  its **CAD source** line, the differential brace's sentence (a statement,
  no longer an "if" order), "We will need 2 of these" (×2) and two more
  lines word for word. My own slip of the first pass undone: a
  McMaster-Carr link attached to the wrong shaft.
- **JPL rover**: every picture's caption put back (72; the creator uses one
  photo for Figures 3.25 and 3.26, so captions follow the pictures'
  order), shown as the picture's link once the next deploy is live (code
  e23b34e); "In our experience, this project takes no less than 100
  person-hours to build, and depending on the familiarity and skill level
  of those involved could be significantly more." in place of "Plan for…"
  and "Expect it to take…"; the added "Check that the hurricane nuts are
  properly inserted" deleted, the creator's warning kept word for word;
  one "Tip" put back as the creator wrote it. **Tables accepted**: no row
  lost a condition, warning or unit (37 rows read against the creator's
  lines; the one flagged, "black and red", matches the creator's words,
  and the "M+ should always be red" rule is in another step).

## Where each draft stands

| Guide | Blocking now | Verdict |
|---|---|---|
| SO-ARM-102, MARPY, JetRacer, LeKiwi, Sesame | as on 2026-11-04 | Ready for your review (docs/guides/batch-2-review-2026-11-04.md) |
| Open Duck Mini v2 | 5 (all false alarms: a screenshot's name, table labels, the creator's "sould") | Ready for your review |
| Koch v1.1 | 1 (small: "Below are the suggested…" became "Use the suggested…") | Ready for your review |
| DigiArm | 29 (all false alarms; the re-check's one new note, that no step inserts the second wrist motor, is right: the creator does it later, in "c) Ulnar/Radial Deviation Mechanism") | Ready for your review |
| Sawppy | 4 (all table labels: "Value", "Time per wheel", "Wheels", "Total") | Ready for your review (the fourth and fifth passes, below) |
| JPL rover | 37 (36 table labels you accepted; the two false alarms of "__Important Note if you are using a Raspberry Pi 5:__"'s underscores) | Ready for your review. Two notes for you to judge, the meaning kept: the creator puts "After testing, make sure to disconnect the power supply" before the voltage tests, the steps after them; the creator's collapsed hurricane-nut section is a step of its own ("if you have the goRail nut, skip that step"). |

## The fourth and fifth passes (2026-11-05, early morning)

The owner's go of the night of 4 November ("carry on with your next
three"). Explicit changes, each refused unless its current line was found
exactly and its new text is the creator's own words in the source (typos
kept: "that whose", "It host", "resourcesfulness", "with on"); dry runs
first, 0 refused. Scripts: the session's scratchpad, guides-1105/fix4/.
- **Sawppy** (17 → 6 → 4): 47 lines. The writer's "Know that …" and
  "Note that …" in front of the creator's statements (Differential, 8mm
  metal shafts, Structural Beams, the servo IDs) are the creator's
  sentences again; orders made of statements ("Use any metal shaft", "Cut
  the detent…", "Measure this…", "Assign each servo…", "Install the
  coupler…", "use the table below", "Choose one of the two ways") back to
  the creator's words; the tool list's "Alternatives include:" list; added
  or doubled warnings out (beams "probably", the detent, the servo reset,
  the screws, the sleeve); the Body Assembly step's title from the
  creator's "Before attaching the rear body portion to the body sides".
- **JPL rover** (43 → 40 → 37): "Use these diagrams to determine how to
  wire things together:" back in 3.4; the crimping and testing "Tip"
  boxes whole and word for word as tips; "This process is very similar to
  the steps we did in (1)…", the F/B marking sentences as written; the
  added "read the important note below", "and test" in a title and three
  doubled warnings out; "The first step is to install Ubuntu on your RPi."
- On the page, a note the creator labels ("Tip:", "NOTE:") now shows under
  that label, not "Note: Tip: …" (src/lib/guides/note-label.ts; live with
  the next deploy).
- **AI spend**: the fourth pass $0.247, the fifth $0.086: **$1.219 of the
  $2 cap** for item 22.26.2 in all.

The AI check's findings change from run to run (a lesson of 2026-10-31):
each re-check of a section can list points the earlier run did not.
