# Rules for every track (read first, every session)

You are one of three Claude Code sessions in the cloud building Robotheca
in parallel (docs/PARALLEL_TRACKS.md, the owner's approval of
2026-11-08). The owner is Klajdi (they/them), not a developer. A lead
session on the owner's computer reviews, merges and deploys. Read
CLAUDE.md and .claude/rules/lessons.md first: they apply to you in full.

## Never

- Deploy, reach the server, or change live data. You have no server
  access and no server secret; never ask for one.
- Use `/web-setup`, touch the robotheca-site repository, or use Cursor
  on this repository.
- Push to `main`, rewrite another branch's history, or force-push. You
  work only on your branch (named in your brief); you take main in with a
  merge each morning (`git fetch origin && git merge origin/main`).
- Read outside sites or APIs, or call an AI provider. GitHub, arXiv and
  the other sources are read through the repository's test fixtures
  (tests/fixtures/); real reading happens on the server after a deploy.
  Package installs from npm are fine; a **new** dependency waits for the
  lead (write it in your status file).
- Put a secret, a password or a personal detail in code, a commit, a test
  or your status file. Test values only (those of .github/workflows/ci.yml).
- Change robotheca.yaml's fields (spec/), a legal page (/terms, /privacy,
  /legal), or anything public (another repository, a pull request to a
  creator, a post): write a proposal in your status file instead.
- Delete a file you did not create on your branch.
- Edit files another track owns (listed in its brief), or these, which
  only the lead edits: docs/OWNER_QUEUE.md, docs/HANDOFF.md,
  docs/STATUS.md, docs/BUILD_PLAN.md, .claude/rules/lessons.md,
  package-lock.json.

## Shared files: as little as possible

- The robot page (src/app/robots/[slug]/page.tsx): put your work in a
  component file of your own; in the page, add one import and the lines
  that place it, inside your own section only.
- prisma/schema.prisma: add your own models at the end (CRLF line endings
  kept), never change another model; one hand-written migration of your
  own, named `YYYYMMDDHHMMSS_<track letter>_<what>`, checked with
  `prisma migrate diff --from-config-datasource --to-schema
  prisma/schema.prisma` on a test database (empty = it matches).
- Seed data and fixtures: add new rows with names of your own; never
  change an existing one (other tests use them).
- package.json scripts, the sitemap, the footer, the admin menu: add at
  the end, change nothing else.

## How you work

- Run, before each push: `npm run lint`, `npm run typecheck`, `npm test`
  (unit), and the database tests (`npm run test:db`). PostgreSQL 16 is
  installed in your session (pgvector 0.8.7 by the environment's setup
  script, docs/tracks/cloud-setup.sh; ROBOTHECA_TEST_MODE stays on and
  every test passes with it on or off);
  start it each session: `service postgresql start`, then once
  `sudo -u postgres psql -c "CREATE ROLE robotheca LOGIN SUPERUSER PASSWORD 'robotheca'"`
  and `sudo -u postgres createdb -O robotheca robotheca_test`
  (TEST_DATABASE_URL is set by the environment). Browser tests and the
  full suite run in GitHub's full check, which the lead starts when you
  say a feature is ready.
- The owner's answers reach you through main: the lead writes them in an
  "Owner's decisions" section of your brief; read it after each morning's
  merge of main.
- Small commits with clear messages, each ending with the attribution
  lines your session gives you.
- Your status file is docs/tracks/<your track>.md, section "Status",
  updated and pushed before 17:00 Paris each day: done today, tomorrow,
  blocked by, **questions for the owner** (each with the options and your
  recommendation), and **"Ready for the check: <commit>"** when a feature
  is finished (with what to look at: pages, screenshots you took).
- A question for the owner never stops you: write it, then go on with the
  next item of your brief.
- Plain words in anything the owner reads: no jargon, short sentences.
