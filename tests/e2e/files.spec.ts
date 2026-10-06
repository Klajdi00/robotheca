import { expect, type Page, test } from "@playwright/test";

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
    .getByRole("region", { name: "Project files" })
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
  await expect(page.getByRole("img", { name: "The arm" })).toHaveAttribute(
    "src",
    /^https:\/\/raw\.githubusercontent\.com\/TheRobotStudio\/SO-ARM100\/[0-9a-f]{40}\/media\/arm\.png$/,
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
  await expect(page.getByRole("button", { name: /^View in 3D/ })).toBeVisible({
    timeout: 30_000,
  });
});

test("a path that is not in the repository is a 404", async ({ request }) => {
  expect(
    (await request.get("/robots/so-101/files/no/such/file")).status(),
  ).toBe(404);
});
