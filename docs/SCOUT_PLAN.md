# The robot scout: plan (item 4c of the owner's message of 2026-11-06)

**The owner's answers (2026-11-06, night):** yes, right after item 2b
(BUILD_PLAN item 2c), with a $5 monthly AI cap (`SCOUT_BUDGET_USD=5`).
No X API. The owner pastes a daily list of links found with Grok on X
into a box in /admin (several links at once); they go to the survey
queue, and Robotheca reads only the linked files (GitHub and the other
sources below), never X: an x.com or twitter.com link is set aside with
a note, not opened. The public "Suggest a robot" without sign-in waits
for the lawyer.

## What it does

Once a day, a job looks for new open-source robots and puts each one it
finds in the survey queue (/admin/survey) with what it found: the
repository, its files (CAD, STL, URDF, MJCF), its licence read from the
licence files, a photo candidate, a parts list if there is one, and where
and when the scout found it. Non-commercial robots are included and keep
their "Non-commercial" label (docs/REVIEW_RULES.md, rule 3).

It never publishes, never runs a repository's code, and never writes to
anyone. A person decides each robot, as for every batch today.

## Sources, read the proper way only

| Source | How | Limits (read 2026-11-06) | Cost |
|---|---|---|---|
| GitHub | The REST API with Robotheca's token: repository search (new repositories with robot topics, pushed in the last days) and code search (files named `*.urdf`, MJCF `<mujoco>` files) | Search 30 requests a minute, code search 10 a minute, 5,000 requests an hour in all (docs.github.com, API version 2026-03-10) | Free |
| arXiv | The official API (export.arxiv.org), one cs.RO query a day for papers that publish hardware (a GitHub link with CAD or URDF) | One request every 3 seconds, one connection; metadata free under CC0, link to the abstract page (info.arxiv.org/help/api/tou.html). export.arxiv.org's robots.txt is read before building | Free |
| Hugging Face | Only once Hugging Face has answered the owner's message of 6 November (and /bot says so) | — | — |
| Other platforms (Gitee, OSHWHub, Printables, Thingiverse…) | Only those that have agreed, as /bot promises | — | — |
| X | Not planned (see below) | — | — |

Each candidate is matched by its repository against the catalogue, the
survey queue and the robots already turned down, so nothing comes back
twice. A daily cap (20 candidates) keeps the queue readable.

## X: not worth it today

X sells API reads per use now: $0.005 a post read, no free tier (a card
and prepaid credits before the first read; $20 of credits after the first
purchase), up to 3 million reads a month, recent search over the last 7
days (docs.x.com/x-api/getting-started/pricing, no date shown). The
developer agreement (updated 27 April 2026) allows keeping post links for
a person to read, with a duty to remove or update them within 24 hours on
request. 100 posts a day would be about $15 a month. Searches such as
"open source robot" bring mostly noise, and GitHub and arXiv find most of
the same robots for free. Recommendation: no. If the owner wants a trial
later, one month with a spending cap set in X's console (paid: the
owner's OK first), counting the robots it finds that GitHub and arXiv
missed.

## "Suggest a robot"

A "Suggest a robot" button for visitors and for the owner, beside the
header's "Import from GitHub" and on Explore, opening the suggestion flow
that exists today (/import, signed in; an editor reviews each suggestion
on /admin/suggestions). A form for visitors who are not signed in would
store new data (a link and maybe an email address), so it needs /privacy
changed first: the owner's decision, after the lawyer.

## Days

| Part | Days |
|---|---|
| GitHub source: searches, matching against the catalogue and the queue, the daily cap | 2 |
| What it found, for each candidate (the import's dry-run reader: files, licence, photo, parts list) and its place in /admin/survey | 1.5 |
| arXiv source | 1 |
| The daily job, its alert when it fails (the server check), tests | 1 |
| "Suggest a robot" button (signed-in flow) | 0.5 |
| The owner's paste box in /admin: several links at once, each matched and read like a scout find, x.com links set aside | 0.5 |
| **Total** | **6.5** (Hugging Face: half a day more once they answer) |

## Monthly cost

- GitHub and arXiv: free.
- AI: the batches' robot facts cost $2.67 so far for every batch since
  15 October; at 20 candidates a day, reading each one the same way is
  likely under $5 a month. It would get its own cap (for example
  `SCOUT_BUDGET_USD=5`), new AI spend: the owner's OK first.
- X: none (not planned).

## Where it fits

Right after item 2b (Sim-ready): BUILD_PLAN item 2c (the owner,
2026-11-06).
