import { describe, expect, it } from "vitest";
import {
  findOrderLinks,
  MAX_ORDER_LINKS,
  mergeOrderLinks,
  normaliseOrderLink,
  type OrderLink,
  orderLinksIn,
  projectName,
  readOrderLinks,
  shownOrderLinks,
} from "@/lib/robots/order-links";

// "Order this board" (public beta step 6, 2026-10-14): only exact project
// addresses on PCBWay and Elecrow, normalised, never with a query string
// (docs/surveys/creator-rewards-2026-10-11.md §3).

const PCBWAY =
  "https://www.pcbway.com/project/shareproject/Combat_robot_project_6437d712.html";
const ELECROW = "https://www.elecrow.com/sharepj/3dof-robot-1151.html";

describe("recognising a project address", () => {
  it("accepts PCBWay and Elecrow project pages as they are", () => {
    expect(normaliseOrderLink(PCBWAY)).toEqual({
      maker: "pcbway",
      url: PCBWAY,
    });
    expect(normaliseOrderLink(ELECROW)).toEqual({
      maker: "elecrow",
      url: ELECROW,
    });
    // Older PCBWay names: no hash, or taken from the Gerber file.
    for (const name of [
      "pArm___3D_printed_robotic_arm",
      "W98589ASV7_Gerber_armcontroller_20181122185807",
    ]) {
      const url = `https://www.pcbway.com/project/shareproject/${name}.html`;
      expect(normaliseOrderLink(url)?.url).toBe(url);
    }
  });

  it("normalises the host, the scheme, and drops queries and fragments", () => {
    expect(
      normaliseOrderLink(
        "http://pcbway.com/project/shareproject/Combat_robot_project_6437d712.html?from=x#comments",
      )?.url,
    ).toBe(PCBWAY);
    expect(
      normaliseOrderLink(
        "https://PCBWay.ru/Project/ShareProject/Combat_robot_project_6437d712.HTML",
      )?.url,
    ).toBe(PCBWAY);
    // Elecrow's own links carry ?r=<token>: removed.
    expect(
      normaliseOrderLink(
        "https://elecrow.com/sharepj/3dof-robot-1151.html?r=zHpChY8uhSz=",
      ),
    ).toEqual({ maker: "elecrow", url: ELECROW });
    expect(
      normaliseOrderLink(
        "  https://www.elecrow.com/sharepj/3DOF-Robot-1151.html  ",
      )?.url,
    ).toBe(ELECROW);
  });

  it("refuses profiles, lists, sponsor pages and other PCBWay pages", () => {
    for (const url of [
      "https://www.pcbway.com/project/share/1.html",
      "https://www.pcbway.com/project/member/?bmbno=A1B2C3D4-0000-1111-2222-333344445555",
      "https://www.pcbway.com/project/question/pcbway_share_community.html",
      "https://www.pcbway.com/project/sponsor/Some_project.html",
      "https://www.pcbway.com/project/shareproject/",
      "https://www.pcbway.com/project/shareproject/Combat_robot_project_6437d712.html/",
      "https://www.pcbway.com/project/shareproject/a/b.html",
      "https://www.pcbway.com/project/shareproject/.html",
      "https://www.pcbway.com/project/shareproject/..%2Fshare%2F1.html",
      "https://www.pcbway.com/rapid-prototyping/manufacture/?type=2&reffercode=Project&projectattid=30849",
      "https://member.pcbway.com/specials/SharedProject",
      "https://www.pcbway.com/",
    ]) {
      expect(normaliseOrderLink(url), url).toBeNull();
    }
  });

  it("refuses Elecrow profiles, lists and other pages", () => {
    for (const url of [
      "https://www.elecrow.com/share/sharepj/center/no/0123456789abcdef0123456789abcdef",
      "https://www.elecrow.com/share/sharepj/online_post/1/no/0123456789abcdef0123456789abcdef",
      "https://www.elecrow.com/share/sharepj/lists?type=popular",
      "https://www.elecrow.com/sharepj/feedback.html/",
      "https://www.elecrow.com/sharepj/feedback.html",
      "https://www.elecrow.com/sharepj/3dof-robot.html",
      "https://www.elecrow.com/sharepj/3dof-robot-1151.html/",
      "https://www.elecrow.com/affiliate.html",
      "https://www.elecrow.com/share/help/index",
    ]) {
      expect(normaliseOrderLink(url), url).toBeNull();
    }
  });

  it("refuses other hosts, look-alike domains and tricks", () => {
    for (const url of [
      "https://pcbway.com.evil.example/project/shareproject/X_6437d712.html",
      "https://evilpcbway.com/project/shareproject/X_6437d712.html",
      "https://www.pcbway.co/project/shareproject/X_6437d712.html",
      "https://www.pcbvvay.com/project/shareproject/X_6437d712.html",
      // A Cyrillic "с" in the host.
      "https://www.pсbway.com/project/shareproject/X_6437d712.html",
      "https://www.pcbway.com.@evil.example/project/shareproject/X.html",
      "https://www.pcbway.com@evil.example/project/shareproject/X.html",
      "https://someone@www.pcbway.com/project/shareproject/X.html",
      "https://www.pcbway.com:8443/project/shareproject/X.html",
      "https://www.pcbway.com./project/shareproject/X.html",
      "https://m.pcbway.com/project/shareproject/X.html",
      "https://www.elecrow.com.evil.example/sharepj/3dof-robot-1151.html",
      "https://www.oshwhub.com/project/shareproject/X.html",
      "https://www.awin1.com/cread.php?awinmid=82721&awinaffid=1&ued=https%3A%2F%2Fwww.elecrow.com%2Fsharepj%2F3dof-robot-1151.html",
      "javascript:alert('https://www.pcbway.com/project/shareproject/X.html')",
      "javascript://www.pcbway.com/project/shareproject/X.html",
      "data:text/html,https://www.pcbway.com/project/shareproject/X.html",
      "ftp://www.pcbway.com/project/shareproject/X.html",
      "www.pcbway.com/project/shareproject/X.html",
      "",
      `https://www.pcbway.com/project/shareproject/${"a".repeat(400)}.html`,
    ]) {
      expect(normaliseOrderLink(url), url).toBeNull();
    }
  });
});

describe("finding project links in a README", () => {
  it("finds Markdown, HTML, bare and www links, without duplicates", () => {
    const readme = [
      "# My robot",
      `Order the PCB on [PCBWay](${PCBWAY} "PCBWay").`,
      `<a href="${PCBWAY}?from=readme">again</a>`,
      `Also on Elecrow: ${ELECROW}?r=mPaAxB98bwPa=.`,
      "Or www.pcbway.com/project/shareproject/Second_board_0123abcd.html, thanks!",
      "Profile: https://www.pcbway.com/project/member/?bmbno=1234",
      "Not this: https://example.com/www.pcbway.com/project/shareproject/X.html",
      "[evil](javascript:location='https://www.pcbway.com/project/shareproject/Y.html')",
    ].join("\n");
    expect(findOrderLinks(readme)).toEqual([
      { maker: "pcbway", url: PCBWAY },
      { maker: "elecrow", url: ELECROW },
      {
        maker: "pcbway",
        url: "https://www.pcbway.com/project/shareproject/Second_board_0123abcd.html",
      },
      // The javascript: link's inner address is still a plain PCBWay address:
      // it is found as text, and stored as an https link only.
      {
        maker: "pcbway",
        url: "https://www.pcbway.com/project/shareproject/Y.html",
      },
    ]);
  });

  it("finds nothing in a README without project pages", () => {
    expect(
      findOrderLinks(
        "Boards: https://www.pcbway.com/ and https://www.elecrow.com/pcb-manufacturing.html",
      ),
    ).toEqual([]);
  });

  it("takes robot.yaml's links first, notes the file, and stops at the limit", () => {
    const many = Array.from(
      { length: MAX_ORDER_LINKS + 3 },
      (_, i) => `https://www.pcbway.com/project/shareproject/Board_${i}.html`,
    ).join("\n");
    const links = orderLinksIn(
      [
        { path: "robot.yaml", text: ELECROW },
        { path: "README.md", text: `${ELECROW}\n${many}` },
      ],
      "2026-10-14T00:00:00.000Z",
    );
    expect(links).toHaveLength(MAX_ORDER_LINKS);
    expect(links[0]).toEqual({
      maker: "elecrow",
      url: ELECROW,
      source: "repository",
      checkedAt: "2026-10-14T00:00:00.000Z",
      foundIn: "robot.yaml",
    });
    expect(links[1].foundIn).toBe("README.md");
  });
});

describe("stored links", () => {
  const repo = (url: string): OrderLink => ({
    maker: "pcbway",
    url,
    source: "repository",
    checkedAt: "2026-10-01T00:00:00.000Z",
    foundIn: "README.md",
  });
  const admin: OrderLink = {
    maker: "elecrow",
    url: ELECROW,
    source: "admin",
    checkedAt: "2026-10-02T00:00:00.000Z",
    by: "admin-id",
  };

  it("reads stored JSON defensively", () => {
    expect(readOrderLinks(null)).toEqual([]);
    expect(readOrderLinks({ url: PCBWAY })).toEqual([]);
    expect(
      readOrderLinks([
        repo(PCBWAY),
        { ...repo(PCBWAY), checkedAt: "again" },
        { url: "https://evil.example/x", source: "admin" },
        { url: ELECROW, source: "someone" },
        "text",
        { ...admin, maker: "pcbway", extra: "<script>" },
      ]),
    ).toEqual([repo(PCBWAY), admin]);
  });

  it("replaces repository links on refresh and keeps the admin's", () => {
    const refused: OrderLink = {
      ...repo("https://www.pcbway.com/project/shareproject/Someone_elses.html"),
      source: "admin",
      refused: true,
    };
    const fresh = repo(
      "https://www.pcbway.com/project/shareproject/New_board.html",
    );
    expect(
      mergeOrderLinks(
        [repo(PCBWAY), admin, refused],
        [
          fresh,
          repo(
            "https://www.pcbway.com/project/shareproject/Someone_elses.html",
          ),
          { ...repo(ELECROW), maker: "elecrow" },
        ],
      ),
    ).toEqual([fresh, admin, refused]);
    expect(mergeOrderLinks([repo(PCBWAY)], [])).toEqual([]);
  });

  it("shows the creator's links whatever the license, never refused ones", () => {
    // The owner's decision (2026-10-11): only creator-shared projects are
    // stored, so they show on non-commercial robots too.
    const stored = [repo(PCBWAY), { ...admin, refused: true }];
    expect(shownOrderLinks({ orderLinks: stored })).toEqual([repo(PCBWAY)]);
    expect(shownOrderLinks({ orderLinks: null })).toEqual([]);
  });

  it("names the project from its address", () => {
    expect(projectName({ maker: "pcbway", url: PCBWAY })).toBe(
      "Combat robot project",
    );
    expect(
      projectName({
        maker: "pcbway",
        url: "https://www.pcbway.com/project/shareproject/pArm___3D_printed_robotic_arm.html",
      }),
    ).toBe("pArm 3D printed robotic arm");
    expect(projectName({ maker: "elecrow", url: ELECROW })).toBe("3dof robot");
  });
});
