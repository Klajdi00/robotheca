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
SSH key and the firewall (steps 1–3 below; the firewall still needs ICMP
and UDP 443). Moving robotheca.org to the server then means replacing the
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

#### 3b. While no 8 GB server is in stock: the daily check (you, once)

On 2026-10-14 neither CX33 nor CAX21 could be ordered in Falkenstein,
Nuremberg or Helsinki. The owner waits for one, and reconsiders on
2026-10-28 if none came back. Until then, the GitHub Actions workflow
`Hetzner stock` (`.github/workflows/hetzner-stock.yml`) asks Hetzner's API
once a day (06:23 UTC) through `scripts/hetzner-stock.ts`. When either type
can be ordered in one of the three places, it opens an issue in this
repository, and GitHub emails you; it opens one more, once, on 2026-10-28
if nothing came back. Hetzner calls its stock flag a hint, not a guarantee:
the order is the real test.

It needs a **read-only** API token, which can look at the project but
change nothing:

1. In the Cloud Console (<https://console.hetzner.com>), open the
   **Robotheca** project, then **Security → API tokens → Generate API
   token**.
2. Description: `stock check (read-only)`. Permissions: **Read**. Generate.
3. Copy the token now: Hetzner shows it only once. Don't paste it in a chat,
   an issue or a file.
4. Store it as the repository secret `HCLOUD_TOKEN`. In your terminal (or
   in Claude Code, typed with `!` in front), run the command below; it asks
   for the value without showing it:

   ```sh
   gh secret set HCLOUD_TOKEN --repo Klajdi00/robotheca
   ```

5. Try it once without waiting for the morning:
   `gh workflow run "Hetzner stock" --repo Klajdi00/robotheca`, then
   `gh run list --workflow "Hetzner stock" --repo Klajdi00/robotheca`. The
   run's summary gives the day's answer.

When the server exists: `gh workflow disable "Hetzner stock" --repo
Klajdi00/robotheca`, then delete the token in **Security → API tokens**
and the secret (`gh secret delete HCLOUD_TOKEN --repo Klajdi00/robotheca`).
Locally, `HCLOUD_TOKEN=… npm run hetzner:stock` gives the same answer.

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

| Record | On GitHub Pages | Change to |
|---|---|---|
| `robotheca.org` A | GitHub's four addresses | the server's IPv4 only |
| `robotheca.org` AAAA | GitHub's four addresses | the server's IPv6 only (Hetzner shows a /64; the server is its `::1`) |
| `www.robotheca.org` | CNAME `klajdi00.github.io.` | delete the CNAME; A: the server's IPv4, AAAA: the same IPv6 |
| `robotheca.org` CAA | `0 issue "letsencrypt.org"` | unchanged: only Let's Encrypt may issue certificates |

Leave every mail record as it is: MX (mx0–mx3.mail.ovh.net), the TXT records
(SPF, DKIM, `brevo-code`, `_dmarc`) and the `brevo1`/`brevo2._domainkey`
CNAMEs (docs/EMAIL_DNS.md). The old records have a TTL of one hour, so the
change can take up to an hour to reach everyone.

#### 7. Put the pages online

From the repository folder on your computer, once DNS points to the server:

```powershell
scp -r site deploy/compose.yaml deploy/Caddyfile robotheca:/srv/robotheca/
ssh robotheca "cd /srv/robotheca && docker compose up -d"
```

Checks: `https://robotheca.org/` and `https://robotheca.org/bot/` load;
`http://` and `www.` redirect to `https://robotheca.org`; the certificate
is from Let's Encrypt; the security headers are there
(`curl -sI https://robotheca.org/`).

To update the pages later: the same `scp` line (Caddy picks the files up;
no restart).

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

Rehearsed on 2026-10-14 on the owner's computer with the same files (a
local project with its own database and dummy settings): the release copy
loaded, the data check passed, no migration was pending, the pages
answered (Explore in 0.05 s, a robot in 0.1 s), a local test robot gave
404, and the worker started.

#### 8. Later: database backups to Scaleway

When PostgreSQL moves to the server (public beta or launch), a nightly job
dumps the database, encrypts the dump with a key that stays off the server,
and sends it to a Scaleway Object Storage bucket (Paris) that keeps 30 days.
Hetzner's disk backups are taken while the database runs, so the dump is
the one to restore from; a restore is tested before launch.
