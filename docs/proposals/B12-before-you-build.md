# B12: "Before you build" and "Suggest a correction": a proposal

For the owner, 2026-11-08 (track A). **A proposal: nothing is on any
page.** It follows docs/VISION.md: the card is the sentence's third part
("enough facts to judge a build before starting"), the corrections its
second ("corrected by the community"). The build waits for your yes and
your answers below.

## 1. The "Before you build" card

At the top of every robot page, under the name and the summary: one card
with the facts a builder needs. Each row shows the fact, or
**"Unknown"** with the reason in one short line. Never a guess.

Mock-ups (the real component, src/components/before-you-build/card.tsx,
filled with SO-101's facts from its seed file, in the site's own
stylesheet; no sideways scroll, no accessibility error found):

| | Phone (390 px) | Desktop |
|---|---|---|
| Signed out | [card-signed-out-phone.png](b12/card-signed-out-phone.png) | [card-signed-out-desktop.png](b12/card-signed-out-desktop.png) |
| Signed in | [card-signed-in-phone.png](b12/card-signed-in-phone.png) | [card-signed-in-desktop.png](b12/card-signed-in-desktop.png) |

### Each row, and where its fact comes from

| Row | Shows | From (what exists today) | "Unknown" when |
|---|---|---|---|
| Total cost | The cost the page already shows ("€226.30"), with its source ("As stated by its creator…", "Parts list total…") | src/lib/robots/cost.ts, as on the page today: nothing new is computed | the page shows "Not stated" today |
| Parts still sold | "12 of 14 shop links answered", "Last checked on 6 Nov 2026", and "Prices are as the creator listed them" | The parts list's shop links (BomItem.supplierUrl) and the weekly link check (LinkCheck: when each link last answered, only on the sites the check may ask) | no shop link in the parts list, or none checked yet |
| Tools | "3D printer, Soldering iron" | The robot's tools (robotheca.yaml `tools`, the card) | none stated |
| Level | "Beginner" | The robot's level | never (every robot has one) |
| Time | "8 h hands-on, 40 h printing" | Hands-on and print hours | neither is stated |
| Licence | "Apache-2.0, hardware and software" and "Allows commercial use" | The licences and commercial use the page already shows (read from the licence files) | never on a listed robot ("No licence" is shown as it is today) |
| Footer | "Read from the repository at commit 5f6d2b8, read on 4 Oct 2026" | The pinned commit (stored). The day it was read is not stored on its own today (the robot's update date also moves for other reasons): the build records it at each publish and re-read, part of the 1–1.5 days below | until it is recorded, the line gives the commit only |

**What it cannot say honestly, so it does not:** whether a part is in
stock, and today's price. That would mean reading shop pages, which the
rules allow only site by site after their terms and robots.txt (the link
check's allow-list does exactly that, for links only). So the card says
"shop links answered", never "in stock", and the price stays the
creator's.

### The card and the facts box that exists today

The page already shows most of these facts in its side column on desktop
and near the top on phones (cost, level, times, parts, tools, licences).
Two cards with the same facts would be confusing. My recommendation is
in question 1: the card at the top becomes the one place for these six
facts, and the side box keeps what the card does not show (the parts
count, "Also sold as…", the files).

## 2. "Suggest a correction"

For signed-in visitors, on each row of the card that Robotheca can
correct by itself (cost, tools, level, time), and as "Something wrong?
Suggest a correction" under the card.

- **The form** (a small page, like "Report outdated info" today): the
  detail (chosen from the row clicked), the value they suggest ("€245",
  "Intermediate", "12 h hands-on"), where they read it (a link or a few
  words, required: a correction comes from a source), and a box "Credit
  me by my name on this page" (question 3).
- **The admin** (on /admin/reports, beside the reports): each suggestion
  shows the page's value, the suggested value and the source. **Accept**
  applies it to the robot in one click (and refreshes the page);
  **Decline** closes it. Both record who decided and when. Nothing
  changes on a page without a person's click (CLAUDE.md: a person
  decides).
- **The credit:** an accepted correction adds a line to the page's
  "Licence and credits" section: "Corrections: cost, by Ada (12 Nov
  2026)", or "by a Robotheca member" without the person's yes.
- **What one click never changes:** the licences, the files, the photo
  and the guide. Licences are read from the licence files by a person
  (a licence rule needs your go), and files come from the repository.
  For those, the row's link opens "Report outdated info" instead.
- **It counts:** accepted suggestions join docs/VISION.md's "community
  corrections accepted".

### How it fits with "Report outdated info"

The two stay, each for what it does best:

| | Report outdated info (exists) | Suggest a correction (new) |
|---|---|---|
| Who | Anyone, signed in or not | Signed-in visitors |
| What | Free text about any part of the page | One detail, a new value and its source |
| Admin | Reads it, fixes the page by hand | Accepts in one click |
| Credit | None | On the page, with the person's yes |

On the page, signed-out visitors see "Something out of date? Tell us"
(the report); signed-in visitors see "Suggest a correction" on each
correctable row, and the report stays available for everything else.

## 3. /privacy: the lines it needs (a proposal; the page is not changed)

"Suggest a correction" stores what people write, so /privacy needs, after
the "When you report outdated information" section:

> **When you suggest a correction.** Signed in, you can suggest a new
> value for a detail of a robot page (its cost, tools, level or time).
> We store the detail, the value you suggest, the source you give, the
> robot and your account. A person reads each one and accepts or
> declines it. If it is accepted and you ticked "Credit me by my name",
> the page shows your name on Robotheca beside the correction; otherwise
> it says "a Robotheca member". Only the people who run Robotheca see
> the suggestions themselves.

And in "How long we keep it":

> Suggested corrections: one year after you sent them, or until you
> delete your account. A credit on a page stays until you delete your
> account; it then reads "a Robotheca member".

And "Why we may use it" gains "suggested corrections" beside the reports
of outdated information (our legitimate interest in keeping robot pages
accurate). "Download my data" and "Delete my account" include them.

## 4. Effort

| Part | Days |
|---|---|
| The card: the component (done for the mock-ups), its facts from the page's loaders, "Unknown" rows, the shop links from the link check, the footer's date, unit and browser tests, phone checks | 1–1.5 |
| "Suggest a correction": a table and its migration, the form, the admin's Accept / Decline with the change applied and recorded, the credit line, "Download my data" and account deletion, tests | 2–2.5 |
| **In all** | **3–4** |

It touches the robot page (a shared file: one import and the lines that
place the card, plus the side box if you choose question 1's
recommendation, which the lead coordinates with track C) and /privacy
(after your OK on the words).

## 5. Questions for you

1. **The card and today's facts box.** (a) *Recommended:* the card at
   the top holds the six facts, and the side box keeps only what the
   card does not show; (b) the card at the top, and the side box stays
   as it is (the same facts twice).
2. **"Parts still sold" from the link check:** shown as "N of M shop
   links answered, last checked on …", never "in stock". (a)
   *Recommended:* yes; (b) leave the row out until there is a better
   source.
3. **The credit by name.** (a) *Recommended:* "Credit me by my name"
   unticked by default: the person chooses; (b) ticked by default.
4. **What one click may change:** cost, tools, level and time; never
   licences, files, photo or guide (those stay reports a person reads).
   (a) *Recommended:* as written; (b) more (say which).
5. **The /privacy lines above:** yes, or what to change.
