# Counting visits: the CNIL page and the /privacy wording (DRAFT)

**STATUS: DRAFT 2026-10-23, for the owner. /privacy is a legal page: it
changes only with the owner's go, and visit counting stays off
(VISITS_ENABLED) until then.**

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
| 13 months / 25 months | No tracker. The log itself is deleted after 7 days (Caddy, as /privacy already says); the totals hold no personal data. |

It also leaves out robots, errors, page prefetches, and browsers that ask
not to be tracked (Global Privacy Control, Do Not Track).

## 3. Proposed wording for /privacy

Three additions, and the page's "updated" date changed to the day it goes
live.

**"When you browse"**, a new paragraph after the server-logs one:

> Once a day, our server counts the previous day's visits from these
> logs: how many pages were viewed, by about how many people, which pages,
> which sites linked to us (by name only) and the kind of device (phone,
> tablet or computer). To tell visitors apart for that one count, it mixes
> each IP address and browser name with a random value made for that count
> and then thrown away, so nothing links one day to another. Only the
> day's totals are kept; they say nothing about you. This uses no cookie
> and no script. Robots are left out, and so are browsers that ask not to
> be tracked: to be left out, turn on Global Privacy Control or Do Not
> Track in your browser.

**"Why we may use it"**, a new item:

> Counting visits from the server logs: our legitimate interest in knowing
> how the site is used, to improve it (Art. 6(1)(f)).

**"How long we keep it"**, the server-logs line becomes:

> Server logs: 7 days. The daily visit totals contain no personal data;
> we keep them to compare visits over time.

## 4. Decisions for the owner

1. The wording above: approve, or change it.
2. The daily totals: keep them (recommended: they hold no personal data
   and comparing years is useful), or delete them after 25 months, the
   CNIL's figure for data collected by trackers.
3. Then, with the owner's go: update /privacy, deploy, and switch counting
   on (VISITS_ENABLED=1 and the daily job on the server).
