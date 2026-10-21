# Thingiverse: letter draft (NOT SENT)

**STATUS: READY TO SEND 2026-10-21: the owner sends it.** The owner asked (2026-10-21) to say plainly that the short descriptions are written with AI help and checked. Nothing has been
sent, no account or app was created and no API access was requested.

- **To:** **legal@thingiverse.com**. This is the address Thingiverse's own API
  License Agreement gives for "questions or comments about this Thingiverse API
  License Agreement" (Section 13, "How To Contact Us"), and the one its Privacy
  Policy (Sections 2, 10, 13, 16) and Intellectual Property Policy (DMCA agent)
  give. Postal address in the same Section 13: Thingiverse, 51-53 Rivington
  Street, London, EC2A 3QN, United Kingdom.
  - Alternative: the support form at https://www.thingiverse.com/support. The
    Developer FAQ sends "API-related" requests there ("opening a case"). It is
    a form, so the owner would fill it in; not recommended for a permission.
  - The old support.thingiverse.com no longer exists (the name does not
    resolve, 2026-10-21).
- **Source:** https://www.thingiverse.com/legal/api (Section 13, "Last revised
  on Feb 19, 2026"), https://www.thingiverse.com/legal/privacy and
  https://www.thingiverse.com/legal/ip-policy, all read 2026-10-21.
- **Who runs it:** Thingiverse's About page says: "As of February 2026,
  Thingiverse is part of the MyMiniFactory family" (MyMiniFactory acquired it
  from UltiMaker). UltiMaker's own notice "MyMiniFactory acquires Thingiverse"
  is dated February 18, 2026
  (https://ultimaker.com/learn/myminifactory-acquires-thingiverse/). The legal
  texts are not consistent: see the notes.
- **Subject:** May Robotheca list robot designs published on Thingiverse?

---

Hello,

I am Klajdi Haka, and I run Robotheca (https://robotheca.org), an open-source library of physical robots that people can rebuild, and of the open software and AI models robots run on. I am writing to ask whether Thingiverse would allow Robotheca to list robot designs published on Thingiverse, each with the license its designer chose there, credited to its designer and linked back to Thingiverse. Your Terms of Use (Section 3.3(b)) and API License Agreement (Sections 3(b) and 4(e)) rule out scraping, systematic aggregation without your written consent, and storing or showing Content outside an app, so we are asking before reading anything.

If you agree, this is what we would do:

- Read designs only in the way you approve (your API), at the rate you set, with an honest user agent: RobothecaBot/1.0 (+https://robotheca.org/bot).
- Store only facts: the design's name, its Thingiverse address, the designer's name as shown, the license as stated on Thingiverse, and the date read. Robotheca's short descriptions are written with AI help and checked, and each links clearly to the Thingiverse page.
- Never re-host the designers' files: downloads stay on Thingiverse. Show a photo or translate a designer's text only when the designer's license allows it (for a photo, commercial use), or with the designer's permission.
- Show "Source: Thingiverse" with a link, in the wording you prefer.
- Remove a design at once if its designer or Thingiverse asks, at contact@robotheca.org.

Our questions:

1. May Robotheca do this, and in what form (your API agreement, Section 12(g), asks for a signed writing)?
2. Should we use the API, at 300 requests per 5 minutes?
3. What credit wording would you like?
4. Should we list only some licenses? For example, we would leave out "All Rights Reserved" designs.
5. Robotheca is run by one person in France and is not commercial today. It may become commercial later (for example, links to buy parts). We would ask you again before that; is that the right way to proceed?

Thank you for considering it. I am happy to answer any question.

Klajdi Haka, Robotheca, contact@robotheca.org, https://robotheca.org

---

## Why we ask / what the terms say (read 2026-10-21)

thingiverse.com draws its pages by script. The Terms of Use, Privacy Policy,
IP Policy and developer pages were read from the site's own script files (the
text the pages display); Cloudflare refused that route for the API agreement,
so it was read rendered in the owner's Chrome (one tab, closed afterwards).

- **Thingiverse Terms of Use**, "LAST DATE UPDATED: January 03, 2023",
  https://www.thingiverse.com/legal/terms
  - Introduction: the API License Agreement is incorporated into the Terms.
  - 2.1: use is licensed for "personal and ... noncommercial use".
  - 2.2: (c) no accessing the Sites "in order to build a similar or competitive
    service"; (d) no part may be "copied, reproduced, distributed, republished,
    downloaded, displayed" except as expressly stated.
  - 3.2: designers license their content to the Company only.
  - 3.3(b)(iii): no harvesting "information or data regarding other users"
    without their consent.
  - 3.3(b), the second item numbered (vi): no "automated agents or scripts" to
    "strip, scrape, or mine data" (search engines may index, "but not caches or
    archives").
  - 3.3(b)(vii): no "systematically aggregate, embed or deeplink content ... for
    commercial purposes without the prior written consent of the Company".
  - 4.1: each designer picks a "secondary copyright license" (Creative Commons
    or another the Company allows); under "All Rights Reserved", others "must
    contact you to obtain additional rights". This is the licence Robotheca
    would show "as stated on Thingiverse".
  - 6.3.2: some licences keep designs out of apps unless the designer opts in.
- **Developer's API License Agreement**, "Last revised on Feb 19, 2026",
  https://www.thingiverse.com/legal/api
  - 1: a Company Account and an Application are needed; Thingiverse may issue
    an App ID.
  - 2(a)(i): the API may be used "solely to" let the app interact with
    Thingiverse, retrieve information for a user's use of the Sites, and make
    "limited intermediate copies".
  - 3(b)(i): "Display of Content is permitted only within your Application."
  - 3(b)(ii): designers' secondary licences must never be circumvented.
  - 3(b)(iii): Thingiverse content must be visually separated from other
    content.
  - 4(b): intermediate copies must be deleted when no longer needed, and after
    30 days unused.
  - 4(d): call limits are set at Thingiverse's discretion; calls over the limit
    may be charged for.
  - 4(e)(i): no publishing or linking to Content "from any location or source
    other than your Application".
  - 4(e)(v): no commercialising, and no copying or storing Content beyond
    intermediate copies unless designers authorise it in writing.
  - 4(e), the second item numbered (x): no "robots, spiders, scraping".
  - 4(e), the second item numbered (xi): nothing that "replicates or attempts to
    replace the essential User experience of the Sites, or in any manner that is
    competitive to Thingiverse".
  - 12(g): a consent binds only if "documented in a physical writing hand signed
    by a duly appointed officer of Thingiverse".
  - 13: contact, legal@thingiverse.com and the London address above.
- **Developer pages**: https://www.thingiverse.com/developers/getting-started
  and https://www.thingiverse.com/developers/faq
  - All requests need OAuth2 tokens; "Rate limiting is 300 per 5 minute
    window".
  - An app stays private (10 users at most) until "the Thingiverse moderators
    review and approve it"; the FAQ expects 1-3 business days.
  - App rules: "Apps must not redistribute Thingiverse content on other sites or
    platforms"; "must recognize and properly handle usability based on Thing
    licenses"; may not use Thingiverse data "without contributing any value to
    Thingiverse users".
- **robots.txt** (https://www.thingiverse.com/robots.txt): for all robots it
  disallows `/download:*`, `/*/zip`, `/login*`, `/rss/*`, `/cdn-cgi/`,
  `/thing:*/attribution_card`, `/thing:*/collections`, `/thing:*/apps` and some
  follower and collection pages. Thing pages are allowed, but the terms above
  still forbid scraping.

## What we would do with a yes / with no answer

- **With a yes:** get it in the form they name (Section 12(g) asks for a
  hand-signed writing) and file it next to this letter; the owner creates the
  Thingiverse account and the app and waits for its approval (no one else
  creates accounts); read through the API only, under 300 requests per 5
  minutes or the rate they set, with RobothecaBot/1.0; store the five facts
  above; show the licence "as stated on Thingiverse" with the link
  (CATALOGUE_PLAN decision 4, which the owner settles on the first yes); leave
  out "All Rights Reserved" unless they say otherwise; photos only under a
  licence that allows commercial use; a first small dry run with the usual 10%
  sample. Update the "Sources" rule in CLAUDE.md and the IMPORT_PLAN table (the
  lead does this).
- **With no answer:** read nothing from Thingiverse; silence is not a yes. One
  short follow-up two weeks after sending; after that, Thingiverse stays "not
  used". Designs whose designers also publish on GitHub can still be listed
  from GitHub with the licence read there.

## Notes for the owner

- **The API agreement, as written, forbids what we ask** (storing facts, showing
  them outside an app, a library that may look like a competitor). Only an
  explicit written exception allows it; the letter asks for exactly that.
- **Thingiverse now presents itself as "no-AI, human-first"** (banner on every
  page, 2026-10-21). The letter now says it openly, as the owner asked:
  "Robotheca's short descriptions are written with AI help and checked". The
  owner could add that Robotheca never uses designs to train AI (true today,
  but a new promise, so the owner's call).
- **Who the operator is, legally, is unclear.** The Terms of Use (2023) still
  name "Thingiverse Industries, LLC and its affiliates" under New York law
  (12.2), but their 12.4 says "Copyright ©2026 Additive Content Ltd."; the API
  agreement says only "Thingiverse" with a London address. Who Additive Content
  Ltd. is was not verified. The letter is addressed to "Thingiverse".
- **4(d) allows charges** for calls beyond the limit: any paid tier needs your
  OK.
- The only wording change from the Printables/Instructables promises is "(for a
  photo, commercial use)", which states CLAUDE.md's photo rule exactly;
  "designer" replaces "creator", as Thingiverse says.
- The letter is 347 words (greeting to signature, `wc -w`).
