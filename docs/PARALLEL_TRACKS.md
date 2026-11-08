# Parallel tracks (the owner, 2026-11-08)

**Approved by the owner on 2026-11-08**, with two additions: the whole
history scanned for secrets before the repository is connected to the
cloud (done 2026-11-08: clean, see below), and the traffic-spike work of
Part B (page caching and the load test) in track C right after the home
page, since the owner then starts contacting the press. The briefs:
docs/tracks/a-standard.md, b-sim-scout.md, c-site.md.

The owner upgraded the Claude plan and asked how to split the build plan
into parallel tracks without breaking anything: this computer stays the
only place that deploys (always on the owner's go); Claude Code sessions in
the cloud build features on their own branches of the private repository,
with no server secrets and test values only.

## Who does what

**The lead (this computer, which has the server access)**: deploys, data
changes on the server, reviews and merges, the daily report. It merges a
track's branch into main only after GitHub's full check passed on it and
after the owner's go; then the full check runs again on main, and the
deploy waits for the owner's go, backup first, as today.

**The tracks (Claude Code sessions in the cloud)**: one session per track,
on the private repository, each on its own branch (`track/a-standard`,
`track/b-sim-scout`, `track/c-site`). They follow CLAUDE.md and
.claude/rules/lessons.md (both in the repository). They never deploy, never
touch the server or its data, hold no server secret (only the test values
GitHub's check already uses), and read no outside site: GitHub and other
sources are read through the repository's test fixtures; real reading
happens only on the server, after a deploy.

## The tracks

| Track | What (docs/BUILD_PLAN.md) | Days | Target end |
|---|---|---|---|
| **A, the standard** | Item 2: the robotheca.yaml validator with part a (the name in the import, the guide's move to /robotheca-yaml, the redirects), live before 1 December; then 2d: spec 1.0 (b), the generator and cost (d), the page that updates itself, the badge, visits (c, without the file search), the 20 adoption pull requests drafted for the owner (e) | 2.5, then about 14 | validator **13 Nov**; the rest **28 Nov** (pull requests sent after that, at most 5 a day, each on the owner's approval) |
| **B, simulation and discovery** | 2b Sim-ready (badge, checks, the copy-paste commands, the free training command), then 2c the scout (GitHub and arXiv daily, the owner's paste box, "Suggest a robot"), with 2d c's search for robotheca.yaml files | 5–6, then 6.5 + 1.5 | Sim-ready **15 Nov**; the scout **26 Nov** |
| **C, the site** | Item 4 (small fixes), item 22.10 (the numbers band, photos on collection cards, a search box on Collections, a currency picker: proposals first, the owner chooses), then the traffic-spike code of item 9 (the public pages still made at each visit become cached copies; a repeatable load-test script), then item 6 (the mascot, design B), item 7 (3D viewer joints), item 8 ("My workshop") | 0.5 + 4–5 + 2 + 1 + 3 + 2–3 | 22.10 **17 Nov**; traffic spike **19 Nov** (the lead's load test on the live site the night after its deploy: ready for the press about **21 Nov**); all **29 Nov** |

The lead, alongside: the next deploy (waiting for the go), Asimov 1's
re-read, the merges and deploys, the beta checklist items that need no
lawyer (the monthly restore drill), the reminder about Hugging Face on 20
November.

Sequentially, items 2 to 8 plus 2c and 2d would end about mid-December;
in three tracks, about **28 November**. The dates assume the owner answers
proposals within a day; the real limit is the lead's reviews and the
owner's go, one deploy at a time.

After these, Part B (items 9 to 15) can be shared out the same way.

## Rules that keep them from conflicting

1. **Each track owns its files.** A: src/lib/robot-yaml/, spec/,
   src/app/robot-yaml/ (becoming robotheca-yaml/), tools/validate-robot-yaml/,
   the import's file reading (classify.ts, analyse.ts: robot.yaml lines
   only). B: src/lib/simulate/, src/components/simulate/,
   src/app/robots/[slug]/try/, the worker's jobs, new src/lib/scout/ and
   src/app/admin/scout/. C: the home page, src/app/collections/,
   src/components/catalogue/, src/components/home/, the header, prices
   and currencies (src/lib/money/, price.tsx, robot-card.tsx), the mascot,
   the 3D viewer, the account pages.
2. **Shared files, touched as little as possible.** The robot page
   (src/app/robots/[slug]/page.tsx, used by A, B and C): each track puts its
   work in a component file of its own and adds one import and one line in
   its own section of the page; nothing else in that file. The same for
   the sitemap, the footer, the admin menu and package.json (scripts
   added at the end).
3. **Database.** A track adds its own models at the end of
   prisma/schema.prisma (CRLF kept) and its own hand-written migration
   named with its date and track (e.g. `20261112100000_b_sim_ready`); it
   never changes another model. The lead checks the order at each merge
   (`migrate deploy`, then `migrate diff`: empty).
4. **No new dependency** (npm package) without the lead, and the owner if
   it costs money; the lockfile changes only through the lead.
5. **Test data.** The seed and fixtures only get new rows with names of the
   track's own; existing seed rows never change (other tests use them).
6. **Notes.** Each track writes only its own file, docs/tracks/<track>.md:
   its plan, its status, its questions for the owner, and the lessons it
   proposes. Only the lead edits OWNER_QUEUE, HANDOFF, STATUS, BUILD_PLAN
   and lessons.md.
7. **Branches.** Each track starts from main and takes main in again each
   morning (merges, never a force push on shared branches); main changes
   only here.
8. **Checks and GitHub minutes.** In its session a track runs lint, type
   check and unit tests; GitHub's full check (database and browser tests,
   about 18 minutes) runs only when the track says a feature is ready, plus
   once on main after each merge. About 12 full checks a week for three
   tracks: about 900 minutes of the 2,000 free a month (about 210 used so
   far in November, an estimate: the exact count needs a permission the
   GitHub tool lacks). If the minutes run short: fewer, larger merges;
   never a paid plan without the owner. The owner, 2026-11-08: one full
   check per deploy, on one branch holding everything for it; if the month
   is on track to run out before its end, tell the owner early (they would
   rather pay for GitHub Pro, 3,000 minutes, than stop checking).
9. **Proposals and outside steps** stay the owner's, as today: anything
   public (the Action's repository, pull requests to creators), spending,
   legal pages, robotheca.yaml's fields (spec/), deletions.

## The daily report

One message a day from the lead, at the end of the day (Paris), covering
every track:

1. **Decisions for you** (at the top): each with the options and the
   lead's recommendation.
2. **Ready for your go**: what passed GitHub's full check and waits to be
   merged or deployed.
3. **Per track**: done today (with screenshots for anything visible),
   tomorrow, any block, its target date still on time or not.
4. **Live**: deploys, data changes, GitHub minutes used.
5. **Next 3 items** overall.

The tracks write their part in docs/tracks/<track>.md on their branch; the
lead reads every branch and its checks to write the report.

## The secrets scan (2026-11-08)

Every line ever added in the repository's history (621 commits, all
branches, 293,220 lines) was checked for provider keys (Anthropic,
OpenAI-style, GitHub, AWS, Google, Slack, Stripe, Brevo, Scaleway),
private keys, tokens, passwords in addresses and in assignments, and for
files such as .env, keys and dumps. Nothing secret was found: the 7
matches are test words ("release-token", "user:pass", "must-not-leak",
"encrypted-access-token"), a Scaleway-shaped test key made of the letters A
to Q, and the sign-in form's development-only fallback, which the code
refuses in production. No .env file was ever committed (only
.env.example, placeholders). scripts/_check-auth.ts is in the repository
against CLAUDE.md's rule, with no secret in it (it prints yes/no checks):
removing it is the owner's decision (a deletion).

## The cloud's limits (Claude Code docs, read 2026-11-08)

- The repository's CLAUDE.md and .claude/rules load in cloud sessions;
  the owner's own ~/.claude/CLAUDE.md does not, so the briefs restate the
  rules that matter.
- Environment variables are visible to anyone using the environment: test
  values only. PostgreSQL 16 and Docker come installed; a setup script
  runs as root (apt works).
- GitHub's free plan cannot protect `main` on a private repository from a
  push: the briefs forbid it, every deploy is of a commit this computer
  checked, and `merge --ff-only` here fails if main moved elsewhere.

## To start

1. The owner installs the Claude GitHub App on Klajdi00/robotheca only,
   creates the environment, and opens one session per track with its
   brief (the steps are in the owner's report of 2026-11-08).
2. Each session works on its branch, writes its status in its
   docs/tracks/ file, and says there when a feature is ready; the lead runs
   GitHub's full check, reviews, and merges on the owner's go.
3. First report the evening of the first day.
