# Open questions

Add questions here instead of guessing. Remove them once answered.

- [ ] License of the Robotheca platform code: AGPL-3.0 or MIT?
- [ ] License of the robot.yaml spec (suggested: text CC-BY-4.0, schema Apache-2.0).
- [ ] Hosting provider and EU region for the database.
- [ ] Domains: buy robotheca.org (and .ai if possible; robotheca.com is taken)
      and the separate domain for user files (recommended:
      robotheca-files.org; see docs/SECURITY.md §5). Both were unregistered on
      2026-10-05. Waiting on this:
      - email magic links (Phase 6; Brevo approved in principle, needs SPF,
        DKIM and DMARC on the domain). Google sign-in comes first.
      - the real files domain (Phase 7). Until then a separate local origin
        (another port) stands in for it.
- [ ] Final logo (the mockup logo is a placeholder).
- [ ] Public projects from China (robots, drones, scale self-driving cars),
      translated into English and imported in bulk (asked 2026-10-05).
      Decided (2026-10-05):
      - unfinished projects are welcome, with their own label ("Work in
        progress");
      - projects under non-commercial licenses are listed like any other
        (link to the source, no kit, no stored preview), so people can ask
        the creator for permission;
      - projects with no license are listed too, labelled "No license: all
        rights reserved by the creator";
      - translation split: every project gets an English page written by
        Robotheca (summary, specs, parts list, build step titles: facts in
        our words); the full README translation is shown where the license
        allows adaptations (MIT, Apache, GPL, BSD, CC-BY, CC-BY-SA,
        CERN-OHL…), labelled "Machine translation" with a link to the
        original; for the others an "Ask the creator" button and a link to
        read the original, and a creator's recorded permission unlocks the
        full translation;
      - survey done 2026-10-05: 291 projects, docs/surveys/china-2026-10-05.md.
      Open: when (proposed: its own phase after Phase 6); the translation
      budget (measured on 10 projects first); access (GitHub first; Gitee
      forbids its API in robots.txt; OSHWHub needs written permission from
      JLC/LCSC); RoboMaster and combat-sport robots (launchers for plastic
      balls): include or not.
- [ ] License files in sub-folders (asked 2026-10-05, XLeRobot): should the
      root LICENSE apply to the robot, with a sub-folder license shown only
      as a note for that folder? Today two different license files make the
      license unclear (the owner chooses; a suggestion cannot be sent).

Answered on 2026-10-04 (kept here for the record):

- LLM provider for the import pre-fill: **Mistral**, behind the
  provider-agnostic interface (ARCHITECTURE.md §1).
- `part_links` for seeds: added by Robotheca to SO-101 only where the match is
  certain (the servo meshes → the servo line), marked as added by Robotheca,
  not by the creator. See `docs/CONTRIBUTIONS_BACK.md`.
