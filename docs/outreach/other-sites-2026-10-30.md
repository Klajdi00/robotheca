# Beyond GitHub: which sites allow what (read 2026-10-30)

The owner asked (2026-10-30): look for robots on Hackaday.io, Printables,
Instructables, GitLab and Codeberg with the same rules, public pages and
official APIs only, within each site's terms, no scraping; first say which
sites allow it and roughly how many candidates each could give. Read-only:
no account, no key, nothing added. Each robots.txt was read on its own
first. Robotheca's public /bot page promises "GitHub only" and that we ask
a platform before reading it: every new site needs its permission and an
update of that page.

| Site | robots.txt | Terms on automated reading | Official API | Licences | Rough candidates | Recommendation |
|---|---|---|---|---|---|---|
| Hackaday.io | allows; no AI block | no: personal non-commercial use, no "similar or competitive service", no automated searches or data mining (ToS 2.1, 2.2c, 3.3b vi) | yes, key mandatory (an account the owner creates); no licence field, no files | written in each project's text, mixed | 30–150 | only with permission (letter drafted: hackaday-io.md) |
| Printables | allows; no AI block | no: no manual or automated extraction, no "collection of works" without consent (Prusa general terms 9.1, 9.5) | none public | one per model from a fixed list; non-commercial likely common | 20–100 | only with permission (letter drafted: printables.md) |
| Instructables | pages allowed; files and images blocked | no: no database of downloaded content; Autodesk's policy bans automated collection | none public | one per project | 30–150 (CAD and priced parts lists are rare there) | only with permission (letter drafted: instructables.md) |
| GitLab | pages allowed; API, search, raw files blocked for robots | partly: integrations allowed, bulk collection or scraping not (API terms 1.1, 1.3.9) | REST v4; a free token needed in practice (60 requests an hour without) | licence files, as on GitHub | 5–30 (mostly software there) | yes, after a short note to GitLab; low priority |
| Codeberg | blocks ClaudeBot, anthropic-ai and other AI crawlers from everything (checked by the lead) | not read | not read | — | — | no (a person may still type in a robot found by hand) |

How the estimates were made: no site search was used where the terms
forbid it; search-engine extracts for Hackaday.io, Printables and
Instructables, and two public topic pages on GitLab read like a person.
Low confidence; some overlap with robots already on GitHub.

Sources (read 2026-10-30): hackaday.io/robots.txt and /tos, dev.hackaday.io
docs; printables.com/robots.txt, Prusa's terms of service of
printables.com and general terms of the Prusa websites; instructables.com/
robots.txt, Instructables terms (archived copies: autodesk.com answered
403), Autodesk acceptable use policy; gitlab.com/robots.txt, GitLab API
terms, website terms, rate limits; codeberg.org/robots.txt. The raw files
are in the lead's scratchpad (other-sites/).

## What the owner would do

1. Decide whether to send the three letters already drafted (Printables,
   Instructables, Hackaday.io); nothing is read from those sites before a
   written yes.
2. Decide whether to send a short note to GitLab.
3. Only after a yes: create the account or key yourself (Robotheca never
   creates accounts), and the /bot page is updated to name the site.
