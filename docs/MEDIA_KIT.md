# Robotheca: media kit for sponsors (draft)

Written on 2026-11-08 (track A, B14), for the owner. **A draft: nothing is
sent and nothing is public.** Every number has its source and date; a
number written [like this] is filled in on the day the kit goes out, from
the source named, with that day's date. The rule every sponsor accepts
first: docs/SPONSORS.md.

## Robotheca in one paragraph

Robotheca (robotheca.org) is an open library of physical robots you can
build yourself, with the open software they run and the AI models made
for them. Each robot page gives what a builder needs: the cost, the parts
list, the files at a pinned commit, the licences read from the licence
files, a 3D view, and a buildability score. Creators are always credited;
Robotheca never re-hosts their files and never sells robots. It is free to
use, published by HAKA Klajdi, a French micro-entreprise, and can earn
from affiliate links; a commission never changes what it shows
(robotheca.org/how-robotheca-earns).

## Numbers (filled in on the day, with their date)

From robotheca.org/numbers, which counts them with the site's own rules
when the page is read:

- [N] robots, [N] software projects and [N] AI models, on [date].
- [N] robots "Ready to build", [N] of them €200 or less, on [date].
- [N]% of robots show a photo, [N]% a cost, on [date].

Visits (the owner's choice whether to include them): Robotheca counts
visits from its own server logs, with no cookie and no tracking script
(/privacy). The last 30 days' page views and visitors come from
/admin/stats on the day.

Where Robotheca has been mentioned (names only, never an outlet's logo,
no quote without consent): Weekly Robotics #383 (2026-11-02), RoboActu
(2026-10-26). The full list: robotheca.org/press.

## Companies whose parts our robots use

Robotheca's robots are built from parts people can buy. These companies
make or sell parts in many of them:

| Company | Robots | Source |
|---|---|---|
| Adafruit | 4 | robots linking to its shop in their parts lists, 2026-10-31 |
| ROBOTIS | 3 | same |
| Pololu | 3 | same |
| DigiKey | 3 | same |
| Waveshare | 3 | same |
| Seeed Studio | 2 | same |

Source: docs/affiliates/shops-2026-10-31.csv (every shop link in the
published robots' parts lists, read from the live database on
2026-10-31; marketplaces and non-shops left out of this table). These
count shop links only: a robot that names a Feetech servo but links to a
marketplace does not count for Feetech. **Before the kit goes out**, the
lead runs `npm run media:numbers` (read only, with the owner's go: it
reads the live database). It counts each brand once per robot in the
parts lists' names and shops (src/lib/media/brands.ts: Feetech,
ROBOTIS, Raspberry Pi, Arduino, Espressif, NVIDIA, Seeed and others),
and prints a few matched lines per brand to read first. Its table, with
its date, replaces this one.

## Three ways to support Robotheca (no prices here)

1. **Kit sponsor.** A company provides the parts or a kit for a robot
   whose licence allows selling, for a build Robotheca documents. The
   build's page says "Kit provided by …". The robot's page, score and
   place in every list stay exactly as they are.
2. **"Build of the month" sponsor.** Each month Robotheca builds or
   follows the build of one robot from the library and writes it up. A
   sponsor supports that month's build; the write-up says "Sponsored by
   …". The robot is chosen by Robotheca, never by the sponsor.
3. **Founding sponsors.** The first companies to support Robotheca are
   named on the About page, as "Founding sponsors", in text.

Every offer follows docs/SPONSORS.md: sponsors never change which robots
appear, their order, labels or any page text; no weapons or defence,
gambling, alcohol or interest-based finance.

## Contact

contact@robotheca.org (the owner answers).

---

## For the owner: proposals that go with the kit

**Where the kit sits on /press (a proposal; a public page: your OK
first).** /press already has a press kit (key figures counted live, the
logo, screenshots). I propose one short section under it, "Sponsoring
Robotheca": the three offers above in two lines each, the sentence
"Sponsors never change which robots appear, their order, labels or any
page text", and the contact address. The kit itself (this page, filled
in) is sent as a PDF to the companies that ask, not published, so its
numbers are always dated the day it is sent.

**Small donations (money: your decision).** Two common ways:
- **GitHub Sponsors**: people give through GitHub, to your GitHub account
  or an organisation's.
- **Open Collective**: a public page where every gift and every expense is
  shown; the money is held by a "fiscal host" organisation.

Before choosing, the lead reads each one's current terms and fees on
their own pages (I cannot read them from this session, and a fee is a
number from a source, never a guess). Both need the halal filter applied
to how the money is held (no interest-bearing account as a condition).
My recommendation: decide after the first sponsor conversations, so
Robotheca opens one way to give, not two.
