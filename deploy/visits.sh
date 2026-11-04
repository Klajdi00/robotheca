#!/bin/sh
# The daily visit count (scripts/visits.ts, the "visits" service), started
# by robotheca-visits.timer: yesterday's totals only, from Caddy's access
# log. Counting starts with 2026-10-24, the first full day /privacy
# describes it (the owner's go, 2026-10-23); the script itself refuses to
# count unless .env has VISITS_ENABLED=1.
# Each night adds one line to visits.log, OK or FAILED, which the server
# check (watch.sh) reads: a count that fails reaches the owner's alerts
# (26–29 October 2026 failed unnoticed).
cd /srv/robotheca || exit 1
day=$(date -u -d yesterday +%F)
if [ "$day" \< "2026-10-24" ]; then
  echo "visits: $day is before counting started (2026-10-24): nothing counted"
  exit 0
fi
docker compose run --rm -T visits
code=$?
if [ "$code" = 0 ]; then
  echo "$(date -u +%FT%TZ) OK $day" >> visits.log
else
  echo "$(date -u +%FT%TZ) FAILED $day (exit $code)" >> visits.log
fi
exit "$code"
