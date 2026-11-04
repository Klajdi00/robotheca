#!/bin/sh
# Update robotheca-1 to new code: the /deploy skill's "app" path.
#
# A production deployment: run it only after the owner's go, in their own
# words, for THIS deployment (the owner, 2026-10-15: "keep asking me before
# each production deploy"). Never from a routine or a hook.
#
# Usage, on the server, after `scp robotheca-app.tar deploy/update.sh
# robotheca:/srv/robotheca/` (the archive: `git archive --format=tar
# --prefix=app/ -o robotheca-app.tar <commit>`):
#   sh /srv/robotheca/update.sh <commit>
#
# What it does: a database backup first (and checks it reads back), the
# previous image kept as robotheca-app:prev and the previous code as
# app.prev-<date> (sh rollback.sh brings both back), the image rebuilt, migrations run
# by the migrate service, web and worker restarted (they read .env again),
# then web2 once web answers (capacity fix 5: Caddy sends visitors to the
# process that answers, so the site stays up), then the pages of both and
# the worker's health checked. Caddy is left as it is.
# Every run is written to deploys.log. It stops at the first error; if a
# migration fails, report and ask the owner before restoring the backup.
set -eu
commit=${1:?usage: sh update.sh <commit>}
cd /srv/robotheca
test -f robotheca-app.tar || { echo "robotheca-app.tar is missing"; exit 1; }
STAMP=$(date -u +%Y%m%d-%H%M)
mkdir -p backups

backup="backups/pre-deploy-$STAMP.dump"
docker compose exec -T db pg_dump -U robotheca -Fc robotheca > "$backup"
tables=$(docker compose exec -T db pg_restore --list < "$backup" | grep -c 'TABLE DATA')
echo "backup: $backup, $(stat -c %s "$backup") bytes, $tables tables with data"
[ "$tables" -gt 0 ] || { echo "the backup does not read back: stopping"; exit 1; }

# Waits until the web process on this port answers (60 s at most).
answers() {
  i=0
  while [ $i -lt 30 ]; do
    [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$1/terms")" = 200 ] && return 0
    sleep 2
    i=$((i + 1))
  done
  echo "the web process on port $1 did not answer in 60 s"
  return 1
}

# The image running now, kept for a one-step rollback (rollback.sh, the
# owner, 2026-10-29), with the code kept just below.
docker image tag robotheca-app robotheca-app:prev
mv app "app.prev-$STAMP"
tar -xf robotheca-app.tar
docker compose build migrate
docker compose up -d --force-recreate web worker
answers 3000
docker compose up -d --force-recreate --no-deps web2
answers 3001
docker compose ps --format 'table {{.Service}}\t{{.Status}}'
docker compose logs migrate 2>&1 | grep -v "npm notice" | tail -4

failed=0
for port in 3000 3001; do
  for p in / /explore /terms /privacy /legal /bot /.well-known/security.txt; do
    code=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port$p")
    echo "$port $p $code"
    [ "$code" = 200 ] || failed=1
  done
done
docker compose exec -T worker node -e "fetch('http://127.0.0.1:3199/health').then(r=>r.text()).then(t=>console.log('worker', t))"

echo "$(date -u +%FT%TZ) $commit backup=$backup pages_ok=$((1 - failed))" >> deploys.log
if [ "$failed" = 1 ]; then echo "DEPLOYED, BUT A PAGE DID NOT ANSWER 200"; exit 1; fi

# The disk, after a good deploy only (the owner, 2026-10-21): the build
# cache back to 5 GB (it grew ~3 GB a deploy, 47 GB by then), and the 5
# newest local dumps kept, plus the 2 newest pre-deploy dumps whatever their
# age (the owner, 2026-10-23: a deploy can always be undone); Scaleway keeps
# 30 days of nightly backups.
docker builder prune -f --max-used-space 5gb > /dev/null
keep=$( { ls -t backups/*.dump | head -n 5; ls -t backups/pre-deploy-*.dump | head -n 2; } | sort -u)
ls -t backups/*.dump | while read -r dump; do
  if ! printf '%s\n' "$keep" | grep -qxF "$dump"; then
    rm -- "$dump"
    echo "removed old backup $dump"
  fi
done
# Old app images left untagged by earlier deploys (the owner's yes,
# 2026-11-04: 14 of them had filled the disk to 91%). Untagged images only:
# robotheca-app (running) and robotheca-app:prev (for rollback.sh) are
# tagged and always stay, and Docker never removes an image a container
# uses. Only this project's builds run on this server.
echo "old images: $(docker image prune -f | tail -n 1)"
echo "disk: $(df -h / | tail -1)"
echo DEPLOY-DONE
