import "dotenv/config";
import { expect, test } from "@playwright/test";
import { sign, SIGNATURE_HEADER } from "../../src/lib/cache/peers";

// Two web processes in production (capacity fix 5, 2026-10-28): one tells
// the other to make a page's copy again through /api/internal/refresh. On a
// production build: a signed, recent message is taken; anything else is
// refused, and nothing is made again.

const secret = process.env.BETTER_AUTH_SECRET ?? "";

test("the other process's signed message makes a copy again", async ({
  request,
}) => {
  expect(secret).not.toBe("");
  const body = JSON.stringify({
    path: "/robots/[slug]",
    type: "page",
    at: Date.now(),
  });
  const response = await request.post("/api/internal/refresh", {
    data: body,
    headers: {
      "content-type": "application/json",
      [SIGNATURE_HEADER]: sign(body, secret),
    },
  });
  expect(response.status()).toBe(204);
});

test("an unsigned, wrongly signed or old message is refused", async ({
  request,
}) => {
  const body = JSON.stringify({ path: "/", at: Date.now() });
  const post = (data: string, signature?: string) =>
    request.post("/api/internal/refresh", {
      data,
      headers: {
        "content-type": "application/json",
        ...(signature ? { [SIGNATURE_HEADER]: signature } : {}),
      },
    });
  expect((await post(body)).status()).toBe(403);
  expect((await post(body, sign(body, `${secret}x`))).status()).toBe(403);
  const old = JSON.stringify({ path: "/", at: Date.now() - 120_000 });
  expect((await post(old, sign(old, secret))).status()).toBe(400);
  // GET is not an address the route answers.
  expect((await request.get("/api/internal/refresh")).status()).toBe(405);
});
