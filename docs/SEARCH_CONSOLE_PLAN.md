# Search Console: the 20,163 pages not indexed (Task 3)

Audit of 2026-10-30, read-only, on the live site after the redesign. The
plan below waits for the owner's OK: nothing has changed.

## Does the redesign hurt Google? No

Checked on the live site, as Googlebot reads it (plain HTML, no
JavaScript):

| Page kind | Title and description | Canonical | Indexing | Text without JavaScript |
|---|---|---|---|---|
| Home | own | robotheca.org | allowed | 919 words |
| /explore, /explore/<type> (8) | own, per type | itself | allowed | about 1,040 words |
| /explore?filters | Explore's | /explore, or the matching collection | allowed | yes |
| Collections (17 + index) | own | itself | allowed | 714–914 words |
| Robot pages (473) | name, type, files, cost ("SO-101: leader-follower robot arm, CAD/STL files, €226.30") | itself | allowed | 1,631 words on SO-101 |
| Software and AI model pages (887) | own ("acados: nonlinear optimal control library, license checked") | itself | allowed | 417 words on acados |
| /software?filters | Software's | /software | allowed | yes |
| /ai-models?filters | AI models' | /ai-models | noindex, follow | yes |
| /search | — | /search | noindex, follow | yes |
| Project file pages | generic | none | noindex, and blocked in robots.txt since 2026-10-24 | — |
| /home/latest (the home's ready copy) | the home's | robotheca.org | blocked in robots.txt | — |

- **robots.txt**: lets everything in except /login, the project file pages
  and /home/latest; names the sitemap.
- **Sitemap** (robotheca.org/sitemap.xml): opens in 0.6 s, valid XML,
  1,399 links (home, explore and its 8 types, 17 collections, 887
  software and AI model pages, 473 robots, guides, legal pages), 236 KB:
  far under the limits (50,000 links, 50 MB). Search Console's
  "Temporary processing error" is not the file: most likely Google's
  fetch failed once (a deploy restart or the slow days of 2026-10-27/28).
- **Googlebot's last 26 hours** (the server's access log, counts only):
  203 requests; 87 for robots.txt, 52 site files, 15 robot pages, 2
  software pages, the home, explore, a collection; none for file pages
  (the robots.txt rule works); 2 for robots removed since (404, right).

## What the 20,163 are, most likely

- **Project file pages**: every file of every robot's repository has a
  page: **200,022** of them today. Robot pages link to them (12 links on
  SO-101). Before 2026-10-24 they took about 60% of Googlebot's visits;
  since then robots.txt keeps Google out. Google keeps listing the
  addresses it found as "Blocked by robots.txt" (or, for those read
  before, "Excluded by 'noindex' tag"). This is almost surely most of the
  20,163, and it is now harmless: Google no longer spends visits on them.
- Filtered lists (/explore?…, /software?…, /ai-models?…): "Alternate
  page with proper canonical tag" or "Excluded by 'noindex'". Harmless.
- Search pages: "Excluded by 'noindex'". Harmless.
- A few robots removed since: "Not found (404)". Right.
- Google's figures are from its last visits: /explore on 18 October,
  before the file-page rule and the redesign.

To confirm, the owner sends the table Search Console shows under Pages
→ "Why pages aren't indexed" (each reason with its count).

## The plan (waits for the owner's OK)

Code (one deploy, full check and backup first):
1. **Links to file pages get `rel="nofollow"`**, so Google stops finding
   new file addresses on robot pages. The pages stay for visitors,
   noindex and blocked as today.
2. **"Try it in the browser" pages get "noindex, follow"**: a tool, a
   short page made from one template, not worth finding on its own (the
   robot page is).
3. **The parts CSV (/robots/…/bom.csv) and the README badges get an
   `X-Robots-Tag: noindex` header**: files, not pages.
4. **A /favicon.ico** (Google asked for it twice; the site has only
   /icon.svg).

Not changed: titles, descriptions, canonical links, the sitemap and
robots.txt are right as they are.

In Search Console (the owner, a few clicks):
5. Sitemaps: submit robotheca.org/sitemap.xml again.
6. URL inspection, "Request indexing" for /, /explore and
   /collections/ready-to-build (Google has not seen the redesign).
7. Send the "Why pages aren't indexed" table, now and in two weeks: the
   blocked file pages should stop growing, and robots, software and AI
   models should move to "Indexed".
