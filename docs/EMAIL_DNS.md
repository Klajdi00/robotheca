# Email DNS for robotheca.org (Zimbra mailbox + Brevo sign-in links)

Phase 6: sign-in links ("magic links") are sent by Brevo, while the OVHcloud
Zimbra mailbox (contact@robotheca.org) keeps receiving and sending normal
mail on the same domain. This is the plan for the DNS zone at OVHcloud.
**Nothing here is applied yet; the Brevo account is created only after the
owner agrees.**

## What the zone has today (checked 2026-10-05, public DNS)

| Record | Value |
|---|---|
| MX | `mx1.mail.ovh.net` (1), `mx2.mail.ovh.net` (5), `mx3.mail.ovh.net` (100) |
| TXT (SPF) | `v=spf1 include:mx.ovh.com -all` |
| TXT | `1\|www.robotheca.org` (OVHcloud's own) |
| DMARC (`_dmarc`) | none |
| DKIM for Zimbra | none yet |
| DNSSEC | on (DS record published, answers validate) |

## How the two senders pass checks

- **Zimbra** sends from OVHcloud's servers with a robotheca.org envelope
  address: SPF passes through `include:mx.ovh.com`, aligned with the From
  address. With OVHcloud's DKIM switched on, it is signed too.
- **Brevo** (shared IPs) sends with its own bounce address
  (`…@…sender-sib.com`), so SPF is checked against Brevo's domain, not ours.
  DMARC passes through DKIM: Brevo signs with `d=robotheca.org`. Adding Brevo
  to our SPF record is therefore not needed (it would matter only on a
  dedicated Brevo IP), and the SPF record stays as it is.

## Records to add (in this order)

1. **DKIM for Zimbra** (OVHcloud Control Panel, Web Cloud → Emails → the
   domain → the red "DKIM" badge → enable). OVHcloud adds two CNAME records
   itself, named like `ovhmo1234567-selector1._domainkey` and
   `…-selector2._domainkey`, pointing to `….dkim.mail.ovh.net`. This keeps
   Zimbra mail authenticated when it is forwarded (forwarding breaks SPF).
2. **Brevo domain code** (value shown by Brevo after the domain is added):

   | Type | Name | Value |
   |---|---|---|
   | TXT | `robotheca.org` (empty sub-domain) | `brevo-code:<code from Brevo>` |

   A second TXT record at the root is fine: only SPF must stay unique.
3. **Brevo DKIM** (two CNAME records; Brevo shows the exact targets):

   | Type | Name | Target |
   |---|---|---|
   | CNAME | `brevo1._domainkey` | `b1.<id>.dkim.brevo.com.` |
   | CNAME | `brevo2._domainkey` | `b2.<id>.dkim.brevo.com.` |

   Different names from OVHcloud's selectors: both coexist.
4. **DMARC** (one record for the whole domain, covering Zimbra and Brevo):

   | Type | Name | Value |
   |---|---|---|
   | TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com` |

   `p=none` only observes; reports go to Brevo's dashboard. After about two
   weeks of reports showing both Zimbra and Brevo passing, change to
   `p=quarantine`, later `p=reject`.

**Unchanged:** the MX records and the SPF record
(`v=spf1 include:mx.ovh.com -all`). Never add a second SPF record.

**DNSSEC:** the zone is hosted and signed by OVHcloud, which signs new
records automatically; nothing to do.

## Sender address

Sign-in emails come from `Robotheca <no-reply@robotheca.org>`, with replies
going to `contact@robotheca.org`. Brevo may send a confirmation email to a
new sender address, so create `no-reply@robotheca.org` as an alias of the
Zimbra mailbox first: such an email then arrives in contact@robotheca.org.

## No tracking

The privacy page says our emails carry no tracking. In Brevo, turn off open
and click tracking for transactional email. Then check the first real email:
its sign-in link must point straight to robotheca.org (a rewritten tracking
link would also break the sign-in), and it must contain no tracking image. If
Brevo cannot turn tracking off, the privacy page has to change before email
sign-in is used.

## Settings for Robotheca (`.env`)

| Variable | Value |
|---|---|
| `BREVO_API_KEY` | an API key from Brevo (SMTP & API → API keys) |
| `MAIL_FROM` | `Robotheca <no-reply@robotheca.org>` |
| `MAIL_REPLY_TO` | `contact@robotheca.org` |

Without `BREVO_API_KEY`, the email sign-in option is hidden in production;
in development the link is printed in the server log instead of sent.

## Checking it

After each change (OVHcloud applies zone changes within minutes; caches can
take a few hours):

```bash
nslookup -type=TXT robotheca.org
nslookup -type=CNAME brevo1._domainkey.robotheca.org
nslookup -type=TXT _dmarc.robotheca.org
```

Then Brevo's domain page should show the domain as authenticated, and a
test email to a Gmail address should show "SPF: PASS" (Zimbra) or
"DKIM: PASS" with `robotheca.org` and "DMARC: PASS" in "Show original".

Sources: Brevo's help on domain authentication (Brevo code, DKIM, DMARC);
OVHcloud's guides on SPF, DKIM and DMARC records; Brevo shared-IP behaviour
as described in CaptainDNS's Brevo guide (checked 2026-10-05).
