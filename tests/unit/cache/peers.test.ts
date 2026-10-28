import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  readRefresh,
  sign,
  SIGNATURE_HEADER,
  signatureValid,
  tellPeers,
  webPeers,
} from "@/lib/cache/peers";

// Two web processes (capacity fix 5, 2026-10-28): the site's actions make a
// ready copy again in every process; the message between them is signed.

const { revalidatePath } = vi.hoisted(() => ({ revalidatePath: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));

const SECRET = "a-test-secret-only-for-these-tests";
const NOW = 1_800_000_000_000;

describe("webPeers", () => {
  it("reads the other processes' addresses, and nothing else", () => {
    expect(webPeers("http://web2:3000")).toEqual(["http://web2:3000"]);
    expect(webPeers(" http://web:3000 , http://web2:3000 ")).toEqual([
      "http://web:3000",
      "http://web2:3000",
    ]);
    expect(webPeers(undefined)).toEqual([]);
    expect(webPeers("")).toEqual([]);
    expect(webPeers("web2:3000,ftp://x,http://web2:3000/path")).toEqual([]);
  });
});

describe("signatureValid", () => {
  const body = JSON.stringify({ path: "/", at: NOW });

  it("takes a message signed with the same secret only", () => {
    expect(signatureValid(body, sign(body, SECRET), SECRET)).toBe(true);
    expect(signatureValid(body, sign(body, "another"), SECRET)).toBe(false);
    expect(signatureValid(`${body} `, sign(body, SECRET), SECRET)).toBe(false);
  });

  it("refuses everything without a secret or a well-formed signature", () => {
    expect(signatureValid(body, sign(body, SECRET), undefined)).toBe(false);
    expect(signatureValid(body, sign(body, SECRET), "")).toBe(false);
    expect(signatureValid(body, null, SECRET)).toBe(false);
    expect(signatureValid(body, "abc", SECRET)).toBe(false);
    expect(signatureValid(body, "z".repeat(64), SECRET)).toBe(false);
  });
});

describe("readRefresh", () => {
  const message = (data: object) => JSON.stringify({ at: NOW, ...data });

  it("reads a page or a route pattern, with its kind", () => {
    expect(readRefresh(message({ path: "/robots/so-101" }), NOW)).toEqual({
      path: "/robots/so-101",
    });
    expect(
      readRefresh(message({ path: "/robots/[slug]", type: "page" }), NOW),
    ).toEqual({ path: "/robots/[slug]", type: "page" });
    expect(readRefresh(message({ path: "/", type: "layout" }), NOW)).toEqual({
      path: "/",
      type: "layout",
    });
  });

  it("refuses an old message, a strange address or kind, and non-JSON", () => {
    expect(
      readRefresh(message({ path: "/", at: NOW - 61_000 }), NOW),
    ).toBeNull();
    expect(readRefresh(message({ path: "https://x.org/" }), NOW)).toBeNull();
    expect(readRefresh(message({ path: "//x.org" }), NOW)).toBeNull();
    expect(readRefresh(message({ path: "/a b" }), NOW)).toBeNull();
    expect(readRefresh(message({ path: `/${"a".repeat(201)}` }), NOW)).toBe(
      null,
    );
    expect(readRefresh(message({ path: "/", type: "all" }), NOW)).toBeNull();
    expect(readRefresh(JSON.stringify({ path: "/" }), NOW)).toBeNull();
    expect(readRefresh("not json", NOW)).toBeNull();
    expect(readRefresh("null", NOW)).toBeNull();
  });
});

describe("tellPeers", () => {
  it("sends each peer a signed message it can read", async () => {
    const sent: { url: string; body: string; signature: string }[] = [];
    const fetcher = (async (url: string, init: RequestInit) => {
      const headers = init.headers as Record<string, string>;
      sent.push({
        url,
        body: init.body as string,
        signature: headers[SIGNATURE_HEADER],
      });
      return new Response(null, { status: 204 });
    }) as typeof fetch;
    const told = await tellPeers(
      { path: "/robots/[slug]", type: "page" },
      { peers: ["http://web2:3000"], secret: SECRET, fetcher, now: NOW },
    );
    expect(told).toBe(1);
    expect(sent).toHaveLength(1);
    expect(sent[0].url).toBe("http://web2:3000/api/internal/refresh");
    expect(signatureValid(sent[0].body, sent[0].signature, SECRET)).toBe(true);
    expect(readRefresh(sent[0].body, NOW)).toEqual({
      path: "/robots/[slug]",
      type: "page",
    });
  });

  it("counts a peer that fails, and sends nothing without peers or secret", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const down = (async () => {
      throw new Error("ECONNREFUSED");
    }) as typeof fetch;
    const refusing = (async () =>
      new Response(null, { status: 403 })) as typeof fetch;
    const options = { secret: SECRET, now: NOW };
    expect(
      await tellPeers(
        { path: "/" },
        { ...options, peers: ["http://web2:3000"], fetcher: down },
      ),
    ).toBe(0);
    expect(
      await tellPeers(
        { path: "/" },
        { ...options, peers: ["http://web2:3000"], fetcher: refusing },
      ),
    ).toBe(0);
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();

    const never = vi.fn() as unknown as typeof fetch;
    expect(
      await tellPeers({ path: "/" }, { ...options, peers: [], fetcher: never }),
    ).toBe(0);
    expect(
      await tellPeers(
        { path: "/" },
        { peers: ["http://web2:3000"], secret: "", fetcher: never, now: NOW },
      ),
    ).toBe(0);
    expect(never).not.toHaveBeenCalled();
  });
});

describe("POST /api/internal/refresh", () => {
  beforeEach(() => {
    revalidatePath.mockClear();
    vi.stubEnv("BETTER_AUTH_SECRET", SECRET);
  });
  afterAll(() => vi.unstubAllEnvs());

  const post = async (body: string, signature: string | null) => {
    const { POST } = await import("@/app/api/internal/refresh/route");
    const headers = new Headers();
    if (signature) headers.set(SIGNATURE_HEADER, signature);
    return POST(
      new Request("http://web:3000/api/internal/refresh", {
        method: "POST",
        body,
        headers,
      }),
    );
  };

  it("makes the copy again for a signed, recent message", async () => {
    const body = JSON.stringify({
      path: "/robots/[slug]",
      type: "page",
      at: Date.now(),
    });
    const response = await post(body, sign(body, SECRET));
    expect(response.status).toBe(204);
    expect(revalidatePath).toHaveBeenCalledWith("/robots/[slug]", "page");
  });

  it("refuses an unsigned, wrongly signed, old or oversized message", async () => {
    const body = JSON.stringify({ path: "/", at: Date.now() });
    expect((await post(body, null)).status).toBe(403);
    expect((await post(body, sign(body, "another"))).status).toBe(403);
    const old = JSON.stringify({ path: "/", at: Date.now() - 120_000 });
    expect((await post(old, sign(old, SECRET))).status).toBe(400);
    const big = JSON.stringify({
      path: "/",
      at: Date.now(),
      x: "a".repeat(2000),
    });
    expect((await post(big, sign(big, SECRET))).status).toBe(413);
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
