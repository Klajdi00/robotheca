# The weekly link check (item 22.16c): what needs the owner first (2026-11-05)

## What the live pages link to (read on the server, 2026-11-05)

1,042 distinct outside links on 480 published robots, on 165 sites (the
plan's "about 20,000" was wrong: it counted links inside READMEs, which
the robot pages show as the creator's text, not as Robotheca's links).

- Parts lists' shop links: 1,020; the creator's external links: 21; order
  links: 1.
- Amazon (amazon.com, .fr, .co.uk, amzn.eu, a.co, amzn.com, amzn.to): 257,
  about 25%.
- AliExpress, Alibaba, Taobao, Tmall, JD (and their short links): about
  296, 28%.
- Then goBILDA 58, McMaster-Carr 44, Digi-Key 41, GitHub 35, Conrad 17,
  reichelt 16, ROBOTIS 13, Google Docs 12, Teknic 10, Pololu 9; 140 sites
  with fewer than 6 links each.

## Two things before any request is sent

1. **The /bot page says the opposite today**: "GitHub only", "It does not
   crawl websites", "No other platform. Before reading one, we ask that
   platform and follow its terms and its robots.txt." A link check sends a
   request to each shop: the page has to say so first (a public promise,
   also made in the letters to platforms, docs/outreach/).
2. **Terms, not only robots.txt**: the big marketplaces (Amazon, AliExpress,
   Taobao, Tmall, JD, Alibaba) forbid robots in their conditions of use,
   whatever their robots.txt says. The global rule is "respect each
   website's terms and robots.txt".

## Proposal

- Never check the marketplaces above (about 53% of the links): their links
  show no "may be broken", ever. The rest (about 490 links on about 150
  sites): robots.txt read first, a site that disallows RobothecaBot or AI
  crawlers never asked, the top sites' terms read by hand before the first
  run (goBILDA, McMaster-Carr, Digi-Key, Conrad, reichelt, ROBOTIS, Teknic,
  Pololu…); a site whose terms forbid robots joins the never-checked list.
- About 490 links a week: about 70 a day, one HEAD request each (GET only
  when HEAD is refused, the body never read), at most one request per site
  every 10 seconds.
- Effort: about a day (the robots.txt reader, the table, the job, the
  admin list), then the first run's list to the owner before "may be
  broken" shows anywhere.

## The /bot words (English; the Chinese section changes the same way)

"What it reads" gets a third point, and the second and third change:

> - Once a week, whether the shop and project links on robot pages still
>   work: one light request per link, without reading the page, at most one
>   request per site every 10 seconds. It reads each site's robots.txt first
>   and never asks a site that disallows RobothecaBot or AI crawlers, nor a
>   site whose terms forbid it. It collects no prices and no content.
> - Only the projects someone suggests or imports, or that Robotheca adds
>   to its library. Besides the link check above, it does not visit
>   websites, never signs in to anyone else's account and never reads
>   private projects.
> - It reads no other platform's projects. Before reading one, we ask that
>   platform and follow its terms and its robots.txt.

The Chinese translation of the new point would be written by Claude:
**the owner's choice** to have it checked by a person first.
