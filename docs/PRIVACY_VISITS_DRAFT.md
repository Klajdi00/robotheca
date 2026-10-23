# Counting visits: the CNIL page and the /privacy wording (DRAFT)

**STATUS: APPROVED 2026-10-23 by the owner, with two changes (§4 as
approved: "sets no cookie and keeps no profile of you", "Automated
visitors (search engines and other bots)"). Live with the next deploy,
with visit counting switched on.**

## 1. What the CNIL says (read 2026-10-23)

CNIL, "Cookies : solutions pour les outils de mesure d'audience", updated
4 July 2025:
https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience
(robots.txt read first: content pages allowed, no block on AI crawlers).

The page is about trackers (cookies and the like, article 82 of the loi
Informatique et Libertés). Audience trackers need no consent when they:

- serve only to measure the site's own audience, for the publisher alone;
- produce anonymous statistics only;
- are not combined with other processing, and non-anonymous data is not
  passed to third parties;
- do not follow a person across sites or apps.

It also recommends: telling users (for example in the privacy policy);
trackers living at most 13 months; collected data kept at most 25
months; reviewing these durations from time to time.

## 2. How Robotheca's counting compares

Robotheca uses no tracker at all: no cookie, no script, nothing read or
stored on the visitor's device, so article 82 does not apply. The GDPR
does, because the access log holds IP addresses. Against the CNIL's bar:

| CNIL condition | Robotheca (src/lib/admin/visits.ts, scripts/visits.ts) |
|---|---|
| Own audience only, for the publisher | Yes: robotheca.org's own access log, read on our server. |
| Anonymous statistics only | Yes: only the day's totals are saved (VisitDay: page views, visitors, top 30 pages, referring sites by name, device kinds). |
| Not combined, not passed on | Yes: nothing leaves the server; no other data is joined. |
| No tracking across sites | Yes, and not even across days: visitors are told apart by a hash of IP address and browser name with a random salt made for that one count and thrown away. |
| Tell users | To do: the wording below. |
| 13 months / 25 months | No tracker. The access log is deleted after 7 days at most (§3); the totals hold no personal data. |

It also leaves out robots, errors, page prefetches, and browsers that ask
not to be tracked (Global Privacy Control, Do Not Track).

## 3. How long the raw logs are kept (checked on the server, 2026-10-23)

**The access log** (every request to robotheca.org and www, with the IP
address): Caddy v2.11.7 writes it to `/data/logs/access.log` (deploy/Caddyfile):

- a new file every day at midnight UTC (`roll_at 00:00`), and also when the
  file grows large;
- Caddy itself deletes a rolled file once it is older than 6 days
  (`roll_keep_for 144h`), and keeps at most 10 rolled files (Caddy's
  default), whichever comes first; it checks each time it starts a new
  file, so at least every midnight;
- so a line lives 7 days at most (up to a day in the current file, then 6
  days). On the server today the oldest file is from 2026-10-20 (the
  10-file limit), so nothing older exists there.

**A gap found the same day:** Caddy's own messages go to Docker's output,
which Docker keeps by size (3 files of 10 MB), not by date. They hold IP
addresses: the redirects of requests sent to the server's bare address
(5,435 lines, almost all bots and scanners) and about 1,000 error lines,
some about real visitors (a page closed while loading, a deploy). The
oldest are from 2026-10-15: today "7 days" is not true for them.

**The fix, applied with the owner's go (2026-10-23 13:55 UTC; the old
config kept as Caddyfile.bak-20261023-1355):** deploy/Caddyfile sends
Caddy's own messages to `/data/logs/caddy.log`, rolled and deleted like
the access log; the visit count reads only the `access…` files. The Caddy
container was recreated once, which deleted Docker's stored output since
2026-10-15: right after, that output held 0 lines and 0 addresses; the
site, the www redirect and web-check were OK. Nothing else on the server keeps IP addresses: the nightly backup
holds the database only (deploy/backup.sh), and the web and worker outputs
hold only their own internal addresses.

## 4. Final wording for /privacy

Live only after the fix above, with the page's "updated" date changed to
that day. Changes in **bold**.

**"When you browse"**, the first paragraph becomes:

> **When you browse, Robotheca sets no cookie and keeps no profile of
> you.** Our server keeps technical logs,
> with IP addresses, to protect the site against attacks **and to count
> visits. They are kept 7 days at most: a new log file starts every day at
> midnight (UTC), and the server deletes files older than 6 days
> automatically.**

and a new paragraph follows it:

> Once a day, our server counts the previous day's visits from these
> logs: how many pages were viewed, by about how many people, which pages,
> which sites linked to us (by name only) and the kind of device (phone,
> tablet or computer). To tell visitors apart for that one count, it mixes
> each IP address and browser name with a random value made for that count
> and then thrown away, so nothing links one day to another. Only the
> day's totals are kept; they say nothing about you. This uses no cookie
> and no script. Automated visitors (search engines and other bots) are
> left out, and so are browsers that ask not to
> be tracked: to be left out, turn on Global Privacy Control or Do Not
> Track in your browser.

**"Why we may use it"**, a new item:

> Counting visits from the server logs: our legitimate interest in knowing
> how the site is used, to improve it (Art. 6(1)(f)).

**"How long we keep it"**, the server-logs line becomes:

> Server logs: 7 days **at most, deleted automatically. The daily visit
> totals contain no personal data; we keep them to compare visits over
> time.**

## 5. Decisions

1. The daily totals: kept (the owner, 2026-10-23).
2. Done: the Caddy fix and the one restart that deleted
   Caddy's stored output (§3). Waiting: the owner's go on the wording of §4.
3. Then, with the owner's go: update /privacy, deploy, and switch counting
   on (VISITS_ENABLED=1 and the daily job on the server).
