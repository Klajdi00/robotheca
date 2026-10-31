# Robotheca — security design

Status: **approved 2026-10-05**, with the decisions in section 5. Sections
1–3 describe what is being built; nothing in them exists yet unless marked
*in place*. Section 4 is the build order.

## 0. What we protect, from what

Untrusted inputs: everything from repositories (files, README, robot.yaml),
everything users upload or type, every link, and LLM output.

| Who | Risk |
|---|---|
| Visitors | Malware or phishing reached through Robotheca (files, links), script injection in pages |
| Robotheca's servers | Code execution or crashes through file parsers, resource exhaustion (huge or crafted files), server-side requests to places we did not choose |
| Creators | Someone else publishing or changing their robot |
| Robotheca | Illegal content left online, obligations under the EU Digital Services Act |

*In place* today: repository code is never executed; robot.yaml has size,
depth, alias and duplicate-key limits; file paths are checked to stay inside
the repository; GitHub is only reached through URLs we build (api.github.com,
raw.githubusercontent.com) with size limits and timeouts; READMEs are never
rendered as HTML and are untrusted data for the LLM (HTML comments removed,
numbers checked against the text); repository images must be JPEG, PNG, WebP
or GIF; the 3D preview route serves only the glTF we generate, with `nosniff`;
external links open with `rel="noopener noreferrer"`; GitHub tokens are stored
encrypted; admins are listed by numeric GitHub ID; test mode is visible on
every page and `IMPORT_ANY_OWNER` is refused in production.

## 1. Phase 5 additions (GitHub imports)

### 1.1 Warning for executable files
Detected from the repository's file tree at the pinned commit (paths and git
modes, nothing downloaded), at seed and import time:

| Kind | Counted |
|---|---|
| Programs and installers | `.exe .msi .msix .appx .dll .scr .com .dmg .pkg .deb .rpm .apk .appimage .jar` |
| Scripts | `.bat .cmd .ps1 .psm1 .vbs .vbe .wsf .hta .sh .bash .command` |
| Firmware images | `.bin .hex .uf2 .elf .img .dfu` |
| Files without an extension | only when git marks them executable (mode 100755) |

Not counted: source code (`.py .js .c .cpp .ino …`), which people read and
compile rather than run as is, and data files that git happens to mark
executable. Checked on the seeds (2026-10-05): PAROL6 has 478 `.js` files,
all generated documentation pages of a bundled library; SO-101 and reBot have
44 STL meshes with the executable bit. Counting them would put the warning on
robots that ship no executable.

Stored per robot (count per kind and up to 20 paths). The robot page shows,
next to the licenses:

> This repository contains executable files that Robotheca doesn't check.
> Only run them if you trust the creator.

with the list of files (links to GitHub). Today this applies to **Koriobots**
(`software/koriobot_server/koriobot_server_installer.exe`) and **Open Duck
Mini v2** (one shell script, `experiments/RL/new/get_last_from_coach.sh`).

Every robot page also has a Software section with this note, whatever the
repository contains:

> Robotheca doesn't review code. Read it before running it.

### 1.2 XML without DTDs or external entities
*Today*: the URDF parser (fast-xml-parser) never fetches anything, refuses
external entities and does not expand internal ones, but it still accepts a
`<!DOCTYPE …>` (checked 2026-10-05: an external DTD reference and a
"billion laughs" declaration both parse). The browser-side loader already
refuses DOCTYPE and ENTITY.

*Change*: any `<!DOCTYPE` or `<!ENTITY` makes the document invalid, before
parsing, everywhere we read XML (URDF now; the 3MF model and KiCad files with
uploads). Tests: external entity (`SYSTEM "file:///etc/passwd"`), external
DTD, billion laughs, entity in an attribute: all refused, with no network
access.

### 1.3 Conversion and parsing in an isolated worker
*Before*: publishing an import downloaded the meshes, parsed STL, built the
glTF preview and read the parts list inside the web server process.

*In place (2026-10-05)*:
- A job queue in Postgres (`ProcessingJob`: kind, input, status, attempts,
  error, timestamps; claimed with `FOR UPDATE SKIP LOCKED`, so several
  workers can share it).
- A separate worker process (`npm run worker`; `npm run dev` starts it with
  the website; its own service in production). The web server only checks
  who is asking, queues the job and shows progress ("Reading the
  repository…", "Publishing…", refreshed every 2 s); it never parses
  repository files.
- The worker runs each task that touches repository files in a new child
  process (`src/worker/child.ts`): no shell, an empty environment (no
  database URL, no secrets, checked by a test), input passed in, result
  passed back. The child has no network or database of its own: it asks the
  worker for each file, and the worker checks every request (GitHub reads
  only, arguments validated, its own size cap of 80 MB per file, 2 MB unless
  asked; downloads time out after 20–30 s).
  - Per task (reading a repository; checking a robot and converting its 3D
    model): 180 s, 512 MB of heap, 768 MB of resident memory. Measured on
    the seven seed robots: the largest conversion (Open Duck Mini v2) peaks
    at 242 MB and the slowest (LeKiwi) takes 21 s. No separate per-file
    parsing limit: the downloads themselves time out after 20–30 s.
  - Heap: `--max-old-space-size`. Resident memory (buffers outside the
    heap): a watchdog reads `/proc` every 250 ms and kills the child above
    the limit; on Linux only (production), the heap limit applies everywhere.
  - Failure: the import shows a readable reason ("Reading this repository
    took too long", "Checking the files and converting the 3D model needed
    too much memory"), and the creator can try again.
- Covers: URDF reading, STL parsing, glTF conversion, parts-list parsing
  (CSV, Markdown), license files, robot.yaml, the README. The seed uses the
  same child task. The LLM call, the rights check and saving stay in the
  worker (no repository parsing there).
- A job lost by a stopped worker (still running after 15 minutes) is queued
  again once; after that the import says it failed. Stopping the worker
  (Ctrl+C) puts its running jobs back in the queue.
- Tests: a task over its time limit, over its heap limit and (Linux) over
  its resident memory are stopped and reported; a crash, an unknown task and
  refused requests too; the child sees no secret; the worker's request
  checks; the queue gives a job to one worker only; lost jobs; a timeout
  while publishing sends the robot back to the review with the reason. The
  import's database and browser tests run through the real worker.

### 1.4 SVG never served as is
*In place*: repository images must be JPEG, PNG, WebP or GIF; 3D models are
only shown as our own glTF.

*Change*:
- An explicit rule and test: `.svg` is never a photo, a part or a preview.
- `next.config.ts` sets `dangerouslyAllowSVG: false`,
  `contentDispositionType: "attachment"` and a strict CSP for the image
  optimizer, with a test that reads the config. Next's optimizer detects the
  real type of a fetched image, so an SVG renamed `.png` is refused too.

*Animated GIF photos as videos* (capacity fix 4, 2026-10-28): the worker's
`photo.video` job runs ffmpeg (Debian's package, in the image) on a GIF
from a repository, untrusted input, so:
- only photos Robotheca may show (published, commercial use allowed), only
  from raw.githubusercontent.com or GitHub's LFS address, at most 25 MB,
  read with a 60 s time limit;
- Robotheca's own GIF reader checks the file's blocks first
  (`src/lib/media/gif.ts`): anything that does not read as a GIF is never
  given to ffmpeg;
- ffmpeg is forced to its GIF reader (`-f gif`), reads a local file only
  (`-protocol_whitelist file`, so no playlist or network trick), uses two
  threads and is killed after 2 minutes;
- the output is stored in the database (PhotoVideo) and served by
  `/media/<hash>.mp4|jpg`: names checked against `[0-9a-f]{16}`, the right
  type, `nosniff`, never a file path. Tests: `tests/unit/media`,
  `tests/db/photo-video.test.ts`, `tests/e2e/photo-video.spec.ts`.

### 1.4b Translations and facts written with the LLM (Phase 7)
Guides are untrusted text twice: as written by third parties and as the
model's answer. The prompts mark them as data between markers (HTML comments
removed first). Code, HTML tags, link targets and web addresses never reach
the model: placeholders stand in for them and are put back after (since
2026-10-10). A translated piece is refused (the original is kept) when a
placeholder is lost, repeated or made up, or when it links or points
anywhere the original does not; facts with links or with
numbers the documents do not state are dropped. Everything is rendered as
Markdown without HTML (`skipHtml`), images only from GitHub, facts as plain
text.

Step-by-step guides (2026-10-31, docs/GUIDES_PLAN.md) follow the same
rules: the original section and the steps go to the model between
markers; the steps are JSON in a fixed shape; the code check refuses any
number, command, table cell, link, picture or video the original does
not have, and a person publishes each guide. The page renders the steps
as plain text: only http(s) addresses and Markdown links to them become
links (opened in a new tab, `noopener noreferrer`), code is shown as
text, and nothing hosted elsewhere is embedded (videos are links).

### 1.5 Link checking (approved; built in Phase 11)
Links Robotheca shows: robot.yaml `external_links`, build step `url`s,
parts-list supplier links, `ai_models` URLs.

- **Service.** Google's Safe Browsing API is for non-commercial use only;
  commercial users must use Google Cloud **Web Risk**
  ([Safe Browsing](https://developers.google.com/safe-browsing)). Web Risk
  Lookup API: free up to 100,000 calls a month, then $0.50 per 1,000
  ([Web Risk pricing](https://cloud.google.com/web-risk/pricing)). It needs a
  Google Cloud project with billing enabled, even within the free tier.
- **When.** Before publishing (a flagged link is not published, and the
  creator sees which one), then every week for every published link.
  Results are cached per URL.
- **Shown.** A link flagged later is hidden with a note ("This link was
  removed: it was reported as unsafe"), and admins are told.
- **Volume.** About 30 links per robot, so 100,000 checks a month covers
  roughly 3,000 robots checked weekly.
- **Until then.** Links stay as they are, with the site name shown next to
  external build steps.

## 2. New phase after Phase 5: more ways to sign in

- **Methods.** Better Auth with Google and email magic links, with no
  passwords (email and password stays disabled). Browsing never needs an
  account.
- **Linking accounts.** One person, several sign-in methods: accounts are
  linked when the email address is verified by both providers (Better Auth
  account linking, trusted providers GitHub and Google).
- **Publishing your own repository** still needs GitHub. Ownership is proven
  by the GitHub ID, so someone signed in with Google or email links GitHub
  first. Suggesting a robot works with any account.
- **Magic links.** Valid 10 minutes, single use, rate-limited per address and
  per IP. The answer is the same whether or not the address has an account
  ("If this address can sign in, we sent a link"). Since 2026-10-30
  (docs/SIGNUP_SPAM.md): asked for through the sign-in form only (Better
  Auth's /sign-in/magic-link answers 404), which stops a filled trap
  field, a form sent within 2 seconds of the page or without the page's
  signed time (the usual answer, nothing sent), and known throwaway
  domains (said plainly); what happens to each request is counted per day,
  numbers only, on /admin/stats.
- **Email service (needs your approval).** Proposed: **Brevo**, a French
  company hosting data in the EU, with 300 free emails a day and SMTP/API
  access ([Brevo free SMTP](https://www.brevo.com/free-smtp-server/)).
  Alternatives: Scaleway Transactional Email (France), Mailjet. Sending needs
  our own domain with SPF, DKIM and DMARC, so the domain decision
  (OPEN_QUESTIONS) comes first.
- **Tests.** In test mode a fake mailer keeps the links, and a browser test
  signs in by magic link. Google sign-in uses test sessions, as GitHub does
  now.
- **You set up:** a Google Cloud OAuth client and a Brevo account (exact
  settings given at that phase), and the privacy page is updated.

*In place (Phase 6, 2026-10-05):*
- Google sign-in, shown only when `GOOGLE_CLIENT_ID` is set. The Google photo
  is not stored.
- Automatic linking (signing in with the other provider) needs both
  addresses verified: no trusted providers, `requireLocalEmailVerified` on
  (Better Auth 1.7.7, checked in its source). A signed-in person may link a
  second account with a different address from the account page
  (`allowDifferentEmails`, explicit links only): they prove they control
  both. Linking renames nobody.
- The GitHub ID and login (ownership, admin rights) are set from the GitHub
  sign-in by account hooks, at sign-up, linking and every GitHub sign-in:
  Better Auth 1.7.7 never copies `input: false` fields from a profile, and
  they must stay `input: false` so nobody can set them through the API.
  Found 2026-10-05 (real accounts had no GitHub ID since Phase 5); a
  database test now runs a real GitHub sign-in with GitHub's answers faked.
- "Download my data" (`/account/data`): profile, sign-ins, sessions, imports,
  robots managed or suggested, reviews; never the OAuth tokens.
- "Delete my account": the user, sessions, linked accounts and imports;
  robots stay, credited to their source creator. Without passwords, Better
  Auth requires a session created within the last day ("Sign in again"
  otherwise).
- Sessions keep their IP address and browser name (Better Auth's rate
  limiting and session security; turning it off weakens abuse protection).
  The privacy page says so, and the worker deletes expired sessions every
  hour.
- Email sign-in links (Better Auth magic links): valid 10 minutes, single
  use (consumed on first use), stored hashed, at most 3 unexpired links per
  address (more are silently not sent), 5 requests a minute per IP in
  production, and the same "If this address can sign in, we sent it a link"
  page whatever happened. Since 2026-10-28 (the owner: nobody may use the
  form to flood someone else's inbox), src/lib/mail/sign-in-limits.ts, where
  the email is sent (so a request straight to Better Auth's endpoint meets
  them too): 5 links an hour per connection (the page says so), 3 an hour
  and 6 a day per inbox whoever asks (nothing is sent, the page says the
  same), and 60 an hour and 250 a day for the whole site (room left under
  the plan's 300 emails a day). In memory: a restart forgets them. With
  two web processes (capacity fix 5, 2026-10-28), Caddy sends /login and
  /api/auth to the first one only, so they are counted in one place, and
  each visitor's address to the same process, so limits per connection
  (search, reports) hold too (deploy/Caddyfile). Sent by Brevo (DNS in docs/EMAIL_DNS.md, sender
  no-reply@robotheca.org, no tracking); in test mode written to files, in
  development printed in the server log; hidden in production without Brevo.
- Unit, database and browser tests cover the settings, the export, deletion,
  the fresh-session rule and the email links (one use, the per-address
  limit).

## 3. New phase after that: uploading a robot without GitHub

The flow: upload → private quarantine storage → checks and conversion in a
sandbox → admin review → published, with the files served from a separate
domain. Seven layers, in that order:

### Layer 1 — Allowed types, recognised by content
The extension must match the content; the content decides.

| Format | Recognised by | Extensions |
|---|---|---|
| STL | binary header + exact length, or `solid … endsolid` text | `.stl` |
| 3MF | ZIP with `[Content_Types].xml` and `3D/*.model`; only XML, images and thumbnails inside | `.3mf` |
| STEP | `ISO-10303-21;` header | `.step .stp` |
| URDF | XML, root `<robot>`, no DTD | `.urdf` |
| CSV / TSV | valid UTF-8 text, no NUL bytes | `.csv .tsv` |
| PNG / JPEG | magic bytes, then fully decoded | `.png .jpg .jpeg` |
| PDF | `%PDF-` header; refused if it contains JavaScript, launch actions or embedded files | `.pdf` |
| KiCad | `(kicad_pcb` / `(kicad_sch` s-expression; `.kicad_pro` as JSON | `.kicad_pcb .kicad_sch .kicad_pro` |
| Text | valid UTF-8, no control characters | `.txt .md` |

Refused: everything else, including:
- executables of any kind (Windows `MZ`, Linux ELF, macOS Mach-O, scripts
  starting with `#!`);
- Office files (OLE and OOXML, with or without macros);
- archives other than 3MF.

SVG is accepted only by converting it to PNG in the sandbox (`resvg`, which
runs no scripts and fetches nothing); the SVG itself is never kept.
**Firmware** cannot be uploaded: it comes only through a GitHub link with its
source code, and always with the warning of 1.1.

### Layer 2 — Size and time limits
Proposed numbers:
- **Size:** 100 MB per file, 500 MB and 200 files per robot.
- **3MF (ZIP):** at most 1,000 entries, 1 GB uncompressed in total and 100:1
  compression per entry; no nested archives; refused entry names (`..`,
  absolute paths).
- **Images:** 40 megapixels at most once decoded (pixel bombs).
- **Time:** 60 s of processing per file, 10 minutes per robot.

### Layer 3 — Antivirus
Every file is scanned by:
- **ClamAV** (`clamd`, signatures updated several times a day by
  `freshclam`);
- **YARA rules** (YARA-X): our own rules (scripts in PDFs, macros, executables
  hidden inside other formats, files that are valid as two formats at once)
  plus a maintained public set.

Any hit rejects the upload and keeps it for admin review. Both are open
source and run in our own containers: no paid service.

### Layer 4 — Isolation
Each processing job runs in a short-lived container:
- `--network none`, read-only root, `/tmp` in memory, a non-root user;
- 1 GB memory, 1 CPU, at most 128 processes;
- `no-new-privileges`, all Linux capabilities dropped, the default seccomp
  profile;
- inputs mounted read-only, outputs written to their own volume;
- killed when its time is up.

An orchestrator, which parses nothing itself, moves files between storage and
the sandbox. gVisor can add a second kernel boundary where the host supports
it. This needs a host that runs containers (a VPS or managed containers), not
serverless functions; that feeds the hosting decision in OPEN_QUESTIONS.

### Layer 5 — Rebuild, don't trust
- **Images:** decoded and written again (libvips via `sharp`) as PNG, JPEG
  or WebP. All metadata is removed: EXIF including GPS position, XMP,
  comments.
- **3D:** shown only as our own glTF conversion (STL, 3MF, URDF; STEP through
  OpenCascade compiled to WebAssembly, `occt-import-js`).
- **Original files** (STL, STEP, KiCad…) are what builders need to print and
  make the robot. They are downloadable only as attachments from the separate
  domain (layer 6), after every check has passed. *Proposal; see section 5.*
- **Text** (names, summaries, steps) stays plain text. Markdown, if added, is
  rendered with a strict allowlist and no raw HTML. Parts lists are stored as
  data, and the CSV download is regenerated (as `bom.csv` is today).
- **PDFs** are offered only as attachments, never shown in the page.

### Layer 6 — A separate domain for user files
User files are served from their own registrable domain (for example
`robotheca-files.eu`), not a subdomain, so no cookie or same-site rule of the
main site applies to them. Every response carries:
- `X-Content-Type-Options: nosniff`
- `Content-Disposition: attachment; filename*=…`
- `Content-Security-Policy: default-src 'none'; sandbox`
- `Cross-Origin-Resource-Policy: cross-origin` (images for robot pages only)
- no cookies

Files still in quarantine are reachable only through signed URLs that expire
quickly, for admins.

### Layer 7 — Quarantine, reports and takedown
- **States:** uploaded → quarantined → checked (rejected if any layer fails)
  → waiting for review → published. Nothing is public before an admin
  approves it.
- **"Report" button** on every robot page, for anyone. It is the DSA notice
  form (Art. 16): reason, explanation, exact location (filled in), name and
  email (optional where the law allows), and a good-faith statement. Each
  notice gets an acknowledgement and a decision.
- **Periodic re-scans:** every week, and again after signature updates for
  files from the last 30 days.
- **Admin review queue** for uploads, reports and scan hits.
- **Takedown:** content is disabled quickly when clearly illegal. The person
  who uploaded it gets a statement of reasons (Art. 17) and can complain. A
  contact point for authorities and users (Art. 11, 12) is in the footer.
  Online-platform duties (Art. 20 onward) do not apply to micro and small
  enterprises (Art. 19); we still offer a simple appeal. Legal review before
  launch.

### Storage (needs your approval: paid service)
Two buckets: quarantine (private) and published (served through the files
domain). Previews move there too (the 1 GB rule in ARCHITECTURE §4).

| Provider | Where | Price |
|---|---|---|
| **Scaleway Object Storage** (proposed) | Paris, Amsterdam, Warsaw | Standard One Zone €0.00803/GB/month, Multi-AZ €0.01606; 75 GB of egress free each month, then €0.01/GB ([pricing](https://www.scaleway.com/en/pricing/storage/)) |
| Hetzner Object Storage | Falkenstein and Nuremberg (Germany), Helsinki | A base price including 1 TB of storage and 1 TB of egress, reported as €6.49/month since April 2026 ([heise](https://www.heise.de/en/news/Alternative-to-Amazon-S3-Hetzner-offers-object-storage-10189226.html)); confirm on order |

Scaleway is cheapest while Robotheca is small (a few GB costs cents).
Hetzner's flat price becomes cheaper above roughly 400 GB stored (compared
with Scaleway Multi-AZ) or 800 GB (One Zone), or with heavy downloads.

## 4. Build plan

Each step ships with its tests and keeps CI green. Steps marked ✋ wait for
something outside the code (a purchase or an account).

**Phase 5, finishing GitHub imports**
1. XML: refuse DOCTYPE/ENTITY everywhere we parse XML, with the tests of 1.2.
2. SVG: explicit rule, `next.config.ts` image settings, tests (1.4).
3. Executable files: detection, storage, warning on the robot page, seeds
   re-run (Koriobots and Open Duck Mini show it), the Software section note
   on every robot, unit and browser tests (1.1).
4. ✅ Worker: job queue, worker process, child processes with limits;
   publishing and the seed go through it; limit tests (1.3).
5. The manual run on 5 real repositories (list already proposed), then the
   Phase 5 acceptance check.

**Phase 6, more ways to sign in** (old phases 6–8 became 8–10, then 9–11
when the projects from China became Phase 7)

6. Google sign-in, account linking by verified email, the privacy page,
   browser tests.
7. Magic links with Brevo (robotheca.org bought 2026-10-05): built, with a
   file mailer in test mode, rate limits and browser tests. ✋ Real sending
   waits for the Brevo account and the DNS records of docs/EMAIL_DNS.md.

**Phase 11, uploads without GitHub**

8. ✋ Storage provider (Scaleway or Hetzner, decided then). Until the domains
   are bought, user files are served from a **separate local origin** (the
   main site on port 3100, files on another port, e.g. 3101), so the
   isolation of layer 6 is built and tested now. Quarantine and published
   buckets; signed URLs.
9. ✋ Link checking with Web Risk (1.5). Before enabling it: set a **€1
   budget alert** on the Google Cloud billing account.
10. Layer 1 (type detection by content) and layer 2 (limits, ZIP and pixel
    bombs), fully unit-tested with crafted files.
11. Layer 4: the sandbox container and its orchestrator; the worker from
    step 4 moves into it.
12. Layer 3: ClamAV and YARA in the pipeline, tested with the EICAR test file
    and our own rule fixtures.
13. Layer 5: image re-encoding with metadata removed, glTF conversion
    (including STEP), PDF checks, SVG to PNG.
14. Layer 6: the files domain's headers, tested on every response.
15. Layer 7: states, the upload form, the admin queue, the Report button and
    DSA notices, weekly re-scans, takedown and appeal.
16. Phase 11 acceptance: upload test robots, a set of malicious files (EICAR,
    a ZIP bomb, a macro document, an SVG with script, an executable renamed
    `.stl`) all refused, Lighthouse unchanged.

## 5. Decisions (2026-10-05)

1. This document is approved; PLAN.md has the two new phases (6 and 7) and
   the old phases 6–8 became 8–10.
2. The executable warning covers programs, scripts and firmware, not source
   code. Every robot's Software section also says: "Robotheca doesn't review
   code. Read it before running it."
3. Web Risk is approved, for Phase 11 (uploads). Before enabling it, a €1 budget alert
   is set on the Google Cloud billing account.
4. Brevo is approved in principle. Magic links wait until the domain is
   bought (OPEN_QUESTIONS); Phase 6 builds Google sign-in first.
5. Storage provider: decided when Phase 11 (uploads) starts (paid service: ask first).
6. Uploaded originals can be downloaded after every check: allowed types
   only, from the files domain, as attachments, and only if the uploader
   confirms they have the right to share them under the license they choose.
7. A separate domain for user files, bought with robotheca.org. Until then,
   a separate local origin (another port) stands in for it, so the isolation
   is built and tested from the start.

Recommended name for the files domain: **robotheca-files.org**. It says what
it is in every download prompt ("from robotheca-files.org"), it cannot be
mistaken for a second copy of the site (as robotheca.net could), and it is
shorter than the robothecausercontent.org pattern GitHub uses. All three and
robotheca.org were unregistered on 2026-10-05 (RDAP lookup).
