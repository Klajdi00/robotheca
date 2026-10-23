# Software Heritage: letter draft (NOT SENT)

**STATUS: DRAFT 2026-10-23, the owner sends it from contact@robotheca.org.**
Step A1 of docs/RELIABILITY_PLAN.md: nothing that depends on their answer
is built before they reply (the owner, 2026-10-23).

- **To:** **info@softwareheritage.org** (the contact address in the footer
  of www.softwareheritage.org; alternative: their contact form,
  https://odoo.softwareheritage.org/contactus).
- **Why write first:** their API terms say quotas may change at any time,
  that getting around them breaks the terms, and to contact them for
  large-scale use; their bulk save endpoint needs special permission. The
  archive's own documentation refused automated reading (a bot wall), so
  the rate limits could not be read: the letter asks.
- **Subject:** Robotheca: archiving about 450 open robot repositories with Save Code Now

---

Hello,

I run Robotheca (https://robotheca.org), a free library of open-source physical robots that people can rebuild, and of the open software and AI models robots run on. Each robot page links to the creator's GitHub repository, pinned to a commit. We would like each page to also link to a permanent copy in the Software Heritage archive, so the robot can still be rebuilt if the repository disappears.

What we would like to do:

- Ask Software Heritage to save each robot's GitHub repository with Save Code Now: about 450 repositories today, then about 10 to 30 new ones a week.
- Send the requests slowly, one at a time, at a rate you choose, with an honest user agent: RobothecaBot/1.0 (+https://robotheca.org/bot). We would never try to get around a limit.
- Show a "Backup copy" link (swh:1:rev:<commit> with its origin) only once the commit is in the archive, checked through your API.
- Credit Software Heritage next to each link, in the wording you prefer.

Our questions:

1. Is this use welcome, and what request rate should we keep to?
2. Should we create an account and use an API token, or use the bulk save request instead, for the first 450?
3. Is there a better way to know when a commit has been archived than checking its SWHID?
4. What credit wording would you like on our pages?

Robotheca is run by one person and is currently non-commercial, with no revenue. Thank you for the archive, and for considering this.

Klajdi Haka, Robotheca, contact@robotheca.org, https://robotheca.org

---
