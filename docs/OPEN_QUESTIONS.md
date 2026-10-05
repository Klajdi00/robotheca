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
      Decided: unfinished projects are welcome with their own label ("Work
      in progress"); projects under non-commercial licenses are listed like
      any other (link to the source, no kit, no stored preview), so people
      can ask the creator for permission. Open:
      - which content Robotheca may publish translated (our English card for
        every project; the full README translation only where the license
        allows adaptations, or once the creator gives permission?);
      - projects with no license at all;
      - when (proposed: its own phase after Phase 6), and the translation
        budget (measured on 10 projects first);
      - sources: GitHub, Gitee, OSHWHub, through their APIs only.

Answered on 2026-10-04 (kept here for the record):

- LLM provider for the import pre-fill: **Mistral**, behind the
  provider-agnostic interface (ARCHITECTURE.md §1).
- `part_links` for seeds: added by Robotheca to SO-101 only where the match is
  certain (the servo meshes → the servo line), marked as added by Robotheca,
  not by the creator. See `docs/CONTRIBUTIONS_BACK.md`.
