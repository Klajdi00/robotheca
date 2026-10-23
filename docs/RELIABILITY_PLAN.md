# Plan: a library you can rely on, and creators and builders (2026-10-23)

A PLAN only (the owner, 2026-10-22 and 2026-10-23): nothing here is built
until the owner approves it, step by step. It changes the rule "link,
don't re-host" (CLAUDE.md) only where step A2 says so, and only with the
owner's go. Facts were read on 2026-10-23 (sources in the research notes,
summarised below); "not confirmed" marks what could not be read.

Today: every robot page links to the creator's GitHub repository pinned to
a commit; Robotheca stores facts, its own descriptions and, when the
license allows, a converted 3D preview. It never hosts the creators' files.

## The steps at a glance

| Step | What people get | Effort (lead's days) | Money | Main risk | Needs the owner |
|---|---|---|---|---|---|
| A1. Software Heritage copy | A "Backup copy" link to a permanent archive of the pinned commit | 2–3 | none | breaking their usage limits | an email to them, a new field, an account for a token |
| A2. Mirror of key files | STL/3MF, parts list, guide, URDF still downloadable if GitHub goes away | 6–9 | about €1–2 a month now (Scaleway) | copying files outside the hosting shield; license compliance | the rule change, money, a domain, terms, a lawyer |
| A3. Badges, card, Action | "Listed on Robotheca" and a live score badge for READMEs; a share card; a GitHub Action that checks robot.yaml | 3–4 | none | a badge that says more than the page | a public repository, the Marketplace agreement |
| B1. Publish your robot | A guided form that writes README, robot.yaml, parts list and LICENSE, then a GitHub repository and a Robotheca page | 8–12 | none | wrong license choices; spam | the terms, later a GitHub App |
| B2. Creator badges | Same as A3 (one piece of work) | in A3 | none | see A3 | see A3 |
| B3. "I built this" | Builders link a public post; pages show "Built by N people"; a "Built with Robotheca" badge | 5–7 | none | personal data; false or abusive claims | a new table, the privacy page and terms, a person moderates |
| B4. Direct uploads | Files hosted on Robotheca | not planned yet | storage | full hosting duties | only after the lawyer review |

Recommended order: A1, then A3 (with B2), then B3, then B1, then A2 after
the lawyer's answers, and B4 last. A1 and A3 carry the least risk and help
every robot at once.

## A1. Software Heritage: a permanent copy of each pinned commit

**What.** Software Heritage (an archive run by Inria and UNESCO) keeps
public source code forever. For each robot, Robotheca asks it to archive
the repository ("Save Code Now"), then shows "Backup copy" next to the
GitHub link, pointing to the archived commit.

**How.** A Git commit's archive identifier is `swh:1:rev:<commit>` (the
same hash). The link: `https://archive.softwareheritage.org/swh:1:rev:<commit>;origin=<repository>`.
A worker job asks for the save (`POST /api/1/origin/save/git/url/<url>/`,
no token needed; a token raises the limits), and a daily job checks which
commits exist in the archive (an endpoint takes up to 1,000 identifiers a
call). The link appears only once the commit really is archived.

**Limits.** Their documentation site refuses automated reading, so the
rate limits are not confirmed (unofficial: about 10 saves an hour without
an account). Their terms: quotas may change, getting around them breaks
the terms, and large-scale use should be discussed with them first. At 10
an hour, the 435 robots take about two days of quiet queueing.

**Effort.** 2–3 days: a field on robots (archive status, identifier,
date: a data-format change), the two worker jobs, the link on the page,
tests.

**Risks.** Breaking their terms by asking too fast (mitigation: a slow
queue, an email first); a repository too big or private (no link shown).

**The owner approves.** The email to Software Heritage before the first
batch (the lead drafts it, the owner sends it); an account for an API
token, created by the owner, if they agree; the new field.

## A2. An optional mirror of key files

**What.** For robots whose license allows redistribution, Robotheca keeps
a copy of the files someone needs to build the robot, at the pinned
commit: printable parts (STL, 3MF), the parts list, the guide (Markdown)
and the URDF/MJCF. Each page then says, per file, "Linked from GitHub" or
"Mirrored on Robotheca". Never for repositories without a license or with
a non-commercial license (the owner's rule), nor for no-derivatives or
custom terms unless a lawyer says otherwise.

**Size and cost.** Measured on the live database (2026-10-23): of 435
published robots, 245 have printable parts whose license allows
redistribution: 9.4 GB; parts lists 41 MB, guides 12 MB, URDF 6 MB. Under
10 GB today, about 30 GB at stage 1. Prices before VAT:

| Host | Storage | Traffic | Own domain with HTTPS | About, at 10–30 GB |
|---|---|---|---|---|
| Scaleway Object Storage (one zone) + Edge Services | about €8 per TB-month | 75 GB/month free, then paid | yes, with Edge Services (€0.99 a month) | €1–2 a month |
| Hetzner Object Storage | €6.49 a month includes 1 TB and 1 TB traffic | included up to 1 TB | no: needs a small proxy (Caddy on the server) | €6.49 a month |
| Hetzner Storage Box | €3.20 per TB | — | cannot serve public files | not suitable |

Recommended: Scaleway with Edge Services (Robotheca already uses Scaleway
for backups; the simplest; the cheapest at this size).

**Safety.** A separate domain (a new one, about €10 a year, safer than
files.robotheca.org: no cookies or scripts shared with the site), only
allowed file types, served as downloads (`Content-Disposition:
attachment`, `X-Content-Type-Options: nosniff`, no HTML, no SVG, no
scripts), each file next to its license and attribution, checksums
against the commit.

**Takedown.** A "Report this file" link opens the existing report flow; a
person (the owner) decides; the file is removed and the page goes back to
"Linked from GitHub"; the reporter and the creator get the statement of
reasons (as /admin/reports does today). A creator can ask for their files
to be left out for good.

**The law.** Under the EU Digital Services Act, links and text people
submit and Robotheca shows are already "hosting". The mirror is
different: Robotheca chooses and copies the files itself, so the hosting
provider's liability shield does not cover them, and Robotheca must follow
each license directly (attribution, share-alike, the source rule of
CERN-OHL-S). Duties at any size: Articles 11, 12 (points of contact), 14
(terms), 16 (notice and action), 17 (statement of reasons) and 18; a very
small service is exempt from Articles 20–28 (Article 19), except giving
user numbers to the regulator (Arcom) when asked. In France, the LCEN
points to the DSA for hosting liability since the SREN law (21 May 2024).
The EUR-Lex and Légifrance pages refused automated reading: the lawyer
confirms the articles.

**Effort.** 6–9 days: the license rule (which licenses allow it), the copy
job and its checksums, the storage and the domain, the page labels, the
takedown path, tests, and the terms text (for the owner).

**Risks.** A license read wrongly means Robotheca itself distributes a
file it may not (mitigation: only the clearest licenses at first, the
lawyer's list); files changed upstream (the mirror keeps the pinned
commit only); costs growing with the catalogue (small: tens of GB).

**The owner approves.** The rule change ("link, don't re-host"), the paid
storage and the domain, the /terms and /privacy changes, the license list
after the lawyer's answers (questions C and D below).

## A3 and B2. Badges, a share card and a GitHub Action

**What.** Two badges creators can paste in their README: "Listed on
Robotheca" and a live buildability badge ("Ready to build 92/100"), each
linking to the robot's page; a share card (the page's image with name,
score and cost) for social posts; a GitHub Action that checks a
repository's robot.yaml against the published schema on every push.

**How.** Robotheca serves its own SVG badges (`/badge/<slug>.svg`) with
`Cache-Control: no-cache`, as GitHub's documentation advises for images
that change (GitHub's image proxy would otherwise keep an old score);
shields.io caches for at least 300 seconds and publishes no terms or
limits, so it is not needed. The robot page gets "Add a badge to your
README" with the snippet to copy. The Action lives in its own public
repository (one `action.yml` at the root, a unique name); listing it on
the GitHub Marketplace needs two-factor sign-in and accepting GitHub's
developer agreement. It runs free in public repositories. It uses the
existing robot.yaml schema: no spec change.

**Effort.** 3–4 days.

**Risks.** A badge showing a score the page no longer shows (mitigation:
no-cache, the same function as the page); the Action falling behind the
schema (mitigation: it reads the schema from robotheca.org at a pinned
version).

**The owner approves.** The new public repository and the Marketplace
listing (publishing), the developer agreement (the owner accepts it).

## B1. "Publish your robot"

**What.** A guided form for a signed-in creator: name, summary, photos,
parts (with quantities, prices and links), license (explained choices),
build steps. Robotheca generates README.md, robot.yaml, the parts list
(CSV) and the LICENSE file, then the repository goes to the creator's own
GitHub account and the existing import publishes the Robotheca page. No
files are hosted on Robotheca.

**How, first version (no new GitHub permission).** Robotheca builds the
files in the browser and offers a zip plus a button that opens GitHub's
"new repository" page; the creator uploads the files there, then imports
the repository as today. Photos stay in the creator's browser and in the
zip: nothing is stored on Robotheca.

**Later version.** A separate GitHub App asking only for "Repository
creation" (a permission GitHub announced on 2026-10-13) and "Contents:
write" on the new repository. Whether that works for personal accounts is
not confirmed: it is tested first. Not the sign-in app's `public_repo`
scope, which would give write access to all of a creator's public
repositories.

**Effort.** 8–12 days for the first version (the form, the generators and
their tests, the license explanations, the zip), 3–5 more for the GitHub
App after the test.

**Risks.** A creator picking a license they do not understand (mitigation:
plain explanations, a recommended default, the choice is theirs); a
generated LICENSE or robot.yaml with a mistake (mitigation: the official
license texts, the schema check); spam robots (mitigation: the existing
review and buildability score; the import's checks still run).

**The owner approves.** The /terms text (Robotheca generates files the
creator owns and publishes), the license explanations, later the GitHub
App (the owner registers it).

## B3. "I built this"

**What.** A signed-in builder links a public post showing their build
(GitHub, Printables, YouTube, Instagram) with an optional short note. The
robot page shows "Built by N people" with the links; the builder's
profile gets a "Built with Robotheca" badge. Links only at first: no
uploads, no copied photos.

**How.** Only links on those four sites are accepted. No thumbnails:
Instagram's preview service needs an approved Meta app and returns no
thumbnails since November 2025, and Instagram refuses automated reading;
YouTube's public preview service (its key-free use is not confirmed on a
Google page) could give a title later; Printables has no preview service
and its terms were not found. A person (the owner) approves each build
before it counts, or it shows as "not yet checked": the owner chooses. A
report link on each build uses the existing flow.

**Personal data.** A builder's name and link are personal data (GDPR): the
privacy page must say who runs the site, why, the legal basis, how long
they are kept, people's rights and the right to complain to the CNIL. A
build can only be added by the person who made it (their own signed-in
account), never by someone else about another person. Builders can remove
their builds; the account deletion removes them.

**Effort.** 5–7 days: a new table (a data-format change), the form, the
moderation queue in /admin, the count and list on robot pages, the
profile badge, tests.

**Risks.** False claims or spam (mitigation: moderation, signed-in
accounts, the daily limits); personal data shown publicly (mitigation:
only what the builder enters, removable); someone posting a photo of
another person (mitigation: links to the builder's own post only, the
report flow).

**The owner approves.** The new table, the /privacy and /terms changes,
the moderation choice (before or after showing).

## B4. Direct uploads (later)

Files uploaded by creators and builders to Robotheca. Not planned until
the lawyer has answered questions B, E and F: it brings the full duties
of a host (notice and action, statements of reasons), malware scanning,
copyright rules (the EU copyright directive's Article 17 and its
open-source exclusion), illegal content, storage and its costs.

## Questions for the lawyer (docs/LAWYER_REVIEW.md)

- **A.** Does the DSA apply to a free, non-commercial project run by one
  person, and does the small-service exemption (Article 19) apply to
  someone who is not a company?
- **B.** The wording of the terms, the report-and-remove process and the
  statement of reasons (for builds and, later, uploads).
- **C.** License compliance for the mirror: which licenses allow it, and
  what Robotheca must show (attribution, share-alike, CERN-OHL-S source
  rule); non-commercial, no-derivatives and custom terms.
- **D.** The LCEN after the SREN law: current article numbers, and whether
  a small host must keep identification data.
- **E.** Before direct uploads: copyright (DSM Directive Article 17 and the
  open-source exclusion), illegal content, malware.
- **F.** The privacy page for builders' names, links and photos, and for
  embedded videos that set cookies.

## Everything that needs the owner, in one list

1. The rule change "link, don't re-host", for the mirror only (A2).
2. Money: the mirror's storage (about €1–2 a month at today's size) and a
   separate domain (about €10 a year) (A2).
3. Legal pages: /terms (mirror, generated files, builds, takedown) and
   /privacy (builders) (A2, B1, B3).
4. Publishing: the email to Software Heritage (A1), the public Action
   repository and its Marketplace listing (A3).
5. Data-format changes: the archive field (A1), the mirror's records (A2),
   the builds table (B3).
6. Accounts the owner creates: a Software Heritage account for a token
   (A1), the GitHub App (B1, later), the Marketplace agreement (A3).
7. The lawyer's answers before A2 and B3 go live; B4 only after them.
