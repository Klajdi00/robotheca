# Hackaday.io: letter (SENT 2026-10-30)

**STATUS: SENT 2026-10-30 by the owner** from contact@robotheca.org, the
text below plus one sentence the owner added: "Every listing would link
back to the project's page, so it would send builders to Hackaday.io and
credit its creators." No account was created and no API key was
requested. Nothing is read from Hackaday.io until a written yes; with no
answer, one short follow-up around 2026-11-13.

- **To:** **projects-contact@hackaday.com**, with **dev@hackaday.io** in copy.
  - projects-contact@hackaday.com is the "Contact Hackaday.io" link in the
    footer of every Hackaday.io page, including the Terms of Use page
    (https://hackaday.io/tos), read 2026-10-21.
  - dev@hackaday.io is the "Support" e-mail in Hackaday's API documentation
    (https://dev.hackaday.io/docs, section "Support"), read 2026-10-21; the
    API home page (https://dev.hackaday.io/) says "Contact us for elevated
    access".
  - Alternative: legal@SupplyFrame.com, which the Terms of Use give for
    "questions or suggestions regarding this agreement" (Section 10.6). The
    address dates from 2013.
- **Who runs it:** Supplyframe, Inc. ("Supply Frame, Inc." in the Terms of
  Use), Pasadena, California. Its privacy notice, linked as "Privacy Policy" in
  the Hackaday.io footer, is headed "Supplyframe Inc, a Siemens company" (last
  update July 2024; https://intelligence.supplyframe.com/privacy-policy/, read
  2026-10-21).
- **Subject:** May Robotheca list robot projects published on Hackaday.io?

---

Hello,

I am Klajdi Haka, and I run Robotheca (https://robotheca.org), an open-source library of physical robots that people can rebuild, and of the open software and AI models robots run on. I am writing to ask whether Supplyframe would allow Robotheca to list robot projects published on Hackaday.io, each with the license its creator states there, credited to its creator and linked back to Hackaday.io. Your Terms of Use (Sections 2.1, 2.2 and 3.3) allow personal use only and rule out republishing content or mining data with scripts, so we are asking before reading anything.

If you agree, this is what we would do:

- Read projects only in the way you approve (your API), at the rate you set, with an honest user agent: RobothecaBot/1.0 (+https://robotheca.org/bot).
- Store only facts: the project's name, its Hackaday.io address, the creator's name as shown, the license as stated on Hackaday.io, and the date read. Robotheca writes its own short description and links clearly to the Hackaday.io page.
- Never re-host the creators' files: downloads stay on Hackaday.io. Show a photo or translate a creator's text only when the creator's license allows it (for a photo, commercial use), or with the creator's permission.
- Show "Source: Hackaday.io" with a link, in the wording you prefer.
- Remove a project at once if its creator or Supplyframe asks, at contact@robotheca.org.

Our questions:

1. May Robotheca do this?
2. Should we use your API, and at what rate? Its documentation gives no rate, and its developer-terms link opens a user profile: which terms apply?
3. What credit wording would you like?
4. Should we list only some licenses? For example, only projects that state an open license.
5. Robotheca is run by one person and is currently non-commercial, with no revenue. It may become commercial later (for example, links to buy parts). We would ask you again before that; is that the right way to proceed?

If this is not the right address, please pass it on.

Thank you for considering it. I am happy to answer any question.

Klajdi Haka, Robotheca, contact@robotheca.org, https://robotheca.org

---

## Why we ask / what the terms say (read 2026-10-21)

- **Hackaday Terms of Use**, "Version 1.0, Last revised on: October 24, 2013",
  by Supply Frame, Inc., https://hackaday.io/tos (the "Terms of Use" link in
  the Hackaday.io footer). The text names hackaday.com and forums.hackaday.com,
  not hackaday.io, but it is the only terms page Hackaday.io links to.
  - 2.1 License: use of the Services is licensed "for your personal,
    noncommercial use".
  - 2.2 Certain Restrictions: (a) no distributing, hosting or otherwise
    commercially exploiting the Services; (c) no accessing the Services "in
    order to build a similar or competitive service"; (d) no part may be
    "copied, reproduced, distributed, republished, downloaded, displayed"
    except as expressly stated.
  - 3.2 License: creators license their content to Supplyframe only, "solely
    for the purposes of including your User Content in the Services". The
    terms give other users or sites no licence; there is no clause on project
    licences at all.
  - 3.3(b)(iii): no harvesting or collecting "information or data regarding
    other Users" without their consent (a creator's name is such data).
  - 3.3(b), the second item numbered (vi): no "software or automated agents or
    scripts" to "generate automated searches, requests and queries, or to
    strip, scrape, or mine data"; public search engines may index, "but not
    caches or archives".
  - 10.6 Questions: legal@SupplyFrame.com.
- **Hackaday API** (official; https://dev.hackaday.io/, /docs, /api-docs and
  https://dev.hackaday.io/openapi.json, version 2.0.0):
  - Base address https://hackaday.io/v2, read-only public endpoints (projects,
    logs, components, images, instructions, users, search). An **API key is
    "Mandatory for all public endpoints"**; private data needs OAuth 2.0.
  - Getting a key: sign in at dev.hackaday.io with a Hackaday.io account
    ("Start creating an Extension within minutes"). No approval step is
    described.
  - Rate limits: "we implement standard rate limits. Contact us for elevated
    access if needed"; error 429 when exceeded. **No figure is published.**
    Pagination: at most 100 items per page.
  - The API description has no licence field for a project.
  - Terms: the docs' "Hackaday Developer Terms of Use" link points to
    https://hackaday.io/terms, which is a member's profile page, not terms. No
    developer terms were found; the docs add "Violations may lead to revoked
    access."
- **robots.txt** (https://hackaday.io/robots.txt): `User-agent: *` disallows
  only `/project/*/event/*` and the follow/unfollow pages. It allows reading,
  but the terms above still forbid scraping, so the API (with permission) is the
  only route.

## What we would do with a yes / with no answer

- **With a yes (in writing):** file the reply next to this letter; the owner
  creates the developer account and API key (no one else creates accounts);
  read through the API only, at the rate they set, with RobothecaBot/1.0;
  store the five facts above; show the licence "as stated on Hackaday.io" with
  the link (CATALOGUE_PLAN decision 4, which the owner settles on the first
  yes); photos only under a licence that allows commercial use; a first small
  dry run with the usual 10% sample for the owner. Update the "Sources" rule in
  CLAUDE.md and the IMPORT_PLAN table (the lead does this).
- **With no answer:** read nothing from Hackaday.io; silence is not a yes. One
  short follow-up two weeks after sending; after that, Hackaday.io stays "not
  used". Robots whose creators also publish on GitHub can still be listed from
  GitHub with the licence read there.

## Notes for the owner

- **Hackaday.io publishes no licence rule for projects.** Creators state a
  licence (or not) themselves, so many projects may have none; those would get
  Robotheca's facts and a link only, and never "Ready to build".
- **Mistake during the research:** hackaday.io/terms (the API docs' link) was
  fetched expecting terms; it was a member's profile. Only its footer links
  were used. Two requests to API addresses without a key returned errors (404
  and 400); no project data was read.
- **Robotheca's descriptions are written with an AI's help** (Claude). The
  letter says "Robotheca writes its own short description", as the Printables
  and Instructables letters do. If you prefer to say so openly, add "with the
  help of an AI model" after "description".
- The only wording change from the Printables/Instructables promises is "(for a
  photo, commercial use)", which states CLAUDE.md's photo rule exactly.
- The letter is 349 words (greeting to signature, `wc -w`).
