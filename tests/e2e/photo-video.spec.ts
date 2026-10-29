import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { refreshPages } from "./support/refresh";
import { pool } from "./support/session";

// Animated GIF photos as looping videos (the owner's capacity fix 4,
// 2026-10-28). The seed robot PAROL6 stands in for a robot whose photo is
// a GIF: this spec gives its photo a stored video (a tiny test clip),
// then removes it.
test.describe.configure({ mode: "default" });

const HASH = "e2e0000000000001";
const ALT = "PAROL6, photo from its repository";
const mp4 = readFileSync("tests/fixtures/media/loop.mp4");
const poster = readFileSync("tests/fixtures/media/poster.jpg");

test.beforeAll(async () => {
  await pool.query(
    `INSERT INTO "PhotoVideo" (id, src, outcome, hash, mp4, poster, width, height, loop, "gifBytes", "mp4Bytes")
     SELECT 'e2e-photo-video', 'https://raw.githubusercontent.com/' || substring("sourceRepo" from 'github\\.com/(.*)$') || '/' || "sourceRef" || '/' || (files->'images'->>0),
            'VIDEO', $1, $2, $3, 160, 120, true, 500000, $4
     FROM "Robot" WHERE slug = 'parol6'
     ON CONFLICT DO NOTHING`,
    [HASH, mp4, poster, mp4.length],
  );
  await refreshPages();
});
test.afterAll(async () => {
  await pool.query(`DELETE FROM "PhotoVideo" WHERE id = 'e2e-photo-video'`);
  await refreshPages();
});

test("the robot page shows the photo's video, playing, the GIF as fallback", async ({
  page,
}) => {
  await page.goto("/robots/parol6");
  const video = page.locator("figure video[data-photo-video]").first();
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute("aria-label", ALT);
  await expect(video).toHaveAttribute("poster", `/media/${HASH}.jpg`);
  await expect(video.locator("source")).toHaveAttribute(
    "src",
    `/media/${HASH}.mp4`,
  );
  // The GIF stays inside as the fallback, through Robotheca's image
  // server, and is never downloaded by a browser that plays the video.
  const fallback = video.locator("img");
  await expect(fallback).toHaveAttribute("loading", "lazy");
  await expect(fallback).toHaveAttribute(
    "src",
    /^\/_next\/image\?url=https%3A%2F%2Fraw\.githubusercontent\.com%2F.+img3\.png/,
  );
  expect(
    await fallback.evaluate((img: HTMLImageElement) => img.naturalWidth),
  ).toBe(0);
  // It plays by itself, muted, and loops.
  await expect
    .poll(() =>
      video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0),
    )
    .toBe(true);
  expect(
    await video.evaluate((v: HTMLVideoElement) => [v.muted, v.loop]),
  ).toEqual([true, true]);
  // The photo's credit is unchanged.
  await expect(page.locator("figure figcaption").first()).toContainText(
    /^Photo.*source file/,
  );
});

test("explore cards show the video too", async ({ page }) => {
  await page.goto("/explore?q=parol6");
  const card = page.locator("article", { hasText: "PAROL6" }).first();
  const video = card.locator("video[data-photo-video]");
  await expect(video).toHaveCount(1);
  await expect(video).toHaveAttribute("aria-hidden", "true");
  await expect(video).toHaveAttribute("poster", `/media/${HASH}.jpg`);
});

test("the video's address answers with long caching and byte ranges", async ({
  request,
}) => {
  const whole = await request.get(`/media/${HASH}.mp4`);
  expect(whole.status()).toBe(200);
  expect(whole.headers()["content-type"]).toBe("video/mp4");
  expect(whole.headers()["cache-control"]).toBe(
    "public, max-age=31536000, immutable",
  );
  expect((await whole.body()).length).toBe(mp4.length);

  const part = await request.get(`/media/${HASH}.mp4`, {
    headers: { Range: "bytes=0-99" },
  });
  expect(part.status()).toBe(206);
  expect(part.headers()["content-range"]).toBe(`bytes 0-99/${mp4.length}`);
  expect((await part.body()).length).toBe(100);

  const frame = await request.get(`/media/${HASH}.jpg`);
  expect(frame.headers()["content-type"]).toBe("image/jpeg");

  for (const name of [`${HASH}.gif`, "0000000000000000.mp4", "../.env"]) {
    expect((await request.get(`/media/${name}`)).status()).toBe(404);
  }
});
