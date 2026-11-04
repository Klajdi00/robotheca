# Guides batch 2: the checker's blocking findings, read one by one

For the owner, before the review on /admin/guides (item 22.25, point 5).
Reading only: the 10 drafts of 2026-11-04 (evening) exported from the
server, every blocking finding read against the section's original text
and its steps; no AI call, nothing rewritten. Two readers each took half
(the full lists, one line per finding with the quoted words, are kept in
the session's scratchpad: guides-1105/review-A.md and review-B.md); the
lead checked 4 of the 17 real findings in the data itself (DigiArm,
Koch, the JPL rover, Sawppy): all 4 hold.

| Guide | Blocking | Real | False alarms | Verdict |
|---|---|---|---|---|
| SO-ARM-102 | 0 | 0 | 0 | Ready for your review (not blocking: "Print upper arms tilted" reads as an order where the creator advises) |
| MARPY | 0 | 0 | 0 | Ready for your review |
| JetRacer | 1 | 0 | 1 | Ready for your review |
| LeKiwi | 3 | 0 | 3 | Ready for your review (not blocking: "one of the three options" adds a count, correct but not the creator's) |
| Sesame | 3 | 0 | 3 | Ready for your review |
| Open Duck Mini v2 | 5 | 0 | 5 | Ready for your review (not blocking: a repeated line, "Do this independently on each motor", says "do" where the creator says "should": delete it) |
| Koch v1.1 | 1 | 1 (small) | 0 | Ready for your review: "Below are the suggested printed settings" became "Use the suggested printed settings"; accept it or put back "Below are" |
| DigiArm | 29 | 1 | 28 | Needs a fix: "Step 3: Wrist" adds a sentence the creator never wrote ("The ulnar/radial deviation motor (1:100) is the second motor shown installed in the last picture") |
| Sawppy | 9 | 3 | 6 | Needs a fix: the creator's links are dropped (the Onshape CAD source, the two alternative servos, the Rocker parts list; Body Assembly too) |
| JPL rover | 55 | 12 | 43 | Needs a fix: in 3.6 the figure captions are dropped (10 findings: "as shown in Figure 3.24" points nowhere), "could be significantly more" became "Expect it to take significantly more", and an added "Check that the hurricane nuts are properly inserted" |

No draft to reject. 106 findings: 17 real, 89 false alarms. The false
alarms are mostly step and heading numbers counted as facts ("**1.**",
"Phase 4", "3."), footnote markers, a screenshot's name in alt text, the
same arrow written two ways, and, for 28 of the JPL rover's, lists the
writer turned into tables (every number in them matches).

**Your decision**: the JPL rover's lists written as tables: no number
changed, but the cells shorten the creator's sentences (recommended:
accept). The 3 drafts that need a fix are not rewritten (nothing in this
batch spends the credit); they wait for your word on a re-write of the
named sections only.
