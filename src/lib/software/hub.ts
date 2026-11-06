// An AI model's public figures on Hugging Face (layouts step 3, the owner's
// request of 2026-11-04; docs/LAYOUTS_PLAN.md): downloads in the last 30
// days, likes, and the parameter count Hugging Face makes from the weight
// files, read through its official API (GET /api/models/{repo} with
// `expand`, as huggingface_hub's model_info sends it). Read before coding,
// 2026-11-06: huggingface.co/robots.txt allows everything; the terms say
// nothing against the API; its limits are counted per 5 minutes and said
// in the RateLimit headers ("api";r=499;t=159, a 429 past them). Nothing
// here reads the database: pages and tests import it.

export const HUB_API = "https://huggingface.co/api/models";
/** The fields asked for, nothing else. */
export const HUB_EXPAND = ["downloads", "likes", "safetensors", "gated"];

export interface HubFigures {
  /** "owner/name" on huggingface.co. */
  repo: string;
  /** Downloads in the last 30 days, as Hugging Face counts them. */
  downloads: number;
  likes: number;
  /** Hugging Face's count from the safetensors files; null without them. */
  parameters: number | null;
  /** Access needs accepting the creator's terms on Hugging Face. */
  gated: boolean;
}

/** First path parts of huggingface.co that are not a model's owner. */
const NOT_MODELS = new Set([
  "datasets",
  "spaces",
  "docs",
  "blog",
  "papers",
  "collections",
  "organizations",
  "models",
  "api",
  "settings",
  "join",
  "login",
  "pricing",
  "learn",
  "tasks",
]);
const PART = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * The model's "owner/name" from an address on huggingface.co (its page, or a
 * file of it: ".../X-Planner-9B-0916/blob/main/LICENSE"); null for anything
 * else (a dataset, a Space, another site).
 */
export function hubModelRepo(url: string | null | undefined): string | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || parsed.host !== "huggingface.co") {
    return null;
  }
  const [owner, name] = parsed.pathname.split("/").filter(Boolean);
  if (!owner || !name || NOT_MODELS.has(owner.toLowerCase())) return null;
  return PART.test(owner) && PART.test(name) ? `${owner}/${name}` : null;
}

/** The API address for one model, with only the fields Robotheca shows. */
export function hubModelUrl(repo: string): string {
  const fields = HUB_EXPAND.map((f) => `expand=${f}`).join("&");
  return `${HUB_API}/${repo}?${fields}`;
}

const count = (value: unknown): number | null =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : null;

/** The figures in an API answer; null when its counts are missing. */
export function readHubAnswer(repo: string, body: unknown): HubFigures | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  const downloads = count(b.downloads);
  const likes = count(b.likes);
  if (downloads === null || likes === null) return null;
  const safetensors = b.safetensors as { total?: unknown } | null | undefined;
  return {
    repo,
    downloads,
    likes,
    parameters: count(safetensors?.total) || null,
    // false, or "auto" / "manual" when access needs accepting terms.
    gated: b.gated === "auto" || b.gated === "manual" || b.gated === true,
  };
}

/** Stored figures as the page reads them (anything else: none). */
export function readStoredHub(value: unknown): HubFigures | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (typeof v.repo !== "string") return null;
  const figures = readHubAnswer(v.repo, v);
  if (!figures) return null;
  return {
    ...figures,
    parameters: count(v.parameters) || null,
    gated: v.gated === true,
  };
}

/**
 * What the RateLimit header says is left in the window ('"api";r=499;t=159':
 * 499 requests, 159 seconds); null when the header is missing or unclear.
 */
export function rateLimitLeft(
  header: string | null,
): { remaining: number; resetSeconds: number } | null {
  if (!header) return null;
  const r = /(?:^|;)\s*r=(\d+)/.exec(header);
  const t = /(?:^|;)\s*t=(\d+)/.exec(header);
  if (!r || !t) return null;
  return { remaining: Number(r[1]), resetSeconds: Number(t[1]) };
}

/** "450 million", "4.6 billion": the count in words, never made up. */
export function parametersInWords(n: number): string {
  if (n >= 1e9) {
    return `${(n / 1e9).toLocaleString("en-GB", { maximumFractionDigits: 1 })} billion`;
  }
  if (n >= 1e6) {
    return `${Math.round(n / 1e6).toLocaleString("en-GB")} million`;
  }
  return n.toLocaleString("en-GB");
}
