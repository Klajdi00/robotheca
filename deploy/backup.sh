#!/bin/sh
# Nightly database backup of robotheca-1 to Scaleway Object Storage.
#
# Run by the systemd timer robotheca-backup.timer (deploy/README.md, 8.),
# or by hand: sh /srv/robotheca/backup.sh
#
# What it does: dumps the database, checks the dump reads back, encrypts it
# with the owner's age public key (the private key never comes to this
# server), and uploads it to a private Scaleway bucket in Paris whose
# lifecycle rule deletes each copy after 30 days. The Scaleway key can only
# add files (ObjectStorageObjectsWrite): it cannot read, list or delete
# them. It could overwrite a file whose exact name it knows, so each name
# ends with a random part that is written nowhere on this server. The
# working files in backups/nightly/ are replaced each night; nothing else
# is deleted. Each run adds one line to backups.log.
#
# Settings, in /srv/robotheca/backup.env (chmod 600, never committed):
#   AGE_RECIPIENT=age1...        the owner's public key (not a secret)
#   SCW_BUCKET=...               the bucket's name
#   SCW_ACCESS_KEY=...           the upload-only API key
#   SCW_SECRET_KEY=...
set -eu
cd /srv/robotheca
. ./backup.env
: "${AGE_RECIPIENT:?} ${SCW_BUCKET:?} ${SCW_ACCESS_KEY:?} ${SCW_SECRET_KEY:?}"
STAMP=$(date -u +%Y%m%d-%H%M)
mkdir -p backups/nightly
dump=backups/nightly/robotheca.dump
enc=backups/nightly/robotheca.dump.age
random=$(od -An -N8 -tx1 /dev/urandom | tr -d ' \n')
name="robotheca-$STAMP-$random.dump.age"

fail() {
  echo "$(date -u +%FT%TZ) FAILED $1" >> backups.log
  echo "backup FAILED: $1" >&2
  exit 1
}

docker compose exec -T db pg_dump -U robotheca -Fc robotheca > "$dump" || fail "pg_dump"
tables=$(docker compose exec -T db pg_restore --list < "$dump" | grep -c 'TABLE DATA') || true
[ "${tables:-0}" -gt 0 ] || fail "the dump does not read back"

age -r "$AGE_RECIPIENT" -o "$enc" "$dump" || fail "age"
sum=$(sha256sum "$enc" | cut -d' ' -f1)
size=$(stat -c %s "$enc")

# rclone reads its remote from these variables (no config file). Upload
# only: no bucket check, no listing, no reading before or after.
RCLONE_CONFIG_SCW_TYPE=s3 \
RCLONE_CONFIG_SCW_PROVIDER=Scaleway \
RCLONE_CONFIG_SCW_REGION=fr-par \
RCLONE_CONFIG_SCW_ENDPOINT=s3.fr-par.scw.cloud \
RCLONE_CONFIG_SCW_STORAGE_CLASS=STANDARD \
RCLONE_CONFIG_SCW_NO_CHECK_BUCKET=true \
RCLONE_CONFIG_SCW_NO_HEAD=true \
RCLONE_CONFIG_SCW_NO_HEAD_OBJECT=true \
RCLONE_CONFIG_SCW_ACCESS_KEY_ID="$SCW_ACCESS_KEY" \
RCLONE_CONFIG_SCW_SECRET_ACCESS_KEY="$SCW_SECRET_KEY" \
  rclone copyto "$enc" "scw:$SCW_BUCKET/$name" --no-check-dest --retries 3 ${RCLONE_FLAGS:-} \
  || fail "upload of robotheca-$STAMP"

# The log gives the date part of the name only (see the top of this file).
echo "$(date -u +%FT%TZ) OK robotheca-$STAMP-… $size bytes, $tables tables, sha256 $sum" >> backups.log
echo "backup OK: robotheca-$STAMP-… ($size bytes, $tables tables)"
