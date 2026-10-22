# Open questions

Add questions here instead of guessing. Remove them once answered.

- [ ] Batch 7 (2026-10-22): ProtoBot was published as "other" although its
      batch file entry, its candidate and its import's card all said
      "rover"; the nine other robots kept the batch file's type (Autonomous
      Self-Balancing Vehicle too, whose AI card also said "other"). Fixed by
      docs/names/type-fix-2026-10-22-batch-07.json. Why: not found yet
      (src/lib/import/batch.ts withBatchCard, the worker's import.publish).
      Until then, compare published types with the batch file after each
      batch.

- [x] robot.yaml, two additions proposed on 2026-10-10, approved by the
      owner the same day and built (spec, schema, database, robot page):
      - `license.documentation` (SPDX expression) next to hardware and
        software: the license of the guide's text and pictures (often
        CC-BY-SA-4.0). When present it decides whether the guide's English
        translation may be reused, instead of the hardware and software
        licenses; when absent, nothing changes.
      - `status`: `idea`, `in_progress`, `built` or `tested`. It works with
        the existing `tested` field (on_hardware, date): `tested` needs a
        date there. "Work in progress" (today a database label) comes from
        `idea` and `in_progress`; "Ready to build" is never shown for them;
        Explore can filter on it.
- [ ] Before launch, a lawyer checks the translations of guides whose
      license does not allow adaptations (no license, NC, ND): a
      translation is an adaptation, which copyright reserves to the author
      (in France, China and most countries), so a creator could ask for
      removal or damages. The owner chose to translate them anyway on
      2026-10-10, with credit, a link to the original and removal on
      request. Changed on 2026-10-11: guides without any license show facts
      only (no guide text, no translation), so what is left is non-commercial
      and custom licenses (one translation today: microduck); it is in the
      review's scope (docs/LAWYER_REVIEW.md), kept for the legal review
      reconsidered before any revenue (below).
- [ ] A legal review is reconsidered before any revenue: affiliate links,
      the JLC partnership, paid plans. The owner decided on 2026-10-14 to
      open the public beta without one; the scope prepared for quotes stays
      in docs/LAWYER_REVIEW.md (terms, privacy, legal notice, reporting and
      statements of reasons, and the questions in docs/ADMIN.md and
      docs/DPA.md).
- [ ] Before any paid feature or affiliate link goes live, the publisher
      changes from Klajdi Haka as a private individual to the owner's
      micro-entreprise (the owner's rule, 2026-10-10). The legal notice, the
      privacy page and the DSA contact points change with it: a professional
      publisher shows its address and phone number (LCEN art. 1-1, I), so
      the non-professional exception no longer applies.
- [ ] Platform code license file: AGPL-3.0 is decided; "only" or "or
      later" (`AGPL-3.0-only` / `AGPL-3.0-or-later`) is open. The LICENSE
      file goes in before the repository is made public (at launch).
- [ ] Google sign-in leaving Google's Testing mode: Google asks for a
      homepage and a privacy page on our own domain, verified in Google
      Search Console. Both are in site/, online on GitHub Pages since
      2026-10-10 (deploy/README.md); the owner then publishes the app and asks for
      brand verification. The app's redirect address on robotheca.org is
      added when the app is hosted.
- [x] Final logo: "Arm R", chosen by the owner on 2026-10-11 (docs/DESIGN.md).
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
      - 2026-10-09: the owner sends the letters once robotheca.org/bot is
        online.
      - 2026-10-10: robotheca.org/bot is online.
      Translation budget (2026-10-07): $5 for the full run; spent $0.46.
      2026-10-10: the 25 sections the checks had refused were translated
      again with code and addresses kept from the model; 23 are in English
      now, 2 stay in the original (finsrov: bilingual already; openmover: the
      model keeps adding a link). $0.008 more in the ledger, plus about
      $0.02 of diagnostic runs outside it.

Answered on 2026-10-11 (kept here for the record):

- The software catalogue plan is approved with every recommendation
  (docs/SOFTWARE_PLAN.md): it is Phase 10, before uploads; the later
  phases move up one (uploads 11, dashboard 12, launch 13, Ask this robot
  14, Community and ecosystem 15). Records below dated before 2026-10-11
  keep the numbers of their day.
- Japan and South Korea (ProtoPedia, ROBOTIS…) come later, as planned.

- Photos follow the 3D preview rule: Robotheca shows (and re-encodes) a
  robot's photo only when its license allows commercial use and the
  creator did not opt out; otherwise a neutral placeholder and a link to
  the repository. Guide and file pictures of those robots load straight
  from GitHub, never through Robotheca. Applied to every published robot.
- Five survey entries that are not robots (ControlBoard, MiniFlyer,
  Fourier GRX N1, ECUST-412, BluePower) are unpublished and kept for a
  future "Parts and modules" section (docs/surveys/parts-and-modules.md).
- Catalogue redesign decisions (docs/CATALOGUE_REDESIGN.md): numbered
  pages; a home row per robot type with at least 4 robots; "Beginner
  picks" kept; /explore/<type> and /collections/<name>; an origin field
  (the region where the project was published: platform or
  organisation, admin-editable, never guessed for individuals, empty if
  unknown); grid or list in the address only; default sort "Ready to
  build" first, then by score.

Answered on 2026-10-09 and 2026-10-10 (kept here for the record):

- Translations (the owner, 2026-10-10): every guide is translated into
  English and shown, including projects without a license or with a
  non-commercial or no-derivatives license, so that readers understand them
  and can ask the creator for permission. Replaces the 2026-10-05 rule
  ("full translation only where the license allows adaptations"). Shown
  with "Machine-translated by Robotheca from the original", the creator's
  credit, the license, "ask the creator before reusing it" where it does
  not allow reuse, and removal on request (`npm run guide:opt-out`).
- AI provider (the owner, 2026-10-10): Claude, with the owner's Anthropic
  API key, for translations and every other AI task; Haiku 5.5 by default,
  another model possible for translations only (ARCHITECTURE.md §1).
  Mistral stays supported. The privacy pages name Anthropic.

- Costs as low as possible: the Hetzner server is postponed until the app
  or uploads need it. Meanwhile robotheca.org is the static pages in site/
  (coming soon, /bot, privacy, legal notice) on GitHub Pages, free, from
  the public repository Klajdi00/robotheca-site (deploy/README.md).
  Codeberg Pages was ruled out: its terms forbid projects mostly written by
  AI tools. The Hetzner account, SSH key and firewall stay ready. The CX33
  was out of stock on 2026-10-09; the fallback is the CAX21 (Arm64, €10.49
  a month excluding VAT), on which the STEP conversion, the glTF tools,
  sharp, Prisma, ClamAV (`clamav/clamav-debian` image) and YARA-X were
  tested.
- Publisher: Klajdi Haka, a private individual in France, publishing on a
  non-professional basis; contact contact@robotheca.org. The postal
  address and phone number stay off the site and are given to the host
  (LCEN art. 1-1, II). The privacy page names Klajdi Haka as the
  controller and the CNIL as the authority.

Answered on 2026-10-07 (kept here for the record):

- Hosting: one Hetzner Cloud CX33 server in Germany (4 vCPU, 8 GB) running
  the site, the worker and PostgreSQL in Docker, with Hetzner's backups and
  a nightly encrypted database dump to Scaleway Object Storage. Set up step
  by step with the owner before Phase 10 (deploy/README.md); the
  coming-soon page and /bot go online on it first. €10.69/month excluding
  VAT (server €8.49, IPv4 €0.50, backups €1.70). Compared: OVHcloud VPS-2
  (€7.21 with a 12-month commitment), Scaleway with a managed PostgreSQL
  (about €45–50). Postponed on 2026-10-09 (above).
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
