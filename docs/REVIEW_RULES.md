# Review rules (the owner, 2026-11-05, night)

Rules for the reviews Robotheca's review agent makes on the owner's
behalf, so the queue clears without the owner. Every decision is recorded
as "review-agent (the owner's instruction of <date>)" through the admin
buttons' own code, a backup first; the list of what was decided goes in
docs/reviews/<date>.md.

1. **A README that names another licence than the LICENSE file**: the
   file wins; the README's claim is shown as a note on the entry.
2. **Two licence files that each say what they cover** (hardware,
   software, documents; the repository's own README or the files
   themselves saying which): both are shown, each for what it covers.
   **Two that cover the same thing differently**: left for the owner.
   A **dual or triple licence**, where the project's own files say the
   user may choose (Zenoh, MAVROS, QGroundControl): shown as "either
   licence, your choice" (an OR expression), with the files' own words
   as the note (the owner, 2026-11-05, night).
3. **A non-commercial licence** (CC BY-NC*, PolyForm Noncommercial, a
   creator's own non-commercial terms): published with the
   "Non-commercial" label, never "Open source · free files".
4. **Guides**: blocking problems fixed where the sources give the answer
   (the creator's own words, at the pinned commit), then published; what
   stays blocked is listed for the owner. In the AI review, points about
   style (how strong a sentence reads, the order of steps) never block;
   only factual errors and missing content block (the owner, 2026-11-05,
   night).
5. **Unclear sensor and board tags**: left as they are until 1.0.
6. **Links in a creator's parts list** (the owner, 2026-11-06): they stay
   exactly as the creator wrote them, affiliate codes included (many
   creators fund their work this way, and Robotheca credits creators).
   Only tracking parameters that pay no one come off (utm_*, fbclid,
   gclid, spm and the like). A parts list with such codes says: "Some
   links in this list are the creator's own affiliate links." Robotheca's
   own codes go only on links that carry none, never in place of a
   creator's.
7. **Always the owner's**: a licence that is unclear, anything that would
   change a licence rule, possible weapons, film character replicas, a
   creator's complaint or removal request, anything about money (Aero Hand
   Open's sales permission). Prosthetics and anything that carries a
   person's weight are never "Ready to build" without the owner's decision
   (OWNER_QUEUE 22.26, item 11). If in doubt, leave it.
