import { describe, expect, it } from "vitest";
import { checkLink, resultOf } from "@/lib/links/check";
import {
  allowed,
  blocksAiCrawlers,
  crawlDelay,
  parseRobotsTxt,
} from "@/lib/links/robots-txt";
import { siteStatus } from "@/lib/links/sites";

// The weekly link check (item 22.16c): robots.txt as RFC 9309 reads it, the
// sites it may ask, and one link (never a real request here).

describe("robots.txt", () => {
  const robots = parseRobotsTxt(`
# a comment
User-agent: *
Disallow: /search
Disallow: /*?sort=
Allow: /search/help$

User-agent: SemrushBot
Disallow: /
`);

  it("uses the * group for RobothecaBot, the longest rule winning", () => {
    expect(allowed(robots, "/product/5188")).toBe(true);
    expect(allowed(robots, "/search?q=servo")).toBe(false);
    expect(allowed(robots, "/search/help")).toBe(true);
    expect(allowed(robots, "/search/help/more")).toBe(false);
    expect(allowed(robots, "/motors?sort=price")).toBe(false);
  });

  it("uses a group that names RobothecaBot first", () => {
    const named = parseRobotsTxt(
      "User-agent: *\nDisallow: /\n\nUser-agent: RobothecaBot\nAllow: /\n",
    );
    expect(allowed(named, "/product/1")).toBe(true);
    expect(allowed(parseRobotsTxt("User-agent: *\nDisallow: /\n"), "/a")).toBe(
      false,
    );
    // No robots.txt, or an empty Disallow: everything is allowed.
    expect(allowed(parseRobotsTxt(""), "/a")).toBe(true);
    expect(allowed(parseRobotsTxt("User-agent: *\nDisallow:\n"), "/a")).toBe(
      true,
    );
  });

  it("reads the Crawl-delay a site asks of us", () => {
    expect(
      crawlDelay(parseRobotsTxt("User-agent: *\nCrawl-delay: 60\nDisallow:\n")),
    ).toBe(60);
    expect(
      crawlDelay(
        parseRobotsTxt(
          "User-agent: *\nCrawl-delay: 5\n\nUser-agent: RobothecaBot\nCrawl-delay: 100000\n",
        ),
      ),
    ).toBe(100000);
    expect(crawlDelay(robots)).toBeUndefined();
  });

  it("knows a site that turns AI crawlers away", () => {
    expect(
      blocksAiCrawlers(
        parseRobotsTxt(
          "User-agent: GPTBot\nUser-agent: ClaudeBot\nDisallow: /\n",
        ),
      ),
    ).toBe(true);
    // Named, but only kept out of the checkout: not turned away.
    expect(
      blocksAiCrawlers(
        parseRobotsTxt(
          "User-agent: GPTBot\nCrawl-delay: 10\nDisallow: /checkout\n",
        ),
      ),
    ).toBe(false);
    expect(blocksAiCrawlers(robots)).toBe(false);
  });
});

describe("the sites the check may ask", () => {
  it("never the marketplaces, nor a site whose terms forbid robots", () => {
    for (const url of [
      "https://www.amazon.com/dp/B07",
      "https://amzn.eu/d/abc",
      "https://a.co/d/xyz",
      "https://s.click.aliexpress.com/e/_abc",
      "https://item.taobao.com/item.htm?id=1",
      "https://e.tb.cn/h.abc",
      "https://detail.tmall.com/item.htm?id=1",
      "https://search.jd.com/Search?keyword=x",
      "https://www.digikey.com/en/products/detail/x",
      "https://robotis.us/dynamixel",
    ]) {
      expect(siteStatus(url).check, url).toBe(false);
    }
    expect(siteStatus("https://www.amazon.fr/dp/B07").why).toContain(
      "marketplace",
    );
  });

  it("only sites whose terms were read", () => {
    expect(siteStatus("https://www.gobilda.com/2000-series/").check).toBe(true);
    expect(siteStatus("https://www.pololu.com/product/5188").check).toBe(true);
    expect(siteStatus("https://www.example-shop.com/servo")).toEqual({
      check: false,
      why: "its terms have not been read yet",
    });
    expect(siteStatus("mailto:someone@example.com").check).toBe(false);
  });
});

describe("one link", () => {
  it("counts only 404, 410 and no answer as failures", () => {
    expect(resultOf(200)).toBe("ok");
    expect(resultOf(301)).toBe("ok");
    expect(resultOf(404)).toBe("broken");
    expect(resultOf(410)).toBe("broken");
    expect(resultOf(403)).toBe("not_checked");
    expect(resultOf(429)).toBe("not_checked");
    expect(resultOf(503)).toBe("not_checked");
  });

  it("asks HEAD as RobothecaBot, GET only when HEAD is refused", async () => {
    const asked: Array<[string, string | undefined]> = [];
    const fetchFn = async (_url: string, init: RequestInit) => {
      asked.push([
        String(init.method),
        (init.headers as Record<string, string>)["user-agent"],
      ]);
      return new Response(null, { status: init.method === "HEAD" ? 405 : 200 });
    };
    expect(
      await checkLink("https://www.pololu.com/product/1", fetchFn),
    ).toEqual({ result: "ok", status: 200 });
    expect(asked.map(([m]) => m)).toEqual(["HEAD", "GET"]);
    expect(asked[0][1]).toMatch(/^RobothecaBot\/1\.0/);
    const down = async () => {
      throw new Error("timeout");
    };
    expect(await checkLink("https://www.pololu.com/x", down)).toEqual({
      result: "no_answer",
      status: null,
    });
  });
});
