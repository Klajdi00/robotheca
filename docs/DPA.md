# Data processing agreements (GDPR Art. 28)

The exact steps to accept, or to check and keep, the agreement with each
provider that handles personal data for Robotheca. Written 2026-10-14 for
public beta step 4 (docs/PLAN.md). Every page was read on 2026-10-14; the
sources at the end give each page's own date. This is not legal advice.

**Why:** a processor works with personal data on Robotheca's behalf. The
GDPR requires "a contract or other legal act" with it (Art. 28(3)), "in
writing, including in electronic form" (Art. 28(9)) [S1].

**Where to keep the copies:** in the private admin folder
(docs/ADMIN.md, §0), never in git. Name each file with the date you saved
it, for example `2026-10-14 Hetzner DPA.pdf`. Fill in the table of §7.

## Summary

| Provider | What it does for Robotheca | The agreement | How it is accepted | What you do |
|---|---|---|---|---|
| **Hetzner** (Germany) | Server, database, server logs, disk backups | "Data Processing Agreement in Accordance with Article 28 of the GDPR" | **Not automatic.** You conclude it in your account | §1: fill in two lists, tick a box |
| **Scaleway** (France) | Encrypted database dumps (uploads later); the build assistant's AI model in Paris (Generative APIs, project robotheca-ai, since 2026-10-23: questions and document pieces, no name, email or IP; zero retention by default, no training, Specific Conditions for AI Services 07/04/2026 §4.4) | "Data Processing Agreement", version of 1 June 2024 (the whole account) | Automatic, with the General Terms, when the account was created | §2: download a copy; Paris region; subscribe to change notices |
| **Brevo** (France) | Sign-in emails, report and moderation emails | "Appendix 3: Data Processing Agreement (DPA)" of the Terms of Service, version of 1 October 2025 | Automatic, part of the Terms | §3: save a copy; set log retention; check settings |
| **Anthropic** (USA; Anthropic Ireland Ltd for the EEA) | Claude API: robot cards, notes, translations, from public text | "Data Processing Addendum", effective 24 February 2025 | Automatic, part of the Commercial Terms | §4: save copies |
| **OVHcloud** (France) | contact@robotheca.org mailbox (Zimbra) | "Annexe Traitement de données à caractère personnel", version of 3 October 2025 | Automatic, part of the contract | §5: save a copy |
| **GitHub, Google** (USA) | Sign-in; GitHub also public repositories and some files | No Art. 28 agreement: separate controllers | Google: its controller-to-controller terms apply | §6: nothing to sign; read the caveats |

**One point for the owner and the lawyer.** Two providers write their
terms for professional use, and Robotheca's publisher is a private
individual on a non-professional basis:

- Brevo, Terms §1.3: "You also agree to use our Services for the sole
  purpose of your professional activity, excluding any use as a
  non-professional or consumer." [S6]
- Anthropic, Commercial Terms: "Services under these Terms are not for
  consumer use." [S8]

How Robotheca fits these clauses is not answered here. Add it to the
questions for the lawyer (docs/LAWYER_REVIEW.md).

## 1. Hetzner Online GmbH: to conclude in the account

**What it processes:** everything on the server: the database (accounts,
sessions, imports, parts lists, reports, decisions), the server logs, and
Hetzner's disk backups.

**The agreement:** "Data Processing Agreement in Accordance with Article 28
of the GDPR". Sample: https://www.hetzner.com/AV/DPA_en.pdf (German:
https://www.hetzner.com/AV/DPA_de.pdf). Main text v1.1 of 10 February 2025;
Appendix 2 (technical and organisational measures) v1.2 of 17 February
2026; Appendix 3 (subcontractors) v1.0 of 8 August 2024 [S3].

**Not automatic.** Hetzner's terms (v2.0.0, §6.2): "This contract for
processing orders is not concluded automatically." Hetzner's docs: "You
can conclude the data processing agreement directly in your customer
account" [S2, S3].

**Steps** (Hetzner docs, last changed 2026-07-20 [S2]):

1. Sign in at https://accounts.hetzner.com (the same account as the
   Hetzner Console), then open https://accounts.hetzner.com/account/dpa.
   The menu item that leads there was not confirmed: use the address.
2. Fill in Appendix 1. "Before concluding the contract, you must specify:
   what types of personal data we process on your behalf and which groups
   of persons (circle of data subjects) are affected." "You can select
   from predefined categories or add your own information." For Robotheca
   (the same as docs/ADMIN.md, §4):
   - **Types of data:** contact data (names, email addresses); online
     identifiers (GitHub IDs and logins, account IDs, IP addresses,
     browser names, session data); content people submit (robot cards,
     parts lists, reports of illegal content and their explanations,
     moderation decisions); server log data; sign-in tokens (stored
     encrypted).
   - **People:** registered users; website visitors; people who report
     content; creators of robots named on robot pages.
   - Pick the closest predefined categories; type the rest as your own.
3. Tick **"I agree to the agreement"** (German: "Ich stimme der
   Vereinbarung zu."). "A handwritten signature is not required."
4. Write the date in §7.

**Download and keep:**

- The concluded agreement as the /account/dpa page shows it. Whether it
  offers a PDF was not confirmed; if not, print the page to PDF, and keep
  the sample PDF of the same version with it.
- The technical and organisational measures (https://www.hetzner.com/AV/TOM_en.pdf)
  and the subcontractor list (https://www.hetzner.com/AV/subunternehmer.pdf).
- Hetzner's yearly audit report: "Our customers automatically receive the
  audit report via the customer portal" once a DPA is concluded, at the
  same /account/dpa page [S2].

**Choices:**

- **Location:** Nuremberg or Falkenstein, as deploy/README.md plans.
  Appendix 3: "If you have chosen a server location within the EU, your
  data will only be processed within the EU." [S3]
- **Changes later:** delete the agreement (trash can icon) and conclude a
  new one, or add another; up to six can exist at once [S2].
- **New subcontractors:** Hetzner says it will inform you "in good time";
  you have 14 days to object (DPA §7(3)) [S3].
- **Encryption:** Hetzner's measures leave encryption of data and backups
  at rest to the customer [S3]. Robotheca encrypts its database dumps
  before they leave the server (deploy/README.md, step 8).

**Not confirmed:** the menu label; a PDF of the concluded agreement; where
Hetzner stores its disk backups; a sentence naming Cloud servers
explicitly. The agreement covers the "main contract", which "consists of
the product description and our terms and conditions", and Appendix 2 has
a "Cloud servers" column [S3]. It is concluded once, in Hetzner Accounts,
not in the Cloud Console.

**When:** now, before the server holds anyone's data (beta step 9).

## 2. Scaleway SAS: automatic; keep a copy

**What it processes:** the nightly encrypted database dumps (a bucket in
Paris, kept 30 days). Uploads later (Phase 11).

**The agreement:** "DATA PROCESSING AGREEMENT, Version of June 1st, 2024":
https://www-uploads.scaleway.com/DPA_2024_ENG_b0abb5cc26.pdf (French
version on the contracts page). All contracts:
https://www.scaleway.com/en/contracts/ [S4].

**Automatic.** The agreement "forms an integral part of the contract". The
General Terms, Art. 4.1.1: to create an account the client must "accept
these General Terms of Service as well as the Personal Data Processing
Agreement" [S4]. Nothing to sign.

**Steps to keep a copy** (Scaleway docs, "How to download Scaleway
contracts", reviewed 4 February 2026 [S5]):

1. "Access the Settings space of the Scaleway console."
2. "Scroll down to the Organization contracts section."
3. "Click the download icon next to the contract." Download the General
   Terms of Services, the Data Processing Agreement, the Specific
   Conditions and the Technical and Organizational Measures.

**Choices:**

- **Region:** DPA §11.1: "it is up to the Client to select the location of
  its choice during the order." Create the bucket in **fr-par** (Paris).
- **Sub-processors:** https://www.scaleway.com/en/subprocessorlist/ (last
  reviewed July 2025). Scaleway gives 30 days' notice of changes only to
  clients who "previously subscribed to updates notifications" (DPA §7.4):
  use the "Notification of updates" form on that page. Its field labels
  were not confirmed.
- **Private individual:** the General Terms have an appendix, "Specific
  conditions regarding Consumers". Read whether it applies to your
  account.

**Not confirmed:** the date of the General Terms. The contracts page says
"v.09/06/26"; the PDF says "Version of 07/04/2026". Keep the copy you
download.

## 3. Brevo: automatic; save a copy and check four settings

**What it processes:** the email address and content of every email
Robotheca sends: sign-in links, report receipts, outcomes, statements of
reasons.

**The agreement:** "Appendix 3: Data Processing Agreement (DPA)", inside
the Terms of Service, "Version : October 1st, 2025":
https://www.brevo.com/legal/termsofuse/#appendix-3-data-processing-agreement-dpa
(older versions: https://www.brevo.com/legal/termsofservice-archive/)
[S6].

**Automatic.** "This Data Processing Agreement and its Annex
(collectively, the "DPA") is part of the Terms of Service between You and
Us". Terms §1.3: "You must agree to these Terms by clicking 'Create an
account' button." [S6] No official page shows a button to sign or
download a signed copy (not found). If you want a signed copy, ask Brevo
support; whether they give one was not confirmed.

**Steps** (account menu → **Settings**; paths as Brevo's help centre gives
them [S7]; check the labels in your account):

1. **Transactional emails → Retention rules.** Brevo's help: "Transactional
   logs and email previews are stored indefinitely by default." Choose a
   period between 1 and 24 months (a short one is enough to debug
   delivery). Keep **"Never store previews"** selected: sign-in emails
   contain the sign-in link.
2. **Tracking.** docs/EMAIL_DNS.md records open and click tracking as off,
   which /privacy promises. Check it is still off. Brevo's help also
   describes "Anonymous email tracking" (Settings → Automations →
   Transactional emails → Tracking): turn it on if any tracking remains.
3. **Security:** two-factor authentication on. Under **Authorized IPs**,
   allow the API key only from the server's address, once the server
   exists.
4. Do not turn on Brevo's AI features: they bring in extra sub-processors
   (OpenAI, Gemini, Anthropic), listed as "Optional" in the agreement [S6].

**Download and keep:** the whole Terms page printed to PDF. It contains
Appendix 3, its Annex 2 (sub-processors) and Appendix 4 (security
measures).

**Facts to know** [S6, S7]:

- **Where:** Brevo's servers are in the EU (OVH in France, Google Cloud in
  Belgium).
- **Outside the EU:** some sub-processors are, for example Cloudflare,
  Zendesk and Omni (USA), and two Brevo group companies for support:
  Brevo, Inc. (USA) and Brevo CRM Solutions Ltd (India). The agreement
  relies on Standard Contractual Clauses and says "We may rely on the EU-US
  Data Privacy Framework" (§9); Brevo, Inc. is an active participant.
- **New sub-processors:** "We will provide notification to You by email or
  through your account" before they start; with an objection "justified by
  a violation of EU Data Protection Law", you may end the Terms within 30
  days (§7.3).
- **Free plan:** covered by the same Terms. Brevo deletes free accounts
  after 4 months without use; sending transactional emails counts as use.

## 4. Anthropic: automatic; save copies

**What it processes:** the public text of READMEs and build guides that
Robotheca sends to Claude. No data about Robotheca's users. The text can
name creators or contributors.

**The agreement:** "Data Processing Addendum", "Effective February 24,
2025": https://www.anthropic.com/legal/data-processing-addendum. Part of
the Commercial Terms of Service, "Effective June 17, 2025":
https://www.anthropic.com/legal/commercial-terms. In the EEA the contract
is with "Anthropic Ireland, Limited" [S8].

**Automatic.** Commercial Terms: "Data submitted through the Services will
be processed in accordance with the Anthropic Data Processing Addendum
("DPA"), which is incorporated into these Terms by reference." Privacy
Center (16 March 2026): "When you accept Anthropic's Commercial Terms of
Service, you also accept our DPA." [S8, S9] The Commercial Terms govern
API keys and the Console; the Consumer Terms say so [S9]. Nothing to sign.

**Steps:**

1. Save as PDF, dated: the Commercial Terms, the DPA, the Privacy Center
   articles [S9], and the sub-processor list
   (https://trust.anthropic.com/subprocessors) opened in a browser.
2. Optional: on the Trust Center, look for a way to subscribe to updates.
   Anthropic gives "reasonable notice" of a new sub-processor; you can
   object within 15 days, otherwise you are "deemed to consent" (DPA
   §C.3) [S9].

**Facts and choices:**

- **Transfers:** the EU Standard Contractual Clauses are inside the DPA
  and "deemed to have been executed" (DPA §I.1). Anthropic was not found
  in the EU–U.S. Data Privacy Framework list [S9].
- **Location:** no EU option. Inference is "global" by default ("may run in
  any available geography") or "us" (1.1 times the price, Claude 4.6 and
  later). Data at rest: "Currently, "us" is the only available workspace
  geo." [S10] For public text this matters little; leave the default
  unless the lawyer says otherwise.
- **Retention:** API inputs and outputs are deleted from Anthropic's
  systems within 30 days, with exceptions: content flagged under the Usage
  Policy (up to 2 years), or a law. Zero data retention needs an agreement
  with Anthropic's sales team [S9].
- **Training:** "Anthropic may not train models on Customer Content from
  Services." [S8]

**Not confirmed:** the content of the sub-processor list (the page needs
a browser); how change notices are sent; what the Console's Settings →
Data retention page shows for an ordinary account.

## 5. OVHcloud: automatic; save a copy

**What it processes:** the contact@robotheca.org mailbox: Zimbra, included
with the domain (docs/EMAIL_DNS.md).

**The agreement:** "Annexe Traitement de données à caractère personnel"
(OVHcloud's DPA), "Version du 3 octobre 2025":
https://contract.eu.ovhapis.com/1.0/pdf/OVH_Data_Protection_Agreement-fr.pdf.
Sub-processors ("Sous-traitants ultérieurs", 16 October 2025):
https://contract.eu.ovhapis.com/1.0/pdf/OVH_Sub_processors-fr.pdf. All
contracts: https://www.ovhcloud.com/fr/terms-and-conditions/contracts/
[S11].

**Automatic.** The agreement "fait partie intégrante du contrat". The
general terms: "En utilisant et/ou en téléchargeant les Services, le
Client accepte l'ensemble des documents contractuels". OVHcloud's FAQ: the
DPA "prend la forme d'une annexe à nos contrats" [S11]. Nothing to sign.

**Steps:**

1. Save both PDFs above.
2. Optional: in the Control Panel, your contracts are listed under your
   name (top right) → "My offers and services" → "Contracts". Whether the
   DPA appears there was not confirmed; the public PDF is the copy to keep.

**Facts:**

- **Where:** "Vos e-mails sont stockés exclusivement en France, dans les
  datacenters d'OVHcloud" (Zimbra page) [S12]. DPA §6.1: the client
  chooses the location when ordering, and OVHcloud does not change it
  without the client's agreement [S11].
- **New sub-processors:** notice "dans son interface de gestion ou par
  courrier électronique", 30 days ahead for OVHcloud companies in the EU
  and 90 days otherwise; objections within 15 days (§7.3) [S11].

## 6. GitHub and Google: separate controllers, no Art. 28 agreement

**The rule.** A processor "processes personal data on behalf of the
controller" (GDPR Art. 4(8)). The EDPB: acting "on behalf of" means
"serving someone else's interest" and following the controller's
instructions; a party that processes data for its own purposes is "a
controller in its own right" (Guidelines 07/2020, paras 76, 80, 89) [S13].

**Google sign-in.** Google signs in its own users, under its own terms,
and uses the data for its own security: "Data from Sign in with Google is
not used for ads or other non-security purposes" [S14]. Robotheca gives
Google no instructions. Google's processor terms, the Cloud Data
Processing Addendum, cover Google Cloud services; Sign in with Google is
not among them [S15]. Instead, the Google APIs Terms of Service (§2(i))
bring in the "Google Controller-Controller Data Protection Terms", under
which each party is an independent controller [S16]. So there is an
agreement, but not an Art. 28 one, and nothing to sign. Save a copy of
both pages.

**GitHub sign-in and public repositories.** GitHub's privacy statement
covers data GitHub processes "as the 'Data Controller'". For third-party
applications: "the privacy policies of these third parties apply to any
Personal Data you provide or consent to share with them." [S17] GitHub's
processor agreement (GitHub Data Protection Agreement, October 2025) is
part of the GitHub Customer Agreement for paid business plans, not free
accounts [S18]. Robotheca reads public repositories with its own token,
for its own purposes: for that it is a controller itself, as /privacy
says.

**Transfers.** Google LLC and GitHub are active participants in the EU–U.S.
Data Privacy Framework [S19].

**Caveats** (the reasoning holds within these limits):

1. **The sign-in button.** Robotheca sends people to Google only when they
   click; no Google script loads before that (no `accounts.google.com`
   script in `src/`, checked 2026-10-14). If One Tap or Google's button
   script were added, Google would receive visitors' data before any
   click. For that kind of embedded collection, the CJEU (Fashion ID,
   C-40/17) found the site can be a joint controller for the collection
   and transmission [S20], and the CNIL treats publishers and third
   parties placing trackers as joint controllers [S21]. Such a change
   needs a new look first.
2. **GitHub Pages, until the move.** GitHub hosts robotheca.org's static
   pages for Robotheca, which looks like processing on Robotheca's
   behalf, and GitHub offers free accounts no processor agreement. GitHub
   logs visitors' IP addresses "for security purposes", its own purpose
   [S22]. A small gap; it ends with the move to the server (beta step 10).
3. **Files loaded from GitHub by visitors' browsers**
   (raw.githubusercontent.com). Robotheca's pages make the browser
   contact GitHub, which sees the IP address. Fashion ID's reasoning
   could make Robotheca a joint controller for that collection (not for
   what GitHub does afterwards). /privacy discloses it; serving the files
   through Robotheca's server would end it (docs/BETA.md). It is already
   on the lawyer's list (docs/LAWYER_REVIEW.md, item 2). No official
   source on these exact cases was found.
4. No EDPB or CNIL guidance on "sign in with" buttons as such was found.

## 7. Keeping track

Fill this in as you go. Look again when a provider announces a new
version or new sub-processors, and at least once a year.

| Provider | Document and version | Accepted or concluded on | Copy saved (file name) | Next check |
|---|---|---|---|---|
| Hetzner | DPA v1.1 (10 Feb 2025), Appendix 1 filled in | | | |
| Scaleway | DPA, 1 June 2024; General Terms; TOMs | at account creation | | |
| Brevo | Terms of Service with Appendix 3, 1 Oct 2025 | at account creation | | |
| Anthropic | Commercial Terms (17 June 2025); DPA (24 Feb 2025) | at Console sign-up | | |
| OVHcloud | DPA, 3 Oct 2025; sub-processors, 16 Oct 2025 | at domain order | | |
| Google | APIs Terms; Controller-Controller Data Protection Terms | at OAuth client creation | | |
| GitHub | General Privacy Statement | (no agreement) | | |

## Sources

All read on 2026-10-14 (the date in brackets is the page's own). Pages
marked † were read by a research helper in this session and not re-read
before writing.

- [S1] GDPR, Regulation (EU) 2016/679, Art. 4(8), 28. https://eur-lex.europa.eu/eli/reg/2016/679/oj
  (read in the Publications Office's copy, CELEX 32016R0679; EUR-Lex
  refused automated access).
- [S2] Hetzner Docs, data protection (last change 2026-07-20).
  https://docs.hetzner.com/general/others/data-protection/
- [S3] † Hetzner sample DPA with Appendices 2 and 3:
  https://www.hetzner.com/AV/DPA_en.pdf; TOMs: https://www.hetzner.com/AV/TOM_en.pdf;
  subcontractors: https://www.hetzner.com/AV/subunternehmer.pdf; Hetzner
  terms v2.0.0 (27 October 2021), §6.2.
- [S4] † Scaleway contracts page, DPA (1 June 2024) and General Terms.
  https://www.scaleway.com/en/contracts/;
  https://www-uploads.scaleway.com/DPA_2024_ENG_b0abb5cc26.pdf;
  sub-processors: https://www.scaleway.com/en/subprocessorlist/
- [S5] Scaleway Docs, "How to download Scaleway contracts" (reviewed 4
  February 2026). https://www.scaleway.com/en/docs/account/how-to/download-scaleway-contracts/
- [S6] Brevo Terms of Service (1 October 2025), §1.3, Appendix 3 (§5.3,
  §7.3, §9, Annex 2). https://www.brevo.com/legal/termsofuse/
- [S7] † Brevo help centre: retention rules,
  https://help.brevo.com/hc/en-us/articles/4415743225746; anonymous
  tracking, https://help.brevo.com/hc/en-us/articles/11643306229906;
  hosting, https://help.brevo.com/hc/en-us/articles/360001005510;
  inactive free accounts, https://help.brevo.com/hc/en-us/articles/4410311028626;
  DPA, https://help.brevo.com/hc/en-us/articles/15403782599570. Brevo,
  Inc.'s DPF status: https://www.dataprivacyframework.gov/list
- [S8] Anthropic Commercial Terms of Service (17 June 2025).
  https://www.anthropic.com/legal/commercial-terms
- [S9] Anthropic Data Processing Addendum (24 February 2025),
  https://www.anthropic.com/legal/data-processing-addendum; Privacy Center:
  "How do I view and sign your Data Processing Addendum (DPA)?" (16 March
  2026), https://privacy.claude.com/en/articles/7996862; † retention,
  https://privacy.claude.com/en/articles/7996866; † training,
  https://privacy.claude.com/en/articles/7996868; † Consumer Terms,
  https://www.anthropic.com/legal/consumer-terms; † DPF search,
  https://www.dataprivacyframework.gov/list
- [S10] Claude Platform docs, "Data residency".
  https://platform.claude.com/docs/en/manage-claude/data-residency
- [S11] † OVHcloud contracts page, DPA (3 October 2025), sub-processors
  (16 October 2025), general terms (17 January 2025), personal data FAQ.
  https://www.ovhcloud.com/fr/terms-and-conditions/contracts/;
  https://www.ovhcloud.com/fr/personal-data-protection/faq/
- [S12] OVHcloud, Zimbra email. https://www.ovhcloud.com/fr/emails/
- [S13] † EDPB, Guidelines 07/2020 on the concepts of controller and
  processor, version 2.0.
  https://www.edpb.europa.eu/system/files/documents/2023-10/EDPB_guidelines_202007_controllerprocessor_final_en.pdf
- [S14] † Google, "Sign in with Google" overview.
  https://developers.google.com/identity/gsi/web/guides/overview
- [S15] † Google Cloud Data Processing Addendum (8 June 2026) and its
  services list. https://cloud.google.com/terms/data-processing-addendum;
  https://cloud.google.com/terms/services
- [S16] Google APIs Terms of Service (9 November 2021), §2(i),
  https://developers.google.com/terms; † Google Controller-Controller Data
  Protection Terms (version 11, 7 May 2026),
  https://business.safety.google/gdprcontrollerterms/
- [S17] † GitHub General Privacy Statement (27 April 2026).
  https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement
- [S18] GitHub Data Protection Agreement (October 2025).
  https://github.com/customer-terms/github-data-protection-agreement;
  † index: https://github.com/customer-terms
- [S19] † Data Privacy Framework participants: Google LLC,
  https://www.dataprivacyframework.gov/participant/5780; GitHub,
  https://www.dataprivacyframework.gov/participant/6174
- [S20] † CJEU, Fashion ID, C-40/17, press release 99/19 (29 July 2019).
  https://curia.europa.eu/jcms/upload/docs/application/pdf/2019-07/cp190099en.pdf
- [S21] † CNIL, guidelines on cookies and other trackers (deliberation
  2020-091), §38.
  https://www.cnil.fr/sites/cnil/files/atoms/files/lignes_directrices_de_la_cnil_sur_les_cookies_et_autres_traceurs.pdf
- [S22] GitHub Docs, "About GitHub Pages", Data collection.
  https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages
