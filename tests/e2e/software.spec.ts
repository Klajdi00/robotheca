import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { pool, signInAs } from "./support/session";
import { refreshPages } from "./support/refresh";

// Phase 10, step 8: the public catalogue, /software and /ai-models, and an
// entry's page. Published entries only, the licenses read from the files,
// the robots linked to it, nothing to buy, and no accessibility errors.
// The desktop and phone projects run at the same time: each has its own
// entries, named after the project.

const COMMIT = "b".repeat(40);
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
// The development server builds a page on its first visit.
const FIRST_VISIT = { timeout: 30_000 };

/** This project's entries: a tool, an AI model and a draft. */
function entries(project: string) {
  return {
    tool: {
      slug: `e2e-pathfinder-${project}`,
      name: `E2E Pathfinder ${project}`,
    },
    model: { slug: `e2e-policy-${project}`, name: `E2E Policy ${project}` },
    draft: { slug: `e2e-drafty-${project}`, name: `E2E Drafty ${project}` },
    // Published with few facts: what its page leaves out (2026-11-06).
    bare: { slug: `e2e-bare-${project}`, name: `E2E Bare ${project}` },
  };
}
const mine = () => entries(test.info().project.name);

// One worker per project runs this file in order: the entries are created
// once for it (beforeAll runs in every worker).
test.describe.configure({ mode: "default" });

async function clean(project: string) {
  // The robot links go with their entries (onDelete: Cascade).
  await pool.query(`DELETE FROM "Software" WHERE slug = ANY($1)`, [
    Object.values(entries(project)).map((e) => e.slug),
  ]);
}

test.beforeAll(async ({}, info) => {
  const project = info.project.name;
  const { tool, model, draft, bare } = entries(project);
  await clean(project);
  const insert = (values: Record<string, unknown>) => {
    const columns = Object.keys(values);
    return pool.query(
      `INSERT INTO "Software" (${columns.map((c) => `"${c}"`).join(", ")}, "updatedAt")
       VALUES (${columns.map((_, i) => `$${i + 1}`).join(", ")}, now())`,
      Object.values(values),
    );
  };
  const recent = new Date(Date.now() - 10 * 24 * 3600 * 1000);
  await insert({
    id: tool.slug,
    slug: tool.slug,
    status: "PUBLISHED",
    publishedAt: recent,
    publishedBy: "review-agent",
    name: tool.name,
    summary: "A navigation library for small mobile robots.",
    about: JSON.stringify({
      points: ["Plans paths for small mobile robots."],
      hardware: "A Raspberry Pi 4 or a laptop.",
      howToStart: {
        url: `https://github.com/example/${tool.slug}#start`,
        label: "Getting started",
      },
      from: { path: "README.md", commit: COMMIT },
    }),
    category: "NAVIGATION_MAPPING",
    type: "LIBRARY",
    kind: "SOFTWARE",
    difficulty: "BEGINNER",
    sourceUrl: `https://github.com/example/${tool.slug}`,
    platform: "GITHUB",
    sourceRef: COMMIT,
    codeLicense: "Apache-2.0",
    commercialUse: "YES",
    licenseSources: JSON.stringify({
      commit: COMMIT,
      files: [{ path: "LICENSE", id: "Apache-2.0" }],
      problem: null,
    }),
    lastCommitAt: recent,
    defaultBranch: "main",
    checkedAt: recent,
    // The creator's README, as the weekly check keeps it under Apache-2.0
    // (layouts step 5).
    readme: JSON.stringify({
      path: "README.md",
      commit: COMMIT,
      text: "# Pathfinder\n\nPlans paths for small robots. See [the guide](docs/guide.md).\n",
      readAt: "2026-11-06T12:00:00.000Z",
    }),
    // "Use it" as saved (layouts step 4): one block the owner approved,
    // one still waiting for the owner (never shown).
    useIt: JSON.stringify([
      {
        label: "From PyPI",
        code: "pip install robot-lib",
        source: {
          repo: "docs-org/robot-lib",
          path: "docs/source/installation.mdx",
          commit: "7".repeat(40),
          lines: [27, 27],
        },
        checkedBy: "review-agent",
        checkedAt: "2026-11-06T12:00:00.000Z",
        status: "approved",
        approvedBy: "owner",
        approvedAt: "2026-11-07T09:00:00.000Z",
      },
      // A downloaded script run by the install: a link, never the command.
      {
        label: "Then install it",
        code: "Then install it in editable mode:",
        source: {
          repo: "docs-org/robot-lib",
          path: "docs/source/installation.mdx",
          commit: "7".repeat(40),
          lines: [12, 12],
        },
        checkedBy: "review-agent",
        checkedAt: "2026-11-06T12:00:00.000Z",
        status: "approved",
        approvedBy: "review-agent",
        approvedAt: "2026-11-06T13:00:00.000Z",
        show: "link",
        linkNote:
          "This install runs a script downloaded from the internet; read it on the creator's page first.",
      },
      {
        label: `From source ${project}`,
        code: "git clone https://github.com/docs-org/robot-lib.git\ncd robot-lib",
        source: {
          repo: "docs-org/robot-lib",
          path: "docs/source/installation.mdx",
          commit: "7".repeat(40),
          lines: [8, 9],
        },
        checkedBy: "review-agent",
        checkedAt: "2026-11-06T12:00:00.000Z",
        status: "pending",
        note: "Runs Docker, not one of the tools you listed.",
      },
    ]),
  });
  await insert({
    id: model.slug,
    slug: model.slug,
    status: "PUBLISHED",
    publishedAt: recent,
    publishedBy: "review-agent",
    name: model.name,
    summary: "A small robot policy trained on arm demonstrations.",
    category: "HUMANOIDS_LEARNING",
    type: "AI_MODEL",
    kind: "AI_MODEL",
    difficulty: "INTERMEDIATE",
    sourceUrl: `https://github.com/example/${model.slug}`,
    platform: "GITHUB",
    sourceRef: COMMIT,
    codeLicense: "MIT",
    weightsLicense: "CC-BY-NC-4.0",
    weightsSource: `https://huggingface.co/example/${model.slug}`,
    // As the worker's Hugging Face run stores them (layouts step 3).
    hubFigures: JSON.stringify({
      repo: `example/${model.slug}`,
      downloads: 161900,
      likes: 492,
      parameters: 450046176,
      gated: true,
    }),
    hubReadAt: new Date("2026-11-06T09:00:00Z"),
    commercialUse: "NO",
    licenseSources: JSON.stringify({
      commit: COMMIT,
      files: [{ path: "LICENSE", id: "MIT" }],
      problem: null,
    }),
    lastCommitAt: recent,
    checkedAt: recent,
  });
  await insert({
    id: bare.slug,
    slug: bare.slug,
    status: "PUBLISHED",
    publishedAt: recent,
    publishedBy: "review-agent",
    name: bare.name,
    category: "HUMANOIDS_LEARNING",
    type: "AI_MODEL",
    kind: "AI_MODEL",
    sourceUrl: `https://github.com/example/${bare.slug}`,
    platform: "GITHUB",
    codeLicense: "MIT",
    weightsLicense: "LicenseRef-Llama-2-Community-License",
    commercialUse: "YES",
    commercialUseOverride: "YES",
    commercialUseNote:
      "Read as the Llama 2 Community License: commercial use allowed, a separate license above 700 million monthly users, and an acceptable use policy.",
  });
  await insert({
    id: draft.slug,
    slug: draft.slug,
    name: draft.name,
    category: "NAVIGATION_MAPPING",
    type: "LIBRARY",
    sourceUrl: `https://github.com/example/${draft.slug}`,
    platform: "GITHUB",
  });
  const robot = await pool.query(`SELECT id FROM "Robot" WHERE slug = $1`, [
    "so-101",
  ]);
  const robotId = robot.rows[0].id as string;
  await pool.query(
    `INSERT INTO "RobotSoftware" (id, "robotId", "softwareId", source, relation, reason)
     VALUES ($1, $2, $3, 'CREATOR', 'USES', NULL),
            ($4, $2, $5, 'EDITORIAL', 'CAN_RUN', $6)`,
    [
      `${tool.slug}-uses`,
      robotId,
      tool.slug,
      `${model.slug}-can-run`,
      model.slug,
      `${model.name} runs on the SO-101 arm.`,
    ],
  );
});

test.afterAll(async ({}, info) => clean(info.project.name));

/** The catalogue's cards, by the entry's name. */
const card = (page: Page, name: string) =>
  page.getByRole("link", { name, exact: true });

async function expectNoAxeErrors(page: Page) {
  await page.addScriptTag({ content: AXE });
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import("axe-core") }).axe;
    const result = await axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
    });
    return result.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`);
  });
  expect(violations).toEqual([]);
}

// The rows above went in with SQL: the pages' ready copies are made again.
test.beforeAll(async () => {
  await refreshPages();
});

test("the Software tab lists published software only", async ({
  page,
}, testInfo) => {
  const { tool, model, draft } = mine();
  await page.goto("/software");
  await expect(
    page.getByRole("heading", { level: 1, name: "Software" }),
  ).toBeVisible();
  // Explore's three tabs (2026-10-16); the menu's Software is current (the
  // redesign's menu names the three catalogues; on a phone it is in Menu).
  const tabs = page.getByRole("navigation", { name: "Explore" });
  await expect(tabs.getByRole("link", { name: /^Software/ })).toHaveAttribute(
    "aria-current",
    "page",
  );
  if (testInfo.project.name === "phone") {
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(
      page
        .getByRole("navigation", { name: "Menu" })
        .getByRole("link", { name: "Software" }),
    ).toHaveAttribute("aria-current", "page");
    await page.keyboard.press("Escape");
  } else {
    await expect(
      page
        .getByRole("navigation", { name: "Main" })
        .getByRole("link", { name: "Software" }),
    ).toHaveAttribute("aria-current", "page");
  }
  await expect(card(page, tool.name)).toBeVisible();
  // Drafts and the other tab's entries are not listed.
  await expect(card(page, draft.name)).toHaveCount(0);
  await expect(card(page, model.name)).toHaveCount(0);
  await expectNoAxeErrors(page);

  await tabs.getByRole("link", { name: /^AI models/ }).click();
  await expect(page).toHaveURL(/\/ai-models$/, FIRST_VISIT);
  await expect(card(page, model.name)).toBeVisible();
  await expect(card(page, tool.name)).toHaveCount(0);
  await expectNoAxeErrors(page);

  await tabs.getByRole("link", { name: /^Robots/ }).click();
  await expect(page).toHaveURL(/\/explore$/, FIRST_VISIT);
  await expect(
    page
      .getByRole("navigation", { name: "Explore" })
      .getByRole("link", { name: /^Robots/ }),
  ).toHaveAttribute("aria-current", "page");
});

test("one search finds robots, software and AI models", async ({ page }) => {
  const { tool, model } = mine();
  await page.goto("/");
  await page
    .getByRole("searchbox", { name: "Search robots, software and AI models" })
    .fill("e2e");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/search\?q=e2e$/, FIRST_VISIT);
  await expect(
    page.getByRole("region", { name: /^Software/ }).getByRole("link", {
      name: tool.name,
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: /^AI models/ }).getByRole("link", {
      name: model.name,
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("region", { name: /^Robots/ })).toBeVisible();
  await expectNoAxeErrors(page);
});

test("the filters narrow the list and can be removed", async ({ page }) => {
  const { tool, model } = mine();
  const q = (name: string) => encodeURIComponent(name.toLowerCase());
  await page.goto(`/software?q=${q(tool.name)}&difficulty=beginner`);
  await expect(card(page, tool.name)).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: /^1 project/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: "Filters on" }).getByRole("link"),
  ).not.toHaveCount(0);

  // Commercial use allowed: the non-commercial weights leave the list.
  await page.goto(`/ai-models?q=${q(model.name)}`);
  await expect(card(page, model.name)).toBeVisible();
  await page.goto(`/ai-models?q=${q(model.name)}&commercial=1`);
  await expect(card(page, model.name)).toHaveCount(0);
  await expect(
    page.getByText("No AI model matches these filters."),
  ).toBeVisible();
  // The empty list's own link, after the filters column's.
  await page.getByRole("link", { name: "Clear filters" }).last().click();
  await expect(page).toHaveURL(/\/ai-models$/, FIRST_VISIT);
});

test("an entry's page shows its licenses, its robots and nothing to buy", async ({
  page,
}) => {
  const { tool } = mine();
  await page.goto(`/software?q=${encodeURIComponent(tool.name)}`);
  await card(page, tool.name).click();
  await expect(page).toHaveURL(
    new RegExp(`/software/${tool.slug}$`),
    FIRST_VISIT,
  );
  await expect(
    page.getByRole("heading", { level: 1, name: tool.name }),
  ).toBeVisible();

  const licenses = page.getByRole("region", { name: "Licenses" });
  await expect(licenses.getByText("Apache-2.0").first()).toBeVisible();
  await expect(licenses.getByText("Yes", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Plans paths for small mobile robots."),
  ).toBeVisible();

  // "Robots that can run it" is "Works with" since the layout (item 21).
  const uses = page.getByRole("region", { name: /Works with/ });
  await expect(
    uses.getByRole("link", { name: /SO-101/ }).first(),
  ).toHaveAttribute("href", "/robots/so-101");
  // A reference, not a shop.
  const selling = /\bbuy\b|\bkits?\b|\bshop\b|\border\b/i;
  await expect(page.getByRole("link", { name: selling })).toHaveCount(0);
  await expect(page.getByRole("button", { name: selling })).toHaveCount(0);
  await expectNoAxeErrors(page);
});

test("a robot's page shows the software that runs on it", async ({ page }) => {
  const { tool, model } = mine();
  await page.goto("/robots/so-101");
  const software = page.getByRole("region", { name: "Software" });
  await expect(
    software.getByRole("heading", { name: "Software that runs on this robot" }),
  ).toBeVisible();
  await expect(
    software.getByRole("link", { name: tool.name, exact: true }),
  ).toHaveAttribute("href", `/software/${tool.slug}`);
  await expect(
    software.getByText(`${model.name} runs on the SO-101 arm.`),
  ).toBeVisible();
});

test("an AI model's page shows the weights license and the robots that can run it", async ({
  page,
}) => {
  const { model } = mine();
  await page.goto(`/software/${model.slug}`);
  const licenses = page.getByRole("region", { name: "Licenses" });
  await expect(licenses.getByText("CC-BY-NC-4.0").first()).toBeVisible();
  await expect(
    licenses.getByRole("link", {
      name: `huggingface.co/example/${model.slug}`,
    }),
  ).toHaveAttribute("href", `https://huggingface.co/example/${model.slug}`);
  await expect(licenses.getByText("No", { exact: true })).toBeVisible();

  const canRun = page.getByRole("region", { name: /Works with/ });
  await expect(
    canRun.getByText(`${model.name} runs on the SO-101 arm.`),
  ).toBeVisible();
  await expectNoAxeErrors(page);
});

test("an AI model's page shows its Hugging Face figures with the day they were read", async ({
  page,
}) => {
  const { model, tool } = mine();
  await page.goto(`/software/${model.slug}`);
  const facts = page.getByRole("region", { name: "Facts" });
  await expect(facts.getByText("450 million")).toBeVisible();
  await expect(
    facts.getByText(
      "450,046,176, counted by Hugging Face from the weight files",
    ),
  ).toBeVisible();
  await expect(facts.getByText("161,900")).toBeVisible();
  await expect(
    facts.getByText("in the 30 days before 6 Nov 2026"),
  ).toBeVisible();
  await expect(
    facts.locator("div", { hasText: "Likes on Hugging Face" }).last(),
  ).toHaveText("Likes on Hugging Face492read on 6 Nov 2026");
  await expect(facts.getByText(/Gated on Hugging Face/)).toBeVisible();
  await expect(facts.getByText("Not read yet")).toHaveCount(0);
  await expectNoAxeErrors(page);

  // Software has no Hugging Face figures.
  await page.goto(`/software/${tool.slug}`);
  await expect(
    page
      .getByRole("region", { name: "Facts" })
      .getByText("Downloads on Hugging Face"),
  ).toHaveCount(0);
});

test("Use it shows the creator's own command, linked to its lines", async ({
  page,
}) => {
  const { tool, model } = mine();
  await page.goto(`/software/${tool.slug}`);
  const use = page.getByRole("region", { name: /Use it/ });
  await expect(use.getByRole("heading", { name: "From PyPI" })).toBeVisible();
  // Only the block the owner approved; the pending one waits.
  await expect(use.locator("pre")).toHaveText("pip install robot-lib");
  await expect(use.getByText(/From source/)).toHaveCount(0);
  // A block shown as a link: its line and the creator's steps, no command.
  await expect(
    use.getByRole("heading", { name: "Then install it" }),
  ).toBeVisible();
  await expect(
    use.getByText(
      "This install runs a script downloaded from the internet; read it on the creator's page first.",
    ),
  ).toBeVisible();
  await expect(
    use.getByRole("link", { name: /The creator's install steps/ }),
  ).toHaveAttribute(
    "href",
    `https://github.com/docs-org/robot-lib/blob/${"7".repeat(40)}/docs/source/installation.mdx#L12`,
  );
  await expect(use.getByText("Then install it in editable mode:")).toHaveCount(
    0,
  );
  await expect(
    use.getByRole("button", { name: /Copy the From PyPI block/ }),
  ).toBeVisible();
  await expect(
    use.getByRole("link", {
      name: /From docs\/source\/installation\.mdx at 7777777, line 27/,
    }),
  ).toHaveAttribute(
    "href",
    `https://github.com/docs-org/robot-lib/blob/${"7".repeat(40)}/docs/source/installation.mdx#L27`,
  );
  // Which version each part was read at, in one line (2026-11-06).
  await expect(
    page.getByText(
      /^Robotheca read the repository at two versions: the summary, the facts and the README at bbbbbbb \(read on .+\) and the install commands at 7777777 \(read on 6 Nov 2026\)\.$/,
    ),
  ).toBeVisible();
  await expectNoAxeErrors(page);
  // Without blocks, the creator's own steps, as a link.
  await page.goto(`/software/${model.slug}`);
  await expect(
    page
      .getByRole("region", { name: /Use it/ })
      .getByText("How to load it, in the creator's words:"),
  ).toBeVisible();
});

test("a page shows only the facts Robotheca has, and conditions as conditions", async ({
  page,
}) => {
  const { bare } = mine();
  await page.goto(`/software/${bare.slug}`, FIRST_VISIT);
  await expect(
    page.getByRole("heading", { level: 1, name: bare.name }),
  ).toBeVisible();
  const main = page.getByRole("main");
  // No "not yet" and no box saying what is missing (the owner, 2026-11-06).
  await expect(
    main.getByText(/not (stored|read|built|checked|rated) yet/i),
  ).toHaveCount(0);
  await expect(main.getByText(/GPU memory|ROS 2 distributions/)).toHaveCount(0);
  await expect(main.getByText("Description coming soon")).toHaveCount(0);
  await expect(main.locator(".border-dashed")).toHaveCount(0);
  // No robot linked: no "Works with", in the page or its contents.
  await expect(page.getByRole("region", { name: /Works with/ })).toHaveCount(0);
  await expect(
    page.getByRole("navigation", { name: "On this page" }).getByRole("link"),
  ).toHaveText(["AAt a glance", "BUse it", "CFiles and versions", "DREADME"]);
  // Robotheca's own words first (the owner, 2026-11-09).
  const glance = page.getByRole("region", { name: /At a glance/ });
  await expect(glance).toContainText("No robot on Robotheca uses");
  await expect(glance).toContainText("Commercial use:");
  // Commercial use under the Llama 2 license: allowed, with conditions.
  const licenses = page.getByRole("region", { name: "Licenses" });
  const use = licenses.getByText("Yes, with conditions", { exact: true });
  await expect(use).toBeVisible();
  await expect(use).not.toHaveClass(/text-success/);
  await expect(
    licenses.getByText(/a separate license above 700 million monthly users/),
  ).toBeVisible();
  // The side facts never scroll inside, nor reach past the column
  // (the owner, 2026-11-07).
  for (const region of [
    page.getByRole("region", { name: "Facts" }),
    licenses,
  ]) {
    const issues = await region.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [el, ...el.querySelectorAll("*")].filter((e) => {
        if (e.closest(".sr-only")) return false;
        const s = getComputedStyle(e);
        const r = e.getBoundingClientRect();
        return (
          (/(auto|scroll)/.test(s.overflowY) &&
            e.scrollHeight > e.clientHeight + 1) ||
          (r.width > 1 && (r.right > box.right + 1 || r.left < box.left - 1))
        );
      }).length;
    });
    expect(issues).toBe(0);
  }
  await expectNoAxeErrors(page);
});

test("an admin adds a block only when it is word for word in the file", async ({
  page,
  context,
}) => {
  const { model } = mine();
  await signInAs(context, "admin");
  await page.goto(`/admin/software/${model.slug}/use-it`);
  await expect(
    page.getByRole("heading", { level: 1, name: `${model.name}: Use it` }),
  ).toBeVisible();
  const file = `https://github.com/docs-org/robot-lib/blob/${"7".repeat(40)}/docs/source/installation.mdx`;
  await page.getByLabel("Label").fill("Remote");
  await page
    .getByLabel("The code, copied from the file")
    .fill("pip install 'robot-lib[remote]'");
  await page.getByLabel("The file on GitHub, at a full commit").fill(file);
  await page.getByRole("button", { name: "Add the block" }).click();
  await expect(page.locator("#use-it-error")).toContainText(
    "not word for word",
  );

  await page.getByLabel("Label").fill("From source");
  await page
    .getByLabel("The code, copied from the file")
    .fill("git clone https://github.com/docs-org/robot-lib.git\ncd robot-lib");
  await page.getByRole("button", { name: "Add the block" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Saved" }),
  ).toContainText(
    'Saved "From source": lines 8–9 of docs/source/installation.mdx.',
  );
  await expect(page.getByRole("heading", { name: "Blocks (1)" })).toBeVisible();
  // An admin's own block is that admin's check: shown at once.
  await expect(page.getByText("· shown on the page")).toBeVisible();
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(
    page.getByRole("heading", { name: "No block yet" }),
  ).toBeVisible();
});

test("the owner approves a waiting block on /admin/use-it, then it shows", async ({
  page,
  context,
}, testInfo) => {
  const { tool } = mine();
  const label = `From source ${testInfo.project.name}`;
  await signInAs(context, "admin");
  await page.goto("/admin/use-it");
  await expect(
    page.getByRole("heading", { level: 1, name: "Install commands to check" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: label })).toBeVisible();
  // The review agent's reason for leaving it to the owner.
  await expect(
    page
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { name: label }) })
      .getByText("Left for you: Runs Docker, not one of the tools you listed."),
  ).toBeVisible();
  await page
    .getByRole("button", { name: `Approve "${label}" for ${tool.name}` })
    .click();
  await expect(page.getByRole("heading", { name: label })).toHaveCount(0);
  // The entry's page shows it now (its ready copy made again).
  await expect
    .poll(
      async () => {
        await page.goto(`/software/${tool.slug}`);
        return page
          .getByRole("region", { name: /Use it/ })
          .getByRole("heading", { name: label })
          .count();
      },
      { timeout: 20_000 },
    )
    .toBe(1);
});

test("the README comes last, under its licence, credited", async ({ page }) => {
  const { tool } = mine();
  await page.goto(`/software/${tool.slug}`);
  // At a glance names the robot that uses it, linked.
  await expect(
    page
      .getByRole("region", { name: /At a glance/ })
      .getByRole("link", { name: "SO-101" }),
  ).toHaveAttribute("href", "/robots/so-101");
  const overview = page.getByRole("region", { name: /The README/ });
  await expect(
    overview.getByText(
      /The creator's own README, copied as written: README\.md by @example, at commit bbbbbbb, under/,
    ),
  ).toBeVisible();
  await expect(
    overview.getByRole("link", { name: /The original on GitHub/ }),
  ).toHaveAttribute(
    "href",
    `https://github.com/example/${tool.slug}/blob/${COMMIT}/README.md`,
  );
  // Closed at first; its text is in the page all the same.
  const more = overview.getByText("Read the README here");
  await expect(more).toBeVisible();
  await expect(
    overview.getByText("Plans paths for small robots."),
  ).toBeHidden();
  await more.click();
  await expect(
    overview.getByText("Plans paths for small robots."),
  ).toBeVisible();
  // A link to a file of the repository opens it on GitHub, at the commit.
  await expect(
    overview.getByRole("link", { name: /the guide/ }),
  ).toHaveAttribute(
    "href",
    `https://github.com/example/${tool.slug}/blob/${COMMIT}/docs/guide.md`,
  );
  await expectNoAxeErrors(page);
});

test("a draft has no page and is not in the sitemap", async ({ page }) => {
  const { tool, draft } = mine();
  const answer = await page.goto(`/software/${draft.slug}`);
  expect(answer?.status()).toBe(404);
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`/software/${tool.slug}<`);
  expect(sitemap).not.toContain(`/software/${draft.slug}<`);
});

test("a page no robot links to has noindex and is not in the sitemap", async ({
  page,
}) => {
  const { tool, bare } = mine();
  await page.goto(`/software/${bare.slug}`, FIRST_VISIT);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await page.goto(`/software/${tool.slug}`);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain(`/software/${bare.slug}<`);
});
