import { expect, type Page, test } from "@playwright/test";
import { cubeStl as cubeStl3d } from "../fixtures/stl";

// The 3D viewer (Phase 4). WebGL runs on SwiftShader in headless Chromium
// (playwright.config.ts). reBot's original files are replaced by a small cube
// so the tests do not download 21.6 MB from GitHub.

const READY = '[data-viewer-state="ready"]';

const cubeStl = () => Buffer.from(cubeStl3d(0.05));

async function open3d(page: Page, slug: string) {
  await page.goto(`/robots/${slug}`);
  await page
    .getByRole("button", {
      name: /^View (the robot|the parts|the incomplete model) in 3D/,
    })
    .click();
}

test.describe("3D viewer", () => {
  test.setTimeout(90_000);

  test("no 3D code or file is downloaded before the click", async ({
    page,
  }) => {
    const scripts: string[] = [];
    const previews: string[] = [];
    page.on("response", (r) => {
      if (r.request().resourceType() === "script") scripts.push(r.url());
    });
    page.on("request", (r) => {
      if (r.url().includes("preview.glb")) previews.push(r.url());
    });
    await page.goto("/robots/so-101");
    await page.waitForLoadState("networkidle");
    const before = new Set(scripts);
    for (const url of before) {
      expect(await (await page.request.get(url)).text()).not.toContain(
        "THREE.WebGLRenderer",
      );
    }
    expect(previews).toEqual([]);

    const preview = page.waitForResponse((r) =>
      r.url().includes("preview.glb"),
    );
    await page
      .getByRole("button", { name: "View the robot in 3D (1.0 MB)" })
      .click();
    const response = await preview;
    expect(response.headers()["content-type"]).toBe("model/gltf-binary");
    expect(response.headers()["cache-control"]).toContain("immutable");
    await expect(page.locator(READY)).toBeVisible({ timeout: 60_000 });

    const added = scripts.filter((url) => !before.has(url));
    const texts = await Promise.all(
      added.map(async (url) => (await page.request.get(url)).text()),
    );
    expect(texts.some((t) => t.includes("THREE.WebGLRenderer"))).toBe(true);
  });

  test("a URDF robot from its stored preview: parts, card, hide, reset", async ({
    page,
  }) => {
    await page.goto("/robots/so-101");
    const panel = page.locator("#photo");
    await expect(
      panel.getByText(
        /3D preview converted from github\.com\/TheRobotStudio\/SO-ARM100 at [0-9a-f]{7}, under Apache-2\.0\./,
      ),
    ).toBeVisible();
    await expect(
      panel.getByRole("link", {
        name: /View the original files from GitHub \(16\.1 MB\)/,
      }),
    ).toHaveAttribute(
      "href",
      /^https:\/\/github\.com\/TheRobotStudio\/SO-ARM100\/tree\/[0-9a-f]{40}\/Simulation\/SO101$/,
    );

    await panel
      .getByRole("button", { name: "View the robot in 3D (1.0 MB)" })
      .click();
    await expect(page.locator(READY)).toBeVisible({ timeout: 60_000 });
    // The link to the originals stays under the 3D view.
    await expect(
      panel.getByRole("link", { name: /View the original files from GitHub/ }),
    ).toBeVisible();

    await panel.getByText("Parts in the 3D model (7)").click();
    // Keyboard: pick a part in the list.
    await panel
      .getByRole("button", { name: "upper_arm_link", exact: true })
      .press("Enter");
    const card = panel.getByRole("region", { name: "upper_arm_link" });
    await expect(card).toBeVisible();
    await expect(
      card.getByRole("link", { name: /upper_arm_so101_v1\.stl/ }),
    ).toHaveAttribute(
      "href",
      /^https:\/\/github\.com\/TheRobotStudio\/SO-ARM100\/blob\/[0-9a-f]{40}\/Simulation\/SO101\/assets\/upper_arm_so101_v1\.stl$/,
    );

    // The servo mesh is linked to its parts-list line, by Robotheca.
    await expect(card).toContainText(
      "Parts list, line 1: STS3215 Servo 7.4V, 1/345 gear (C001)",
    );
    await expect(card).toContainText(
      "Linked by Robotheca, not by the creator.",
    );
    await expect(
      card.getByRole("link", { name: "See line 1 in the parts list" }),
    ).toHaveAttribute("href", "#bom");

    await card.getByRole("button", { name: "Hide this part" }).click();
    await expect(card).toBeHidden();
    await expect(
      panel.getByRole("button", { name: "Show upper_arm_link" }),
    ).toBeVisible();

    await panel.getByRole("button", { name: "Explode" }).click();
    await expect(panel.getByRole("slider")).toBeVisible();
    await panel.getByRole("button", { name: "Reset" }).click();
    await expect(
      panel.getByRole("button", { name: "Hide upper_arm_link" }),
    ).toBeVisible();
    await expect(panel.getByRole("slider")).toBeHidden();

    // The view itself takes the keyboard.
    await panel.getByRole("group", { name: "SO-101 in 3D" }).press("ArrowLeft");
    await panel.getByRole("group", { name: "SO-101 in 3D" }).press("+");

    await panel
      .getByRole("button", { name: "Close the 3D view and show the photo" })
      .click();
    await expect(panel.getByRole("img", { name: /SO-101/ })).toBeVisible();
    await expect(
      panel.getByRole("button", { name: "View the robot in 3D (1.0 MB)" }),
    ).toBeVisible();
  });

  test("a robot without URDF shows its printable parts", async ({ page }) => {
    await open3d(page, "koch-v1-1");
    await expect(page.locator(READY)).toBeVisible({ timeout: 60_000 });
    const panel = page.locator("#photo");
    // Loose parts: their list is open and says they are not the robot.
    await expect(
      panel.getByText("The parts, not the whole robot (17)"),
    ).toBeVisible();
    // Each part's button says what it is, after its file name.
    await panel
      .getByRole("button", {
        name: "Follower_Base.STL One printed part, not the whole robot",
        exact: true,
      })
      .click();
    await expect(
      panel
        .getByRole("region", { name: "Follower_Base.STL" })
        .getByRole("link", { name: /Follower_Base\.STL/ }),
    ).toHaveAttribute("href", /\/blob\/[0-9a-f]{40}\/hardware\//);
    // Nothing to explode: the parts are not assembled.
    await expect(panel.getByRole("button", { name: "Explode" })).toHaveCount(0);
  });

  test("reBot uses the original files from GitHub (no stored preview)", async ({
    page,
    request,
  }) => {
    expect(
      (await request.get("/robots/rebot-devarm-b601-dm/preview.glb")).status(),
    ).toBe(404);
    const cube = cubeStl();
    await page.route(/raw\.githubusercontent\.com\/.*\.stl$/i, (route) =>
      route.fulfill({ body: cube, contentType: "application/octet-stream" }),
    );
    await page.goto("/robots/rebot-devarm-b601-dm");
    const panel = page.locator("#photo");
    await expect(
      panel.getByText(/3D model loaded from the original files on GitHub/),
    ).toBeVisible();
    await panel
      .getByRole("button", {
        name: /^View the (robot|incomplete model) in 3D \(.*21\.6 MB, original files from GitHub\)$/,
      })
      .click();
    await expect(page.locator(READY)).toBeVisible({ timeout: 60_000 });
    await panel.getByText(/Parts in the 3D model \(\d+\)/).click();
    await expect(
      panel.getByRole("button", { name: "link2", exact: true }),
    ).toBeVisible();
  });

  test("loose parts are never shown as the robot (the owner, 2026-10-31)", async ({
    page,
  }) => {
    // KorioBots has printable parts and no model of the whole robot.
    const cube = cubeStl();
    await page.route(/raw\.githubusercontent\.com\/.*\.stl$/i, (route) =>
      route.fulfill({ body: cube, contentType: "application/octet-stream" }),
    );
    await page.goto("/robots/koriobots");
    const panel = page.locator("#photo");
    await expect(
      panel.getByRole("button", { name: /View the robot in 3D/ }),
    ).toHaveCount(0);
    await panel
      .getByRole("button", { name: /^View the parts in 3D \(\d+ files?, / })
      .click();
    await expect(page.locator(READY)).toBeVisible({ timeout: 60_000 });
    await expect(panel.getByRole("note").first()).toContainText(
      "These are the robot's printed parts, one by one: its repository has no 3D model of the whole robot.",
    );
    // The list is open, each part labelled.
    await expect(
      panel.getByText(/^The parts, not the whole robot \(\d+\)$/),
    ).toBeVisible();
    await expect(
      panel.getByText("One printed part, not the whole robot").first(),
    ).toBeVisible();
  });

  test("files that fail to download leave the rest of the model", async ({
    page,
  }) => {
    const cube = cubeStl();
    await page.route(/raw\.githubusercontent\.com\/.*\.stl$/i, (route) =>
      /link2/.test(route.request().url())
        ? route.fulfill({ status: 404, body: "Not found" })
        : route.fulfill({
            body: cube,
            contentType: "application/octet-stream",
          }),
    );
    await open3d(page, "rebot-devarm-b601-dm");
    await expect(page.locator(READY)).toBeVisible({ timeout: 60_000 });
    await expect(
      page.getByText(/files? could not be downloaded from GitHub/),
    ).toBeVisible();
  });

  test("a broken preview shows a clear error and the original files", async ({
    page,
  }) => {
    await page.route(/preview\.glb/, (route) =>
      route.fulfill({ body: "not a model", contentType: "model/gltf-binary" }),
    );
    await open3d(page, "so-101");
    // Scoped: Next.js has its own (empty) route announcer alert.
    const alert = page.locator("#photo").getByRole("alert");
    await expect(alert).toContainText("The 3D files could not be read", {
      timeout: 60_000,
    });
    await expect(
      alert.getByRole("link", {
        name: /View the original files from GitHub \(16\.1 MB\)/,
      }),
    ).toBeVisible();

    await page.unroute(/preview\.glb/);
    await alert.getByRole("button", { name: "Try again" }).click();
    await expect(page.locator(READY)).toBeVisible({ timeout: 60_000 });
  });

  test("without WebGL, a message instead of a crash", async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      // @ts-expect-error -- test double for a browser without WebGL
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (String(type).startsWith("webgl")) return null;
        return original.call(this, type, ...rest);
      };
    });
    await open3d(page, "parol6");
    const alert = page.locator("#photo").getByRole("alert");
    await expect(alert).toContainText("3D is not available in this browser", {
      timeout: 60_000,
    });
    await expect(alert.getByRole("button", { name: "Try again" })).toHaveCount(
      0,
    );
  });

  test("every robot with a stored preview opens in 3D", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "phone", "desktop is enough");
    // Software rendering: LeKiwi took over 60 s twice in full runs on a
    // busy computer (2026-10-16), and well under it alone.
    test.setTimeout(480_000);
    for (const slug of ["koriobots", "lekiwi", "open-duck-mini-v2", "parol6"]) {
      await open3d(page, slug);
      await expect(page.locator(READY), slug).toBeVisible({ timeout: 120_000 });
      await expect(
        page.getByText(
          /^(Parts in the 3D model|The parts, not the whole robot) \(\d+\)$/,
        ),
      ).toBeVisible();
    }
  });
});
