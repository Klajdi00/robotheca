import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { checkRobot, type RepoSource } from "@/lib/ingest/check";
import { saveRobot } from "@/lib/ingest/save";
import type { Actor } from "@/lib/import/service";
import { createPrismaClient } from "@/lib/prisma-client";
import {
  addOrderLink,
  ORDER_LINK_ERRORS,
  removeOrderLink,
} from "@/lib/robots/admin-edit";
import {
  MAX_ORDER_LINKS,
  type OrderLink,
  readOrderLinks,
} from "@/lib/robots/order-links";
import { TEST_DATABASE_URL } from "./setup";

// "Order this board" (public beta step 6, 2026-10-14): links found in the
// repository are replaced on each publish, an admin's stay; an admin adds a
// project only after ticking that its author is the robot's creator.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "order-links-test-bot";
const SHA = "c".repeat(40);
const admin: Actor = { id: "order-links-admin", githubId: "1", admin: true };
const PCBWAY =
  "https://www.pcbway.com/project/shareproject/Order_links_board_0123abcd.html";
const ELECROW = "https://www.elecrow.com/sharepj/order-links-board-42.html";

const yaml = `format_version: "0.1"
name: Order Links Test Bot
summary: A robot with a board to order.
category: rover
difficulty: beginner
license: { hardware: CERN-OHL-P-2.0, software: MIT }
source: { repository: "https://github.com/test-owner/order-links-bot", ref: "${SHA}" }
`;

const noFiles: RepoSource = {
  async tree() {
    return new Map();
  },
  async file() {
    throw new Error("no files");
  },
};

const found = (url: string): OrderLink => ({
  maker: url.includes("pcbway") ? "pcbway" : "elecrow",
  url,
  source: "repository",
  checkedAt: "2026-10-14T00:00:00.000Z",
  foundIn: "README.md",
});

async function publish(orderLinks?: OrderLink[]) {
  const check = await checkRobot("robot.yaml", yaml, noFiles);
  expect(check.ok).toBe(true);
  await saveRobot(db, check, null, orderLinks ? { orderLinks } : {});
}

const stored = async () =>
  readOrderLinks(
    (
      await db.robot.findUniqueOrThrow({
        where: { slug: SLUG },
        select: { orderLinks: true },
      })
    ).orderLinks,
  );

const clean = () => db.robot.deleteMany({ where: { slug: SLUG } });
beforeAll(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("order links on publish", () => {
  it("stores the repository's links, replaces them on refresh, keeps the admin's", async () => {
    await publish([found(PCBWAY)]);
    expect(await stored()).toEqual([found(PCBWAY)]);

    expect(
      await addOrderLink(db, admin, SLUG, {
        url: `${ELECROW}?r=abc`,
        creatorChecked: true,
      }),
    ).toEqual({ ok: true });

    // The README no longer links the PCBWay project.
    await publish([]);
    expect(await stored()).toMatchObject([
      { url: ELECROW, source: "admin", by: admin.id },
    ]);

    // A seed (no orderLinks given) leaves them as they are.
    await publish();
    expect(await stored()).toHaveLength(1);
  });
});

describe("an admin adding or removing a link", () => {
  beforeAll(async () => {
    await clean();
    await publish([found(PCBWAY)]);
  });

  it("is for admins only", async () => {
    expect(
      await addOrderLink(db, { ...admin, admin: false }, SLUG, {
        url: ELECROW,
        creatorChecked: true,
      }),
    ).toEqual({ ok: false, error: "not_allowed" });
    expect(
      await removeOrderLink(db, { ...admin, admin: false }, SLUG, PCBWAY),
    ).toEqual({ ok: false, error: "not_allowed" });
    expect(
      await addOrderLink(db, admin, "no-such-robot", {
        url: ELECROW,
        creatorChecked: true,
      }),
    ).toEqual({ ok: false, error: "not_found" });
  });

  it("refuses anything but a project page, and a missing checkbox", async () => {
    for (const url of [
      "https://www.pcbway.com/project/member/?bmbno=1234",
      "https://www.elecrow.com/share/sharepj/center/no/0123456789abcdef0123456789abcdef",
      "https://www.pcbway.com/project/sponsor/Some_project.html",
      "https://pcbway.com.evil.example/project/shareproject/X.html",
      "javascript:alert(1)",
    ]) {
      expect(
        await addOrderLink(db, admin, SLUG, { url, creatorChecked: true }),
      ).toEqual({ ok: false, error: "not_a_project" });
    }
    expect(
      await addOrderLink(db, admin, SLUG, {
        url: ELECROW,
        creatorChecked: false,
      }),
    ).toEqual({ ok: false, error: "confirm" });
    expect(
      await addOrderLink(db, admin, SLUG, {
        url: `${PCBWAY}?from=x`,
        creatorChecked: true,
      }),
    ).toEqual({ ok: false, error: "already" });
    expect(await stored()).toEqual([found(PCBWAY)]);
    expect(ORDER_LINK_ERRORS.confirm).toMatch(/author/);
  });

  it("refuses a repository link for good, and lifts the refusal", async () => {
    expect(await removeOrderLink(db, admin, SLUG, PCBWAY)).toEqual({
      ok: true,
    });
    expect(await stored()).toMatchObject([
      { url: PCBWAY, source: "admin", refused: true },
    ]);
    // The next refresh does not bring it back.
    await publish([found(PCBWAY)]);
    expect(await stored()).toMatchObject([{ url: PCBWAY, refused: true }]);

    expect(await removeOrderLink(db, admin, SLUG, PCBWAY)).toEqual({
      ok: true,
    });
    expect(await stored()).toEqual([]);
    expect(await removeOrderLink(db, admin, SLUG, PCBWAY)).toEqual({
      ok: false,
      error: "not_listed",
    });
  });

  it("deletes an admin's link and stops at the limit", async () => {
    for (let i = 0; i < MAX_ORDER_LINKS; i++) {
      expect(
        await addOrderLink(db, admin, SLUG, {
          url: `https://www.pcbway.com/project/shareproject/Board_${i}.html`,
          creatorChecked: true,
        }),
      ).toEqual({ ok: true });
    }
    expect(
      await addOrderLink(db, admin, SLUG, {
        url: ELECROW,
        creatorChecked: true,
      }),
    ).toEqual({ ok: false, error: "too_many" });
    const first = "https://www.pcbway.com/project/shareproject/Board_0.html";
    expect(await removeOrderLink(db, admin, SLUG, first)).toEqual({ ok: true });
    const left = await stored();
    expect(left).toHaveLength(MAX_ORDER_LINKS - 1);
    expect(left.some((l) => l.url === first)).toBe(false);
  });
});
