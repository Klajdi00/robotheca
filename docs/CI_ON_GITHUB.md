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

## What it would take to set up (not done)

1. ci.yml: the full suite on demand (`workflow_dispatch`) instead of the
   weekly schedule, the browser job's limit at 45 minutes, the production
   build as `check:all` makes it.
2. One run fixed until it passes (the 2026-11-01 failures first).
3. Then the deploy rule changes from "the local run is the CI result" to
   "the GitHub run of that commit is", written in CLAUDE.md.
