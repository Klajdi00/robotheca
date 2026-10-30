# Sign-up spam: what happened, and the next layer (2026-10-30)

Item 18 A of docs/OWNER_QUEUE.md. Read on the live server on 2026-10-30
(read-only; counts only, no address, no IP printed). Scripts kept in the
session's scratchpad (signin-stats.sql, signin-logs.py, signin-posts.py).

## What the numbers say

The sign-in email limits (fix 1) went live on 2026-10-28 (6a356da).

- **Sign-in emails sent since then: none found.** Every email link
  request leaves a row in the database (Better Auth's `verification`
  table); there are no such rows at all, and no visit to "check your
  email" or to a limit message in the access log.
- **Blocked by the limits: none seen.** The limits count in memory only
  and nothing records a refusal, so this is read from the access log
  (visits to `/login?error=…`): none since 29 October 13:28 UTC. The log
  before that was already rotated out (7 days at most, by size), so 28
  October to 29 October midday cannot be counted.
- **Accounts:** 9 in all, every one signed in with GitHub or Google; 2
  new since 28 October.
- **Throwaway email domains, many addresses from one place:** none (no
  email address asked for a link).
- **One automated probe.** On 30 October one connection sent the sign-in
  form 72 times in two bursts (18 at 13:00 UTC, 54 at 17:00 UTC). It
  never opened the sign-in page, gave four different browser names, and
  every post was answered "not found" (an unknown form action) before
  anything was sent. This looks like a scanner trying known weak spots
  of Next.js server actions, not sign-up spam.
- **That scanner points at a real issue:** the live Next.js (16.3.8) has
  a published denial-of-service flaw in server actions (GHSA-p3m5-59mp-
  jv5r, fixed in 16.4.1; two other advisories do not apply here: sharp is
  already 0.35.5, and no `use cache` function exists). The upgrade to
  16.4.3 is built and tested, waiting for the owner's go.

## The next layer, without a third party (proposal)

Each costs nothing to run and changes no legal page.

1. **Count what the limits do.** A daily total of links sent, held back
   (per inbox) and refused (per connection, site-wide), next to the
   existing sign-in count, totals only. Today's question could then be
   answered from /admin in one look. A new column set on `SignInDay`:
   a data format change, for the owner's OK.
2. **A hidden trap field.** One extra field on the email form, kept off
   screen, hidden from screen readers (`aria-hidden`, `tabindex="-1"`,
   `autocomplete="off"`). People never fill it; simple bots do. When it
   is filled, the page answers "check your email" as usual and nothing is
   sent.
3. **A minimum time on the form.** The page signs the moment it was
   shown (with the site's secret). A form sent less than 2 seconds after,
   more than an hour after, or without the signature gets the same "check
   your email" answer, and nothing is sent. Password managers that fill
   and send at once are rare for an email-only form; 2 seconds leaves
   them room.
4. **Refuse known throwaway domains.** A list of disposable email
   domains kept in the repository (the open "disposable-email-domains"
   list on GitHub, CC0 1.0 per its LICENSE.txt, 10,083 domains on
   2026-10-30, updated that day; refreshed by hand once a month). The
   page says plainly: "Please use an email address you keep; throwaway
   addresses can't receive sign-in links here."
5. **A captcha (Cloudflare Turnstile) only if abuse continues** after
   1–4: it sends visitors' data to Cloudflare, so the privacy page must
   change first (the owner's approval).

Effort: about 1 day for 1–4 with tests. Recommendation: 1–4 together, in
the next deploy batch after the owner's OK on the column change.

## Built (the owner's yes, 2026-10-30)

1–4 as proposed, waiting for a deploy go:

- **Counts:** five columns on `SignInDay` (migration
  20261030230000_sign_in_link_counts): links sent, held (that inbox had
  enough), refused (one connection or the whole site), stopped by the
  form's checks, throwaway domains. Shown beside the sign-ins on
  /admin/stats ("Sign-ins and email links per day"); a failed count never
  stops a sign-in.
- **Trap field and minimum time:** src/lib/mail/sign-in-form.ts. The
  login page signs the moment it is shown (a key derived from
  BETTER_AUTH_SECRET, no cookie); under 2 seconds, without a valid
  signature, or with the trap field filled: "check your email" and
  nothing sent. One change from the proposal: a form left open over an
  hour says "This page was open for more than an hour. Please enter your
  email address again." instead of the silent answer, since a person who
  left the tab open would otherwise wait for a link that never comes.
- **Throwaway domains:** src/lib/mail/throwaway.ts and
  throwaway-domains.json (10,083 domains, commit e2254bf of 2026-10-30,
  CC0 1.0 read from its LICENSE.txt; `npm run mail:throwaway` reads it
  again). Checked: none of 48 common providers (Gmail, Outlook, iCloud,
  Proton, Yahoo Japan, QQ, Naver, GMX, DuckDuckGo and Firefox relays…) is
  on it.
- **No way around the form:** Better Auth's own address for asking a link
  (/api/auth/sign-in/magic-link) now answers 404 (`disabledPaths`), so a
  bot cannot skip the checks; the link in the email still works.
- No legal page changes: nothing new is stored about anyone (totals only;
  the address is checked against the list and not kept).
