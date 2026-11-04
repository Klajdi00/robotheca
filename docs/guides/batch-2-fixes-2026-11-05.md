# Guides batch 2: the hand fixes (item 22.26.2, 2026-11-05)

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
| SO-ARM-102, MARPY, JetRacer, LeKiwi, Sesame | as on 2026-11-04 | Ready for your review (docs/guides/batch-2-review-2026-11-05.md) |
| Open Duck Mini v2 | 5 (all false alarms: a screenshot's name, table labels, the creator's "sould") | Ready for your review |
| Koch v1.1 | 1 (small: "Below are the suggested…" became "Use the suggested…") | Ready for your review |
| DigiArm | 29 (all false alarms; the re-check's one new note, that no step inserts the second wrist motor, is right: the creator does it later, in "c) Ulnar/Radial Deviation Mechanism") | Ready for your review |
| Sawppy | 17 | Needs one more hand pass: the re-check of the 25 sections whose links came back found wording the writer made firmer, not on the first list (about 13: "Know that…", "Measure this", "Use any metal shaft", "Assign each servo", notes shown as warnings). Each goes back word for word, no writer. |
| JPL rover | 43 (most are the table labels you accepted) | Needs one more hand pass: the missing "Use these diagrams to determine how to wire things together" (3.4), and four "Tip" passages shown as notes. |

The AI check's findings change from run to run (a lesson of 2026-10-31):
each re-check of a section can list points the earlier run did not.
