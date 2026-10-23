# Visits job with least privilege (PLAN, for the owner)

**STATUS: APPLIED 2026-10-23 15:17 UTC with the owner's go (config
backups Caddyfile.bak-20261023-151714, compose.yaml.bak-20261023-151714).
Checked right after: /data/logs is 2750 root:10123 and every log file 0640
root:10123; Caddy restarted and keeps writing; the site, the www redirect
and web-check answered; the job runs as node (uid 1000, groups 1000 and
10123), reads the current and a rolled log, and cannot write. Still to
check: step 6, after the midnight roll and the 00:20 runs.**

## Today

Caddy (root in its container) writes the access logs to
`/data/logs/` with mode 0600, owner and group root; the folder is 0700.
The visits job (compose service `visits`, deploy/compose.yaml) therefore
runs as root (`user: "0:0"`), with the log volume mounted read-only.

## The change

Caddy's file output has a `mode` option ("0640 … read/write access to
file's owner, only read access to the group", Caddy's log directive docs,
read 2026-10-23); a Caddy restart applies it, not a reload.

1. **A dedicated group, by number:** gid 10123 ("visits log readers"),
   used only for this; no user on the host is in it.
2. **The log folder:** once, as root in the Caddy container:
   `chgrp 10123 /data/logs`, `chmod 2750 /data/logs` (the setgid bit makes
   every new file in it take group 10123), and the existing files
   `chgrp 10123` + `chmod 0640`.
3. **Caddy:** `mode 0640` in both file outputs of deploy/Caddyfile (the
   access log and Caddy's own messages); then one Caddy restart (a few
   seconds). Config backed up first, as for the 2026-10-23 fix.
4. **The visits job:** `user: "1000:1000"` (the image's `node` user) with
   `group_add: ["10123"]`, instead of `user: "0:0"`; the read-only mount
   stays. compose.yaml backed up first, then copied from the repository.
5. **Checks right after:** as the job's user, the job can list and read
   the logs and cannot write to them; Caddy keeps writing; the site, the
   www redirect and web-check answer.
6. **Check the next day:** the files rolled at midnight (and compressed)
   keep group 10123 and mode 0640, and the 00:20 count of 2026-10-24
   succeeds. If a rolled file lost its group, the job would fail to read
   it: then step 4 goes back to `user: "0:0"` until it is solved.

## Effort and risk

About 30 minutes, plus the check the next morning. One Caddy restart (a
few seconds). Nothing about visitors changes: the same files, the same 7
days. Rollback: the two config backups and `user: "0:0"`.
