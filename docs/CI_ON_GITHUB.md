# The full check on GitHub Actions: what it would take (2026-11-06)

The owner's question of 2026-11-06: the computer's memory keeps stopping
`npm run check:all`; what would running it on GitHub Actions take? Nothing
is set up: this is the answer only.

## Minutes per run

- Measured on GitHub on 2026-10-15, the last five full runs (all three
  jobs on every push, 229 browser tests then): browser tests 16.5–19.3
  min, database tests 1.4–1.8 min, lint + type check + unit tests 1.6–1.8
  min. GitHub bills each job rounded up to the whole minute: about 22–24
  billed minutes per run.
- Today there are 389 browser tests (`npx playwright test --list`), 1.7
  times as many: about 28–33 minutes for that job, so **about 35–40
  billed minutes per full run**. The job's 30-minute limit in ci.yml
  would have to go up (45).
- The weekly run of 2026-11-01 stopped early (database and browser jobs
  failed in their first two minutes); it was never fixed because the
  local run is the CI result. A first GitHub run would need fixing first
  (one or two tries, about 40 minutes each).
- The light check on each push (lint, type check, format, unit tests)
  takes 2–3 minutes: 22 runs and about 75 billed minutes from 1 to 6
  November.

## What the free plan covers

- GitHub Free (Klajdi00/robotheca is private): $12 of included compute a
  month, which is about 2,000 minutes on the standard Linux runner
  ($0.006 a minute; GitHub's billing docs, read 2026-11-06). Public
  repositories run the standard runners free, but the code is private.
- The push checks use about 400 of those minutes a month at today's pace,
  which leaves about 1,600: **about 40 full runs a month free**, or more
  if the push check stops (the local run already does it).
- With no payment method on the account, GitHub blocks every run once the
  allowance is used (as from 15 to 31 October 2026).

## The cost beyond it

- $0.006 a minute: **about $0.24 per full run** (40 minutes).
- One full run before each deploy, about 30 deploys a month: about
  1,200 minutes, inside the free allowance. Even 100 full runs a month
  (4,000 minutes plus the push checks) would be about 2,400 minutes over:
  about **$15 a month**.
- Paying needs a payment method on the GitHub account and a budget (a
  spending cap) set by the owner: money, so the owner's decision.

Sources: https://docs.github.com/en/billing/concepts/product-billing/github-actions
(included compute by plan, blocking without a payment method) and
https://docs.github.com/en/billing/reference/actions-runner-pricing
($0.006 a minute for Linux 2-core; each job rounded up to the whole
minute), both read 2026-11-06; the run times from `gh run list` and
`gh run view` on Klajdi00/robotheca.

## Measured after the set-up (2026-11-06)

- Run 42210849030 (55b3064): database 3 min and lint + unit 3 min passed;
  browser tests failed after 20 min (361 passed, 2 failed twice with the
  retry: the phone header, fixed in 273e795).
- Run 42213999770 (273e795): **all three jobs passed**: database 2.5 min,
  lint + type check + unit 3 min, browser tests 10.3 min. Billed (each
  job rounded up): about 18 minutes, half the estimate above, so the free
  plan holds about 80–100 full runs a month beside the push checks.

## Set up (the owner's yes, 2026-11-06)

The owner: "The full check runs there before each deploy, with no
payment method. Put only test values in GitHub's secrets, never the
server's real ones. If the free minutes run out, fall back to this
computer and tell me."

1. ci.yml: the full suite by hand (`workflow_dispatch`), the weekly
   schedule removed, the browser job's limit at 45 minutes, the build
   with ROBOTHECA_TEST_MODE as `check:all` makes it, Lighthouse only when
   asked; a push no longer cancels a run started by hand.
2. The October failures fixed: the database image was postgres:17-alpine,
   without pgvector; it is now the server's pgvector/pgvector image.
3. No stored secret: the repository has none, and the workflow needs
   none (test values written in it; the session secret made for each run;
   GitHub's own token only to read the seed robots).
4. The rule in CLAUDE.md and the /deploy skill: the GitHub run of the
   commit is the CI result; `npm run check:all` here when the minutes are
   used up, and the owner is told.
