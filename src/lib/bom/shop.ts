// The shop a parts line links to, named from the link itself (the owner,
// 2026-11-04): the name a creator writes beside a link is often not the
// shop's ("Link", "design", a part number, or the US shop's name beside
// the EU link: LeKiwi's Raspberry Pi said "Adafruit" and linked to
// Mouser). No Node.js APIs: used by the browser too.

/** Known shops by domain; a link to a subdomain counts as its shop's. */
const SHOPS: Array<[string, string]> = [
  ["a.co", "Amazon"],
  ["amzn.to", "Amazon"],
  ["amzn.eu", "Amazon"],
  ["amzn.com", "Amazon"],
  ["amzn.asia", "Amazon"],
  ["aliexpress.com", "AliExpress"],
  ["aliexpress.us", "AliExpress"],
  ["aliexpress.ru", "AliExpress"],
  ["alibaba.com", "Alibaba"],
  ["taobao.com", "Taobao"],
  ["tb.cn", "Taobao"],
  ["tmall.com", "Tmall"],
  ["jd.com", "JD.com"],
  ["1688.com", "1688"],
  ["mouser.com", "Mouser"],
  ["mou.sr", "Mouser"],
  ["digikey.com", "DigiKey"],
  ["adafruit.com", "Adafruit"],
  ["adafru.it", "Adafruit"],
  ["sparkfun.com", "SparkFun"],
  ["robotshop.com", "RobotShop"],
  ["vexrobotics.com", "VEX Robotics"],
  ["pololu.com", "Pololu"],
  ["seeedstudio.com", "Seeed Studio"],
  ["gobilda.com", "goBILDA"],
  ["servocity.com", "ServoCity"],
  ["mcmaster.com", "McMaster-Carr"],
  ["misumi-ec.com", "MISUMI"],
  ["misumiusa.com", "MISUMI"],
  ["lcsc.com", "LCSC"],
  ["jlcpcb.com", "JLCPCB"],
  ["pcbway.com", "PCBWay"],
  ["waveshare.com", "Waveshare"],
  ["robotis.us", "ROBOTIS"],
  ["robotis.com", "ROBOTIS"],
  ["feetechrc.com", "Feetech"],
  ["hiwonder.com", "Hiwonder"],
  ["dfrobot.com", "DFRobot"],
  ["raspberrypi.com", "Raspberry Pi"],
  ["arduino.cc", "Arduino"],
  ["conrad.com", "Conrad"],
  ["conrad.de", "Conrad"],
  ["reichelt.de", "reichelt"],
  ["reichelt.com", "reichelt"],
  ["rs-online.com", "RS"],
  ["farnell.com", "Farnell"],
  ["newark.com", "Newark"],
  ["arrow.com", "Arrow"],
  ["tme.eu", "TME"],
  ["tme.com", "TME"],
  ["omc-stepperonline.com", "StepperOnline"],
  ["banggood.com", "Banggood"],
  ["temu.com", "Temu"],
  ["walmart.com", "Walmart"],
  ["homedepot.com", "The Home Depot"],
  ["bambulab.com", "Bambu Lab"],
  ["holybro.com", "Holybro"],
  ["pimoroni.com", "Pimoroni"],
  ["botland.store", "Botland"],
  ["berrybase.de", "BerryBase"],
  ["github.com", "GitHub"],
  ["printables.com", "Printables"],
  ["thingiverse.com", "Thingiverse"],
  ["nvidia.com", "NVIDIA"],
];

/** Short links that hide the shop: the link itself can't name it. */
const SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "tidd.ly",
  "goo.gl",
  "t.co",
  "rebrand.ly",
  "shorturl.at",
  "cutt.ly",
  "is.gd",
]);

const letters = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function hostOf(url: string): string | null {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    return host || null;
  } catch {
    return null;
  }
}

const within = (host: string, domain: string) =>
  host === domain || host.endsWith(`.${domain}`);

/**
 * The shop's name for a link: a known shop's name; else the creator's own
 * name when the link's address contains it ("Teknic" for teknic.com);
 * else the address itself ("marutsu.co.jp").
 */
export function shopName(url: string, creatorName?: string | null): string {
  const host = hostOf(url);
  if (!host) return "Shop link";
  // Amazon's country shops keep their country: amazon.fr is Amazon.fr.
  const amazon = /^(?:[a-z]+\.)*amazon\.((?:co\.|com\.)?[a-z]{2,3})$/.exec(
    host,
  );
  if (amazon) return amazon[1] === "com" ? "Amazon" : `Amazon.${amazon[1]}`;
  if (/^(?:[a-z]+\.)*ebay\.(?:co\.|com\.)?[a-z]{2,3}$/.test(host))
    return "eBay";
  for (const [domain, name] of SHOPS) {
    if (within(host, domain)) return name;
  }
  if (SHORTENERS.has(host)) return "Shop link";
  const own = creatorName?.trim() ?? "";
  if (own.length <= 40 && letters(own).length >= 3) {
    if (letters(host).includes(letters(own))) return own;
  }
  return host;
}

/** The link a line's shop column shows: the EU shop's, when it has one. */
export function shopLink(line: {
  supplierUrl: string | null;
  euSupplierUrl?: string | null;
}): string | null {
  return line.euSupplierUrl ?? line.supplierUrl;
}
