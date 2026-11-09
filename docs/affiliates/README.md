# Shops in Robotheca's parts lists: affiliate and partner programs (2026-10-31)

Research only. Nothing was signed up for, no account was created, no form
was filled. Details per shop: [shops-2026-10-31.csv](shops-2026-10-31.csv).

## How the list was made

- **Input:** every shop link in the published robots' parts lists, read
  from the live database on 2026-10-31 (151 domains, 1,107 lines). Values
  are the priced lines only, converted to euros at the ECB rates of
  2026-10-30 (about €35,000 in total). Lines without a price count as €0.
- **Grouped into 124 shops.** Amazon is one line per country store,
  because Amazon Associates is one programme per store. Amazon short links
  (amzn.eu, a.co, amzn.to) are on their own line: they were not opened, so
  their store is not known.
- **"robots"** is the highest count among a shop's domains. A robot can
  link to several domains of the same shop, so the real number may be a
  little higher.
- **Sources:** each site's robots.txt was read first, on its own. Then
  only the shop's own program, help or about pages (or a network's public
  merchant page: Awin, FlexOffers). No product page was opened. A shop was
  skipped when its robots.txt blocks AI crawlers or could not be read.
  Taobao and Tmall were skipped under the project's rule. Terms of use were
  not read shop by shop.
- **"yes"** covers affiliate programs (a commission on sales) and partner
  programs (coupons, sponsorship, co-promotion). The network column says
  which.
- **"none found"** means no program on the pages listed in pages_checked.
  Some shops were only searched on the web (marked "only web search"), so
  a program may still exist.

## Results

| Result | Shops | Value of priced lines |
|---|---|---|
| Program found ("yes") | 18 | €14,592 |
| of which a commission on sales | 15 | €4,632 |
| of which partner only (ROBOTIS, RapidDirect, JLCPCB) | 3 | €9,960 |
| None found | 36 | €6,027 |
| Skipped (robots.txt or project rule) | 38 | €12,649 |
| Not a shop | 8 | €1,548 |
| Not researched (small, or site down) | 24 | €209 |

## Top 20 shops by value

GitHub (€1,166) is left out: it is not a shop.

1. **ROBOTIS** (€9,594, in contact): partner only. Its "Power User
   Program" offers co-promotion and no commission. The old 8% affiliate
   page (ShareASale) now returns "not found".
2. **Taobao** (€4,467): skipped (project rule).
3. **Banggood** (€2,337): yes, its own programme. "Up to 25% commission
   for specific catagories". No big website needed. Cookie and payment
   terms are not on the page.
4. **Amazon short links** (€2,042): skipped (robots.txt blocks AI
   crawlers).
5. **Amazon.com (US)** (€1,583): skipped (robots.txt blocks AI crawlers).
6. **Alibaba.com** (€1,567): skipped (robots.txt blocks GPTBot).
7. **goBILDA** (€1,191): none found (web search only).
8. **AliExpress** (€1,076): skipped (robots.txt blocks AI crawlers).
9. **Seeed Studio** (€920): yes, its own programme. "A 3% commission
   rate applies to all eligible products", 8% on the XIAO boards, 45-day
   cookie. Paid quarterly by PayPal, minimum $50.
10. **Teknic** (€732): none found.
11. **Nanuk** (€537): yes, on Awin. No rate shown, 30-day cookie.
12. **RJX Hobby** (€510): none found (dealer scheme only).
13. **Hobbywing** (€501): none found on hobbywing.com (distributors
    only). A US-store ambassador scheme was seen in search, not read.
14. **SIYI** (€478): none found.
15. **Nanoradar** (€470): none found (web search only).
16. **IR-LOCK** (€367): none found.
17. **DFRobot** (€340): yes, its own programme. 3% (6% after $5,000 of
    sales, 8% after $10,000). No website needed. Paid ads need its
    permission. Minimum payout $50.
18. **RapidDirect** (€333): partner only. Sponsorship gives coupons up to
    100% off, in return for its logo on the robot and social posts.
19. **Adafruit** (€295): none found.
20. **Holybro** (€265): none found (dealer scheme only).

Smaller shops with an affiliate program:

- Logitech: Impact, 4–10%, 30-day cookie.
- RadioMaster: UpPromote, "3% average commission".
- Think Robotics (India): GoAffPro. No pay-per-click ads, and pages must
  say they take part. Paid in rupees by Indian bank transfer.
- Bambu Lab: Awin, rate not shown, 15-day cookie.
- Rapala: FlexOffers, 6.4%, status unclear.
- Reichelt: Awin, 5%, private customers only.
- Prusa Research: 3%, 30-day cookie (in contact).
- Petoi: Shopify Collabs, 5%, a small hand-picked group of creators.
- ASUS: Awin, US and Canada only, 1%.
- Shopee Thailand: "up to 60%".
- Lazada Thailand: up to 13%.

JLCPCB (in contact) has a partner programme: coupons or money for
creators, with no rate given.

## Skipped, and why

- **Project rule (terms forbid automated reading):** Taobao, Tmall.
- **robots.txt blocks AI crawlers:** all Amazon stores (US, Canada,
  France, UK, Germany, India, short links), Alibaba.com, AliExpress,
  eBay, BotBlox, Skroutz, HobbyTown, Nettop, McMaster-Carr, GRobotronics,
  Waveshare, TME, RoboticsDNA, RC Innovations, Drone FPV Racer, eSUN,
  PJRC, newscrewdriver.com.
- **robots.txt could not be read:** Great Hobbies (refused), Mouser
  (timed out), Conrad (refused), GetFPV, Home Depot, RobotShop, Arrow
  (timed out), Grainger (error page), Sharvi Electronics, Marutsu, Cytron,
  Screwfix.

Skipped does not mean "no program". Many of these shops are known to run
one: Amazon Associates, AliExpress Portals, the eBay Partner Network. The
owner can check them by hand in a browser.

## Doubtful points

- Two shops were skipped although they do not block Claude. Alibaba.com
  blocks only GPTBot and Google-Extended. Waveshare blocks only
  ChatGPT-User. The brief counts "or similar" crawlers, so both were
  skipped. Waveshare's program page (waveshare.com/join_affiliate.html)
  showed up in search but was not opened.
- Hellas Digital asks robots to wait 100,000 seconds between visits, so
  only a web search was done.
- 20 of the 36 "none found" rest on a web search alone, with no page of
  the shop read (goBILDA, VEX, Matek, Nanoradar, Furitek and others).
  Search missed Think Robotics' program, which was found later in its
  footer. Treat "only web search" as "unknown".
- Commission figures are as each page stated them on 2026-10-31. "Up to"
  rates (Banggood 25%, Shopee 60%, Lazada 13%) are best cases, not usual
  rates.
- Each Awin programme covers given markets only (for example Reichelt:
  Germany; ASUS: US and Canada).
- PCBWay and Elecrow are not in today's parts lists. The planned "Order
  this board" links to creators' shared projects there would carry no
  affiliate code. The affiliate questions for those two shops are in
  docs/outreach/pcbway.md and elecrow.md.

## Next step

Nothing is applied for. Before any affiliate link goes live: the owner's decision, a clear 'affiliate link' notice on pages, /privacy and /terms changes, and a check of non-commercial licences.

## Codes received, all off (the owner, 2026-11-09)

The owner's rules of 8 November apply to every code: no code where a
creator has their own, nothing on robots whose licence does not allow
commercial use, the disclosure on every page with an affiliate link, and
**nothing switched on before the owner's go**, after the owner has seen
how many links each code changes, on which robots.

| Shop | Code | Link format | State |
|---|---|---|---|
| Seeed Studio (seeedstudio.com) | rzulUGW | **not confirmed**: its public pages send members to the dashboard; its robots.txt has a rule for `?a_aid=`, a hint only. The owner copies one tracking link from the dashboard. | off, not entered |
| DFRobot (dfrobot.com) | Vitp27 | **not confirmed**: dfrobot.com/affiliates (read 2026-11-09, robots.txt first) gives no format. The owner copies one tracking link from the dashboard. | off, not entered |
| Prusa (prusa3d.com) | ID Robotheca, 3% per sale | `#a_aid=Robotheca&a_bid=11110002` after the address (Prusa's own text link). Robotheca's code adds a query parameter or wraps a link, not a `#` part: a small code change first. | off, not entered |

Waiting for approval: Waveshare, AliExpress Portals, and Awin (publisher
ID 3149737; AliExpress FR, Alibaba EU, Conrad Electronic DE, Conrad FR,
reichelt, Bambu Lab, eSUN).

**Why "not entered"**: on /admin/affiliates a code is on as soon as its
value is filled in (src/lib/links/affiliate.ts, isSet); there is no
separate off switch. Each code is entered on the owner's go for that
shop.

**What each code would change** (read-only, the site's own rules run on
every published robot's parts-list links, 2026-11-09):

- Seeed: **1 link on 1 robot** (hack-fly-32); 3 left as they are on
  rebot-devarm-b601-dm (its licence does not allow commercial use).
- DFRobot: **2 links on 2 robots** (playbot, project-quiver).
- Prusa: **1 link on 1 robot** (upkie).
- No link to these shops holds a creator's code, a short link or a `#`
  today.

**The owner's answers (2026-11-09):** each shop's code is entered only on
the owner's go for that shop, with no database change today; the owner
pastes one tracking link from the Seeed and the DFRobot dashboards so the
formats match exactly; Prusa's "#" support is not worth an hour for one
link today.

## The affiliate launch (planned; the owner, 2026-11-09)

One launch, **when AliExpress or the first Awin brands are approved**
(most of the parts lists' links are there), in this order:

1. **Prusa's "#" codes**: a third way to add a code, after the address
   as `#a_aid=…`; a link that already holds its own "#" keeps it and
   gets no code.
2. **No per-shop on/off switch in the database** (the lead's
   recommendation now): entering a code on the owner's go already does
   it. Instead, on /admin/affiliates, a **preview** of what a code would
   change before it is saved (how many links, on which robots: the
   read-only count of 9 November, scratchpad affiliate-dry.ts, made into
   the page), with no change to the data's shape.
3. **The notice on the pages**: built already ("Some links earn
   Robotheca a small commission, at no extra cost to you.",
   src/components/links/commission-note.tsx): checked on every page that
   shows a code (robot pages, /parts, the 3D viewer's part panel, which
   shows links without codes today).
4. **/privacy and /terms**: their affiliate lines exist (/privacy#affiliate,
   /terms#affiliate); read again against the approved programmes' own
   rules (each programme's disclosure wording, the click counter), and
   any change shown to the owner for their OK.
5. **The codes switched on with the owner's go, shop by shop**, each
   after the owner has seen its preview; /how-robotheca-earns then lists
   the shop by itself.
