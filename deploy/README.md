# robotheca.org: hosting

## Now: the static pages on GitHub Pages (decided 2026-10-09)

To keep costs at zero until the app needs a server, robotheca.org is the
static pages in `site/` (coming soon, `/bot`, `/privacy`, `/legal`), served
for free by GitHub Pages from the public repository `Klajdi00/robotheca-site`.
That repository holds only the pages, the stylesheet, `CNAME` and
`.nojekyll` (GitHub serves the files as they are); this one stays private.
Its commits use the owner's GitHub noreply address, not their own email,
and its issues and wiki are off: contact goes through
contact@robotheca.org. Codeberg Pages was ruled out: its terms forbid projects
mostly written by AI tools.

GitHub Pages cannot send headers of our choosing, so each page carries its
content security policy and referrer policy in `<meta>` tags. GitHub logs
visitors' IP addresses for security; the privacy page says so.

### Setting it up

Steps marked **(you)** need the owner's accounts. Steps 1–5 done on
2026-10-10, and most of step 6: robotheca.org is online over HTTPS (Let's
Encrypt), and `http://robotheca.org` and `http://www.robotheca.org` redirect
to `https://robotheca.org/`. Mail still arrives (the owner's test email
to contact@robotheca.org, 2026-10-10). Still to do:
`https://www.robotheca.org`, which shows a
certificate warning: GitHub's certificate covers only `robotheca.org`
(issued 2026-10-10 17:34 UTC, while some resolvers still had the old `www`
record). GitHub's DNS check passed for both names at 18:25 UTC, and
removing and re-adding the domain twice did not get a new certificate.
The owner's rule (2026-10-10): no more tries that day, to stay clear of
Let's Encrypt's rate limits; one more remove-and-re-add after 24 hours.
That last try, on 2026-10-11 at 19:03 UTC, failed too: both public
resolvers (Google, Cloudflare) gave the `www` CNAME to `klajdi00.github.io`
and no old address, GitHub's own check found `www` valid and eligible for
HTTPS, yet after 30 minutes GitHub had not even asked for a new
certificate (still "approved" for `robotheca.org` alone) and `www` still
served GitHub's generic one. No more tries (the owner's rule). The
owner's choice (2026-10-11): wait for the move to the Hetzner server (beta
step 10), where Caddy gets certificates for both names. Everything else still works: HTTPS is enforced,
`http://robotheca.org` and `http://www.robotheca.org` redirect to
`https://robotheca.org/`, which answers 200.

Keep the repository public: on GitHub's free plan, making it private
takes the site down at once, and making it public again does not bring it
back. Publish it again (Settings → Pages: branch `main`, folder `/`, custom
domain `robotheca.org`, then **Enforce HTTPS**). This happened on
2026-10-10.

Removing and re-adding the custom domain makes GitHub commit "Delete
CNAME" and "Create CNAME" to the repository (with the noreply address):
pull before the next push.

1. **(you)** GitHub → Settings → Pages → **Add a domain** → `robotheca.org`.
   Add the TXT record GitHub shows (`_github-pages-challenge-klajdi00`) at
   OVHcloud, then **Verify**. This stops other GitHub accounts from using
   the domain.
2. **(you)** Google Search Console → **Add property** → **Domain** →
   `robotheca.org`. Add the `google-site-verification=…` TXT record on the
   domain itself (next to SPF and `brevo-code`, which stay as they are),
   then **Verify**.
3. **(you)** Give the host the publisher's identity (below), before the
   pages go online: the legal notice says it has been given.
4. Create `Klajdi00/robotheca-site`, push `site/` without `README.md`, and
   publish it from `main` (root) with the custom domain `robotheca.org`.
5. **(you)** DNS at OVHcloud (below).
6. Once GitHub has its certificate, turn on **Enforce HTTPS** (the
   certificate can take up to a day; here it took a few minutes). Checks: `/`, `/bot/`, `/privacy/` and
   `/legal/` load; `http://` and `www.` redirect to `https://robotheca.org/`;
   the certificate is from Let's Encrypt; mail to contact@robotheca.org
   still arrives.
7. **(you)** Google Cloud console → Google Auth Platform → **Branding**: app
   name Robotheca, support email contact@robotheca.org, home page
   `https://robotheca.org`, privacy page `https://robotheca.org/privacy/`,
   authorized domain `robotheca.org`. Then **Audience → Publish app**, and
   submit brand verification. The redirect address
   `https://robotheca.org/api/auth/callback/google` is added when the app
   is hosted.

### The publisher's identity, given to the host

The publisher (Klajdi Haka, a private individual publishing on a
non-professional basis) keeps the postal address and phone number off the
site. French law allows this on condition that the host has them (LCEN, law
no. 2004-575 of 21 June 2004, art. 1-1, II): surname, first names, home
address, phone number. GitHub has no form for this, so the owner writes to
GitHub Support (<https://support.github.com/contact>, signed in as
Klajdi00) and keeps the ticket confirmation as proof. If the publisher
becomes the owner's micro-entreprise (before any paid feature or affiliate
link), the address and phone go on the legal notice instead.

### DNS at OVHcloud

**Web Cloud → Domain names → robotheca.org → DNS zone**:

| Name | Type | Value | Replaces |
|---|---|---|---|
| `robotheca.org` | A | `185.199.108.153` | A `213.186.33.5` (OVHcloud's parking page), deleted |
| `robotheca.org` | A | `185.199.109.153` | |
| `robotheca.org` | A | `185.199.110.153` | |
| `robotheca.org` | A | `185.199.111.153` | |
| `robotheca.org` | AAAA | `2606:50c0:8000::153` | |
| `robotheca.org` | AAAA | `2606:50c0:8001::153` | |
| `robotheca.org` | AAAA | `2606:50c0:8002::153` | |
| `robotheca.org` | AAAA | `2606:50c0:8003::153` | |
| `www.robotheca.org` | CNAME | `klajdi00.github.io.` | A `213.186.33.5`, deleted first (a CNAME must be the name's only record) |
| `robotheca.org` | CAA | `0 issue "letsencrypt.org"` | |
| `_github-pages-challenge-klajdi00` | TXT | the value GitHub shows | |
| `robotheca.org` | TXT | `google-site-verification=…` | |

GitHub answers on `www.robotheca.org` and redirects it to
`https://robotheca.org/`. Leave every mail record as it is: MX, the TXT
records (SPF, DKIM, `brevo-code`, `_dmarc`) and the `brevo1`/`brevo2`
`_domainkey` CNAMEs (docs/EMAIL_DNS.md). The old records have a TTL of one
hour.

### Updating the pages

Edit `site/` here, then copy it into a clone of `Klajdi00/robotheca-site`
(without `README.md`, with `.nojekyll` and `.well-known/`), commit with the noreply address
(`git config user.email <id>+Klajdi00@users.noreply.github.com` in that
clone) and push: GitHub publishes within a minute or two.

## Later: the Hetzner server (decided 2026-10-07, postponed 2026-10-09)

When the app, the worker and PostgreSQL go online (public beta or launch),
or uploads (Phase 10) need ClamAV, one Hetzner Cloud server in Germany runs
everything:

| | |
|---|---|
| Server | CX33: 4 vCPU, 8 GB, 80 GB disk, 20 TB traffic, Ubuntu 26.04 LTS. Out of stock on 2026-10-09; the fallback is CAX21 (Arm64, 4 vCPU, 8 GB, 80 GB), on which the STEP conversion, the glTF tools, sharp, Prisma, ClamAV (`clamav/clamav-debian` image; `clamav/clamav` is amd64 only) and YARA-X were tested |
| Cost, excl. VAT (prices of 2026-06-15) | CX33: €8.49 + IPv4 €0.50 + Hetzner backups (20%) €1.70 = **€10.69/month**; CAX21: €10.49 + €0.50 + €2.10 = €13.09 |
| Backups | Hetzner's daily disk backups (7 kept), plus, once PostgreSQL is here, a nightly encrypted database dump to Scaleway Object Storage |
| HTTPS | Caddy, with Let's Encrypt certificates it renews itself |
| DNS | at OVHcloud, where the domain is |

Done on 2026-10-09: the Hetzner account (two-factor on), the project, the
SSH key and the firewall (steps 1–3 below). Done on 2026-10-15 by the
owner: the server **robotheca-1**, a CAX21 (Arm64, 4 vCPU, 8 GB, 80 GB) in
Falkenstein, Ubuntu 26.04, firewall `robotheca-web`, key `klajdi-pc`,
cloud-init applied, **no Hetzner backups** (the nightly encrypted dump to
Scaleway is the backup). IPv4 5.75.255.4, IPv6 2a01:4f8:c012:2a65::1 (its
/64's `::1`). CX33 was out of stock everywhere in Germany and Finland. Moving robotheca.org to the server then means replacing the
GitHub Pages records above with the server's addresses; the CAA record
stays.

Files here:

- `cloud-init.yaml`: the first boot (admin user with SSH keys only, no root
  login, daily security updates, fail2ban, Docker, swap);
- `compose.yaml` and `Caddyfile`: what runs on the server, in
  `/srv/robotheca`.

Secrets never go in this folder or in the repository.

### Setting it up, step by step

Steps marked **(you)** need your accounts or your keys; I do the checks.

#### 1. Hetzner account (you)

1. Sign up at <https://accounts.hetzner.com/signUp>. Hetzner may ask for an
   ID check or a first payment before you can create servers.
2. Turn on two-factor authentication for the account.
3. In the Cloud Console (<https://console.hetzner.com>), create a project
   named **Robotheca**.

#### 2. Your SSH key (you, in your own PowerShell window)

```powershell
ssh-keygen -t ed25519 -f "$HOME\.ssh\robotheca_hetzner" -C "robotheca-hetzner"
```

Choose a passphrase and keep it in your password manager. The file
`robotheca_hetzner` (without `.pub`) is the private key: it never leaves
your computer. `robotheca_hetzner.pub` is the public key, safe to share.

So you don't type the passphrase at every connection (and so I can run the
checks), load the key into Windows' SSH agent. In PowerShell **as
administrator**, once:

```powershell
Get-Service ssh-agent | Set-Service -StartupType Automatic
Start-Service ssh-agent
```

Then in a normal PowerShell window, after each Windows restart:

```powershell
ssh-add "$HOME\.ssh\robotheca_hetzner"
```

#### 3. Key and firewall in the Hetzner project (you)

1. **Security → SSH keys → Add SSH key**: paste the content of
   `robotheca_hetzner.pub`, name it `klajdi-pc`.
2. **Firewalls → Create firewall**, named `robotheca-web`. Inbound rules,
   each from any IPv4 and IPv6 address:

   | Protocol | Port | Why |
   |---|---|---|
   | ICMP | | ping, path MTU |
   | TCP | 22 | SSH (keys only) |
   | TCP | 80 | HTTP, redirected to HTTPS; Let's Encrypt checks |
   | TCP | 443 | HTTPS |
   | UDP | 443 | HTTP/3 |

   No outbound rules (everything outbound allowed).

#### 4. Create the server (you)

**Create server** in the project:

| Setting | Choice |
|---|---|
| Location | Nuremberg or Falkenstein (Germany); Helsinki (Finland) if neither has stock (then the privacy page's hosting line names Finland before the move) |
| Image | Ubuntu 26.04 |
| Type | Shared vCPU, x86, cost-optimized: **CX33** |
| Networking | Public IPv4 and IPv6 |
| SSH keys | `klajdi-pc` |
| Firewalls | `robotheca-web` |
| Backups | on |
| Cloud config | `cloud-init.yaml`, with your public key in place of `REPLACE-WITH-YOUR-PUBLIC-KEY` |
| Name | `robotheca-1` |

The first boot takes a few minutes (updates, Docker, maybe one reboot).

#### 5. First sign-in and checks

Add the server to `~/.ssh/config` on your computer (with its IPv4 address):

```
Host robotheca
  HostName <server IPv4>
  User robotheca
  IdentityFile ~/.ssh/robotheca_hetzner
  IdentitiesOnly yes
```

Then `ssh robotheca`. The first time, SSH shows the server's key fingerprint
and asks to trust it. Checks:

- `cloud-init status --long`: `status: done`, no errors;
- `sudo sshd -T | grep -E 'permitrootlogin|passwordauthentication|authenticationmethods'`:
  `no`, `no`, `publickey`;
- from your computer, `ssh root@<IPv4>` and a password sign-in are refused;
- `systemctl is-active unattended-upgrades fail2ban docker`: all `active`;
- `sudo unattended-upgrade --dry-run`: runs without errors;
- `docker version` and `docker compose version` work without sudo;
- `swapon --show`: a 2 GB `/swapfile`.

#### 6. DNS at OVHcloud (you)

**Web Cloud → Domain names → robotheca.org → DNS zone**:

robotheca-1's addresses: IPv4 `5.75.255.4`, IPv6 `2a01:4f8:c012:2a65::1`.

| Record | On GitHub Pages | Change to |
|---|---|---|
| `robotheca.org` A | GitHub's four `185.199.10x.153` | one A: `5.75.255.4` |
| `robotheca.org` AAAA | GitHub's four `2606:50c0:800x::153` | one AAAA: `2a01:4f8:c012:2a65::1` |
| `www.robotheca.org` | CNAME `klajdi00.github.io.` | delete the CNAME first; then A `5.75.255.4` and AAAA `2a01:4f8:c012:2a65::1` |
| `robotheca.org` CAA | `0 issue "letsencrypt.org"` | unchanged: only Let's Encrypt may issue certificates |

Leave every other record as it is: MX (mx0–mx3.mail.ovh.net), the TXT
records (SPF, `brevo-code`, `google-site-verification`, OVH's `1|www…`),
`_dmarc`, the `brevo1`/`brevo2._domainkey` CNAMEs (docs/EMAIL_DNS.md) and
`_github-pages-challenge-klajdi00`. The old records have a TTL of one hour,
so the change can take up to an hour to reach everyone.

#### 7. The move (public beta step 10, 2026-10-15)

The app serves every page (the static pages of site/ became app pages;
/bot says what the bot does today). Order, so that Let's Encrypt is never
asked while the old addresses are still cached (failed checks count
against its limits):
1. With the owner's go: deploy the app, `deploy/compose.yaml` and the
   new `deploy/Caddyfile` (`update.sh`); Caddy stays off.
2. The owner changes the DNS at OVHcloud (6. above).
3. Check that OVHcloud's servers (`dns111.ovh.net`) and public resolvers
   (`dns.google`) give only the new addresses; wait one hour after the
   change (the old TTL).
4. `docker compose up -d caddy`, once: Caddy gets the certificates for
   robotheca.org and www. If it fails, read `docker compose logs caddy`
   and fix the cause; no repeated restarts.

Checks: `https://robotheca.org/` and `/bot` load; `http://` and `www.`
redirect to `https://robotheca.org`; the certificate is from Let's
Encrypt; the headers are there (`curl -sI https://robotheca.org/`); the
access log is written (`/data/logs/access.log` in the caddy-data volume,
kept 7 days); mail to contact@robotheca.org still arrives; GitHub, Google
and email sign-in work.

GitHub Pages: robotheca-site stays published with its custom domain
until the move has run for a week; the owner then unpublishes it
(Settings → Pages). The `_github-pages-challenge` record stays, so no
other GitHub account can claim the domain.

#### Uptime check (2026-10-15)

UptimeRobot's free plan, on the owner's account: two HTTP(s) monitors,
"Robotheca home" (`https://robotheca.org/`) and "Robotheca explore"
(`https://robotheca.org/explore`), every 5 minutes, alerts by email to the
owner's personal address (outside robotheca.org, so alerts still arrive
when the domain itself is broken). No status page, no integrations. Its
checks are `HEAD` requests with "UptimeRobot" in the user agent and show
in the access log; the first ones answered 200 at 18:54 UTC. Left: see
one alert once (stop `web` for 10 minutes on a day that suits the owner).

Since capacity fix 6 (2026-10-28), to be done by the owner in UptimeRobot:
- **A test alert without downtime**: My Settings → Alert contacts → the
  personal address → "Send test notification". (Stopping `web` no longer
  shows an alert: since fix 5, Caddy sends visitors to `web2`.)
- **A third monitor**: HTTP(s), "Robotheca robot page",
  `https://robotheca.org/robots/so-101`, every 5 minutes, the same alert
  contact.
- **The status page**: Status pages → Create → the three monitors, name
  "Robotheca status". It is a public page: the owner publishes it (and
  links it from the site) only when they decide to.

#### Server alerts (capacity fix 6, 2026-10-28)

`watch.sh`, every 5 minutes by `robotheca-watch.timer`, checks the disk
(alarm at 85% used), the memory (under 500 MB available), the five
containers, both web processes (ports 3000 and 3001) and the last line of
`backups.log` (a good nightly backup less than 30 hours old). Since
2026-11-04 also the last line of `visits.log` (the nightly visit count,
OK and under 30 hours old) and the Anthropic credit: less than $5 left by
the site's own record of Claude calls since the top-up written in
`anthropic-credit.conf` (`CREDIT_USD=` the Console's balance in dollars,
`CREDIT_SINCE=` when; set by hand after each top-up). Since B10 (track
A, the owner's yes of 2026-11-08), the build assistant's monthly budget:
one alert at 80% of `ASSISTANT_BUDGET_EUR` (7 when unset), another once
it is reached, by the same count as the site's own check (LlmSpend,
scope "assistant", euros, since the 1st, UTC). When the list
of problems changes, it emails contact@robotheca.org through Brevo (the
site's sender): the problems, then "all clear" once fixed; at most 12 a
day. `--dry-run` prints what it would send; `--test` sends a test email.
Tried on the server on 2026-10-28: nothing wrong (dry run), and with the
alarms lowered the two problems and the email text came out as expected.
**Switched on 2026-10-28 at 22:50 UTC** with the owner's go ("Go: switch
on the server alerts"): the test email was accepted by Brevo (201) and
reached the owner's inbox, not spam (the owner, 2026-10-29); the timer is
enabled, its first run found nothing wrong. `watch.state` is
written when the list of problems first changes; `watch.log` has one line
per email.

Switching it on changes the server (a timer that keeps running), so only
with the owner's go: from the repository folder (PowerShell),

```powershell
scp deploy/watch.sh robotheca:/srv/robotheca/
scp deploy/robotheca-watch.service deploy/robotheca-watch.timer robotheca:/tmp/
ssh robotheca "cd /srv/robotheca && sh watch.sh --test && sudo cp /tmp/robotheca-watch.service /tmp/robotheca-watch.timer /etc/systemd/system/ && sudo systemctl daemon-reload && sudo systemctl enable --now robotheca-watch.timer"
```

(LF line endings: convert the three files first, as for every file sent to
the server.) The test email must arrive in contact@robotheca.org;
`systemctl list-timers | grep robotheca` then shows the watch every 5
minutes. To switch it off: `sudo systemctl disable --now
robotheca-watch.timer`.

#### The first data: the release copy

The production database starts from a clean copy of the development one,
never from the development database itself: `npm run release:db` copies it
into a temporary database in the same container, removes what local tests
left (robots and imports marked `localOnly`, test accounts, every session
and sign-in link, test reports, the job queue's history), runs
`npm run data:check` on the copy and writes `release/robotheca-<date>.dump`
(the `release/` folder is never committed). On 2026-10-14: 196 published
robots, the Robotheca account and the owner's; restoring it into an empty
database worked. Step 9 copies the newest dump to the server and restores it
into the server's PostgreSQL (the exact command comes with the database
service in `compose.yaml`), then runs `npm run data:check` there.

#### The app, the worker and the database (public beta step 9)

`compose.yaml` runs, beside Caddy: PostgreSQL (`db`, no port published),
the migrations (`migrate`, once), the website (`web`, on the server only
until the move) and the worker. The app is one image built on the server
from `./app`, a copy of the committed code (`Dockerfile`): no credentials
for GitHub on the server, nothing secret in the image. Secrets are in
`/srv/robotheca/.env` only (`env.example` lists them, with no values).
The website's resized photos live in the `image-cache` volume, so a
deploy keeps them (capacity fix 4, 2026-10-28); the image carries ffmpeg
for the worker's GIF-to-video job. Animated GIF photos without their
video are made by the worker, 20 an hour, or all at once with
`docker compose exec worker npm run robots:photo-videos`.

Since capacity fix 5 (2026-10-28) the website runs as two processes,
`web` (port 3000 on the server) and `web2` (port 3001), from the same
image. Caddy sends each visitor's address to the same one, sign-in
(`/login`, `/api/auth`) to `web` only, and answers 404 to `/api/internal`
(deploy/Caddyfile). When an admin or a creator changes something, the
process that did it tells the other to make its copy of the page again
(`WEB_PEERS`, src/lib/cache/peers.ts). `update.sh` restarts `web`, waits
until it answers, then `web2`, so the site stays up during a deploy;
`web-check.sh` checks that both names reach only their live containers.

Undoing a deploy in one step (the owner, 2026-10-29): before it builds,
`update.sh` keeps the running image as `robotheca-app:prev` and the code as
`app.prev-<date>`. `sh /srv/robotheca/rollback.sh` brings both back
(the failed code is kept as `app.rolledback-<date>`), restarts `web`, the
worker and `web2` on the old image without rebuilding, and checks the
pages: about a minute. It leaves the database as it is: when the deploy's
migrations changed it, ask the owner before restoring its `pre-deploy`
backup.

From the repository folder on your computer (PowerShell), after the last
commit and `npm run release:db`:

```powershell
git archive --format=tar --prefix=app/ -o robotheca-app.tar HEAD
scp robotheca-app.tar deploy/compose.yaml deploy/Caddyfile deploy/env.example robotheca:/srv/robotheca/
scp release/robotheca-<date>.dump robotheca:/srv/robotheca/
```

On the server (`ssh robotheca`, then `cd /srv/robotheca`):

```sh
tar -xf robotheca-app.tar           # the code, in ./app
cp env.example .env && chmod 600 .env && nano .env   # fill in every value
docker compose build migrate        # builds robotheca-app (5-10 minutes)
docker compose up -d db
docker compose exec -T db pg_restore -U robotheca -d robotheca --no-owner < robotheca-<date>.dump
docker compose run --rm --no-deps web npx tsx scripts/data-check.ts
docker compose up -d                # migrations, then the website and the worker
```

The data check must say "No local test data". Then, from your computer,
`ssh -L 3000:127.0.0.1:3000 robotheca` and open `http://localhost:3000`:
the robots are there (signing in waits for the move: the GitHub and Google
callbacks point to robotheca.org). Caddy keeps serving `site/` until the
move (step 10), when the Caddyfile proxies robotheca.org to `web:3000`.

To update the app later: a new archive, then `tar -xf` and
`docker compose build migrate && docker compose up -d`.

Done on robotheca-1 on 2026-10-15 (commit 2d45d1a, release copy
`robotheca-202610142131.dump`): restored into the empty database, data
check "No local test data", no pending migration, web and worker up
(Caddy not started); the home page, Explore, robot pages, /terms and
security.txt answer on the server, a local test robot gives 404. The
`.env` was made on the server with new random database and session
secrets (never shown); the owner fills the keys left empty.

Rehearsed on 2026-10-14 on the owner's computer with the same files (a
local project with its own database and dummy settings): the release copy
loaded, the data check passed, no migration was pending, the pages
answered (Explore in 0.05 s, a robot in 0.1 s), a local test robot gave
404, and the worker started.

#### 8. Nightly database backups to Scaleway (set up from 2026-10-15)

Every night at about 02:30 UTC, `backup.sh` (run by
`robotheca-backup.timer`) dumps the database, checks the dump reads back,
encrypts it with `age` to the owner's public key, and uploads it to a
private Scaleway Object Storage bucket in Paris that deletes each copy
after 30 days. The private key stays on the owner's computer, with a copy
in their password manager: without it the backups cannot be read (made on
2026-10-15 with age 1.3.2, a classic key that Ubuntu's age 1.2 can encrypt
to; public key
`age1mz70twk9l904qdek7n3avajs7j9n7arnry3g4uxzgku6vpyq4aesgw8d9c`). robotheca-1
has no Hetzner backups, so these copies are the only ones off the server.

Scaleway (the owner's account, checked against Scaleway's documentation on
2026-10-15):
- a Project of its own, `robotheca-backups`, holding only the bucket;
- the bucket in Paris (fr-par): private, no versioning, no object lock, no
  bucket encryption (age encrypts); lifecycle rule "expire after 30 days,
  abort incomplete uploads after 1 day" (rules run daily, so 30-31 days);
- an IAM application `robotheca-1-backup` whose only policy is
  `ObjectStorageObjectsWrite` on that Project: it can add files, but not
  list, read or delete them. It could overwrite a file whose name it
  knows, so names end with a random part written nowhere on the server;
- its API key (preferred Project `robotheca-backups`), only in
  `/srv/robotheca/backup.env` (chmod 600), never in `.env`, which the app
  containers read.
- Cost: Standard Multi-AZ about €0.016 per GB-month, requests and uploads
  free, 75 GB of downloads free per month. A copy was 106 MiB on
  2026-10-16 (3D previews and translations are in the database), so 30
  copies are about 3.2 GB, about €0.05 a month; Scaleway's 90-day free
  trial (750 GB) switched itself on and ends on 14 January 2027.

On the server: `age` from Ubuntu, `rclone` from the official arm64 `.deb`
(downloads.rclone.org, checked against its signed checksums; Ubuntu's own
package is years old), no test tools. `backups.log` gets one line per night
with the size and the sha256 of the encrypted file.

Set up on 2026-10-16 with the owner (their go for the server): the
owner's Scaleway account (two-factor on), project `robotheca-backups`,
bucket `robotheca-db-backups` (Paris, private, lifecycle rule
`delete-after-30-days`), application `robotheca-1-backup` with the policy
`robotheca-1-backup-write` (`ObjectStorageObjectsWrite` on that project
only) and its API key (no expiry, preferred project `robotheca-backups`),
pasted by the owner into `backup.env`. On the server: age 1.2.1 from
Ubuntu, rclone 1.75.2 from rclone.org (signature by the release key
FBF737EC…FF3B54FA and checksum verified). The first run by hand: 106 MiB
uploaded in 38 s; the timer was then enabled (next run 02:31 UTC). The
owner saved a copy of the decryption key off the computer on 2026-10-16.

A restore (the test before step 10 counts as done, then whenever needed):
the owner downloads a copy in the Scaleway console (bucket → the file →
Download), then on their computer `age -d -i <key file> -o restore.dump
<file>.age` and `pg_restore` into an empty database whose name contains
"test"; the counts are compared with the live site.

**Restore tested on 2026-10-16:** the first copy
(`robotheca-20261016-1245-….dump.age`, 111,289,140 bytes) downloaded by
the owner from the console; its sha256 matched the server's
`backups.log`; decrypted on the owner's computer with age 1.3.2 and the
private key; `pg_restore` into an empty local database
`robotheca_restore_test` in 16 s with no error: 21 tables, 303 published
robots (as on the live site), 41 software entries, 3 accounts, 26
migrations, that day's photo fixes present.

Possible later hardening, not set up: a bucket policy that only accepts
uploads of new names (`s3:if-none-match`, Scaleway 2026-05-26).
