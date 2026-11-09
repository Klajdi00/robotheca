# Google Search Console, 9 November 2026: findings and proposals

The owner's questions of 2026-11-09 (the export of 9 November). Read on
the live site (the version of cf09df0) and in the code of lead/next-1109;
**nothing changed** before the owner's answer.

## 1. "Blocked by robots.txt"

robots.txt (src/app/robots.ts) is exactly: `Allow: /`, `Disallow:
/login`, `Disallow: /robots/*/files`, `Disallow: /home/latest`,
`Disallow: /ready/latest/`, and the sitemap. Nothing else is blocked.

- **The sitemap** (one file, 1,451 addresses: 825 software, 88 AI models,
  491 robots, 19 collections, 10 /explore pages, about 17 others) lists
  **none** of the blocked addresses.
- **/home/latest and /ready/latest/** are internal: "/" is served from
  /home/latest (a rewrite in next.config.ts) and the hubs from
  /ready/latest/… (src/lib/ready-copies.ts). Nothing links to them: 0
  mentions in the code's links and in the live HTML of /, /explore,
  /software, /ai-models, /robots/so-101, /collections, /parts and
  /whats-new. Fetched directly, /home/latest answers 200 with its
  canonical set to https://robotheca.org (no noindex); /ready/latest/explore
  answers 200 with its canonical /explore.
- **/login** has `noindex` (src/app/login/page.tsx); the header's "Log in"
  link and many `/login?next=…` links point to it.
- **/robots/*/files** pages have `noindex` (files/[[...path]]/page.tsx);
  each robot page links to about a dozen. SO-101's tree alone is about
  250 addresses (every file and folder has its own), so all robots
  together make tens of thousands (an estimate). robots.ts notes these
  were about 60% of Googlebot's visits in October.

**Noindex instead of the block?** Google cannot read a noindex on a page
robots.txt blocks, and a blocked page that is linked can still be indexed
by its address alone ("Indexed, though blocked by robots.txt"). The
"Blocked by robots.txt" list is information, not an error. The lead's
recommendation, per path:

- /robots/*/files: **keep the block** (unblocked, Google would spend its
  visits on tens of thousands of noindex pages instead of robot pages).
- /login: **keep the block**; switch to crawl-allowed with noindex only if
  Search Console ever shows it as "Indexed, though blocked".
- /home/latest and /ready/latest/: **keep the block** (nothing links to
  them; their canonicals point to the public addresses).

## 2c. Do /explore, /software and /ai-models send their lists in the HTML?

Yes, page by page: each is made on the server (ready copies), 24 items a
page, with every page number a real link (`?page=2`…, rel prev/next, each
page its own canonical). Nothing waits for JavaScript.

| Hub | Items in the HTML | Total on the page | Page links |
|---|---|---|---|
| /explore | 24 | 491 robots | ?page=2 to ?page=21 |
| /software | 24 | 825 | ?page=2 to ?page=35 |
| /ai-models | 24 | 88 | ?page=2 to ?page=4 |
| /explore/robot-arms | 24 | 85 | ?page=2 to ?page=4 |

/whats-new links every robot and every software page (2.5 MB of HTML).

## 2. "Crawled – currently not indexed" (567 pages): proposals for the owner's OK

555 of the 567 were last crawled before 1 November (338 on 18 October),
before the layouts. The sitemap already gives most pages a recent date
(903 addresses dated 2026-11-06, 481 dated 2026-11-08), so Google can see
they changed.

### a. Software pages

**Today, top to bottom** (src/app/software/[slug]/page.tsx): the name,
"By <org>, from github.com/…", one tags line, our one-line summary,
labels and buttons; a side column (facts, licences); "Overview" with our
3 to 6 bullets, then the whole README in the HTML inside a closed
`<details>`; files and versions; "Works with" (robot cards, only when a
robot uses it); "Use it" (the install command when approved). ROS 2
versions are not stored, so never shown.

| Page | Robots using it | Words | README's share |
|---|---|---|---|
| /software/lerobot | 17 | 2,746 | 51% |
| /software/ros-2 | 17 | 963 | none (a link) |
| /software/agnocast | 0 | 1,448 | 69% |
| /software/rmw-desert | 0 | 543 | 31% |

Of 20 software pages picked at random from the sitemap, **19 have no
robot using them** and carry the README as most of their words (median
about 70%): by that sample, roughly 700 to 900 of the 913 software and AI
model pages. The exact count needs one read-only count on the live
database (the owner's go).

**Proposal (a1), the page's order:** an "at a glance" block first, from
Robotheca's own data: what it is (our summary and bullets), which robots
on Robotheca use it (named, linked), its licence and commercial use, the
install command, how maintained it is; then "Works with" and "Use it";
the README last, folded as today (an excerpt with a link for very long
ones). ROS 2 versions only once read from the repository (package.xml,
the README's stated distributions): a small reader of its own, later.

**Proposal (a2), pages no robot uses:** `noindex` (links still followed)
and out of the sitemap for now, lifted by itself as soon as a robot on
Robotheca links to the software. For: Google sees the 50 to 150 pages
that hold Robotheca's own information instead of about 800 that are
mostly a GitHub README, and these pages are not indexed today anyway.
Against: a niche tool loses a possible search entry, and after a lift
Google takes weeks to come back. **The lead recommends yes, with the
automatic lift.**

**A fix found on the way (a3):** /software/ros-2's description says "No
license found in its files" while its page says "Licensed per package":
the description's sentence (src/lib/seo/meta.ts,
softwareLicenseSentence) ignores per-package licences. The wording of a
licence is the owner's to approve: proposed, "Licensed per package."

### b. Five robot pages (the live version, before the "Before you build" card)

All five have their own canonical and no noindex; the creator's guide
loads in the browser, so the HTML is almost all Robotheca's own text.
Found on every page: **"Project information" is in the HTML twice** (the
phone copy and the desktop copy: cost, parts and tools twice), and **"Why
it scores N"** is 200 to 250 words of the same template on every page.

- **lelamp**: no parts list ("Not listed"), no framework; thin. Its
  README's "Components" step may hold the parts (a re-read, checked by
  eye).
- **pingti-arm**: "How to run it" printed twice (Works with AI and
  Software), one ability line twice.
- **stack-chan**: no cost, no parts list, the executable-files warning
  twice; thin.
- **so-arm-102**: not a duplicate of so-101 (summary, photo, 12 vs 8
  parts lines, guide all differ); its "Step by step" has 31 identical
  links "Picture on raw.githubusercontent.com": each needs its own words.
- **bumperbot**: no cost, no parts list, no build steps; "Found by …
  package.xml" four times; thin.

The card (tonight's deploy) takes cost, level, tools and licences out of
"Project information", which helps; on thin robots most of its rows read
"Unknown".

**Proposal (b):** each fact once in the HTML (one "Project information",
placed by the layout, not printed twice); "Why it scores" cut to the
lines that differ per robot, the rest folded; the card's "Unknown" rows
folded into one line ("Not stated by the creator: cost, parts, time");
empty sections hidden; each guide picture described in words. This fits
track C's robot page work (option 1).

### c. The hubs

Fine as they are (section 2c above): server-made pages of 24 with real
page links.

### Then

After the fixes are live: resubmit the sitemap, then "Validate fix" in
Search Console.

## The owner's answers (2026-11-09)

- (a2) **Yes**: noindex and out of the sitemap for software and AI model
  pages no robot on Robotheca uses, reachable on the site, back in by
  themselves once a robot links to them. The live count (read-only, the
  owner's go): **848 of 913** published pages (761 software, 87 AI
  models); 65 are used by a robot (64 software, 1 AI model); 4 of the 913
  are moved entries. Track C builds it, with (a1).
- (a1) **Yes**: our "at a glance" first, then "Works with" and "Use it",
  the README last, folded. Track C, right after the robot page.
- (a3) **Yes**: "Licensed per package." (the lead, 130f87a; live with the
  deploy that carries it).
- (b) **Yes**: each fact once, "Why it scores" only what is specific to
  the robot, the "Unknown" rows in one line: part of track C's robot page
  (option 1).
- robots.txt: **keep all four blocks**.
- When the fixes are live, the lead tells the owner, who presses
  "Validate fix".
