#!/bin/sh
# Server alerts by email (the owner's capacity fix 6, 2026-10-28): every 5
# minutes (robotheca-watch.timer) this looks at the disk, the memory, the
# five containers, both web processes, last night's backup and last night's
# visit count (since 2026-11-04), and the build assistant's monthly budget
# (80% and the cap, since B10). When the list
# of problems changes, it sends one email to contact@robotheca.org through
# Brevo (the site's own sender): the problems, or "all clear" once they are
# gone. Nothing is sent while nothing changes, and at most 12 emails a day.
# UptimeRobot watches the site from outside (deploy/README.md, Uptime check).
#
#   sh /srv/robotheca/watch.sh            check, email if the list changed
#   sh /srv/robotheca/watch.sh --dry-run  print the problems and the email, send nothing
#   sh /srv/robotheca/watch.sh --test     send one test email
#
# Reads BREVO_API_KEY from .env and never prints it; the key goes to curl on
# its standard input, never on the command line. Writes watch.state (the
# last list) and watch.log (one line per email).
set -u
cd /srv/robotheca || exit 1
mode=${1:-}

DISK_MAX=85        # % of / used
MEM_MIN=500        # MB available
BACKUP_HOURS=30    # since the last good nightly backup
MAX_PER_DAY=12

problems=""
add() { problems="${problems}- $1
"; }

used=$(df -P / | awk 'NR==2 { sub("%", "", $5); print $5 }')
[ "$used" -ge "$DISK_MAX" ] && add "The disk is ${used}% full (the alarm is at ${DISK_MAX}%)."

avail=$(awk '/^MemAvailable:/ { print int($2 / 1024) }' /proc/meminfo)
[ "$avail" -lt "$MEM_MIN" ] && add "Only ${avail} MB of memory available (the alarm is under ${MEM_MIN} MB)."

for s in caddy db web web2 worker; do
  state=$(docker inspect -f '{{.State.Status}}' "robotheca-$s-1" 2>/dev/null || echo missing)
  [ "$state" = running ] || add "The $s container is $state."
done

for port in 3000 3001; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "http://127.0.0.1:$port/terms")
  [ "$code" = 200 ] || add "The web process on port $port answers $code (expected 200)."
done

last=$(tail -n 1 backups.log 2>/dev/null)
case "$last" in
  *" OK "*)
    at=$(date -u -d "${last%% *}" +%s 2>/dev/null || echo 0)
    hours=$(( ($(date -u +%s) - at) / 3600 ))
    [ "$hours" -ge "$BACKUP_HOURS" ] && add "The last good nightly backup is ${hours} hours old."
    ;;
  *) add "The last nightly backup did not succeed (backups.log: ${last:-empty})." ;;
esac

# The nightly visit count (visits.sh), once it has written its first line.
last=$(tail -n 1 visits.log 2>/dev/null)
case "$last" in
  "") ;;
  *" OK "*)
    at=$(date -u -d "${last%% *}" +%s 2>/dev/null || echo 0)
    hours=$(( ($(date -u +%s) - at) / 3600 ))
    [ "$hours" -ge "$BACKUP_HOURS" ] && add "The last nightly visit count is ${hours} hours old."
    ;;
  *) add "The last nightly visit count did not succeed (visits.log: $last)." ;;
esac

# The Anthropic credit (the owner, 2026-11-04: guides, AI descriptions and
# the import pre-fill must never stop without warning). Estimated from the
# site's own record of each call (LlmSpend: Claude models, in dollars)
# since the top-up written by hand in anthropic-credit.conf
# (CREDIT_USD=17, CREDIT_SINCE=2026-11-04T10:15:00Z). One alert when the
# estimate falls under CREDIT_MIN; the wording stays the same so it is
# sent once, not at every cent.
CREDIT_MIN=5
conf=${CREDIT_CONF:-anthropic-credit.conf}
if [ -f "$conf" ]; then
  CREDIT_USD=0
  CREDIT_SINCE=2100-01-01
  case "$conf" in
    /*) . "$conf" ;;
    *) . "./$conf" ;;
  esac
  spent=$(docker compose exec -T db psql -U robotheca -d robotheca -tAc \
    "SELECT coalesce(sum(amount), 0) FROM \"LlmSpend\" WHERE currency = 'USD' AND model LIKE 'claude%' AND \"createdAt\" >= '$CREDIT_SINCE'" 2>/dev/null)
  if awk -v c="$CREDIT_USD" -v s="${spent:-0}" -v m="$CREDIT_MIN" 'BEGIN { exit !(c - s < m) }'; then
    add "Less than \$$CREDIT_MIN of Anthropic credit is left, by the site's own count since the top-up of $CREDIT_SINCE: top it up before guides, AI descriptions and the import pre-fill stop."
  fi
fi

# The build assistant's monthly budget (track A, B10, the owner's yes of
# 2026-11-08): one alert at 80% of the cap, another once it is reached
# (the assistant then rests until the 1st). The same count as the site's
# own check before every call (src/lib/llm/spend.ts assistantSpentEur):
# LlmSpend, scope "assistant", in euros, since the 1st of the month (UTC);
# the cap is ASSISTANT_BUDGET_EUR in .env, 7 when unset (assistantBudgetEur).
# The wording names the cap, never the amount spent, so each alert is sent
# once; the new month's first check finds nothing and sends "all clear".
ASSISTANT_ALERT_PERCENT=80
budget=$(sed -n 's/^ASSISTANT_BUDGET_EUR=//p' .env | head -n 1 | tr -d '"[:space:]')
awk -v b="${budget:-x}" 'BEGIN { exit !(b ~ /^[0-9]+(\.[0-9]+)?$/ && b > 0) }' || budget=7
spent=$(docker compose exec -T db psql -U robotheca -d robotheca -tAc \
  "SELECT coalesce(sum(amount), 0) FROM \"LlmSpend\" WHERE scope = 'assistant' AND currency = 'EUR' AND \"createdAt\" >= date_trunc('month', now() AT TIME ZONE 'UTC')" 2>/dev/null | tr -d '[:space:]')
level=$(awk -v s="${spent:-x}" -v b="$budget" -v p="$ASSISTANT_ALERT_PERCENT" \
  'BEGIN { if (s !~ /^[0-9]+(\.[0-9]+)?$/) print "unknown"; else if (s >= b) print "cap"; else if (s >= b * p / 100) print "near"; else print "ok" }')
case "$level" in
  cap) add "The build assistant has used all of this month's €$budget budget and rests until the 1st of next month (ASSISTANT_BUDGET_EUR in .env)." ;;
  near) add "The build assistant has used ${ASSISTANT_ALERT_PERCENT}% of this month's €$budget budget. At €$budget it rests until the 1st of next month (ASSISTANT_BUDGET_EUR in .env)." ;;
esac

# Software licence files that changed after a person's review (the owner,
# 2026-11-04): the page keeps the reviewed licence until it is reviewed
# again (src/lib/software/check.ts).
changed=$(docker compose exec -T db psql -U robotheca -d robotheca -tAc \
  "SELECT count(*) FROM \"Software\" WHERE \"licenseSources\" ? 'changedSinceReview'" 2>/dev/null | tr -d '[:space:]')
case "$changed" in
  ''|0) ;;
  *[!0-9]*) ;;
  *) add "Licence changed: check again. $changed software entries have a licence file that changed after your review; the pages keep the licence you reviewed. See /admin/software." ;;
esac

# The scout's daily run (track B, src/lib/scout/job.ts), once it has run
# once: its last run failed, or none has finished well for over a day.
# The run's own error stays in the worker's log (its text could break the
# email), so the alert only points there. Only while SCOUT=on in .env: the
# lead's one trial run of 2026-11-08 left a run behind with the scout off.
scout_on=$(sed -n 's/^SCOUT=//p' .env | head -n 1 | tr -d '"')
if [ "$scout_on" = on ]; then
  scout=$(docker compose exec -T db psql -U robotheca -d robotheca -tA -F ' ' -c \
    "SELECT coalesce((SELECT CASE WHEN ok THEN 't' WHEN ok IS NULL THEN 'r' ELSE 'f' END FROM \"ScoutRun\" ORDER BY \"startedAt\" DESC LIMIT 1), 'none'), coalesce((SELECT floor(extract(epoch FROM now() - max(\"finishedAt\")) / 3600)::int FROM \"ScoutRun\" WHERE ok), -1)" 2>/dev/null)
  scout_last=${scout%% *}
  scout_hours=${scout##* }
  case "$scout_last" in
    f) add "The scout's last daily run failed: see the worker's log (docker compose logs worker)." ;;
  esac
  case "$scout_last:$scout_hours" in
    none:*|r:-1|*:) ;;
    *:-1) add "The scout has not finished a daily run yet: see the worker's log." ;;
    *) [ "$scout_hours" -ge "$BACKUP_HOURS" ] 2>/dev/null && add "The scout has not finished a daily run for ${scout_hours} hours." ;;
  esac
fi

# The weekly look at each robot's repository (track B,
# src/lib/updates/weekly.ts): robots whose repository answered 404 or
# under another address at their last look. Their pages are unchanged; a
# person decides (the lead, 2026-11-09: Thing Tendon Hand's was gone for
# weeks, unnoticed). Only while WEEKLY_UPDATES=on in .env.
weekly_on=$(sed -n 's/^WEEKLY_UPDATES=//p' .env | head -n 1 | tr -d '"')
if [ "$weekly_on" = on ]; then
  repos=$(docker compose exec -T db psql -U robotheca -d robotheca -tAc \
    "SELECT count(*) FROM (SELECT DISTINCT ON (\"robotId\") outcome FROM \"RobotUpdate\" ORDER BY \"robotId\", \"createdAt\" DESC) last WHERE outcome IN ('gone', 'moved')" 2>/dev/null | tr -d '[:space:]')
  case "$repos" in
    ''|0) ;;
    *[!0-9]*) ;;
    1) add "1 robot's repository is gone or has moved: its page is unchanged until you decide. See /admin/scout." ;;
    *) add "$repos robots' repositories are gone or have moved: their pages are unchanged until you decide. See /admin/scout." ;;
  esac
fi

# The email, through Brevo's API (the same account as the sign-in emails).
send() {
  key=$(sed -n 's/^BREVO_API_KEY=//p' .env | head -n 1 | tr -d '"')
  [ -n "$key" ] || { echo "no BREVO_API_KEY in .env: nothing sent"; return 1; }
  text=$(printf '%s' "$2" | sed 's/\\/\\\\/g; s/"/\\"/g' | awk '{ printf "%s\\n", $0 }')
  json="{\"sender\":{\"name\":\"Robotheca server\",\"email\":\"no-reply@robotheca.org\"},\"to\":[{\"email\":\"contact@robotheca.org\"}],\"subject\":\"$1\",\"textContent\":\"$text\"}"
  code=$(printf 'header = "api-key: %s"\n' "$key" | curl -s -o /dev/null -w '%{http_code}' --max-time 20 \
    --config - -H 'content-type: application/json' -X POST -d "$json" https://api.brevo.com/v3/smtp/email)
  echo "$(date -u +%FT%TZ) email \"$1\": Brevo answered $code" >> watch.log
  echo "email \"$1\": Brevo answered $code"
  [ "$code" = 201 ]
}

now=$(date -u '+%d %b %Y %H:%M UTC')
footer="Checked on robotheca-1 at $now. This email comes only when something changes; the next one says when it is fixed. What to do: docs/RELIABILITY_PLAN.md and deploy/README.md."

if [ "$mode" = --test ]; then
  send "Robotheca: server alerts are on" "This is a test. Every 5 minutes the server checks the disk, the memory, the five containers, both web processes, the nightly backup and the nightly visit count, and writes here when something goes wrong.

Right now:
${problems:-- nothing wrong.}
$footer"
  exit $?
fi

# Both lists without their last line break, so they compare as they are.
before=$(cat watch.state 2>/dev/null)
current=$(printf '%s' "$problems")
if [ -n "$current" ]; then
  count=$(printf '%s' "$problems" | grep -c '^- ')
  subject="Robotheca: $count problem(s) on the server"
  body="Something needs a look:
${problems}
$footer"
else
  subject="Robotheca: all clear again"
  body="Everything the server checks is fine again.

$footer"
fi

if [ "$mode" = --dry-run ]; then
  echo "before: ${before:-(nothing)}"
  echo "now: ${current:-(nothing)}"
  [ "$current" = "$before" ] && echo "unchanged: no email" || printf 'would send "%s":\n%s\n' "$subject" "$body"
  exit 0
fi

[ "$current" = "$before" ] && exit 0
today=$(date -u +%F)
sent=$(grep -c "^$today.* email " watch.log 2>/dev/null || true)
if [ "${sent:-0}" -ge "$MAX_PER_DAY" ]; then
  echo "$(date -u +%FT%TZ) not sent (${MAX_PER_DAY} emails today): $subject" >> watch.log
else
  send "$subject" "$body" || true
fi
printf '%s' "$current" > watch.state
