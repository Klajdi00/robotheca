#!/bin/sh
# The daily visit count (scripts/visits.ts, the "visits" service), started
# by robotheca-visits.timer: yesterday's totals only, from Caddy's access
# log. Counting starts with 2026-10-24, the first full day /privacy
# describes it (the owner's go, 2026-10-23); the script itself refuses to
# count unless .env has VISITS_ENABLED=1.
cd /srv/robotheca || exit 1
day=$(date -u -d yesterday +%F)
if [ "$day" \< "2026-10-24" ]; then
  echo "visits: $day is before counting started (2026-10-24): nothing counted"
  exit 0
fi
exec docker compose run --rm -T visits
