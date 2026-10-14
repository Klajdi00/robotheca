# Weekly discovery routine (approved 2026-10-15)

A cloud routine (Claude Code "routines"): it runs every Monday morning on
Anthropic's servers, with the owner's computer off, on the owner's Claude
subscription (no extra cost; it counts toward the subscription's usage). It
proposes the next batch; it never imports anything.

## Create it (the owner, once)

1. In Claude Code, signed in with the claude.ai account (not an API key),
   type `/schedule`, or open <https://claude.ai/code/routines> and choose
   **New routine**.
2. **Repository**: `Klajdi00/robotheca`.
3. **Schedule**: weekly, Monday 07:00, Europe/Paris.
4. **Network access**: Trusted (it includes GitHub). No connectors: remove
   any the form adds; no secrets are needed.
5. **Prompt**: paste the text below, unchanged.
6. Save. The first run can be started at once with **Run now** to check it.

Each run opens a session (claude.ai/code) and a pull request from a
`claude/` branch that adds `docs/batches/proposed-<date>.md`. Nothing is
imported until the owner approves the proposal and a batch is run
(`/import-batch`).

## The prompt

```
You run Robotheca's weekly discovery (docs/routines/weekly-discovery.md).
Read CLAUDE.md, .claude/rules/lessons.md, .claude/skills/import-batch/SKILL.md
and .claude/skills/check-licenses/SKILL.md first, and follow their rules
(sources, licenses, robots only, quality first).

1. Find open robots and robot software published or updated on GitHub in the
   last 7 days: GitHub search through the API (topics: robot-arm, quadruped,
   humanoid-robot, hexapod, rover, self-balancing-robot, open-hardware with
   robot; license-filtered searches such as license:cern-ohl-s-2.0 robot),
   the awesome lists named in docs/IMPORT_PLAN.md (discovery only), and new
   packages in ros/rosdistro. GitHub only: never Gitee, AtomGit, OSHWHub,
   Printables, Thingiverse, Hackaday.io or ProtoPedia. Respect GitHub's
   limits (search: 30 requests a minute).
2. Leave out every repository listed in data/known-repos.txt or in
   docs/batches/*.json (compare owner/repo without case).
3. For each candidate, read its license file text through the API (never
   GitHub's badge), check it is a real robot with build files (boards and
   modules are listed apart as "Parts and modules"), and note BOM, CAD,
   assembly guide, last commit and stars (a signal only).
4. Write docs/batches/proposed-<YYYY-MM-DD>.md: at most 100 robots, clear
   licenses first, each with its repository, type, licenses as read (file
   path), what makes it rebuildable, and doubts; then software candidates;
   then the boards and modules; then what was left out and why. Write no
   other file. Never run code from a repository.
5. Open a pull request with that file only, titled
   "Proposed batch <YYYY-MM-DD>". If nothing new was found, say so in the
   session and open no pull request.
```

## Keeping it right

- `data/known-repos.txt` comes from the real database: after each batch,
  run `npm run known:export` on the server and commit the file, so the
  routine does not propose robots Robotheca already has.
- To stop it: <https://claude.ai/code/routines>, then pause or delete it.
