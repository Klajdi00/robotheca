import { expect, type Page, test } from "@playwright/test";
import { pool } from "./support/session";
import { E2E_BASE_URL } from "./support/test-env";

// The project files browser (Phase 7): a robot's repository browsed on
// Robotheca. Files come from GitHub in the browser; here GitHub's answers
// are faked, so the tests do not depend on the network.

const RAW = "https://raw.githubusercontent.com/";

async function fakeGitHub(page: Page, files: Record<string, string | Buffer>) {
  await page.route(`${RAW}**`, (route) => {
    const url = decodeURIComponent(route.request().url());
    const match = Object.entries(files).find(([path]) =>
      url.endsWith(`/${path}`),
    );
    if (!match) return route.fulfill({ status: 404, body: "Not found" });
    return route.fulfill({
      status: 200,
      body: match[1],
      headers: { "access-control-allow-origin": "*" },
    });
  });
}

test("the robot page leads to the files; a README shows, safely", async ({
  page,
}) => {
  await fakeGitHub(page, {
    "README.md": [
      "# Hello SO-101",
      '<img src="media/arm.png" width="100" alt="The arm">',
      "<script>window.__pwned = 1</script>",
      "See the [print guide](3DPRINT.md).",
    ].join("\n\n"),
    "3DPRINT.md": "# Printing",
  });
  await page.goto("/robots/so-101");
  await page
    .getByRole("region", { name: "Free files" })
    .getByRole("link", { name: "Browse all files" })
    .click();
  await expect(page).toHaveURL(/\/robots\/so-101\/files$/, { timeout: 30_000 });
  const list = page.getByRole("list", { name: "Files and folders" });
  await expect(list.getByRole("link", { name: /docs/ })).toBeVisible();
  await expect(list.getByRole("link", { name: /README\.md/ })).toBeVisible();

  await expect(page.getByRole("heading", { name: "Hello SO-101" })).toBeVisible(
    { timeout: 30_000 },
  );
  // The HTML image became a picture from GitHub at the pinned commit.
  // Re-encoded by Robotheca, like the robot photos.
  await expect(page.getByRole("img", { name: "The arm" })).toHaveAttribute(
    "src",
    /^\/_next\/image\?url=https%3A%2F%2Fraw\.githubusercontent\.com%2FTheRobotStudio%2FSO-ARM100%2F[0-9a-f]{40}%2Fmedia%2Farm\.png&/,
  );
  // HTML from the repository never runs.
  expect(await page.evaluate(() => "__pwned" in window)).toBe(false);
  // A relative link opens the file in the browser, on Robotheca.
  await page.getByRole("link", { name: "print guide" }).click();
  await expect(page).toHaveURL(/\/robots\/so-101\/files\/3DPRINT\.md$/, {
    timeout: 30_000,
  });
  await expect(page.getByRole("heading", { name: "Printing" })).toBeVisible({
    timeout: 30_000,
  });
});

test("code is shown with line numbers and colours", async ({ page }) => {
  const path =
    "software/koriobot_server/koriobot_server/src/controllers/PD_Controller.cpp";
  await fakeGitHub(page, {
    [path]: "#include <cmath>\nint gain(int x) {\n  return x * 2;\n}\n",
  });
  await page.goto(`/robots/koriobots/files/${path}`);
  await expect(page.locator("code.hljs .hljs-keyword").first()).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByText("return x * 2;")).toBeVisible();
});

test("Chinese code saved as GB18030 is readable", async ({ page }) => {
  const path =
    "software/koriobot_server/koriobot_server/src/controllers/PD_Controller.h";
  // "// 中文" in GB18030.
  await fakeGitHub(page, {
    [path]: Buffer.concat([
      Buffer.from("// "),
      Buffer.from([0xd6, 0xd0, 0xce, 0xc4]),
      Buffer.from("\n"),
    ]),
  });
  await page.goto(`/robots/koriobots/files/${path}`);
  await expect(page.getByText("// 中文")).toBeVisible({ timeout: 30_000 });
});

test("a program is marked and only offered as a download, on the page", async ({
  page,
}) => {
  const path = "software/koriobot_server/koriobot_server_installer.exe";
  await fakeGitHub(page, { [path]: "MZ fake" });
  await page.goto(`/robots/koriobots/files/${path}`);
  await expect(
    page.getByText("This is a program or script that Robotheca doesn't check."),
  ).toBeVisible();
  await expect(page.getByText("This file cannot be shown here.")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  expect((await download).suggestedFilename()).toBe(
    "koriobot_server_installer.exe",
  );
  await expect(page).toHaveURL(new RegExp(`/files/${path}$`));
});

test("an STL part opens in the 3D view", async ({ page }) => {
  await page.goto(
    "/robots/so-101/files/Optional/4040_Base_Mount/stl/4040_base_mount.stl",
  );
  // The one file opened, never "the robot".
  await expect(
    page.getByRole("button", { name: /^View this file in 3D/ }),
  ).toBeVisible({
    timeout: 30_000,
  });
});

test("a path that is not in the repository is a 404", async ({ request }) => {
  expect(
    (await request.get("/robots/so-101/files/no/such/file")).status(),
  ).toBe(404);
});

test.describe("KiCad files", () => {
  // No seed robot has one: a path is added to koriobots' file list for this
  // test, and GitHub's answer is faked. Desktop only (one shared row).
  const PATH = "hardware/e2e-test.kicad_sch";
  const SCHEMATIC = `(kicad_sch (version 20230121) (generator eeschema)
  (uuid 9538e4ed-27e6-4c37-b989-9859dc0d49e8)
  (paper "A4")
  (lib_symbols)
  (text "Robotheca test" (at 50 50 0)
    (effects (font (size 2 2)))
    (uuid 1f0b3a52-8a6a-4b8e-9d4e-2f1c6a0b9e11))
  (sheet_instances (path "/" (page "1")))
)
`;

  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "one shared database row");
    await pool.query(
      `UPDATE "Robot" SET "repoTree" = "repoTree" || jsonb_build_array(jsonb_build_array($1::text, $2::int))
       WHERE slug = 'koriobots' AND NOT "repoTree" @> jsonb_build_array(jsonb_build_array($1::text, $2::int))`,
      [PATH, SCHEMATIC.length],
    );
  });
  test.afterEach(async ({}, testInfo) => {
    if (testInfo.project.name !== "desktop") return;
    await pool.query(
      `UPDATE "Robot" SET "repoTree" = (
         SELECT jsonb_agg(e) FROM jsonb_array_elements("repoTree") e WHERE e->>0 <> $1)
       WHERE slug = 'koriobots'`,
      [PATH],
    );
  });

  test("a schematic opens in the KiCad viewer, on demand", async ({ page }) => {
    await fakeGitHub(page, { [PATH]: SCHEMATIC });
    const scripts: string[] = [];
    page.on("request", (r) => {
      if (r.resourceType() === "script" || r.resourceType() === "stylesheet")
        scripts.push(r.url());
    });
    await page.goto(`/robots/koriobots/files/${PATH}`);
    const open = page.getByRole("button", { name: "View the schematic" });
    await expect(open).toBeVisible({ timeout: 30_000 });
    expect(scripts.some((u) => u.includes("kicanvas"))).toBe(false);

    await open.click();
    await expect(
      page.getByRole("img", { name: /The schematic e2e-test\.kicad_sch/ }),
    ).toBeVisible();
    await expect(page.locator("kicanvas-embed canvas").first()).toBeVisible({
      timeout: 30_000,
    });
    // Nothing from Google Fonts or other sites: only ours and GitHub.
    expect(
      scripts.filter(
        (u) =>
          !u.startsWith(`${E2E_BASE_URL}/`) &&
          !u.startsWith("https://raw.githubusercontent.com/"),
      ),
    ).toEqual([]);
  });
});
