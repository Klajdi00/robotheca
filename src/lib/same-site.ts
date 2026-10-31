// For the site's own JSON requests that change something (favourites): a
// request is taken only when it is JSON (another site's form cannot send
// JSON without a preflight we never answer) and, when the browser says
// where it comes from, from this site. Sign-in cookies are SameSite=Lax
// too: this is the second lock, not the only one.

export function fromThisSite(request: Request): boolean {
  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json")) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  // Caddy passes the visitor's Host on; X-Forwarded-Host first if a proxy set it.
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
