# The owner's details on the legal pages: today and the minimum (a proposal)

**Status: decided by the owner on 2026-10-16.** Applied: item 1 (/legal
without a name; the owner checked that the Hetzner account holds their full
name, home address and phone) and item 3 (/terms). Item 2: /privacy keeps
the providers' names (the owner's choice; the controller's name stays, as
the GDPR requires). Before any revenue, /legal's "private individual"
wording changes (docs/LAWYER_REVIEW.md). **Superseded 2026-11-06**: the
owner's micro-entreprise publishes Robotheca; /legal names it
(docs/LAWYER_REVIEW.md, "Added 2026-11-06").

Originally: a proposal, 2026-10-16. Research by a helper on 2026-10-15 from
primary sources (French law as adopted, EUR-Lex texts, CNIL, EDPB/WP29);
Légifrance refused automated reading, so the consolidated LCEN text was not
read there (the adopted text and service-public.gouv.fr were). Not legal
advice: the open points go to the lawyer (docs/LAWYER_REVIEW.md).

## Where the owner's details appear today

| Page | Name | Email | Address, phone | Host |
|---|---|---|---|---|
| /legal (EN) | publisher and director of publication | contact@robotheca.org | withheld, given to the host | Hetzner: name, address, phone |
| /legal (FR) | the same | contact@ | withheld | the same |
| /privacy | "run by [name], a private individual in France" (the controller) | contact@ | none | "Hetzner (Germany) hosts…", with Scaleway, OVHcloud, Brevo, GitHub, Google, Anthropic |
| /terms | "run by [name]" | none | none | not named |

The owner's personal email, address and phone appear nowhere on the site.
The old static copies (site/legal, site/privacy) in the robotheca-site
repository carried the name too; the owner made that repository private on
2026-10-16.

## What the rules require

- **/legal, the publisher (LCEN art. 1-1, II, since the SREN law of 21 May
  2024; formerly art. 6 III).** A non-professional individual may publish
  only the host's name and address, keeping their own name, address and
  phone off the site, if the host holds them (name, first names, home
  address, phone). The director of publication need not be named either.
  The host must be named, with its address. Penalty for breaking art. 1-1:
  up to one year and €75,000 (art. 1-2). "Non-professional" is not defined:
  revenue (affiliate links, partnerships, paid plans) would likely end this
  option, and the full list of art. 1-1, I would then apply (name, home
  address, phone), plus the e-commerce duties (LCEN art. 19: name, address,
  email, phone or a contact form).
- **/privacy, the controller (GDPR Art. 13(1)(a)).** The identity and
  contact details of the controller. There is no exception for an
  individual, and no CNIL or EDPB guidance lets an individual controller
  leave out their name; an email is enough as the contact. So the **name
  stays on /privacy** as long as the owner, a person, is the controller.
- **/privacy, the providers (GDPR Art. 13(1)(e)).** Recipients may be given
  by category (CJEU C-154/21, para. 36), as specific as possible (type of
  activity, sector, location: WP260 rev.01). The default the guidelines
  favour is naming them. On a person's request, the actual names must be
  given (Art. 15(1)(c)). Hetzner is named on /legal anyway.
- **/privacy, transfers to the US (Art. 13(1)(f) and 14(1)(f)).** Anthropic
  receives public repository text only (it can contain creators' names);
  the page should say on which basis (the EU–US Data Privacy Framework if
  Anthropic is on its list, else the standard contractual clauses of its
  terms). Not verified yet: a lawyer point.
- **DSA.** No article requires the provider's name or postal address:
  the contact points of Art. 11 and 12 can be an email (a contact form as a
  second channel is safer). Art. 13 (a legal representative) is only for
  providers outside the EU.
- **/terms.** No law found that obliges a non-professional to name
  themselves in the terms; pointing to /legal and /privacy is enough.

## The minimum version (proposed)

1. **/legal:** no name and no director of publication: "robotheca.org is
   published by a private individual on a non-professional basis. As French
   law allows (article 1-1, II of law no. 2004-575), the publisher's
   identity, address and phone number are not published here; they have
   been given to the host." Host: Hetzner's name and address (its phone is
   no longer required; keeping it costs nothing). Contact points unchanged.
   French version the same.
2. **/privacy:** the name stays (GDPR). Providers: keep naming them
   (recommended: the guidelines prefer names, Hetzner is on /legal anyway,
   and each would have to be named on request), or by category: "our cloud
   hosting provider, Germany (EU)"; "backup storage, France (EU)"; "email
   mailbox, France (EU)"; "the sign-in email sender, France (EU)"; "the
   sign-in provider you choose (GitHub or Google, USA)"; "an AI model
   provider in the United States, which receives public repository text
   only"; plus "Ask us and we will tell you exactly who received your
   data."
3. **/terms:** "Robotheca is a free service run by the publisher identified
   in the legal notice and the privacy page." No name.

The net effect: the name leaves /legal and /terms but stays on /privacy.
The only way to take it off /privacy too is a legal person as publisher
and controller (an association or a company: LAWYER_REVIEW). Even then a
director of publication, a natural person, is named on /legal.

Before applying item 1: check that the Hetzner account holds the owner's
name, first names, home address and phone (the condition of art. 1-1, II).

## Open points for the lawyer

In docs/LAWYER_REVIEW.md: when "non-professional" ends; whether a
pseudonym can be a GDPR controller (the research reads no); Anthropic's
transfer basis and what creators must be told; whether the DSA applies to
an unfunded hobby site, and whether email alone satisfies its Art. 12; the
association or company question, with its costs (association: free, two
founders; micro-entreprise: about €18 registry fee; SASU: about
€200–300 plus domiciliation and accounting).
