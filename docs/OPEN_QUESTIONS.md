# Open questions

Add questions here instead of guessing. Remove them once answered.

- [ ] Who runs Robotheca, for the legal notice, the privacy page and the
      DSA contact points: the operator's name and country (an individual or
      a company). Google also needs it on the privacy page before Google
      sign-in can leave Testing mode. Asked 2026-10-07 with the public beta
      checklist (docs/BETA.md).
- [ ] Platform code license file: AGPL-3.0 is decided; "only" or "or
      later" (`AGPL-3.0-only` / `AGPL-3.0-or-later`) is open. The LICENSE
      file goes in before the repository is made public (at launch).
- [ ] Google sign-in leaving Google's Testing mode: Google asks for a
      homepage and a privacy page on our own domain. robotheca.org gets its
      server first (deploy/README.md); the privacy page then needs the
      operator's identity (above).
- [ ] Final logo (the mockup logo is a placeholder).
- [x] Main domain: **robotheca.org bought at OVHcloud (2026-10-05)**, with
      DNSSEC on and the included Zimbra email; the public contact address is
      contact@robotheca.org.
      Unblocked: email magic links (Phase 6, with Brevo: DNS records in
      docs/EMAIL_DNS.md; the Brevo account is created only after the owner
      agrees) and the outreach letters' addresses.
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
      Translation budget (2026-10-07): $5 for the full run; spent $0.46.

Answered on 2026-10-07 (kept here for the record):

- Hosting: one Hetzner Cloud CX33 server in Germany (4 vCPU, 8 GB) running
  the site, the worker and PostgreSQL in Docker, with Hetzner's backups and
  a nightly encrypted database dump to Scaleway Object Storage. Set up step
  by step with the owner before Phase 10 (deploy/README.md); the
  coming-soon page and /bot go online on it first. €10.69/month excluding
  VAT (server €8.49, IPv4 €0.50, backups €1.70). Compared: OVHcloud VPS-2
  (€7.21 with a 12-month commitment), Scaleway with a managed PostgreSQL
  (about €45–50).
- Platform code: AGPL-3.0; the repository stays private until launch.
- robot.yaml spec: text CC-BY-4.0, schema Apache-2.0.
- robot.yaml changes approved: `code` and `dataset` link types, a field
  naming a robot's MuJoCo model, separate licenses for AI model weights
  and closed runtimes. Spec v0.1 is then frozen before it is published.
- Phase 10 (uploads) approved with: Scaleway Object Storage; port 3101
  stands in for the files domain, and robotheca-files.org is bought before
  uploads go live; the €1 budget alert for Web Risk (steps given when we
  get there); Docker, ClamAV and YARA; at account deletion the uploader
  chooses to delete their uploaded robots or keep them under their license
  without their name.
- Robots without a license never show "Ready to build", whatever their
  score: they show "Well documented, no license".
- The 25 survey candidates on /admin/survey: the owner reviews them.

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
