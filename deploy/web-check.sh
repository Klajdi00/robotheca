#!/bin/sh
# Checks that robotheca.org reaches only the live web containers: Caddy's
# "web" and "web2" (capacity fix 5, 2026-10-28) must each resolve to their
# own live container and nothing else (2026-10-21: a preview took the name
# "web" and was the live site for four days). If a name reaches anything
# else, stops (never removes) every robotheca-preview container and exits 1.
# Run after every deploy and after starting anything on the server:
#   sh /srv/robotheca/web-check.sh
cd /srv/robotheca || exit 1
failed=0
for name in web web2; do
  live=$(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' "robotheca-$name-1" 2>/dev/null)
  if [ -z "$live" ]; then
    echo "web-check FAILED: robotheca-$name-1 is not running"
    failed=1
    continue
  fi
  seen=$(docker compose exec -T caddy getent ahosts "$name" | awk '{print $1}' | sort -u | tr '\n' ' ')
  if [ "$seen" = "$live " ]; then
    echo "web-check OK: $name is $live only"
  else
    echo "web-check FAILED: $name is [$seen], live is $live: stopping the preview"
    docker ps -q --filter label=com.docker.compose.project=robotheca-preview | xargs -r docker stop
    failed=1
  fi
done
exit $failed
