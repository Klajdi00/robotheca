# Publishing a robot without GitHub (plan, 2026-10-31)

Item C of the owner's message of 2026-10-31. **Plan only: nothing is
built before the owner's OK.** The external facts (prices, laws, each with
its link and the date read) are in docs/uploads/facts-2026-10-31.md; what
could not be checked is listed at its end.

Today a robot comes only from GitHub, and Robotheca never keeps creators'
files: downloads go to GitHub at a pinned commit. Letting people upload
changes that: Robotheca becomes the host of their files, with a host's
duties.

## Decisions this needs from the owner

1. **Hosting creators' files at all** (a change of a founding rule:
   "We never re-host creators' source files").
2. **robot.yaml**: `source.repository` is required today. An uploaded
   robot has none, so the standard needs a change (spec/, your approval).
3. **New tables** (a data format change): uploads, versions, review.
4. **Where the files live** (below), and any money it costs.
5. **The legal texts** (/terms, /privacy) and the lawyer's answers before
   it goes live.

## The form (signed-in users, one robot at a time)

Phone first, saved as a draft at every step:

1. **About the robot**: name, summary (200 characters), type, difficulty,
   status (idea, in progress, built, tested), photo (the photo rule: the
   assembled robot or a clean render of it).
2. **Licences**: hardware and software, chosen from a short list of open
   licences with "other" (a person checks it); documentation licence.
3. **Files**: 3D parts (STL, 3MF, STEP), CAD exports, PDFs (assembly
   guide, drawings), images. A URDF and its meshes are accepted as a
   folder of the same types plus the .urdf file (XML, read as data, never
   shown as a page).
4. **Parts list**: line by line or a CSV: name, quantity, price,
   currency, shop link. The total is computed; a stated cost is the
   creator's own number.
5. **Build guide**: steps written in the form (text and pictures), or
   the PDF from step 3.
6. **Confirm** (all required): "I designed this robot, or I have its
   creator's permission (link or proof)"; "I may share these files under
   the licences I chose"; "This is not a weapon and does not carry or
   fire one"; "No file contains other people's personal data". Then
   "Send for review".

## Where the files live: three options

| | (a) Robotheca keeps the files | (b) Links to files elsewhere | (c) A public archive (Zenodo) |
|---|---|---|---|
| What it is | Uploads stored by Robotheca: on the server's disk first, object storage later | The creator pastes links (Printables, Drive, Onshape, a shop) | The creator puts the files on Zenodo (CERN's free open archive); Robotheca reads them like GitHub |
| 3D view, parts read, checks | Yes, as for GitHub robots | Only if Robotheca may fetch them: Printables and Thingiverse need their permission; Drive links break or change | Yes, if Zenodo's terms allow reading by program (not checked yet) |
| "You can rebuild it" | Yes, versions frozen | Weak: links rot, files change silently | Yes: each version is frozen and gets a DOI |
| Legal | Robotheca is a host and an online platform for these files (DSA, LCEN): reports, removal, logs | Robotheca hosts only text and links: today's duties | Zenodo hosts the files; Robotheca hosts the page, as today |
| Effort | 15–20 days (below) | 6–8 days | 8–10 days (an importer like GitHub's) |
| Monthly cost | Below | €0 | €0 |

**Recommendation: (a), starting on the server's disk**, with (c) offered
in the form as "already on Zenodo? Paste its link". (a) is the only one
that keeps the promise for people who will never use GitHub or Zenodo;
(b) cannot keep it. If you prefer to stay a link site and avoid a host's
duties, (c) is the fallback.

### Monthly cost of (a)

Assumption (not a forecast): 50 MB of files per robot on average, and each
robot's whole set downloaded 20 times a month. Prices before VAT, read
2026-10-31.

| | 100 robots (5 GB, 100 GB downloaded) | 1,000 robots (50 GB, 1 TB downloaded) |
|---|---|---|
| Server disk (today's server; its 20 TB of traffic a month is included) | €0 | €2.20 for a 50 GB Hetzner Volume |
| Their backup (encrypted, at Scaleway like today's; about €8 per TB-month, docs/RELIABILITY_PLAN.md) | under €0.10 | about €0.40 |
| Hetzner Object Storage instead of disk (€6.49 a month, includes 1 TB stored and 1 TB of traffic) | €6.49 | €6.49 |
| Cloudflare R2 instead ($0.015 per GB, first 10 GB free, downloads free) | $0 | $0.60 |
| Virus scanning (below) | €0 if it fits on the server | €0 if it fits on the server |

So: **about €0 a month at 100 robots, about €2.60 at 1,000** on the
server disk. A Hetzner Volume is not covered by Hetzner's own backups, so the
files go into our nightly encrypted backup too. Any paid item waits for
your OK.

## Safety

- **Allowed types only**: STL, 3MF, STEP, URDF (as data), PDF, JPEG, PNG,
  WebP. Checked by their content, never by the name. No executables, no
  HTML, no SVG (they can carry scripts), no ZIP (it can hide anything; a
  3MF is read as a 3MF only).
- **Sizes**: 50 MB per file, 300 MB per robot, 30 files per version
  (GitHub's own limit is 100 MB per file).
- **Per account**: two submissions a day (a new robot or a new version),
  only after the sign-up protections (an email confirmed, the throwaway
  address check); one robot waiting for review at a time for a new
  account.
- **Virus scan**: ClamAV, the free scanner (it reads PDFs and ZIP-based
  files such as 3MF; STL and STEP are plain geometry, read by our own
  converter as data). Its documentation asks for 3 to 4 GB of memory, and
  the server has 8 GB shared by the site, the worker and the database:
  first measure the free memory over a week (the server check already
  watches it; a week of readings is added). If it does not fit: scan in batches with the light command
  (no resident scanner), since every upload waits for a person anyway, or
  a small second server (your decision, price checked then).
- **Files never run in the browser**: served from a separate address
  that never receives the sign-in cookie (files.robotheca.org if the
  cookie stays on robotheca.org itself, to be checked; else a separate
  domain, a few euros a year: your OK) with "download, don't
  open" headers (Content-Disposition: attachment, nosniff, CSP sandbox),
  under names Robotheca gives them. Photos are decoded and re-encoded (GPS
  and hidden data removed), as planned for "I built this". The 3D preview
  is made by the worker in its sandbox, as today.
- **Nothing is public before a person approves it.**

## Review by a person

- /admin/uploads: each submission with its files opened in the 3D viewer,
  the licence, the confirmations, the photo, and what the automatic checks
  found (types, sizes, scan). Approve, ask for a change (with a message),
  or refuse with a reason (the existing statement-of-reasons template).
- Refuse on sight: weapons and their parts (barrels, frames, receivers,
  slides, bolts, suppressors, ammunition), explosive devices, robots built
  to carry or fire a weapon; someone else's design without permission.

## The creator's own robot

- **Edit** the text (summary, guide, parts list): shown after a person's
  check.
- **New version**: a new set of files; the old version stays readable
  ("Version 2 of 3"), so a builder halfway through keeps theirs.
- **Delete** a version or the whole robot: off the site at once; the files
  leave the backups as they rotate out. The French logs below are kept for
  their legal year (they hold no files).

## The law (from the research; the lawyer confirms)

- **EU Digital Services Act**: with uploads shown to the public, Robotheca
  is a hosting service and an online platform. Always: contact points
  (Art. 11–12, exists), terms that describe the rules and the moderation
  (Art. 14), a notice form (Art. 16: the "Report" button exists; it gains
  "which file"), a statement of reasons to the uploader (Art. 17, exists),
  and telling the police of threats to life or safety (Art. 18).
  Micro-enterprises skip the yearly transparency report and the platform
  extras (Art. 15(2), 19); whether a person with no revenue counts as one
  is not settled: the lawyer's question.
- **France (LCEN after the SREN law)**: keep what identifies who uploaded
  what: the account's email and login (already kept), and for each upload,
  edit or deletion its connection details and the time, for **one year**
  (décret 2021-1362, and since 21 Oct 2026 décret 2026-920). Tell the
  authorities promptly of reported content in the listed crimes; remove
  terrorist, child-abuse or drug-selling content **within 24 hours** of an
  administrative order. For one person running the site, the 24-hour duty
  is the hardest part: alerts must reach you.
- **Copyright (Art. 17 of the 2019 directive)**: very likely does not
  apply (it needs a profit purpose, and in France about 400,000 visitors a
  month); ordinary removal on notice applies instead. To check again before
  any revenue (affiliate links count as indirect profit).
- **Weapons**: no EU or French text names 3D files of weapons yet (an EU
  proposal of February 2026 would); France treats designing a weapon as
  making one, which needs a licence. Hence the ban above.

### Texts for your approval (drafted after your OK on the plan)

- **/terms**: what may be uploaded, the banned list, "you keep your rights
  and give Robotheca permission to store, convert and show your files
  under the licences you chose", the review and how to appeal, deleting.
- **/privacy**: upload data, the one-year upload logs, files kept until
  you delete them (then out of backups within their rotation).
- **The Report form**: "which file", and the warning that a knowingly false
  report is an offence (LCEN art. 6 VII).

### For the lawyer (docs/LAWYER_REVIEW.md, items D and E, made precise)

- Does a private person with no revenue count as a micro-enterprise for
  DSA Art. 15(2) and 19?
- Exactly what to log for LCEN art. 6 V, and is a hobby host bound by
  décret 2026-920?
- Does the open-source exclusion of Art. 17 cover hardware and CAD files?
- Any French rule on hosting weapon design files beyond the ban above.
- How a single person meets the 24-hour removal order in practice.

## Effort and order

| Part | Days |
|---|---|
| robot.yaml change, tables, versions, storage on disk, backups | 3–4 |
| The form (phone first, drafts, parts list, guide) | 4–5 |
| File safety (types, sizes, limits, scan, files.robotheca.org) | 3–4 |
| Review queue, edit, versions, delete, messages | 3–4 |
| Report "which file", the one-year logs | 1–2 |
| Tests (unit, database, browser), screenshots | 1–2 |
| **Total** | **15–21 days** |

Order: your OK on the plan and the decisions above → the lawyer's answers
→ build behind an admin-only switch → you try it → the legal texts → live.
