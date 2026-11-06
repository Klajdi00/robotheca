// Shop links as Robotheca shows them (the owner, 2026-11-06;
// docs/REVIEW_RULES.md 6):
// - a creator's link stays exactly as the creator wrote it, affiliate codes
//   included (many creators fund their work this way);
// - tracking parameters that pay no one come off (utm_*, fbclid, gclid,
//   spm and the like);
// - Robotheca's own code, once the owner sets one for a shop on
//   /admin/affiliates, goes only on that shop's links that carry no code,
//   never in place of a creator's.
// Pure functions: the pages call them on the server with the codes read
// from the database (affiliate-codes.ts).

/** Tracking parameters that pay no one: removed from every shop link. */
const NON_PAYING = [
  /^utm_/i,
  /^fbclid$/i,
  /^gclid$/i,
  /^gclsrc$/i,
  /^dclid$/i,
  /^gbraid$/i,
  /^wbraid$/i,
  /^msclkid$/i,
  /^yclid$/i,
  /^ttclid$/i,
  /^igshid$/i,
  /^mc_cid$/i,
  /^mc_eid$/i,
  /^_ga$/i,
  /^_gl$/i,
  /^srsltid$/i,
  /^spm$/i,
  /^scm$/i,
];

/** Query parameters that are an affiliate code (someone is paid). */
const PAYING = new Set([
  "tag",
  "aff",
  "aff_id",
  "affid",
  "aff_fcid",
  "aff_fsk",
  "aff_platform",
  "aff_trace_key",
  "affiliate",
  "affiliate_id",
  "tracking",
  "awinaffid",
  "awinmid",
  "irclickid",
  "clickref",
  "sk",
  "partner",
  "partnerid",
  "id_campaign",
]);

/** Hosts whose links always carry a code (an affiliate redirect). */
const PAYING_HOSTS = [
  /(^|\.)s\.click\.aliexpress\.com$/i,
  /(^|\.)awin1\.com$/i,
  /(^|\.)tidd\.ly$/i,
  /(^|\.)sjv\.io$/i,
  /(^|\.)pxf\.io$/i,
  /(^|\.)prf\.hn$/i,
  /(^|\.)linksynergy\.com$/i,
  /(^|\.)anrdoezrs\.net$/i,
  /(^|\.)dpbolvw\.net$/i,
  /(^|\.)jdoqocy\.com$/i,
  /(^|\.)tkqlhce\.com$/i,
  /(^|\.)kqzyfj\.com$/i,
];

/**
 * Short links whose target cannot be seen without opening them: never
 * changed and never given Robotheca's code (it may already carry one).
 */
const SHORT_HOSTS = [
  /^amzn\.to$/i,
  /^amzn\.eu$/i,
  /^a\.co$/i,
  /^amzn\.com$/i,
  /^e\.tb\.cn$/i,
  /^bit\.ly$/i,
  /^tinyurl\.com$/i,
  /^mou\.sr$/i,
  /^adafru\.it$/i,
  /^a\.aliexpress\.com$/i,
];

export type CodeKind = "param" | "wrap";

/** A shop's code for Robotheca (AffiliateCode), as set on /admin/affiliates. */
export interface ShopCode {
  shop: string;
  hosts: string[];
  kind: CodeKind;
  param?: string | null;
  value?: string | null;
  template?: string | null;
}

export interface ShownLink {
  href: string;
  /** The link carries Robotheca's code (a commission may be earned). */
  ours: boolean;
  /** The link carries someone's affiliate code, as the creator wrote it. */
  creatorCode: boolean;
}

const hostOf = (url: URL) => url.hostname.toLowerCase().replace(/^www\./, "");

function parse(href: string): URL | null {
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

/** Whether a link carries someone's affiliate code. */
export function carriesCode(href: string): boolean {
  const url = parse(href);
  if (!url) return false;
  const host = hostOf(url);
  if (PAYING_HOSTS.some((h) => h.test(host))) return true;
  for (const key of url.searchParams.keys()) {
    if (PAYING.has(key.toLowerCase())) return true;
  }
  return false;
}

/** A short link: its target, and any code it carries, is not visible. */
export function isShortLink(href: string): boolean {
  const url = parse(href);
  return Boolean(url && SHORT_HOSTS.some((h) => h.test(hostOf(url))));
}

/** The link without the tracking parameters that pay no one. */
export function withoutTracking(href: string): string {
  const url = parse(href);
  if (!url) return href;
  const keys = [...url.searchParams.keys()];
  const drop = keys.filter((k) => NON_PAYING.some((p) => p.test(k)));
  if (drop.length === 0) return href;
  for (const k of drop) url.searchParams.delete(k);
  // An address the creator wrote stays as close to it as it can.
  const out = url.toString();
  return url.search === "" ? out.replace(/\?(?=#|$)/, "") : out;
}

/** The shop code that covers a link's host, if one is set (not empty). */
export function codeFor(href: string, codes: ShopCode[]): ShopCode | null {
  const url = parse(href);
  if (!url) return null;
  const host = hostOf(url);
  return (
    codes.find(
      (c) =>
        isSet(c) &&
        c.hosts.some((h) => {
          const want = h.toLowerCase().replace(/^www\./, "");
          return host === want || host.endsWith(`.${want}`);
        }),
    ) ?? null
  );
}

/** A code is on only when its value (param) or template (wrap) is filled. */
export function isSet(code: ShopCode): boolean {
  return code.kind === "wrap"
    ? Boolean(code.template?.trim() && code.template.includes("{url}"))
    : Boolean(code.param?.trim() && code.value?.trim());
}

/** A link with Robotheca's code added (the link must carry none). */
function addCode(href: string, code: ShopCode): string {
  if (code.kind === "wrap") {
    return code.template!.trim().replace("{url}", encodeURIComponent(href));
  }
  const url = new URL(href);
  url.searchParams.set(code.param!.trim(), code.value!.trim());
  return url.toString();
}

/** A shop link as Robotheca shows it. */
export function shownLink(href: string, codes: ShopCode[]): ShownLink {
  const creatorCode = carriesCode(href);
  if (!parse(href) || isShortLink(href)) {
    return { href, ours: false, creatorCode };
  }
  const clean = withoutTracking(href);
  if (creatorCode) return { href: clean, ours: false, creatorCode };
  const code = codeFor(clean, codes);
  return code
    ? { href: addCode(clean, code), ours: true, creatorCode: false }
    : { href: clean, ours: false, creatorCode: false };
}

/** The words of a code's form, checked (/admin/affiliates). */
export function checkCode(input: {
  shop: string;
  hosts: string;
  kind: string;
  param: string;
  value: string;
  template: string;
}): { ok: true; code: ShopCode } | { ok: false; error: string } {
  const shop = input.shop.replace(/\s+/g, " ").trim();
  if (shop.length < 2 || shop.length > 80)
    return { ok: false, error: "The shop's name has 2 to 80 characters." };
  const hosts = [
    ...new Set(
      input.hosts
        .split(/[\s,]+/)
        .map((h) =>
          h
            .trim()
            .toLowerCase()
            .replace(/^https?:\/\//, "")
            .replace(/\/.*$/, "")
            .replace(/^www\./, ""),
        )
        .filter(Boolean),
    ),
  ];
  if (
    hosts.length === 0 ||
    hosts.some((h) => !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h))
  )
    return {
      ok: false,
      error: "Give the shop's hosts, such as amazon.fr, separated by commas.",
    };
  if (input.kind !== "param" && input.kind !== "wrap")
    return { ok: false, error: "Choose how the code is added." };
  if (input.kind === "param") {
    const param = input.param.trim();
    const value = input.value.trim();
    if (param && !/^[A-Za-z0-9_.-]{1,40}$/.test(param))
      return {
        ok: false,
        error: "The parameter is a short name, such as tag.",
      };
    if (value.length > 200 || /[\s"<>]/.test(value))
      return {
        ok: false,
        error: "The code has no spaces and at most 200 characters.",
      };
    return {
      ok: true,
      code: {
        shop,
        hosts,
        kind: "param",
        param: param || null,
        value: value || null,
        template: null,
      },
    };
  }
  const template = input.template.trim();
  if (template) {
    if (!template.includes("{url}"))
      return {
        ok: false,
        error: "The deep link holds {url} where the shop's link goes.",
      };
    const probe = parse(template.replace("{url}", "x"));
    if (!probe || probe.protocol !== "https:")
      return { ok: false, error: "The deep link is an https:// address." };
  }
  return {
    ok: true,
    code: {
      shop,
      hosts,
      kind: "wrap",
      param: null,
      value: null,
      template: template || null,
    },
  };
}
