# Robotheca: the legal review's working notes (not sent)

**The version to send is docs/LAWYER_REVIEW.md** (rewritten 2026-11-11
for the owner's quotes, facts as of that day; docs/LAWYER_BRIEF.md was
the 4 November version). This page keeps the working notes behind it,
moved here unchanged from LAWYER_REVIEW.md on 2026-11-11.

**Status (2026-10-14): not before the beta.** The owner decided to open the
public beta without this review. The page is kept for later: a legal
review is reconsidered before any revenue (affiliate links, the JLC
partnership, paid plans; docs/OPEN_QUESTIONS.md).

Prepared 2026-10-11, before the public beta (docs/PLAN.md, "Before Phase
10: public beta"). Send this page to lawyers to ask for a fixed-price quote.
It is not legal advice; it says what to review and what is out of scope.

## Context for the lawyer

- **What Robotheca is:** a free website (robotheca.org) listing open-source
  physical robots. Each robot page describes a project whose files stay in
  its creator's public GitHub repository; Robotheca links to them, shows a
  3D preview and photos only when the license allows commercial use, and
  writes its own notes (summary, parts, a documentation score, English
  translations of build guides that have a license). Users sign in with
  GitHub, Google or an email link to import or suggest robots.
- **Who runs it:** Klajdi Haka, a private individual in France, publishing
  on a non-professional basis (LCEN art. 1-1, II: address given to the host
  only). No revenue. Before any paid feature or affiliate link, the
  publisher becomes the owner's micro-entreprise (not in this review).
- **Where:** server and database at Hetzner (Germany); encrypted backups at
  Scaleway (France); email at OVHcloud (France); sign-in emails by Brevo
  (France); AI model: Anthropic (USA), which receives public repository
  text only; sign-in with GitHub and Google (USA, EU–U.S. Data Privacy
  Framework).
- **Status under the EU Digital Services Act:** a hosting service run by a
  micro-enterprise (Art. 19 and 15(2) exemptions assumed: please confirm).
- **Languages:** the pages are in English; the legal notice is also in
  French. Applicable law: French and EU law.

## Documents to review (the fixed-price scope)

Each item is a page or text of the site; we send the text (and the link,
once online) before the review.

1. **Terms of use** (`/terms`).
   - DSA Art. 14: are the rules, the moderation procedure (automatic
     checks, human review, measures, statements of reasons, contesting a
     decision) described as required?
   - French consumer law: are any clauses unfair (Code de la consommation,
     art. L212-1), in particular the liability clause and the change
     clause (notice by email)?
   - The licence users grant to Robotheca on what they submit (robot cards).
   - Governing law and consumers in other EU countries; a minimum age for
     accounts, if one is needed.
2. **Privacy page** (`/privacy`), GDPR Art. 13.
   - Controller, purposes, legal bases, retention periods, processors and
     transfers outside the EU (GitHub, Google, Anthropic).
   - Visitors' browsers load some files straight from GitHub, which sees
     their IP address. Is disclosure enough, or is consent needed (German
     case law on third-party resources, 2022)?
   - No cookie banner: only the sign-in session cookie (strictly
     necessary) and a parts list kept in the visitor's browser.
3. **Legal notice** (`/legal`, English and French).
   - LCEN art. 1-1 (art. 6 III before the SREN law of 21 May 2024) and its
     non-professional exception, art. 1-1, II (docs/LEGAL_MINIMUM.md).
   - The DSA contact points for authorities (Art. 11) and users (Art. 12).
4. **The "Report" form and its emails** (DSA Art. 16).
   - The form's fields against Art. 16(2) (explanation, exact location,
     name and email except for the Art. 16(2)(c) case, good-faith
     statement).
   - The confirmation of receipt and the notice of the decision sent to
     the person who reported (Art. 16(4) and (5)); what the form says
     about how their name and email are used.
5. **The statement of reasons template** (DSA Art. 17).
   - The email sent to the person whose content is removed or limited:
     the elements of Art. 17(3), the list of grounds (illegal content,
     terms of use) and the redress wording (reply to contest; the courts).

## Short written answers (included in the quote, no drafting)

- **Facts-only pages.** For a project without any license, Robotheca shows
  only its own facts (name, summary in its own words, parts, links) and a
  link to the creator's guide; no guide text, no translation, no photos.
  Is that page acceptable? The site's "project files" view shows a
  repository's README by having the visitor's browser fetch it from GitHub:
  is that a reproduction that needs the creator's permission, or akin to a
  link?
- **Translations under restrictive licenses.** Guides under a
  non-commercial license (for example CC BY-NC-SA) are translated into
  English and shown, with credit, a link to the original and removal on
  request. Today one translation is concerned: a project under a custom
  license, "MicroDuck Non-Commercial Source-Available License 2.0". Are
  such translations allowed for a free, non-commercial site? Does the
  answer change once the site earns affiliate commissions?

- **A support team's email as a licence grant?** (added 2026-10-31) A
  company with no licence file wrote from its support address: "you may
  treat the code as being made available under the MIT License"
  (docs/outreach/replies/2026-10-31-hiwonder.md). Is such an email enough
  for Robotheca to show the code as MIT, and what would make it enough?
- **Affiliate links on a non-commercial robot's page?** (the owner,
  2026-10-31) May a robot under a non-commercial licence (CC BY-NC) show
  affiliate links on its page? The links would sit on the parts list
  (motors, boards, screws bought from shops), never on the creator's
  files, which stay on GitHub (shops and programs: docs/affiliates/).
- **A licence stated only on the creator's website?** (2026-10-31) Open
  Source Leg's repository has no hardware licence file; its official
  website states one. Is a website statement, saved with its date, enough
  for Robotheca to show that licence, or only a file in the repository?
- **Providers' terms for a private individual.** Brevo's and Anthropic's
  terms are written for professional customers, and Robotheca's publisher
  is a private individual on a non-professional basis (docs/DPA.md, found
  2026-10-14). Can the publisher use them as things stand, or does this wait for the
  micro-entreprise?
- **Creators' names on robot pages.** Robot pages show the creator's
  public GitHub name and login, read from public repositories. Which legal
  basis should /privacy give for that (legitimate interest?), and what
  must it say to the creators?
- **Publishing through a company or an association named Robotheca?**
  (the owner, 2026-10-15) Today the publisher is a private individual whose
  name is on /legal, /privacy and /terms. Should robotheca.org be published
  by an association (loi 1901) or a company named Robotheca instead, so
  that the legal person's name and address appear rather than the owner's?
  Which form fits a free site that may later earn affiliate commissions;
  must a natural person still be named as director of publication; can the
  registered address be a domiciliation address; and what changes for
  liability, the GDPR controller and the providers' terms above?
- **"A private individual" on /legal ends with the first revenue.** (the
  owner, 2026-10-16) Since 2026-10-16 /legal says robotheca.org is
  published "by a private individual on a non-professional basis", without
  a name (LCEN art. 1-1, II). That wording must change before any revenue:
  affiliate links, the JLC partnership (docs/outreach/), paid plans. What
  exactly must /legal then show (art. 1-1, I, and the e-commerce duties of
  LCEN art. 19), and from which moment?
- **Showing creators' READMEs.** (the owner, 2026-11-04) Software and AI
  model pages are to show the project's own README or model card, copied
  as written, only when its licence allows copying and commercial use
  (MIT, Apache-2.0, BSD, the GPL family, CC BY, CC BY-SA and the like),
  with the licence's name, the creator, a link to the original and the
  commit it was read at; never for repositories without a licence, under a
  non-commercial or a no-derivatives licence (those get a link only);
  Robotheca's own summary stays first. Does that meet each licence's
  conditions (attribution, the licence text or a link to it, share-alike
  for the page or only for the copied text), does a README count as the
  licensed "work" when the licence file speaks of "the software", and are
  pictures inside a README (often under no stated licence) safe to show
  from the creator's own address?

## Out of scope

Drafting documents from scratch; tax and VAT; the switch to a
micro-entreprise and affiliate links (a separate quote later); the future
uploads phase; contracts with manufacturers; laws outside the EU.

## What we ask for

- A fixed price for items 1–5 and the two short answers.
- Deliverables: the five texts with tracked changes or comments, and a
  short memo answering the questions.
- One round of follow-up questions after the first review.
- A delay: the review happens once the Report form and the statement
  template are built (steps 2–3 of the beta), before the site opens.

## Added 2026-10-23: the reliability plan (not in the quote yet)

Questions A–F of docs/RELIABILITY_PLAN.md, for the mirror of key files,
"I built this" and, later, direct uploads. The owner decides whether they
join the quote; nothing in that plan is built before the owner's go, and
the mirror, the builds and the uploads not before these answers.

- A. Does the DSA apply to a free, non-commercial project run by one
  person, and does the small-service exemption (Art. 19) apply to someone
  who is not a company?
- B. The wording of the terms, the report-and-remove process and the
  statement of reasons for builds and, later, uploads.
- C. License compliance for a mirror of creators' files: which licenses
  allow it and what must be shown; non-commercial, no-derivatives and
  custom terms.
- D. The LCEN after the SREN law (21 May 2024): current article numbers,
  and whether a small host must keep identification data.
- E. Before direct uploads: copyright (DSM Directive Art. 17 and its
  open-source exclusion), illegal content, malware.
- F. The privacy page for builders' names, links and photos, and for
  embedded videos that set cookies.

## Added 2026-11-06: Robotheca as a professional site (built before this review)

The owner's decision of 2026-11-06: Robotheca is published by the owner's
micro-entreprise so it can use affiliate links; the lawyer reviews it
later. Built (docs/STATUS.md, 2026-11-06): /legal names the publisher
(HAKA Klajdi, EI, SIREN 951 662 006, RCS Bourg-en-Bresse, the city only,
no street address: the owner's choice; no VAT number: VAT franchise), the
director of publication and the host (from Hetzner's own legal notice);
/how-robotheca-earns; an affiliate section in /terms (#affiliate) and in
/privacy (#affiliate, #clicks); one line beside every list and buy button
with Robotheca's code; shops' codes switched off until the owner sets
them; an outbound click counter (daily totals per site, no cookie, nothing
about the visitor). Questions for the review:

- G. LCEN art. 1-1 for a professional publisher: is the city enough, or
  must the address be in full (a domiciliation address)?
- H. The affiliate disclosure: is "Some links earn Robotheca a small
  commission, at no extra cost to you." beside each list enough (French
  consumer code, "publicité" marking; Amazon.fr's own required sentence)?
- I. Robotheca adds its code only on robots whose licence allows
  commercial use (a non-commercial design's parts list earns nothing): is
  that the right line, and is a creator's own affiliate code in their list
  something Robotheca may show as it is?
- J. The click counter: no personal data kept (daily totals per site); the
  request itself reaches the server's 7-day logs: anything to add to
  /privacy?
