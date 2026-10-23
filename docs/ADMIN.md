# Robotheca: admin procedures

For whoever runs Robotheca's admin tools. Today that is the owner, Klajdi
Haka, the only admin. Written 2026-10-14 for public beta step 4
(docs/PLAN.md, "Before Phase 10: public beta").

This is not legal advice. A legal review (docs/LAWYER_REVIEW.md, reconsidered
before any revenue) may change it. Every source was read on 2026-10-14; the list at the end gives
each page's own date.

The data processing agreements (Hetzner, Brevo, Anthropic, Scaleway,
OVHcloud) are in docs/DPA.md.

## 0. Before the beta opens (once)

- [ ] **Ask Arcom for the French Article 18 contact point.** The
  Commission's list of contact points says, for France, only: "Enquire
  with France's Digital Services Coordinator for information regarding the
  contact point" [S4]. Write to professionnels-dsa@arcom.fr, Arcom's
  address for intermediary services [S6]. Arcom asks for your name in
  the subject, so for example: "[Robotheca] Contact point for Article 18
  DSA notifications". Ask which authority, which channel (email, web form,
  phone) and at what hours. Copy the answer into §2.3.
- [ ] **Check `MAIL_REPLY_TO`** in the server's secrets file: it should be
  contact@robotheca.org (as in `.env.example`). Replies to moderation
  emails go there; without it they go to no-reply@robotheca.org. Look
  at that one line only; never paste the file anywhere.
- [ ] **Make a private admin folder outside the repository** (an encrypted
  folder, or secure notes in your password manager). It holds the Art. 18
  log (§2.5), the breach log (§3.7) and the DPA copies. These contain
  personal data: they never go in git.
- [ ] **Two-factor sign-in on every account**: GitHub (your admin rights
  come from your GitHub ID), Google Cloud, Hetzner (done 2026-10-09),
  Scaleway, Brevo, Claude Console, OVHcloud.
- [ ] **Save the numbers of §2.2** in your phone.
- [ ] **The DPAs**: docs/DPA.md.

## 1. Handling a report

### 1.1 Where reports arrive

- Account menu → **Reports**, or /admin/reports. Only admins see it
  (numeric GitHub IDs in `ADMIN_GITHUB_IDS`); anyone else gets "not
  found".
- The only admin is the owner's GitHub account Klajdi00 (ID 111288974).
  The owner's test account Nexoryx-business (GitHub ID 343923104, since
  2026-10-23) is a normal user, to see what signed-in visitors see: never
  add it to `ADMIN_GITHUB_IDS` (tests/e2e/admin-hidden.spec.ts checks
  that a signed-in non-admin sees no admin page or link).
- Waiting reports come first, oldest first. The top line says how many
  wait. The page shows up to 200 reports.
- Each report shows its reason, the date (Paris time), the robot (or "no
  longer on Robotheca"), "Where", the explanation, "From" (name and email,
  or "anonymous"), the account if they were signed in, the receipt status
  and a **Reference**.
- **"receipt NOT sent: confirm by hand"**: write to that person from
  contact@robotheca.org to confirm you received the report (DSA Art.
  16(4)).
- Look at the queue every day while the beta is open. The DSA asks for
  decisions "in a timely, diligent, non-arbitrary and objective manner"
  (Art. 16(6)) [S1]. It sets no number of days.

### 1.2 Step by step

1. **Read the report.** First ask: could someone's life or safety be at
   risk? If yes, go to §2 now and come back here afterwards. If the reason
   is "Child sexual abuse material", do not open, download or copy
   images; go to §2.
2. **Check the page.** Open the robot page and the part the report points
   to. Open the repository on GitHub at the commit Robotheca links to.
   Never run its code. Check what the report claims: the license, the
   photos, the files, the links.
3. **Choose what to do.** Is it illegal, and under which law? Is it against
   a rule of /terms ("What you may add")? Or neither?
   - **No action: nothing illegal or against the terms.**
   - **Unpublish the robot.** The whole page goes offline, everywhere. It
     can be undone ("Publish it again", §1.3).
   - **Another change, made by hand (describe it).** Make the change first
     (for example on the robot's Manage page, /robots/<slug>/manage), then
     record it here.
   - Do **not** use "Remove from Robotheca" on the Manage page for a
     report. It deletes the robot, its parts list and its 3D preview for
     good, and with them what you need for a second look or for the
     authorities.
4. **Open "Decide" and fill in the form.**
   - *What to do*: one of the three choices above.
   - *What you changed* (only for "Another change"): it goes in the emails.
   - *The ground* (only when you unpublish or change): "Illegal content"
     or "Against the terms of use".
   - *The law or the rule of the terms, and why it applies*: for example
     "Copyright: the STL files are the reporter's own design, published
     without their permission", or "Terms, What you may add: no weapons".
   - *The facts the decision rests on*: what you saw and checked, with
     dates. They go in the emails: write facts, not opinions, and never
     name the person who reported.
   - Under the fields, the form says who gets which email. Then **Save the
     decision and send the emails**.
5. **The emails go by themselves**, through Brevo:
   - To the person who reported, if they gave an email: the outcome, why,
     and how to contest it (DSA Art. 16(5)).
   - To whoever added the robot (its owner, otherwise the person who
     suggested it): the statement of reasons (Art. 17). Only when you
     unpublish or change something. Nobody gets it when Robotheca added
     the robot itself or when the person has no email address.
   - If the screen says an email failed ("write to them by hand", "send it
     by hand"), send it yourself from contact@robotheca.org. Copy the
     wording of `outcomeEmail` or `statementEmail` in
     `src/lib/reports/decide.ts`, so every element of Art. 17(3) is there.
   - The decided report then shows what went out: "Outcome sent to the
     person who reported" or "Outcome not sent", and to whom the statement
     of reasons went.
6. If two admins decide at the same time, the second one sees "Someone
   already decided this report." Nothing is sent twice.

### 1.3 When someone contests a decision

The emails say: reply within six months and a person looks at the
decision again, with anything new. Replies arrive at contact@robotheca.org.

1. Reply that you received it.
2. Look at the decision again, with what they sent.
3. Then one of these:
   - **You undo an unpublishing.** On the decided report, under the
     decision: "Why it is published again (after a review)" (20 characters
     or more) → **Publish it again**. The robot is public again, a
     "Published again" decision is kept, and whoever added the robot gets an
     email. The person who reported gets nothing automatically: tell them
     by hand.
   - **You keep the decision.** Answer by email: what you checked again,
     and that they can also go to court.
   - **A reporter contests "No action" and you now agree with them.** The
     app cannot decide a report twice, and it has no decision without a
     report yet (not built on 2026-10-14). Until it does: file a new report
     yourself with "Report this robot", saying it is the second look at
     report <reference>, and decide that one. Then tell the first reporter
     by hand.
4. The email thread stays in the mailbox (deleted at most three years
   after the last message, as /privacy says).

### 1.4 How long things are kept

- The worker deletes reports and decisions two years after the decision,
  in its regular clean-up (`deleteOldModeration`). /privacy says the same.
- A report nobody decided is never deleted. Decide every report.
- Nothing cleans the mailbox. Once a year, delete conversations whose last
  message is more than three years old.

## 2. A threat to someone's life or safety (DSA Art. 18)

### 2.1 When

Art. 18(1) [S1]: a hosting service that "becomes aware of any information
giving rise to a suspicion that a criminal offence involving a threat to
the life or safety of a person or persons has taken place, is taking place
or is likely to take place" shall "promptly inform the law enforcement or
judicial authorities of the Member State or Member States concerned of its
suspicion and provide all relevant information available".

- A suspicion is enough; you need no proof. But assess it with care
  (Board's good practices, §3.2) [S3].
- It can come from a report, an email, or something you see while
  reviewing a robot.
- Taking the content down does not end the duty to tell the authorities
  (good practices, §3).
- On Robotheca, for example: a report or a README that threatens to hurt
  or kill someone; a robot made to injure people, with signs that someone
  means to use it; signs of child sexual abuse; incitement to an attack.
  The Board's list of typical offences is in §4 of its good practices.
- Suicide or self-harm is not an offence in itself. It is in scope when
  it seems linked to a crime (incitement, coercion, sextortion, grooming);
  "in case of doubt", the Board considers notifying good practice (§4.2).
- Not Art. 18 on their own: a project that is dangerous to build
  (batteries, high voltage), a copyright dispute, spam.
- Do not investigate people or search their other accounts. The DSA "does
  not provide the legal basis for profiling" (recital 56) [S1].

### 2.2 Danger now: call first

If someone may be hurt now or very soon, call before anything else:

- **17**: police or gendarmerie (France) [S8].
- **112**: the European emergency number [S8].
- **114**: for people who cannot speak or hear; 17Cyber says to text
  it [S8, S9].

Say that you run a website, what you saw, and where the person may be.
Then do §2.3–2.5 in writing.

### 2.3 Whom to tell

1. **The Member State concerned** (Art. 18(2)): where the offence is
   suspected to have taken place, to be taking place or to be likely to
   take place; or where the suspected offender lives or is; or where the
   victim lives or is. If several countries are concerned, tell each one,
   and say in each message whom else you told (good practices, §6.2).
2. **Only if you cannot tell with reasonable certainty**: the authorities
   of France (where Robotheca is established), or Europol, or both
   (Art. 18(2)). The Board notes that some providers send to Europol first
   even when the country is known, which delays things (good practices,
   §1).
3. **Find the authority** in the Commission's list of contact points
   [S4] (list updated 25 September 2026). For example: Ireland, An Garda
   Síochána, spoc.24-7@garda.ie; Germany, the Bundeskriminalamt's web form.
   Where a country has no contact listed, ask its Digital Services
   Coordinator.
4. **France.** The list sends you to Arcom (§0). Until Arcom answers, these
   official channels exist:
   - 17 or 112 for anything urgent (§2.2).
   - **PHAROS**, https://internet-signalement.gouv.fr, the police and
     gendarmerie platform for illegal content on the internet [S7, S10].
     It "ne traite pas les cas urgents" [S10]. Its form takes a
     description, the date and time you saw the content, attachments and,
     if you wish, your identity [S7].
   - A police station or gendarmerie unit. service-public.gouv.fr also
     names the public prosecutor (procureur de la République) among the
     authorities a host warns [S10].
   - **Terrorist content with an imminent threat to life** falls under the
     Terrorist Content Online Regulation (2021/784, Art. 14(5)) [S2], which
     takes priority over Art. 18 (good practices, §8.3). France's contact
     point under that regulation: OFAC, dnpj-ofac-pharos-urgence@interieur.gouv.fr
     (Commission list, page dated 29 September 2025) [S5].
5. **Europol.** Art. 18 names it, but no public address for notifications
   was found. Europol says it already receives them around the clock and is
   building an intake platform (PERCI) [S11]. Ask Arcom how to reach it.

### 2.4 What to send

Start with: "Notification under Article 18 of Regulation (EU) 2022/2065
(Digital Services Act)". Then, from what Robotheca has (recital 56; good
practices, §7):

- who you are: Robotheca (robotheca.org), a hosting service run by Klajdi
  Haka in France; contact@robotheca.org and a phone number for a call back;
- whether the threat looks imminent or ongoing, and any victim or place
  you can identify;
- the content: the text, a screenshot, the exact address (robot page,
  repository and commit), the report's reference; say if you unpublished
  it;
- when it was published or sent, in UTC (the admin page shows Paris time:
  convert it);
- why you suspect an offence: a short summary of what you checked;
- what helps identify or find the person, when relevant: account name and
  email, GitHub login and ID, the name and email on the report, the IP
  addresses of their sessions (kept about a week) or in the server logs
  (kept 7 days). Send only what is relevant;
- which other authorities you told.

For child sexual abuse material, send the address and the reference, not
copies. PHAROS says: "je ne partage pas, je signale à PHAROS !" [S7].

### 2.5 What to keep

- **Preserve before anything disappears** (good practices, §7,
  "Preservation of relevant information"). Unpublish; never remove. Server
  logs go after 7 days and sessions about a week after the last visit:
  copy the relevant lines into the private admin folder now.
- **An Art. 18 log** in the private admin folder, one entry per case:
  - case number; date and time you became aware; how (report reference,
    email, your own review);
  - what the content is and where it is; your assessment and why;
  - imminent or not; the Member State(s) concerned and why;
  - each authority: channel and address, date and time sent, a copy of
    what you sent, their reference or acknowledgement;
  - phone calls: who, when, what was said;
  - later requests from the authorities, and your answers;
  - the moderation decision in the app (its reference);
  - the date the case is closed.
- **How long:** the DSA sets no period (not found). Keep it while the
  authorities may need it; ask the lawyer for a period and add it to §4.
- **The report still gets its decision** in the app (§1). Art. 17 makes
  exceptions only for orders under Art. 9 and for deceptive high-volume
  commercial content (Art. 17(2) and (5)) [S1]. Write the facts about the
  content; you need not say you told the police. If the police ask you to
  wait before telling the person, ask them to put it in writing, and ask
  the lawyer.

## 3. A personal data breach (GDPR Art. 33–34)

### 3.1 What counts

A personal data breach is "a breach of security leading to the accidental
or unlawful destruction, loss, alteration, unauthorised disclosure of, or
access to, personal data" (GDPR Art. 4(12)) [S12]. It can affect
confidentiality (someone saw data), integrity (data was changed) or
availability (data was lost) [S14].

On Robotheca, for example:

- a secret leaks (the server's secrets file, the database password,
  `BETTER_AUTH_SECRET`, `BREVO_API_KEY`, the backup key), or someone
  breaks into the server;
- a database dump is readable by others (an open bucket, a lost laptop);
- an email with someone's data goes to the wrong person;
- the database is lost and the backup does not restore;
- a provider (Hetzner, Scaleway, Brevo, Anthropic, OVHcloud) tells you
  it had a breach. Processors must tell you "without undue delay" (Art.
  33(2));
- someone writes to the security contact (security.txt) about data that
  can be read.

### 3.2 Detect

Signals: an uptime, disk or memory alert; an email from a provider; a
security report; Brevo sending emails you did not send; a sign-in you do
not recognise on one of Robotheca's accounts.

Write down the date and time you became aware. The 72 hours start there.
The CNIL counts from the moment you are reasonably sure that an incident
affected personal data [S14].

### 3.3 Contain (first hours)

- Open an entry in the breach log (§3.7).
- Stop the leak: close the open bucket, revoke what leaked, take the site
  offline if needed.
- Change every secret that may have leaked, at its source and then in
  the server's secrets file: database password, `BETTER_AUTH_SECRET`,
  `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_SECRET`, `GITHUB_TOKEN`,
  `BREVO_API_KEY`, `ANTHROPIC_API_KEY`, the Scaleway access keys, the
  backup key, SSH keys. Never paste secrets in emails, tickets or chats.
- If sessions may have been stolen, end all sessions (everyone signs in
  again).
- Keep evidence before you fix things: a snapshot of the server in the
  Hetzner Console, and copies of the relevant logs.
- If it is an attack: 17Cyber (https://17cyber.gouv.fr), run by the
  Police nationale, the Gendarmerie nationale and Cybermalveillance.gouv.fr,
  guides victims and links to filing a complaint [S9].

### 3.4 Assess the risk

Write down:

- which data: email addresses, names, IP addresses, session tokens,
  encrypted OAuth tokens, reports (which can say who reported whom);
- roughly how many people and how many records;
- whether it was encrypted, and whether the key is safe;
- what could happen to the people (phishing, someone taking over an
  account, a creator learning who reported them);
- whether it has stopped.

Then:

| Risk to people | What to do |
|---|---|
| Unlikely | No notification. Log it, with the reason (Art. 33(1) and (5)). |
| A risk | Notify the CNIL (§3.5). |
| A high risk | Notify the CNIL and tell the people (§3.6). |

The EDPB's guidelines help decide: Guidelines 9/2022 on breach
notification (version 2.0) [S16] and Guidelines 01/2021, examples [S17].

### 3.5 Notify the CNIL (72 hours)

- **When:** "without undue delay and, where feasible, not later than 72
  hours after having become aware of it" (Art. 33(1)). If later, give the
  reasons for the delay.
- **Who:** the CNIL. Robotheca is established only in France.
- **How:** https://www.cnil.fr/fr/notifier-une-violation-de-donnees-personnelles
  → **Démarrer une notification** → https://notifications.cnil.fr/notifications/
  [S13]. The service is for controllers only. Prepare your answers with
  the CNIL's template linked on that page:
  https://www.cnil.fr/sites/cnil/files/2023-07/trame_des_notifications_de_violations_de_donnees_0.odt
- **In two steps if needed:** an initial notification within 72 hours,
  then a complementary one when you know more (CNIL [S13]; Art. 33(4)).
- **What it must say** (Art. 33(3)): the nature of the breach, with the
  categories and approximate numbers of people and records; a contact
  (contact@robotheca.org; Robotheca has no data protection officer); the
  likely consequences; the measures taken or planned.
- Keep the summary and the receipt from the CNIL's service in the breach
  log.

### 3.6 Tell the people (high risk)

- "Without undue delay" (Art. 34(1)), "in clear and plain language" (Art.
  34(2)): what happened, whom to contact (contact@robotheca.org), the
  likely consequences, what you did, and what they can do (watch for
  phishing, sign in again).
- By email to each person (through Brevo, or from contact@robotheca.org).
  If many people are concerned, also a note on the site.
- Not needed (Art. 34(3)) when the data was unintelligible to others
  (encrypted, key safe), when later measures removed the high risk, or when
  telling each person would take disproportionate effort; in that last
  case, a public notice instead. Write which case applies in the log.
- The CNIL can still require it (Art. 34(4)).

### 3.7 The breach log (always)

Art. 33(5): document every breach, "comprising the facts relating to the
personal data breach, its effects and the remedial action taken", even
when nobody is notified. Keep it in the private admin folder. The fields
follow the CNIL's list [S14], plus a few for follow-up:

| Field | Example |
|---|---|
| Number | B-2026-01 |
| Became aware: date, time, how | 2026-11-02 09:40 UTC, email from Scaleway |
| Started and ended (if known) | |
| What happened (facts) | |
| Kind | confidentiality / integrity / availability |
| Systems and providers involved | |
| Categories of data | email addresses, IP addresses… |
| Approximate number of people | |
| Approximate number of records | |
| Likely consequences | |
| Risk level and why | unlikely / risk / high |
| Measures taken and planned | |
| CNIL notified? | date, time, reference; or why not |
| Reasons for any delay over 72 hours | |
| People told? | date, how, the text; or why not (which case of Art. 34(3)) |
| Complaint or 17Cyber case | reference |
| Follow-up, lessons, date closed | |

How long to keep it: the GDPR sets no period (not found). Ask the lawyer
and write the answer here.

## 4. Record of processing activities (GDPR Art. 30)

### 4.1 Do we need one?

Art. 30(5) [S12] exempts "an enterprise or an organisation employing fewer
than 250 persons unless the processing it carries out is likely to result
in a risk to the rights and freedoms of data subjects, the processing is
not occasional, or the processing includes special categories of data as
referred to in Article 9(1) or personal data relating to criminal
convictions and offences referred to in Article 10."

Robotheca's processing is not occasional (accounts, sessions and logs run
every day), so the exemption does not apply. Reports may also describe
suspected offences. The CNIL reads the exemption narrowly, recommends
recording any processing in doubt [S15], and has fined two companies with
fewer than 250 employees for having no record, because their processing
was not occasional [S18]. **Keep this record**, and update it whenever
/privacy changes, and at least once a year.

Robotheca is open to everyone, so it is not a "purely personal or household
activity" (GDPR recital 18) [S12]; /privacy already names the owner as
controller.

### 4.2 The record

**Controller:** Klajdi Haka, a private individual in France.
**Contact:** contact@robotheca.org. **Representative:** none (established
in the EU). **Data protection officer:** none. **Joint controllers:** none
known (see docs/DPA.md on GitHub and Google). **Record started:**
2026-10-14.

Processors: Hetzner Online GmbH (Germany), Scaleway SAS (France), Brevo
(France), Anthropic (Anthropic Ireland Ltd contracts for the EEA; data
stored in the USA, processing in any country by default), OVHcloud
(France). Details in docs/DPA.md.

| Activity | Purpose | Legal basis | Data | People | Recipients and processors | Outside the EU | Kept | Security |
|---|---|---|---|---|---|---|---|---|
| Accounts and sign-in | Create the account, sign in, show the name on suggested robots, "Download my data", "Delete my account" | Art. 6(1)(b) | Name, email, verified or not; GitHub ID, login, picture address; linked accounts (provider, account ID, tokens; access tokens encrypted); email sign-in links (hashed, valid 10 minutes) | Account holders | Hetzner, Scaleway (backups), Brevo (sign-in emails). GitHub and Google: separate controllers at sign-in | No transfer by Robotheca. GitHub and Google (USA) act under their own terms (EU–U.S. Data Privacy Framework) | Until the person deletes them or the account | HTTPS; no passwords; tokens encrypted; admins by numeric GitHub ID; server hardening (deploy/README.md); encrypted backups |
| Sessions | Keep people signed in; protect accounts; limit abuse | Art. 6(1)(b) for the session; Art. 6(1)(f) for IP address and browser name | Session cookie, IP address, browser name, dates | Account holders | Hetzner, Scaleway | No | Until sign-out or about a week after the last visit; the worker deletes expired sessions every hour | The only cookie; HTTPS |
| Imports, suggestions, robot cards | Import or suggest a robot, review suggestions, credit "Suggested by", publish robot pages | Art. 6(1)(b) for users. Creators named in public repositories: **not stated on /privacy** (open point, §4.3) | Repositories imported or suggested, the robot card, status, reviews; creators' public names and GitHub logins | Account holders; creators of repositories | Hetzner, Scaleway; Anthropic (public text, last row); the public (robot pages) | Through Anthropic (last row) | Imports: until deleted with the account (robots stay, credited to their creator). Robot pages: while published | Suggestions reviewed by an admin; repository files handled by an isolated worker (docs/SECURITY.md) |
| Parts lists | "What can I build with my parts?" while signed in | Art. 6(1)(b) | Parts (model numbers, quantities), tools | Signed-in users who use it (signed out, the list stays in the browser) | Hetzner, Scaleway | No | Until cleared or the account is deleted | As accounts |
| Reports and moderation decisions | Handle notices (DSA Art. 16), decide and tell (Art. 16(5), 17), tell the authorities when required (Art. 18) | Art. 6(1)(c) (DSA) | Report (reason, explanation, place, page address), name and email (optional only for child sexual abuse material), account if signed in; decision (action, ground, law or rule, facts, admin, dates), email of whoever added the robot. IP address counted in memory to limit abuse, never stored | People who report; people who added the robot; admins; anyone named in a report | Hetzner, Scaleway, Brevo (receipt, outcome, statement of reasons); authorities when the law requires (§2). The reporter's identity is not given to the creator unless the law requires it | Through Brevo's sub-processors (row "Emails") | Two years after the decision (deleted by the worker); undecided reports until decided; Art. 18 log: §2.5 | Admin-only page; rate limits; no tracking |
| Contact emails | Answer messages: users (DSA Art. 12), authorities (Art. 11), GDPR requests, contested decisions, feedback | Art. 6(1)(f) (as /privacy says) | Messages, addresses, attachments | Anyone who writes | OVHcloud (Zimbra mailbox, stored in France) | No | At most three years after the last message (deleted by hand, yearly) | Two-factor sign-in on the OVHcloud account; SPF, DKIM, DMARC (docs/EMAIL_DNS.md) |
| Server logs | Protect the site against attacks | Art. 6(1)(f) | IP address, time, address requested, and what Caddy's access log records (set up in beta step 9: list the fields then) | Visitors | Hetzner | No | 7 days | SSH keys only, firewall, fail2ban, daily security updates |
| Database backups | Restore after a loss or an attack | Art. 6(1)(f); security (Art. 32) | A copy of the whole database (the rows above) | As the rows above | Scaleway (Object Storage, Paris); Hetzner (daily disk backups, 7 kept) | No | 30 days (Scaleway dumps); 7 days (Hetzner disk backups) | Encrypted before upload, key kept off the server; one restore tested before opening |
| Emails sent by Robotheca | Sign-in links; report receipts, outcomes, statements of reasons | Art. 6(1)(b) (sign-in); Art. 6(1)(c) (DSA emails) | Email address, the email's content, Brevo's sending logs | People signing in by email; people who report; people who added a robot | Brevo (France; servers in the EU) | Some Brevo sub-processors are outside the EU (Standard Contractual Clauses; Brevo Inc. is in the Data Privacy Framework): docs/DPA.md | Links: 10 minutes. At Brevo: logs kept "indefinitely by default"; set a period (docs/DPA.md) | No open or click tracking; SPF, DKIM, DMARC; API key only on the server |
| AI processing of public text | Fill in the robot card from a README, write Robotheca's notes, translate guides into English | Art. 6(1)(f), for any personal data the public text contains | Public README and guide text, which may name creators or contributors | Creators and contributors named in repositories | Anthropic (Claude API) | Yes: stored in the USA; by default the model may run in any country. Standard Contractual Clauses in Anthropic's DPA (Anthropic was not found in the Data Privacy Framework list) | At Anthropic: deleted within 30 days, with exceptions (docs/DPA.md). Results: in Robotheca's database while the robot is published | No user data sent; code, HTML, links and addresses replaced by placeholders before translation; HTML comments removed; no training on API data by default |

### 4.3 Notes and open points

- **Until the move (beta step 10)**, robotheca.org's static pages are on
  GitHub Pages. GitHub logs visitors' IP addresses "for security purposes"
  [S19]; site/privacy/ says so. Remove this note after the move.
- **Visitors' browsers load some files from GitHub**
  (raw.githubusercontent.com). /privacy says so. See docs/DPA.md, §7.
- **For the lawyer:** /privacy does not say on which basis Robotheca shows
  creators' names and logins taken from public repositories, nor how they
  are informed (GDPR Art. 14 covers data not obtained from the person).
- **For the lawyer:** Brevo's and Anthropic's terms are written for
  professional use, and the owner publishes as a private individual
  (docs/DPA.md).

## 5. Not covered yet

- **Orders from authorities** (DSA Art. 9, to act against content; Art. 10,
  to give information): to be written.
- **Terrorist content removal orders**: the content must go "as soon as
  possible and in any event within one hour of receipt of the removal
  order" (Regulation 2021/784, Art. 3(3)) [S2]. How Robotheca would meet
  this with one admin: a question for the lawyer.
- **Suspending an account:** /terms allows it after repeated or serious
  abuse; the app has no button for it yet (not found in the code on
  2026-10-14).
- **A decision without a report** (an admin acting on their own review,
  docs/PLAN.md step 3): not in the app yet; see §1.3 for the workaround.

## Sources

All read on 2026-10-14. EUR-Lex refused automated access that day, so
the EU texts were read in the Publications Office's copy of the Official
Journal text (publications.europa.eu, CELEX numbers below).

- [S1] Digital Services Act, Regulation (EU) 2022/2065: Art. 16, 17, 18,
  recital 56. https://eur-lex.europa.eu/eli/reg/2022/2065/oj (CELEX
  32022R2065)
- [S2] Terrorist Content Online Regulation, Regulation (EU) 2021/784: Art.
  3(3), 14(5). https://eur-lex.europa.eu/eli/reg/2021/784/oj (CELEX
  32021R0784)
- [S3] European Board for Digital Services, "Notification of suspicions of
  criminal offences under Article 18 DSA: Good practices", September 2026.
  https://digital-strategy.ec.europa.eu/en/library/european-board-digital-services-adopts-good-practices-notify-suspected-criminal-offences-under
  (document: https://ec.europa.eu/newsroom/dae/redirection/document/132840)
- [S4] European Commission, "Points of Contact for notifying suspected
  criminal offences" (list updated 25/09/2026, page 6 October 2026).
  https://digital-strategy.ec.europa.eu/en/library/points-contact-notifying-suspected-criminal-offences
- [S5] European Commission, Terrorist content online, "List of national
  competent authority (authorities) and contact points" (29 September
  2025).
  https://home-affairs.ec.europa.eu/policies/internal-security/counter-terrorism-and-radicalisation/prevention-radicalisation/terrorist-content-online/list-national-competent-authority-authorities-and-contact-points_en
- [S6] Arcom, "Règlement sur les services numériques ou DSA : obligations
  et services concernés" (updated 6 February 2026).
  https://www.arcom.fr/espace-professionnel/reglement-sur-les-services-numeriques-ou-dsa-obligations-et-services-concernes
- [S7] PHAROS, https://internet-signalement.gouv.fr (home page and form
  texts: "En cas d'urgence, composez le 17").
- [S8] service-public.gouv.fr, "Numéros d'urgence" (18 October 2024).
  https://www.service-public.gouv.fr/particuliers/actualites/A17758
- [S9] 17Cyber, https://17cyber.gouv.fr
- [S10] service-public.gouv.fr, "Comment signaler un contenu illégal publié
  sur internet ?" (checked 7 January 2026),
  https://www.service-public.gouv.fr/particuliers/vosdroits/F31979, and
  "Signaler un contenu internet illégal (internet-signalement : Pharos)"
  (checked 22 September 2025),
  https://www.service-public.gouv.fr/particuliers/vosdroits/R17674
- [S11] Europol, Programming Document 2026–2028 (adopted 9 December 2025),
  section on the Digital Services Act.
  https://www.europol.europa.eu/cms/sites/default/files/documents/Europol_Programming_Document_2026-2028.PDF
- [S12] GDPR, Regulation (EU) 2016/679: Art. 4(12), 28, 30, 33, 34, recital
  18. https://eur-lex.europa.eu/eli/reg/2016/679/oj (CELEX 32016R0679)
- [S13] CNIL, "Notifier une violation de données personnelles" (24 May
  2018). https://www.cnil.fr/fr/notifier-une-violation-de-donnees-personnelles
- [S14] CNIL, "Violations de données personnelles : les règles à suivre"
  (19 June 2018).
  https://www.cnil.fr/fr/violations-de-donnees-personnelles-les-regles-suivre
- [S15] CNIL, "Le registre des activités de traitement" (13 April 2018;
  simplified model:
  https://www.cnil.fr/sites/default/files/atoms/files/registre-traitement-simplifie.ods).
  https://www.cnil.fr/fr/RGPD-le-registre-des-activites-de-traitement
- [S16] EDPB, Guidelines 9/2022 on personal data breach notification under
  GDPR, version 2.0 (28 March 2023).
  https://www.edpb.europa.eu/documents/guideline/guidelines-92022-on-personal-data-breach-notification-under-gdpr_en
- [S17] EDPB, Guidelines 01/2021 on examples regarding personal data breach
  notification.
  https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-012021-examples-regarding-personal-data-breach
- [S18] CNIL, "La CNIL a prononcé ces trois derniers mois onze nouvelles
  sanctions dans le cadre de la procédure simplifiée" (8 October 2024).
  https://www.cnil.fr/fr/onze-nouvelles-sanctions-procedure-simplifiee
- [S19] GitHub Docs, "About GitHub Pages", Data collection.
  https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages

The app's behaviour described in §1 was read in the code on 2026-10-14:
`src/app/admin/reports/page.tsx`, `src/components/reports/decision-forms.tsx`,
`src/lib/reports/decide.ts`, `src/lib/reports/decide-options.ts`,
`scripts/worker.ts`.
