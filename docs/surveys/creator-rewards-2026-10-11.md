# Robotheca: creator rewards and affiliate links (PCBWay, Elecrow)

Research date: 2026-10-11. Read-only. This follows on from `community-ecosystem-2026-10-10.md` §1.
Every fact has its source. "NOT FOUND" means I could not confirm it. Lines marked "(interpretation)" are my reading, not a published rule.
This is not legal or tax advice.

**How the pages were fetched**
- robots.txt was read before any page on the same site:
  - pcbway.com blocks only `YodaoBot` and `baiduspider`.
  - elecrow.com does not block `/sharepj/`, `/share/`, `/blog/` or `/affiliate.html`. It sets `Crawl-delay: 30`.
  - ui.awin.com blocks only `rogerbot`. affilitizer.com allows these pages.
- Pages read:
  - PCBWay: 1 project page, 6 help pages, the help-centre index, the distributors page and 1 Q&A page.
  - Elecrow: 1 project page, 1 profile page, the community help page, the affiliate page and 2 blog posts.
  - A few Elecrow pages were read twice (WebFetch, then curl to get the exact wording). Some of those repeat reads may have come less than 30 s apart.
- oshwhub.com was not accessed. No accounts were used and no forms or messages were sent.

---

## 0. Summary

| | PCBWay | Elecrow |
|---|---|---|
| **Creator share** | 10% of the PCB order amount + 10% of the SMT assembly fee. Paid "after the customer confirms receipt and the order is completed" into the PCBWay balance, which can be withdrawn. An older page also covers 3D printing and CNC. | 10% for PCB, 3D, acrylic and CNC projects; 5% for PCBA. Freight and discounts are excluded. Paid only when "someone (other than yourself)" orders and the order is "Completed", into the Elecrow balance. |
| **Affiliate rate / cookie** | **NOT FOUND.** A "Portals Affiliate Program" page exists (dated 07/06/2018) but gives no rate, cookie, network or terms. Affilitizer shows "Program Not Found". The only published scheme is the referral programme: you get a $10 coupon and your friend gets $5 (20/12/2025). | **Awin**, advertiser 82721 (ShareASale closed on 2025-10-06): "5% to 10% Commission Rate", "30 Days" cookie, "Closed PPC Policy". elecrow.com still says "up to 20%" and names ShareASale. No commission on "PCBA service", "manual quotation services", certain partner-seller products, or products "designed by our customers". |
| **Stacking allowed?** (creator share + Robotheca commission on the same order) | **Not stated** | **Not stated** for PCB, 3D, acrylic and CNC project orders. For **PCBA** orders there is nothing to stack: PCBA earns no affiliate commission at all. |
| **Deep-link format** | **NOT FOUND.** No public affiliate link format. The referral link is only shown in the member area. | Awin's generic format: `https://www.awin1.com/cread.php?awinmid=82721&awinaffid=<publisher id>&ued=<URL-encoded target>`. Whether Elecrow has deep linking turned on is not stated. |
| **What to ask in writing** | §1.4 | §2.4 |

**Short answer to "does the creator still get paid if the visitor comes through Robotheca's affiliate link?"**
- **Creator share:** probably yes, for both makers. Neither one ties the creator's share to how the visitor arrived. PCBWay pays when others "place their orders through these files"; Elecrow pays when "someone (other than yourself) places an order for your project". (Interpretation: the creator is paid if the visitor orders through the project page's own "Add to cart" button.)
- **Robotheca's commission on that order:**
  - PCBWay: unknown, because no affiliate terms are published.
  - Elecrow: doubtful. The affiliate programme pays on "maker products, not for PCBA service". Project orders are custom manufacturing orders, and whether they count as "maker products" is not stated.
- Neither maker publishes any clause that allows or forbids paying both.

---

## 1. PCBWay

### 1.1 Creator share (Shared Projects)
- **"Details of Shared Project Earnings"** (PCBWay help post, Aug 25, 2025): "Authors will receive the corresponding commission after the customer confirms receipt and the order is completed, and the commission contains 10% of the PCB order amount and 10% of the SMT assembly fee."
  - The earnings table sits in the member area at member.pcbway.com/specials/SharedProject.
  - Source: https://www.pcbway.com/blog/help_center/Details_of_Shared_Project_Earnings_4f78854f.html
- **Older overview** (2022-12-12): "PCBWay will donate 10% of the order amount (PCB/ assembly cost /3D Printing /CNC cost) to you". "The commission will be put into your PCBWay account, and you can choose to withdraw it or just leave it in your account balance." — https://www.pcbway.com/blog/help_center/Shared_Projects_PCBWay_Community_PCBWay_Website_Exploration_05_17c562d8.html
- **On every project page** (fetched 2026-10-11): a badge reads "PCBWay Donate 10% cost To Author".
- **Ordering notes** (June 25, 2026): covers parameter choices, one PCB per order number, and BOM checks for assembly orders. Nothing about commissions, coupons or affiliates. — https://www.pcbway.com/blog/help_center/Important_Notes_for_Ordering_Shared_Projects_in_PCBWay_Community_e1eab245.html
- **Gaps:**
  - Whether coupons reduce the 10% base: NOT FOUND.
  - Whether the author's own orders count: NOT FOUND.
  - Minimum withdrawal and payout method: NOT FOUND.
- **Known leak (community post, 2019-09-30):** a creator complained that buyers "save it in the cart and then download the gerber design and edit to their convienience and order so we aren't getting the commission". No answer was visible. — https://www.pcbway.com/project/question/pcbway_share_community.html
  - (Interpretation) Robotheca should send visitors to the project page and its own "Add to cart", not to a Gerber download.

### 1.2 Affiliate and referral
- **"Portals Affiliate Program"**: "completely free". "Once a link or banner is placed on your site ... you can start earning already." Last updated 07/06/2018.
  - "Click here to learn more" points to `/distributors.aspx`. That is a VIP **distributor** page (requirement: "Can reach at least 2000 dollars in six months"), not affiliate terms.
  - Sources: https://www.pcbway.com/helpcenter/promotions/Do_you_have_an_Affiliate_Program_.html ; https://www.pcbway.com/distributors.aspx
  - **Commission %, cookie, network, prohibited methods and link format: NOT FOUND.**
  - Affilitizer's page for pcbway.com shows "Program Not Found" (2026-10-11). — https://www.affilitizer.com/programs/pcbway.com
- **Referral programme** (last updated 20/12/2025):
  - "You will gain $10 discount coupon when you propose one person for registration, the award will be available when your friend books an order successfully". The friend gets "a $5 coupon".
  - Rewards are coupons, not cash. No rules on self-referral or stacking are stated.
  - Source: https://www.pcbway.com/helpcenter/promotions/How_does_the_referral_program_work_.html
- **Older secondary claim** (Hackaday.io, 2022-05-08): "if you invite friends using your referral link you will get 5% commission on each order". This conflicts with PCBWay's current coupon-only page, so treat it as outdated. — https://hackaday.io/project/185286
- **Coupons**: "If you have more than one coupon that can be used on the same order, you can select the one you want to use" (24/09/2024). In practice, one coupon per order. — https://www.pcbway.com/helpcenter/Coupons/How_do_I_use_a_coupon_or_discount_.html

### 1.3 Stacking and exclusivity
- **No statement found**: nothing on stacking, exclusivity, last click, self-referral, or "no affiliate commission on orders that already pay a designer share". PCBWay publishes no affiliate terms at all.
- **How the cart works** (observed on the page, 2026-10-11):
  - The project page's "Add to cart" links to `/rapid-prototyping/manufacture/?type=2&reffercode=Project&projectattid=30849`, or opens `/project/addcart?filename=<project file name>&issmt=0|1`.
  - Without login, clicking it calls `layerLogin()`.
  - (Interpretation) The creator's share seems to be tracked through the project id carried into the cart. A Robotheca affiliate cookie would be a separate mechanism, so both could technically apply. Whether PCBWay pays both is unknown.

### 1.4 What to ask PCBWay in writing
No affiliate contact is published. The 2018 page sends you to the distributor form, and the general address is service@pcbway.com. A search snippet of an elektroda.com article names sam@pcbway.com for the referral programme; the page itself timed out, so this is **unverified**.

1. Is the "Portals Affiliate Program" still running? Please send the current terms: rate per service (PCB, SMT, 3D printing, CNC), cookie length, network or in-house, payout method and minimum, and prohibited methods.
2. Can an affiliate link point directly at a shared project page (`/project/shareproject/<name>.html`)? What is the link format?
3. A visitor arrives through our affiliate link at a shared project and orders it with the page's "Add to cart":
   - (a) Does the author still receive the full 10%?
   - (b) Do we also receive our affiliate commission on that order?
   - (c) Is either one reduced or excluded?
4. Is the author's 10% computed before or after coupons?
5. If we show a PCBWay coupon, does that change (a), (b) or (c)?
6. Is the affiliate commission paid in cash or as PCBWay balance? Which PCBWay entity pays, and how is it invoiced (by us, or by self-billing)?
7. May we share part of our commission with the project's author? Are sub-affiliates allowed?

---

## 2. Elecrow

### 2.1 Creator share (Project Community, "commercialization")
- **Community help / Terms of Service** (undated page):
  - "Commission proportion: 10% of PCB/3D printing/Acrylic/CNC projects cost, and 5% of PCBA projects cost (includes PCB+assembly+components fees). All do not include freight and discounts."
  - §3.2.5: "When someone (other than yourself) places an order for your project and it's marked as "Completed", Elecrow will expresses gratitude by rewarding commissions."
  - §3.2.6: "We swiftly transfer your commission to your balance account."
  - §3.2.7: "Spread your project on various platforms (Facebook, YouTube, GitHub, Twitter) and more." Outside promotion of project pages is encouraged.
  - Source: https://www.elecrow.com/share/help/index
- **Blog post** (2025-01-13): "When someone orders your project, you earn a commission on each sale" and "you can withdraw your earnings whenever you like". It says nothing about affiliates. — https://www.elecrow.com/blog/elecrow-project-commercialization-model.html
- **Coupon effect**: the creator's share excludes "discounts". (Interpretation) A coupon used on the order lowers the creator's base.

### 2.2 Affiliate terms
- **Network: Awin, advertiser ID 82721.**
  - The "Apply Now" link on elecrow.com (`bit.ly/ElecrowAffiliate`) redirects to `ui.awin.com/express-signup/en/awin/82721/...` (checked 2026-10-11).
  - Awin: "As of October 6th 2025, the ShareASale platform officially closed." — https://help.awin.com/docs/post-upgrade-checklist-sas
- **Awin public profile** (fetched 2026-10-11):
  - Programme highlights: "5% to 10% Commission Rate", "30 Days Cookie", "Closed PPC Policy", "Product Data Feeds".
  - "There are a lot of products designed by our customers sold on the Elecrow online store. These products don't have affiliate fees."
  - "You can also promote these partner sellers' products to get affiliate fees when customers purchase other Elecrow products through the promotion link."
  - Source: https://ui.awin.com/merchant-profile/82721
- **Awin programme terms** ("Last updated at: 16 Jul 2025"), PDF at https://ui.awin.com/advertiser-terms/82721:
  - Scope: "we only give commissions to maker products, not for PCBA service."
  - PPC: no bidding on the trademark or product names; "TM + coupon bidding is not allowed."
  - Coupons: "You may ONLY advertise coupon codes that are provided to you through the Program or other means approved by us."
  - Placement: "Affiliate links may only be placed on sites that you own and manage."
  - Reversals: commissions can be withheld for "duplicate tracking", returns, cancellations and similar cases.
  - Fraud includes "robots, frames, iframes, scripts".
  - **No clause on self-purchase, incentives or cashback, deep linking, or stacking with the creator share.**
- **elecrow.com/affiliate.html** (undated):
  - "Earn up to 20% commission". "30-Day Cookie Duration".
  - "Publishers have the freedom to promote a wide range of products and services on our website, except for manual quotation services and certain partner seller products."
  - Banned methods: false links, purchase-simulating scripts, pop-ups, hidden links, "Directly submitting links to search engines", tricking people into clicking, fake Elecrow sites, trademark ads, "No source page link".
  - Not eligible: "Manual quotation services at Elecrow" and "Certain Partner Sellers' products".
  - Contact: marketing@elecrow.com. PPC questions: nicole@elecrow.com (from the Awin terms).
  - Source: https://www.elecrow.com/affiliate.html
- **Blog post** (2025-07-10):
  - "commission rates from 5% to 20% ... the highest rates when promoting our original, in-house designed products".
  - Plan D: "Include your unique referral link in your tutorials and videos, and every resulting share&sales will generate extra income". This refers to projects shown on outside sites; it says nothing about Project Community orders.
  - Source: https://www.elecrow.com/blog/earn-money-and-grow-with-elecrow.html
- **The rates disagree**: Awin says 5–10%, Elecrow's own pages say up to 20%. Ask which one applies.
- **Awin network rules** (AWIN AG publisher terms, French version, 2025; https://awin.com/docs.awin.com/Legal/Publisher+Terms/2025/FR_Awin+AG+Publisher+terms_2025.pdf):
  - Contracting party: "AWIN AG ... Berlin, Allemagne".
  - Cl. 5.2, last click: a sale goes to the publisher "responsable du renvoi le plus récent du Visiteur" (the most recent referral), subject to cookie priority rules.
  - Cl. 7.3.1: commission is due only "une fois qu'Awin a reçu le paiement correspondant de l'Annonceur" (once Awin has been paid by the advertiser).
  - Cl. 7.4, self-billing: the publisher "accepte de n'émettre aucune facture, y compris de factures de TVA" (issues no invoices); Awin issues self-billed invoices instead.

### 2.3 Stacking and exclusivity
- **No clause** says whether a Project Community order can pay both the creator share and an affiliate commission.
- What the terms do show:
  - (a) **PCBA earns no affiliate commission** ("not for PCBA service").
  - (b) "Manual quotation services" are excluded.
  - (c) Products "designed by our customers" sold in the store carry no affiliate fees. These are partner-seller products, not Project Community orders, but they show Elecrow does not pay affiliates on third-party-designed goods.
- **How the cart works** (observed on the page, 2026-10-11): the project page's "Add to cart" posts to normal service carts (`/porder/print3d/addcart/`, `/porder/acrylic/addcart/`, plus PCB and PCBA pop-ups). Without login it redirects to the login page.
  - (Interpretation) A project order is a custom manufacturing order. Whether that counts as a "maker product" eligible for commission is not stated, so the affiliate side of stacking is doubtful even for PCB, 3D, acrylic and CNC.
- **Creator self-orders** never earn the creator share ("other than yourself").
- **Last click** (Awin cl. 5.2): if the creator also has an Elecrow affiliate link and the visitor clicks it after Robotheca's, the creator's link gets the affiliate sale. This is separate from the creator share.

### 2.4 What to ask Elecrow in writing
Contacts: marketing@elecrow.com, the Awin programme 82721 messaging, or nicole@elecrow.com for PPC.

1. Do Project Community orders (`/sharepj/...` "Add to cart": PCB, 3D, acrylic, CNC, PCBA) earn an affiliate commission when the visitor came through our Awin link? At what rate? Are they "manual quotation services"?
2. If they do, does the creator still get their full 10% or 5%?
3. Which rate applies today: the Awin profile's "5% to 10%" or elecrow.com's "up to 20%"? Please give it per category.
4. Is deep linking (`ued=`) enabled for programme 82721? Is it allowed to `/sharepj/<slug>-<id>.html` pages?
5. What does the `?r=` parameter on Elecrow's own links do? Does it affect affiliate or creator attribution?
6. May we pass part of our commission to the project's creator? Is that treated as an "incentive"?

---

## 3. Recognising creator project links

### PCBWay
- **Project page**: `https://www.pcbway.com/project/shareproject/<name>.html`.
  - New pages: `<Title_with_underscores>_<8 hex>`, e.g. `Combat_robot_project_6437d712.html`.
  - Older pages: no hash (`pArm___3D_printed_robotic_arm.html`), or a name taken from the Gerber file (`W98589ASV7_Gerber_armcontroller_20181122185807.html`).
  - The same paths appear on `pcbway.ru` / `PCBWay.ru` (search results). Normalise the host to `www.pcbway.com`.
  - Suggested match (case-insensitive host): `^https?://(www\.)?pcbway\.(com|ru)/project/shareproject/[^/?#]+\.html$`
- **Not project pages:**
  - `/project/share/<n>.html` (category lists).
  - `/project/member/?bmbno=<GUID>` (author profile).
  - `/project/question/...` (Q&A).
  - `/project/sponsor/<name>.html` (sponsored-project showcase). Whether these pay a creator share: NOT FOUND.
- **Public without login: yes.**
  - HTTP 200 with title, description, author link, licence (e.g. "Attribution-ShareAlike (CC BY-SA) License") and the "Donate 10%" badge.
  - "Add to cart", comments and similar actions need login.
  - Checked on https://www.pcbway.com/project/shareproject/Combat_robot_project_6437d712.html, 2026-10-11.

### Elecrow
- **Project page**: `https://www.elecrow.com/sharepj/<slug>-<numeric id>.html`, e.g. `3dof-robot-1151.html`. The canonical tag is the same URL and the page carries `data-id="1151"`.
  - Suggested match: `^https?://(www\.)?elecrow\.com/sharepj/[a-z0-9-]+-\d+\.html$`
  - This excludes `/sharepj/feedback.html/`.
- **Creator profile, not a project**: `https://www.elecrow.com/share/sharepj/center/no/<32 hex>` (and `/online_post/1/no/…`, `/follower/1/no/…`, `/following/1/no/…`). The page title is "Center". Search engines list these as if they were projects.
- **Listings**: `/share/sharepj/lists?type=latest|popular|featured|category&cid=N`.
- **Public without login: yes.**
  - HTTP 200; the licence is shown ("License: Attribution-ShareAlike (CC BY-SA)").
  - Add to cart, like and follow redirect to login.
  - Checked on https://www.elecrow.com/sharepj/3dof-robot-1151.html, 2026-10-11.
- Elecrow's own links carry `?r=<token>` (e.g. `?r=zHpChY8uhSz=`, `?r=mPaAxB98bwPa=`). Its purpose is not documented. (Interpretation) Strip it from stored links until Elecrow explains it.

### Robotheca rule reminder (interpretation)
"Add to cart" on these pages buys boards or parts made from the creator's files. CLAUDE.md says: "Never offer 'buy a kit' for non-commercial licenses". Check the project's licence on the page before showing an order button. Both pages display it.

---

## 4. French micro-entreprise: tax and VAT notes (official sources only)
Only general rules were found. **No official source on affiliate commissions specifically was found.**

- **BIC or BNC for affiliate commissions: NOT FOUND** on impots.gouv.fr (including BOFiP), URSSAF or service-public. Ask the SIE or an accountant before registering the activity.
- **Invoice mentions** (service-public, "Vérifié le 11 août 2026"):
  - Under the VAT franchise: "TVA non applicable, art. 293 B du code général des impôts".
  - When the buyer accounts for the VAT: "Auto-liquidation".
  - Source: https://entreprendre.service-public.gouv.fr/vosdroits/F31808
- **Franchise thresholds for services** (service-public, verified 2026-01-01): previous year "inférieur ou égal à 37 500 €", current-year tolerance "41 250 €". — https://entreprendre.service-public.gouv.fr/vosdroits/F21746
- **Place of supply, business customers** (BOFiP BOI-TVA-CHAMP-20-50, published 07/11/2018, art. 259 CGI): a service is located in France "lorsque le preneur est un assujetti agissant en tant que tel établi ou domicilié en France" (when the business customer is established in France). — https://bofip.impots.gouv.fr/bofip/1485-PGP.html
  - (Interpretation) Commissions paid by AWIN AG (Germany) or by PCBWay or Elecrow (China) would be services to a business established outside France, so not subject to French VAT. For the German customer, the reverse-charge mention would apply.
  - Whether a micro-entrepreneur under the franchise must get an intra-EU VAT number and file EU sales returns (DES) for services to AWIN AG: **not confirmed in an official source** (only commercial blogs). Ask the SIE.
- **Invoicing in practice with Awin**: Awin self-bills and the publisher must not issue its own invoices (Awin terms cl. 7.4, §2.2 above). PCBWay's creator 10% goes to the creator's PCBWay balance, not to Robotheca. Robotheca invoices nothing for it.

---

## 5. Sources (fetched 2026-10-11 unless noted)
- PCBWay:
  - Shared project earnings (2025-08-25): https://www.pcbway.com/blog/help_center/Details_of_Shared_Project_Earnings_4f78854f.html
  - Shared Projects overview (2022-12-12): https://www.pcbway.com/blog/help_center/Shared_Projects_PCBWay_Community_PCBWay_Website_Exploration_05_17c562d8.html
  - Ordering notes (2026-06-25): https://www.pcbway.com/blog/help_center/Important_Notes_for_Ordering_Shared_Projects_in_PCBWay_Community_e1eab245.html
  - Affiliate page (07/06/2018): https://www.pcbway.com/helpcenter/promotions/Do_you_have_an_Affiliate_Program_.html
  - Distributors page: https://www.pcbway.com/distributors.aspx
  - Referral programme (20/12/2025): https://www.pcbway.com/helpcenter/promotions/How_does_the_referral_program_work_.html
  - Coupons (24/09/2024): https://www.pcbway.com/helpcenter/Coupons/How_do_I_use_a_coupon_or_discount_.html
  - Community Q&A (2019): https://www.pcbway.com/project/question/pcbway_share_community.html
  - Example project page: https://www.pcbway.com/project/shareproject/Combat_robot_project_6437d712.html
  - robots.txt: https://www.pcbway.com/robots.txt
- Elecrow:
  - Community help / ToS: https://www.elecrow.com/share/help/index
  - Affiliate page: https://www.elecrow.com/affiliate.html
  - Blog, partnership plans (2025-07-10): https://www.elecrow.com/blog/earn-money-and-grow-with-elecrow.html
  - Blog, commercialization (2025-01-13): https://www.elecrow.com/blog/elecrow-project-commercialization-model.html
  - Example project page: https://www.elecrow.com/sharepj/3dof-robot-1151.html
  - robots.txt: https://www.elecrow.com/robots.txt
- Awin:
  - Elecrow profile: https://ui.awin.com/merchant-profile/82721
  - Elecrow programme terms (16 Jul 2025): https://ui.awin.com/advertiser-terms/82721
  - Link structure (10/03/2025): https://success.awin.com/articles/en_US/Knowledge/What-does-an-affiliate-link-look-like
  - Deep linking (10/03/2025): https://success.awin.com/articles/en_US/Knowledge/What-is-deep-linking-and-why-should-I-use-this
  - ShareASale closure: https://help.awin.com/docs/post-upgrade-checklist-sas
  - AWIN AG publisher terms (FR, 2025): https://awin.com/docs.awin.com/Legal/Publisher+Terms/2025/FR_Awin+AG+Publisher+terms_2025.pdf
- Third party:
  - https://www.affilitizer.com/programs/pcbway.com
  - https://hackaday.io/project/185286 (2022)
- France:
  - Invoice mentions: https://entreprendre.service-public.gouv.fr/vosdroits/F31808
  - VAT franchise: https://entreprendre.service-public.gouv.fr/vosdroits/F21746
  - Place of supply (BOFiP): https://bofip.impots.gouv.fr/bofip/1485-PGP.html
