# The Robotheca server

One Hetzner Cloud server in Germany runs everything (decided 2026-10-07):

| | |
|---|---|
| Server | CX33: 4 vCPU, 8 GB, 80 GB disk, 20 TB traffic, Ubuntu 26.04 LTS |
| Cost, excl. VAT | €8.49 + IPv4 €0.50 + Hetzner backups (20%) €1.70 = **€10.69/month** |
| Backups | Hetzner's daily disk backups (7 kept), plus, once PostgreSQL is here, a nightly encrypted database dump to Scaleway Object Storage |
| HTTPS | Caddy, with Let's Encrypt certificates it renews itself |
| DNS | at OVHcloud, where the domain is |

Until launch it serves the static pages in `site/` (coming soon, `/bot`). At
launch (Phase 12) the app, the worker and PostgreSQL join `compose.yaml`.

Files here:

- `cloud-init.yaml`: the first boot (admin user with SSH keys only, no root
  login, daily security updates, fail2ban, Docker, swap);
- `compose.yaml` and `Caddyfile`: what runs on the server, in
  `/srv/robotheca`.

Secrets never go in this folder or in the repository.

## Setting it up, step by step

Steps marked **(you)** need your accounts or your keys; I do the checks.

### 1. Hetzner account (you)

1. Sign up at <https://accounts.hetzner.com/signUp>. Hetzner may ask for an
   ID check or a first payment before you can create servers.
2. Turn on two-factor authentication for the account.
3. In the Cloud Console (<https://console.hetzner.com>), create a project
   named **Robotheca**.

### 2. Your SSH key (you, in your own PowerShell window)

```powershell
ssh-keygen -t ed25519 -f "$HOME\.ssh\robotheca" -C "robotheca-server"
```

Choose a passphrase and keep it in your password manager. The file
`robotheca` (without `.pub`) is the private key: it never leaves your
computer. `robotheca.pub` is the public key, safe to share.

So you don't type the passphrase at every connection (and so I can run the
checks), load the key into Windows' SSH agent. In PowerShell **as
administrator**, once:

```powershell
Get-Service ssh-agent | Set-Service -StartupType Automatic
Start-Service ssh-agent
```

Then in a normal PowerShell window, after each Windows restart:

```powershell
ssh-add "$HOME\.ssh\robotheca"
```

### 3. Key and firewall in the Hetzner project (you)

1. **Security → SSH keys → Add SSH key**: paste the content of
   `robotheca.pub`, name it `robotheca-admin`.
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

### 4. Create the server (you)

**Create server** in the project:

| Setting | Choice |
|---|---|
| Location | Nuremberg or Falkenstein (Germany) |
| Image | Ubuntu 26.04 |
| Type | Shared vCPU, x86, cost-optimized: **CX33** |
| Networking | Public IPv4 and IPv6 |
| SSH keys | `robotheca-admin` |
| Firewalls | `robotheca-web` |
| Backups | on |
| Cloud config | `cloud-init.yaml`, with your public key in place of `REPLACE-WITH-YOUR-PUBLIC-KEY` |
| Name | `robotheca-1` |

The first boot takes a few minutes (updates, Docker, maybe one reboot).

### 5. First sign-in and checks

Add the server to `~/.ssh/config` on your computer (with its IPv4 address):

```
Host robotheca
  HostName <server IPv4>
  User robotheca
  IdentityFile ~/.ssh/robotheca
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

### 6. DNS at OVHcloud (you)

**Web Cloud → Domain names → robotheca.org → DNS zone**:

| Record | Now | Change to |
|---|---|---|
| `robotheca.org` A | 213.186.33.5 (OVH's parking page) | the server's IPv4 |
| `www.robotheca.org` A | 213.186.33.5 | the server's IPv4 |
| `robotheca.org` AAAA | (none) | the server's IPv6 (Hetzner shows a /64; the server is its `::1`) |
| `www.robotheca.org` AAAA | (none) | the same IPv6 |
| `robotheca.org` CAA | (none) | `0 issue "letsencrypt.org"`: only Let's Encrypt may issue certificates |

Leave every mail record as it is: MX (mx0–mx3.mail.ovh.net), the TXT records
(SPF, DKIM, `brevo-code`, `_dmarc`) and the `brevo1`/`brevo2._domainkey`
CNAMEs (docs/EMAIL_DNS.md). The old records have a TTL of one hour, so the
change can take up to an hour to reach everyone.

### 7. Put the pages online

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

### 8. Later: database backups to Scaleway

When PostgreSQL moves to the server (public beta or launch), a nightly job
dumps the database, encrypts the dump with a key that stays off the server,
and sends it to a Scaleway Object Storage bucket (Paris) that keeps 30 days.
Hetzner's disk backups are taken while the database runs, so the dump is
the one to restore from; a restore is tested before launch.
