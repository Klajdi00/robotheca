# A public beta before uploads?

**Decided by the owner on 2026-10-11:** yes, a public beta before the
software catalogue (Phase 10) and uploads (Phase 11). The steps are in
docs/PLAN.md ("Before Phase 10: public beta").

What opening robotheca.org to everyone would need before Phase 11
(uploads), so the owner can decide (asked 2026-10-07). This is a checklist,
not legal advice. A beta is a launch in the eyes of the law; the owner
decided on 2026-10-14 to open it without a lawyer's review, which is
reconsidered before any revenue (docs/LAWYER_REVIEW.md, kept for then).

**Short answer:** uploads don't change much legally. Robotheca already
hosts what people submit (imported and suggested robot cards), so it is a
hosting service under the EU Digital Services Act today, with or without
uploads. A beta before uploads needs the same legal basics as the launch,
plus the app running on the server. About a week of work on my side once
the owner's details are known; the open point is **who runs Robotheca, and
from which country**.

## 1. Depends on who runs it, and where

Everything below names an operator. Needed from the owner: the name (a
person or a company), a postal address, and the country. Answered
2026-10-10: Klajdi Haka, a private individual in France, publishing on a
non-professional basis, address given to the host only (site/legal/).

- **In an EU country:** that country's legal notice rules. France (LCEN): name, address and phone of the publisher, the "director of
  publication" and the host (Hetzner Online GmbH, its address and phone); an
  individual publishing as a non-professional may keep their address
  private by giving it to the host only. Germany (DDG §5, "Impressum"): name,
  postal address, a fast contact (email and a second channel). Other
  countries have similar rules.
- **Outside the EU** (for example Albania), while the site is aimed at
  people in the EU: a **legal representative in the EU** under the DSA (Art.
  13) and the GDPR (Art. 27): a person or company in an EU country that
  authorities can contact. Paid services exist for this; it would be a new
  cost, to decide.

## 2. Required by EU law, wherever the operator is

Digital Services Act (Regulation 2022/2065). A micro or small enterprise is
exempt from most "online platform" duties (Art. 19) and from transparency
reports (Art. 15(2)), but not from these:

| Item | Article | Where it goes | Exists? |
|---|---|---|---|
| Contact point for authorities (email, languages) | 11 | Legal notice page | No |
| Contact point for users, not only automated | 12 | Footer, legal notice | contact@robotheca.org exists; not published as such |
| Terms of use: what is allowed, how moderation works (admin review, removal, human decisions), how to complain | 14 | /terms | No |
| A way for anyone to report illegal content, by electronic means, with the elements of Art. 16(2) (what, where, why, who, good faith) | 16 | "Report" on every robot page | No: planned in Phase 11 (step 9); a simple form would come forward |
| A statement of reasons when we remove or limit something | 17 | Email to the person, from the admin queue | No |
| Telling the authorities about a suspected crime threatening life or safety | 18 | Admin procedure | No (a note in the admin guide) |

GDPR:

| Item | Article | Exists? |
|---|---|---|
| Privacy page naming the controller and contact, purposes, legal bases, recipients, retention, rights, and the right to complain to a supervisory authority | 13 | site/privacy/ has them (2026-10-10); the app's /privacy is brought in line, and names the host, before the beta |
| Data processing agreements with processors: Hetzner (hosting), Scaleway (backups, uploads later), Brevo (email), Anthropic (READMEs and guides, no personal data) | 28 | No: each provider offers one to accept in its console or terms |
| Record of processing activities (short, internal) | 30 | No |
| Security and a breach procedure (72 hours to the authority) | 32–34 | Security yes (docs/SECURITY.md); the breach procedure is not written |
| GitHub and Google sign-in: they act as separate controllers; the privacy page says so | 13–14 | Yes |

Cookies: only the sign-in session cookie (strictly necessary) and the
signed-out parts list in the browser, so **no cookie banner** is needed.

One privacy risk to decide: robot pages make the visitor's browser load
files from GitHub (USA), which sees the visitor's IP address. The privacy
page says so. Some German courts have ruled against loading third-party
resources without consent (Google Fonts, 2022). Options: keep it disclosed,
or serve those files through our server. Since 2026-10-11 the photo rule
(CLAUDE.md) makes guide pictures, and the photos of robots whose license
does not allow commercial use, load straight from GitHub too.

## 3. Needed to run it

- The app, the worker and PostgreSQL on the Hetzner server, secrets only in
  a file on the server; GitHub and Google sign-in pointed at
  robotheca.org; Google sign-in published (needs the privacy page with the
  operator).
- `npm run data:check` passes (the 6 local test robots stay out).
- Nightly encrypted database dump to Scaleway, and one real restore tested.
- An uptime check with an email alert, and disk and memory alerts on the
  server.
- Spending caps checked: Anthropic (budget and daily limits exist; set a
  spending limit in the Claude Console too), Brevo's
  free plan limits for sign-in emails.
- A "Beta" label and a feedback link; the interface is English only until
  Phase 13.
- `/.well-known/security.txt` with the security contact.

## 4. Not required

- The European Accessibility Act exempts microenterprises providing
  services; the site follows WCAG AA anyway.
- No transparency reports, no internal complaint system with out-of-court
  bodies, no trusted flaggers (DSA Art. 15(2), 19) while Robotheca is a
  micro or small enterprise.
- AI-written text is already labelled ("Machine-translated by Robotheca…");
  the robot descriptions Robotheca writes should say so too.

## What a beta would leave out

Uploads (Phase 11), stars and builds (Phase 12), other languages
(Phase 13), Ask this robot (Phase 14). Everything else is ready: Explore,
robot pages with 3D, Try it and View in your room, parts planner, import
from GitHub, buildability score, sign-in.
