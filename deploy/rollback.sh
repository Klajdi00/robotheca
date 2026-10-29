#!/bin/sh
# Undo the last deploy in one step (the owner, 2026-10-29: "keep the previous
# version ready to restore in one step if anything goes wrong").
#
# Usage, on the server: sh /srv/robotheca/rollback.sh
#
# What it does: the image update.sh kept before building (robotheca-app:prev)
# and the code it kept (the newest app.prev-<date>) come back, the failed
# code is kept as app.rolledback-<date>, web and worker restart on the old
# image, then web2 once web answers, and the pages of both are checked. No
# rebuild: about a minute. The database is left as it is: when a deploy's
# migrations changed it, ask the owner before restoring its backup
# (update.sh). Every run is written to deploys.log.
set -eu
cd /srv/robotheca
prev=$(ls -dt app.prev-* 2>/dev/null | head -n 1 || true)
[ -n "$prev" ] || { echo "no app.prev-*: nothing to restore"; exit 1; }
docker image inspect robotheca-app:prev > /dev/null 2>&1 ||
  { echo "no robotheca-app:prev image: nothing to restore"; exit 1; }
STAMP=$(date -u +%Y%m%d-%H%M)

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

mv app "app.rolledback-$STAMP"
mv "$prev" app
docker image tag robotheca-app:prev robotheca-app:latest
docker compose up -d --force-recreate --no-deps web worker
answers 3000
docker compose up -d --force-recreate --no-deps web2
answers 3001
docker compose ps --format 'table {{.Service}}\t{{.Status}}'

failed=0
for port in 3000 3001; do
  for p in / /explore /terms /privacy /legal; do
    code=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port$p")
    echo "$port $p $code"
    [ "$code" = 200 ] || failed=1
  done
done

echo "$(date -u +%FT%TZ) rollback to $prev (failed code kept as app.rolledback-$STAMP) pages_ok=$((1 - failed))" >> deploys.log
if [ "$failed" = 1 ]; then echo "ROLLED BACK, BUT A PAGE DID NOT ANSWER 200"; exit 1; fi
echo ROLLBACK-DONE
