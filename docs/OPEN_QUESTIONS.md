# Open questions

Add questions here instead of guessing. Remove them once answered.

- [ ] License of the Robotheca platform code: AGPL-3.0 or MIT?
- [ ] License of the robot.yaml spec (suggested: text CC-BY-4.0, schema Apache-2.0).
- [ ] Hosting provider and EU region for the database.
- [x] Main domain: **robotheca.org bought at OVHcloud (2026-10-05)**, with
      DNSSEC on and the included Zimbra email; the public contact address is
      contact@robotheca.org.
      Unblocked: email magic links (Phase 6, with Brevo: DNS records in
      docs/EMAIL_DNS.md; the Brevo account is created only after the owner
      agrees) and the outreach letters' addresses.
- [ ] Domain for user files: not bought yet (recommended: robotheca-files.org;
      see docs/SECURITY.md §5). Until then a separate local origin (another
      port) stands in for it (Phase 10, uploads).
- [ ] Google sign-in leaving Google's Testing mode: Google asks for a
      homepage and a privacy page on our own domain before the OAuth app can
      be published, so robotheca.org must serve the site first (hosting is
      open, above). Until then only the test users listed in Google Cloud can
      sign in with Google.
- [ ] Final logo (the mockup logo is a placeholder).
- [ ] robot.yaml `files.mjcf` (a spec change, ask first): "Try it in the
      browser" finds a creator's MuJoCo scene only beside the URDF
      (`scene*.xml`). Some robots keep theirs elsewhere (6-dof-robotic-arm:
      `RL/src/model/mjcf/arm_mjcf.xml`; rc-wheelleg, roboto-origin), and
      some have one but no URDF. A field would let creators name it.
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
      - survey done 2026-10-05: 291 projects, docs/surveys/china-2026-10-05.md;
      - it is Phase 7, right after Phase 6 (docs/PLAN.md), starting with a
        10-project trial to measure the translation cost;
      - access: GitHub first; Gitee through the authors' GitHub copies, the
        rest only if Gitee agrees to API use; OSHWHub only with written
        permission from JLC/LCSC (drafts in docs/outreach/, sent by the
        owner of Robotheca);
      - RoboMaster and combat-sport robots are included, labelled
        "Competition robot".
      - 2026-10-06: no letters for now; the GitHub projects are imported,
        Gitee-only and OSHWHub projects left out (docs/outreach/ kept for
        later).
      Open: the translation budget, once the 10-project trial has measured
      it.

Answered on 2026-10-06 (kept here for the record):

- License files in sub-folders: the root `LICENSE` applies to the robot; a
  sub-folder's own license is shown as a note for that folder (XLeRobot).
- Projects from China: Phase 7, GitHub projects now, no letters; the robot
  page carries everything needed to build (docs/PLAN.md). Japan and South
  Korea later.

Answered on 2026-10-04 (kept here for the record):

- LLM provider for the import pre-fill: **Mistral**, behind the
  provider-agnostic interface (ARCHITECTURE.md §1).
- `part_links` for seeds: added by Robotheca to SO-101 only where the match is
  certain (the servo meshes → the servo line), marked as added by Robotheca,
  not by the creator. See `docs/CONTRIBUTIONS_BACK.md`.
