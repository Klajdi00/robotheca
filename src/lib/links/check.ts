import { BOT_USER_AGENT } from "@/lib/bot";

// One link checked (item 22.16c): a HEAD request (a GET only when the site
// refuses HEAD, its body never read), redirects not followed (a redirect
// means the link answers), as RobothecaBot. A refusal, a bot check or a
// server error is "not checked", never "broken": only 404, 410 or no
// answer count as a failure.

export type LinkResult = "ok" | "broken" | "no_answer" | "not_checked";

export const TIMEOUT_MS = 15_000;

export function resultOf(status: number): LinkResult {
  if (status >= 200 && status < 400) return "ok";
  if (status === 404 || status === 410) return "broken";
  return "not_checked";
}

export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

async function ask(fetchFn: Fetch, url: string, method: "HEAD" | "GET") {
  const response = await fetchFn(url, {
    method,
    redirect: "manual",
    headers: { "user-agent": BOT_USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // Never read the page.
  await response.body?.cancel().catch(() => {});
  return response.status;
}

export async function checkLink(
  url: string,
  fetchFn: Fetch = fetch,
): Promise<{ result: LinkResult; status: number | null }> {
  try {
    let status = await ask(fetchFn, url, "HEAD");
    if (status === 405 || status === 501) {
      status = await ask(fetchFn, url, "GET");
    }
    return { result: resultOf(status), status };
  } catch {
    return { result: "no_answer", status: null };
  }
}
