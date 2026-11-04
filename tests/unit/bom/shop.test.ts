import { describe, expect, it } from "vitest";
import { shopLink, shopName } from "@/lib/bom/shop";

describe("shop names, from the link itself", () => {
  it("names the shop a link leads to, not the name beside it", () => {
    // LeKiwi's Raspberry Pi: "Adafruit" beside the EU column's Mouser link.
    expect(
      shopName(
        "https://eu.mouser.com/ProductDetail/Raspberry-Pi/SC1111",
        "Adafruit",
      ),
    ).toBe("Mouser");
    expect(
      shopName("https://eu.robotshop.com/products/100mm-omni", "VEX Robotics"),
    ).toBe("RobotShop");
    expect(
      shopName("https://www.mybotshop.de/DYNAMIXEL-XL330", "Robotis"),
    ).toBe("mybotshop.de");
  });

  it("keeps Amazon's country and knows short and regional links", () => {
    expect(shopName("https://www.amazon.fr/dp/B08HW9VFM8/", "Amazon")).toBe(
      "Amazon.fr",
    );
    expect(shopName("https://www.amazon.co.uk/dp/x", null)).toBe(
      "Amazon.co.uk",
    );
    expect(shopName("https://www.amazon.com/dp/x", "Amazong")).toBe("Amazon");
    expect(shopName("https://a.co/d/236G8Wn", null)).toBe("Amazon");
    expect(shopName("https://s.click.aliexpress.com/e/_x", "Link")).toBe(
      "AliExpress",
    );
    expect(shopName("https://e.tb.cn/h.64IIvlisvAL15g8", null)).toBe("Taobao");
    expect(shopName("https://www.ebay.co.uk/itm/1", "link")).toBe("eBay");
  });

  it("keeps the creator's name when the address contains it, else shows the address", () => {
    expect(shopName("https://teknic.com/model-info/CPM-SDSK", "Teknic")).toBe(
      "Teknic",
    );
    expect(shopName("https://www.hellasdigital.gr/x", "Hellas Digital")).toBe(
      "Hellas Digital",
    );
    expect(shopName("https://www.marutsu.co.jp/pc/i/1", null)).toBe(
      "marutsu.co.jp",
    );
    expect(shopName("https://www.hobbywing.com/p", "Hobbywing XRotor X6")).toBe(
      "hobbywing.com",
    );
  });

  it("never guesses the shop behind a short link", () => {
    expect(shopName("http://bit.ly/af1995", "Adafruit")).toBe("Shop link");
    expect(shopName("not a link", "Amazon")).toBe("Shop link");
  });

  it("shows the EU shop's link first, as the parts table does", () => {
    expect(
      shopLink({
        supplierUrl: "https://us.example",
        euSupplierUrl: "https://eu.example",
      }),
    ).toBe("https://eu.example");
    expect(
      shopLink({ supplierUrl: "https://us.example", euSupplierUrl: null }),
    ).toBe("https://us.example");
    expect(shopLink({ supplierUrl: null, euSupplierUrl: null })).toBeNull();
  });
});
