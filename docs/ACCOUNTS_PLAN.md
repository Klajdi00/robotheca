# Accounts: what a visitor gets by signing up (plan, 2026-10-30)

Item 18 B of docs/OWNER_QUEUE.md (replaces item 10). **Plan only:
nothing is built before the owner's OK.** Everything on Robotheca stays
readable without an account; an account only saves things for you.

## Rules for every feature

- **Minimal data**: only what the feature needs; no tracking, no public
  profile unless a feature says so.
- **Export and delete**: every new table goes into "Download my data"
  (/account/data) and is removed with the account (the database deletes
  the rows with the user).
- **Pages stay fast**: robot, software and model pages are ready copies
  (kept 5 minutes). What is personal (a filled heart, your progress) loads
  in the browser after the page, so the copies stay shared.
- **Signed out**: a button that needs an account opens a small panel
  "Sign in to save this" with the sign-in choices, then comes back to the
  same place.
- **Owner approvals needed**: every new table (a data format change), and
  the /privacy and /terms text where a feature needs it (marked below).

## What exists already

- `Star` (robots only, never shown on the site; Favourite since
  2026-10-31), `Build` (ticked steps of a
  robot, never shown), `OwnedParts` (parts and tools, used by "What can I
  build with my parts?" at /parts, kept in the browser when signed out).
- /account with linked sign-in methods, "Download my data", "Delete my
  account".

## a. Favourites

- **What you get**: a heart on every robot, software and AI model card and
  page; "My favourites" with three tabs (Robots, Software, AI models).
- **Stored**: who, which robot or software entry (AI models are software
  entries), when. `Star` becomes `Favourite` with an optional software
  link. No public counts in this version (no "liked by N").
- **Phone screens**: the heart in each card's corner (44 px target);
  /account/favourites, cards in two columns as on Explore, a tab bar on
  top, an empty state "Tap the heart on any robot to keep it here".
- **Effort**: 2–3 days. **Running cost**: none (a few rows per person).
- **Privacy page**: one line ("your favourites, kept until you remove them
  or your account").
- **The owner's answer (2026-10-30)**: Favourites first and alone; My
  workshop and "I'm building this" after item 17's guides; "I built this"
  after the privacy and terms texts.
- **Built 2026-10-31, waiting for a deploy go** (with the /privacy changes
  below, the owner's OK of the same day). The table: the migration
  20261031090000_favourites renames Star to Favourite (nothing dropped
  but the old two-column key), adds an id, softwareId and a CHECK that
  exactly one of robot and software is set; at most 1,000 a person. The
  hearts: robot cards (photo corner), software and AI model cards and
  catalogue rows (top corner), and a "Favourite" button on robot and
  software pages; they fill in the browser from /api/favourites (GET;
  POST JSON { kind, slug, on }, from this site only, 60 changes a minute
  a person), so the pages stay one ready copy for everyone. Signed out,
  a heart opens "Sign in to save this", which comes back to the page.
  /account/favourites: three tabs with real counts, newest first, empty
  states; a heart tapped there empties and its card stays until the next
  visit. Linked from the account menu and /account. Not in this version:
  the robots table view (Explore's "Table") has no heart; signing in
  from the panel does not save the robot by itself (tap again).
- **The exact /privacy changes** (four places on the page; nothing else
  changes). **The owner's OK, 2026-10-31: all four, live only together
  with Favourites.**
  1. "When you sign in", a new item after "Your parts": "**Your
     favourites:** the robots, software and AI models you mark with the
     heart, and when. Only you see them; tapping the heart again deletes
     it."
  2. "Why we may use it", first item: "Your profile, sign-in accounts,
     imports, parts list and favourites: to provide the service you ask
     for (GDPR Art. 6(1)(b))."
  3. "How long we keep it", first item: "Your profile, sign-in accounts,
     imports, parts list and favourites: until you delete them or your
     account."
  4. "Download my data": "(profile, sign-ins, sessions, imports, the robots
     you manage or suggested, your favourites, your questions to the build
     assistant)"; "Delete my account": "your profile, sign-ins, sessions,
     imports, favourites and questions to the build assistant are
     deleted."

## b. My workshop

- **What you get**: one page for your tools, whether you have a 3D printer
  (and its bed size), your budget, and the parts you own. "What can I
  build?" (/parts) and the assistant use it: robots you can build with
  your tools and budget first, and the assistant says "Using your
  workshop: …" with a switch to leave it out.
- **Stored**: `OwnedParts` grows into the workshop: tools and parts (as
  today), printer yes/no and bed size, budget amount and currency.
- **Phone screens**: /account/workshop, one column: Tools (tick chips),
  3D printer (yes/no, bed size), Budget (amount, currency), Parts (today's
  list); a Save button that stays at the bottom of the screen.
- **Effort**: 2–3 days (most of it exists). **Running cost**: none; the
  assistant's questions get a few more words (well under a cent per 100
  questions). The assistant is still for admins only.
- **Privacy page**: the workshop line replaces today's "parts you own".

## c. I'm building this

- **What you get**: on a robot page, "I'm building this" opens your
  checklist: the parts list (tick what you have or bought, with the cost
  of what is left) and the build steps (tick as you go, each linking to
  the guide). Progress shows on the robot page and in "My builds".
- **Stored**: `Build` as today (ticked steps) plus ticked parts lines and
  the commit you started from. When a re-read changes the parts list,
  your ticks follow the lines by name, and the page says "The parts list
  changed since you started".
- **Phone screens**: /robots/<robot>/build with two tabs (Parts, Steps),
  large tick boxes, a progress bar on top; "My builds" in your account.
  Private: never shown to others.
- **Effort**: 3–4 days. **Running cost**: none.
- **Privacy page**: one line.

## d. I built this

- **What you get**: upload a photo of your finished build. A person (the
  admin) approves it before anyone sees it; it then shows on the robot
  page under "Built by builders", with your name or "a builder", as you
  choose. An approved photo counts as proof for "Ready to build", like a
  creator's photo.
- **Stored**: the photo, re-encoded by Robotheca (JPEG/PNG/WebP/HEIC in,
  at most 10 MB; out: WebP, at most 1,600 px, every hidden detail such as
  GPS position removed), an optional caption (140 characters), the name
  choice, two ticks ("I took this photo or may share it"; "no one else
  can be recognised in it, or they agreed"), the status and who decided.
- **Safety**: images only, decoded and re-encoded in the worker, never
  served as uploaded; one waiting photo per person per robot, 3 uploads a
  day per account. The admin queue (/admin/builds): approve or reject,
  always a person. Approved photos have the existing "Report" link.
- **Phone screens**: "I built this" on the robot page → take or choose a
  photo, caption, the two ticks, Send → "Thanks: a person checks it
  before it shows"; "My builds" shows waiting, shown or not accepted.
- **Effort**: 5–7 days. **Running cost**: none at first: photos are kept
  in the database (about 300 KB each, 1,000 photos about 300 MB, inside
  today's server and backups). Past a few thousand, object storage at
  Scaleway (a few cents a month per GB): your OK first (money).
- **Legal, your approval**: /privacy (photos and names you choose to
  show, kept until you remove them; who sees them), /terms (you keep your
  rights and give Robotheca permission to show the photo on its pages),
  and the lawyer question already listed for "I built this"
  (docs/LAWYER_REVIEW.md).

## Later

- **Email alerts**: a weekly digest at most (a robot you saved got a
  price, a guide, a new version), opt-in, with a one-click unsubscribe.
  Brevo's free 300 emails a day are shared with sign-in links (sign-in
  keeps 250 a day for itself), so the digest goes out in small daily
  groups; past about 50 subscribers it needs a paid plan or a longer
  cycle: your decision then.
- **Creators claim their pages**: today a creator can claim a robot
  Robotheca suggested from their own GitHub repository; next, the same for
  software and AI models, and a "correct this page" form.

## Order, effort, cost

| | Effort | Running cost | Needs your OK on |
|---|---|---|---|
| a. Favourites | 2–3 days | none | the table, a privacy line |
| b. My workshop | 2–3 days | none | the table change, a privacy line |
| c. I'm building this | 3–4 days | none | the table change, a privacy line |
| d. I built this | 5–7 days | none at first | the table, /privacy, /terms, the lawyer's answer |

Recommendation: a, b and c as one batch (about 8–10 days, one deploy, one
go), then d after the legal texts.
