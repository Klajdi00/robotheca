// Which sites the weekly link check may ask (item 22.16c, the owner's yes of
// 2026-11-05; docs/BOT_LINK_CHECK_DRAFT.md). The /bot page promises that a
// site whose terms forbid robots is never asked, so only sites whose terms
// a person has read are checked (an allow-list); every other link is "not
// checked", never "broken". robots.txt is read before each site as well.

export interface SiteRule {
  /** The host and its subdomains. */
  host: string;
  why: string;
}

/** Read by hand and checked: no clause against a light check was found. */
export const CHECKED_SITES: SiteRule[] = [
  {
    host: "gobilda.com",
    why: "no terms page found; robots.txt allows product pages (read 2026-11-05)",
  },
  {
    host: "docs.google.com",
    why: "Google's terms forbid automated access only against robots.txt, which allows /document and /spreadsheets (read 2026-11-05)",
  },
  {
    host: "teknic.com",
    why: "no terms page found; robots.txt allows all but /wp-admin/ (read 2026-11-05)",
  },
  {
    host: "pololu.com",
    why: "no terms page found; robots.txt allows product pages (read 2026-11-05)",
  },
  {
    host: "adafruit.com",
    why: "no clause in its terms of service; robots.txt allows product pages (read as RobothecaBot, 2026-11-05)",
  },
  {
    host: "adafru.it",
    why: "Adafruit's short links; robots.txt allows everything (2026-11-05)",
  },
  {
    host: "mjbots.com",
    why: "its terms page has no text; robots.txt allows everything (read as RobothecaBot, 2026-11-05)",
  },
  {
    host: "de.screwerk.com",
    why: "no clause in its AGB; robots.txt allows /de/products/, not /de/shop/ (read as RobothecaBot, 2026-11-05)",
  },
  {
    host: "en.robotis.com",
    why: "no clause in its conditions (en.robotis.com/model/page.php?co_id=policy); robots.txt allows product pages (read as RobothecaBot, 2026-11-05)",
  },
  {
    host: "mybotshop.de",
    why: "no clause in its AGB; robots.txt allows everything (read 2026-11-05)",
  },
];

/** Never asked, whatever their robots.txt says. */
export const NEVER_CHECKED: SiteRule[] = [
  // The marketplaces (the owner, 2026-11-05: "Never check the six
  // marketplaces"): their conditions of use forbid robots.
  ...[
    "amazon.com",
    "amazon.co.uk",
    "amazon.de",
    "amazon.fr",
    "amazon.it",
    "amazon.es",
    "amazon.ca",
    "amazon.co.jp",
    "amazon.com.au",
    "amazon.in",
    "amazon.nl",
    "amazon.se",
    "amazon.pl",
    "amazon.com.mx",
    "amazon.com.br",
    "amazon.sg",
    "amazon.ae",
    "amzn.to",
    "amzn.eu",
    "amzn.com",
    "amzn.asia",
    "a.co",
  ].map((host) => ({
    host,
    why: "Amazon: a marketplace whose terms forbid robots (the owner, 2026-11-05)",
  })),
  ...["aliexpress.com", "aliexpress.us", "aliexpress.ru"].map((host) => ({
    host,
    why: "AliExpress: a marketplace whose terms forbid robots (the owner, 2026-11-05)",
  })),
  ...["alibaba.com", "1688.com"].map((host) => ({
    host,
    why: "Alibaba: a marketplace whose terms forbid robots (the owner, 2026-11-05)",
  })),
  ...["taobao.com", "tb.cn"].map((host) => ({
    host,
    why: "Taobao: a marketplace whose terms forbid robots (the owner, 2026-11-05)",
  })),
  {
    host: "tmall.com",
    why: "Tmall: a marketplace whose terms forbid robots (the owner, 2026-11-05)",
  },
  ...["jd.com", "jd.hk"].map((host) => ({
    host,
    why: "JD: a marketplace whose terms forbid robots (the owner, 2026-11-05)",
  })),
  {
    host: "digikey.com",
    why: "its terms: “You may not use any robot, scraper, spider…” (read 2026-11-05)",
  },
  {
    host: "robotis.us",
    why: "its terms: “not to: (e) use any robot, spider, scraping…” (read 2026-11-05)",
  },
  {
    host: "mcmaster.com",
    why: "robots.txt turns AI crawlers away (the /bot promise; read 2026-11-05)",
  },
  {
    host: "reichelt.de",
    why: "answers automated requests with a security check: a result would mean nothing (2026-11-05)",
  },
  {
    host: "conrad.de",
    why: "terms could not be read (403), until a person reads them (2026-11-05)",
  },
  {
    host: "omc-stepperonline.com",
    why: "terms could not be read (403), until a person reads them (2026-11-05)",
  },
  {
    host: "shopee.co.th",
    why: "its terms (3.1): no “robot, spider or other automatic device … to monitor or copy our content” without written consent (read 2026-11-05)",
  },
  {
    host: "source-robotics.com",
    why: "its terms: “prohibited from using the site … to spider, crawl, or scrape” (read 2026-11-05)",
  },
  ...["ebay.co.uk", "rc-innovations.es", "skroutz.gr"].map((host) => ({
    host,
    why: "robots.txt turns AI crawlers away (the /bot promise; read 2026-11-05)",
  })),
  {
    host: "hellasdigital.gr",
    why: "robots.txt asks for about 28 hours between requests (2026-11-05)",
  },
  ...["mouser.com", "mou.sr", "raspberrypi.com", "homedepot.com"].map(
    (host) => ({
      host,
      why: "blocked Robotheca's reader (no answer, a bot check or 403, 2026-11-05)",
    }),
  ),
  {
    host: "marutsu.co.jp",
    why: "behind a bot check; terms not read (2026-11-05)",
  },
];

const onHost = (hostname: string, host: string) =>
  hostname === host || hostname.endsWith(`.${host}`);

export type SiteStatus =
  { check: true; why: string } | { check: false; why: string };

/** Whether the link check may ask this address's site, and why. */
export function siteStatus(url: string): SiteStatus {
  let hostname: string;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") {
      return { check: false, why: "not a web address" };
    }
    hostname = u.hostname.toLowerCase();
  } catch {
    return { check: false, why: "not a web address" };
  }
  const never = NEVER_CHECKED.find((s) => onHost(hostname, s.host));
  if (never) return { check: false, why: never.why };
  const ok = CHECKED_SITES.find((s) => onHost(hostname, s.host));
  if (ok) return { check: true, why: ok.why };
  return { check: false, why: "its terms have not been read yet" };
}
