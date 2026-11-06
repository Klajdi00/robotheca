---
name: deploy
description: Deploy Robotheca to the Hetzner server (website, worker, PostgreSQL, Caddy) or update the static pages on GitHub Pages, with the checks before and after. Only when the owner asks for a deployment.
disable-model-invocation: true
argument-hint: [first | app | pages]
---

# Deploy to the server

A deployment publishes something public: the owner's go, in their own words,
for this deployment. The full procedure and its reasons are in
`deploy/README.md`; this is the checklist. The server is `ssh robotheca`
(`/srv/robotheca`); its secrets are in `/srv/robotheca/.env` only.

## Never
- print `.env`, copy it off the server, or put a secret in the image or the repository;
- restore a development dump over the production database after the first
  deployment: from then on, production's data is the one that counts;
- `docker compose down -v`, `docker volume rm` or `docker system prune` (they
  delete data): deleting needs the owner's go;
- touch the mail DNS records (MX, SPF, DKIM, DMARC, Brevo's);
- start or stop anything on the server that is not in `compose.yaml`.

## Before (every deployment)
1. On `main`, clean tree, pushed.
2. The full check passed on GitHub for this commit (the owner, 2026-11-06):
   as Klajdi00, `gh workflow run ci.yml --ref main`, then `gh run list
   --workflow ci.yml --event workflow_dispatch --limit 1` and `gh run view
   <id>` until all three jobs passed on this commit's sha. If the free
   minutes are used up (the jobs fail in seconds with a billing message),
   `npm run check:all` here is the result, and the owner is told. The
   migrations to ship are committed (`npx prisma migrate status` against a
   test database).
3. Note what changes for visitors and any new `.env` value (`deploy/env.example`).

## first: the first deployment (public beta step 9)
Follow `deploy/README.md`, "The app, the worker and the database": the release
copy (`npm run release:db`, the data check must pass), `git archive`, `scp`
with the newest `release/robotheca-<date>.dump`, `.env` filled by the owner
on the server, `docker compose build migrate`, `up -d db`, `pg_restore`, the data
check on the server ("No local test data"), `docker compose up -d`. Then the
checks below through `ssh -L 3000:127.0.0.1:3000 robotheca` until the move.

## app: an update
Ask the owner before EACH production deployment, even right after another
one (the owner, 2026-10-15): say what changes and that a backup comes
first; deploy only on their "yes" for this one.
1. From the computer, in PowerShell (Git Bash's ssh cannot reach the key):
   `git archive --format=tar --prefix=app/ -o <scratch>/robotheca-app.tar <commit>`,
   then `scp -i ~/.ssh/robotheca_hetzner <scratch>/robotheca-app.tar deploy/update.sh robotheca@5.75.255.4:/srv/robotheca/`
   (add `deploy/compose.yaml` and `deploy/Caddyfile` when they changed).
2. `ssh -i ~/.ssh/robotheca_hetzner robotheca@5.75.255.4 "sh /srv/robotheca/update.sh <commit>"`:
   a backup that must read back, the previous code kept, the image rebuilt,
   migrations, web and worker restarted, pages and worker checked, a line in
   `deploys.log`, then (after a good deploy only) old backups rotated and
   untagged old app images removed (`docker image prune`, the owner's yes
   of 2026-11-04: the running image and `:prev` always stay). It ends with
   `DEPLOY-DONE`.
If a migration fails: stop, report, and ask before restoring the backup.

## pages: the static pages (until the move)
The public repository Klajdi00/robotheca-site (a clone in the scratchpad):
copy the changed files of `site/`, never `CNAME`; commit with
`111288974+Klajdi00@users.noreply.github.com`; push with
`git -C <path to robotheca-site> push` (a command that names the folder, so
the owner's "ask before pushing robotheca-site" rule sees it); check the
live page.

## After
- Home, Explore, a robot page, a robot's 3D, `/.well-known/security.txt`,
  `/terms`, `/privacy`, and a local test robot's address (404) answer as
  expected; the worker's health answers; no errors in `docker compose logs`.
- After the move: `https://robotheca.org` and `www` with Let's Encrypt
  certificates, `http://` redirected, the security headers (`curl -sI`).
- Update `docs/STATUS.md` and report: commit, what changed, checks, anything odd.
